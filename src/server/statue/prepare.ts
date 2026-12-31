import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

/**
 * Makes a statue ready for the museum from whatever was uploaded (.glb, .obj, .stl): its shapes and colours (no bones or
 * movement), light enough for a phone, standing on the ground in its own middle, and fitted: one tall, or less when its pose
 * is so wide that it would leave the circle (`REACH`). The museum gives it its
 * marble; the parts are told apart by their names (`partOf`). Its own colours are kept for when the owner chooses them (`colours`):
 * a picture is a plain JPEG in the file, named by its material's `extras.picture` (a buffer view), not a glTF texture: the
 * site's security rules don't let a page fetch those out of a model.
 */
export class StatueError extends Error {
  constructor(public readonly code: 'notModel' | 'compressed' | 'noShape' | 'tooDetailed') {
    super(code);
  }
}

/** The most triangles kept, and the most read. */
export const STATUE_TRIANGLES = 100_000;
const MOST_TRIANGLES = 4_000_000;
/**
 * How far from its middle a statue one tall may reach, whatever its pose: the plinth's edge (about 1.1 m under a statue of 2.6 m).
 * Even at 120% it then stays inside the silk (1.38 m) and under its rail.
 */
export const REACH = 0.41;

/** The museum's marbles: `deep` for the eyes and brows, cut deeper than the rest. */
export type StatuePart = 'skin' | 'hair' | 'cloth' | 'deep';
export function partOf(name: string): StatuePart {
  const n = name.toLowerCase();
  if (/iris|pupil|brow|lash|eye(?!lid)/.test(n)) return 'deep';
  if (/hair|beard|moustache/.test(n)) return 'hair';
  if (/cloth|dress|shirt|suit|skirt|trouser|pants|shoe|jacket|sweater|gown/.test(n)) return 'cloth';
  return 'skin';
}

type Shape = { position: Float32Array; normal: Float32Array; index: Uint32Array; uv: Float32Array | null; colour: Float32Array | null };
/** A material's own colour (linear), its picture (which one of the file's) and how it lies on the shape. */
type Look = { colour: number[]; picture: number | null; uv: string; lay: T.Matrix3 | null };
type Picture = { bufferView?: number; uri?: string };
type Texture = { index?: number; texCoord?: number; extensions?: { KHR_texture_transform?: { offset?: [number, number]; rotation?: number; scale?: [number, number]; texCoord?: number } } };
type Material = {
  name?: string;
  pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: Texture };
  extensions?: { KHR_materials_pbrSpecularGlossiness?: { diffuseFactor?: number[]; diffuseTexture?: Texture } };
};
type Gltf = Record<string, unknown> & {
  materials?: Material[]; images?: Picture[]; textures?: { source?: number; extensions?: { EXT_texture_webp?: { source?: number } } }[];
  bufferViews?: { byteOffset?: number; byteLength: number }[]; extensionsRequired?: string[]; extensionsUsed?: string[]; buffers?: { uri?: string }[];
};

/** The file's pictures as they are in it (never fetched): bytes inside the file only. */
function pictureBytes(json: Gltf, bin: Buffer, i: number): Buffer | null {
  const image = json.images?.[i];
  if (image?.uri) return /^data:image\/[a-z+]+;base64,/.test(image.uri) ? Buffer.from(image.uri.slice(image.uri.indexOf(',') + 1), 'base64') : null;
  const view = json.bufferViews?.[image?.bufferView ?? -1];
  return view ? bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength) : null;
}

function lookOf(m: Material, json: Gltf): Look {
  const old = m.extensions?.KHR_materials_pbrSpecularGlossiness;
  const texture = old?.diffuseTexture ?? m.pbrMetallicRoughness?.baseColorTexture;
  const colour = (old?.diffuseFactor ?? m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1]).slice(0, 3).map((v) => Math.min(1, Math.max(0, Number(v) || 0)));
  const source = json.textures?.[texture?.index ?? -1];
  const lay = texture?.extensions?.KHR_texture_transform;
  const set = lay?.texCoord ?? texture?.texCoord ?? 0;
  const [o, s] = [lay?.offset ?? [0, 0], lay?.scale ?? [1, 1]];
  return {
    colour,
    picture: source?.source ?? source?.extensions?.EXT_texture_webp?.source ?? null,
    uv: set ? `uv${set}` : 'uv',
    lay: lay ? new T.Matrix3().setUvTransform(o[0]!, o[1]!, s[0]!, s[1]!, lay.rotation ?? 0, 0, 0) : null,
  };
}

/** A .glb without its pictures and materials' looks: only the materials' numbers and names stay (`3|Skin`); their looks apart. */
function bare(file: Buffer): { glb: ArrayBuffer; looks: Look[]; picture: (i: number) => Buffer | null } {
  if (file.length < 20 || file.readUInt32LE(0) !== 0x46546c67 || file.readUInt32LE(4) !== 2 || file.readUInt32LE(16) !== 0x4e4f534a) throw new StatueError('notModel');
  const long = file.readUInt32LE(12);
  let json: Gltf;
  try {
    json = JSON.parse(file.toString('utf8', 20, 20 + long)) as Gltf;
  } catch {
    throw new StatueError('notModel');
  }
  // Its shapes must be in the file itself: nothing is ever fetched.
  if (json.buffers?.some((b) => b.uri)) throw new StatueError('notModel');
  if (json.extensionsRequired?.includes('KHR_draco_mesh_compression')) throw new StatueError('compressed');
  const whole = { ...json };
  const looks = (json.materials ?? []).map((m) => lookOf(m, whole));
  for (const key of ['images', 'textures', 'samplers', 'animations', 'cameras']) delete json[key];
  json.materials = json.materials?.map((m, i) => ({ name: `${i}|${m.name ?? ''}` }));
  const ours = (e: string) => /^(KHR_mesh_quantization|EXT_meshopt_compression)$/.test(e);
  json.extensionsUsed = json.extensionsUsed?.filter(ours);
  json.extensionsRequired = json.extensionsRequired?.filter(ours);
  const text = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(20);
  const rest = file.subarray(20 + long);
  [0x46546c67, 2, 20 + padded.length + rest.length, padded.length, 0x4e4f534a].forEach((v, i) => head.writeUInt32LE(v, i * 4));
  const bin = rest.subarray(8);
  return { glb: new Uint8Array(Buffer.concat([head, padded, rest])).buffer, looks, picture: (i) => pictureBytes(whole, bin, i) };
}

type Read = { root: T.Object3D; looks: Look[]; picture: (i: number) => Buffer | null };
async function read(file: Buffer, name: string): Promise<Read> {
  const kind = name.toLowerCase().split('.').pop();
  const bytes = () => new Uint8Array(file).buffer;
  const plain = (root: T.Object3D): Read => ({ root, looks: [], picture: () => null });
  try {
    if (kind === 'obj') return plain(new OBJLoader().parse(file.toString('utf8')));
    if (kind === 'stl') {
      const mesh = new T.Mesh(new STLLoader().parse(bytes()));
      // Printers' files lie on their back: up is z.
      mesh.rotation.x = -Math.PI / 2;
      return plain(mesh);
    }
    const { glb, looks, picture } = bare(file);
    await MeshoptDecoder.ready;
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, '');
    return { root: scene, looks, picture };
  } catch (e) {
    if (e instanceof StatueError) throw e;
    throw new StatueError('notModel');
  }
}

/** Corners at the same place (and with the same normal and colours, when they have them) become one, so the shape can be made lighter. */
function weld(position: Float32Array, normal: Float32Array | null, uv: Float32Array | null, colour: Float32Array | null) {
  const seen = new Map<string, number>();
  const index = new Uint32Array(position.length / 3);
  const [p, n, u, c]: number[][] = [[], [], [], []] as [number[], number[], number[], number[]];
  for (let i = 0; i < index.length; i++) {
    const at = [0, 1, 2].map((k) => position[i * 3 + k]!);
    const to = normal ? [0, 1, 2].map((k) => normal[i * 3 + k]!) : [];
    const on = uv ? [uv[i * 2]!, uv[i * 2 + 1]!] : [];
    const tint = colour ? [0, 1, 2].map((k) => colour[i * 3 + k]!) : [];
    const key = `${at.join()};${to.map((v) => Math.round(v * 60)).join()};${on.map((v) => Math.round(v * 8192)).join()};${tint.map((v) => Math.round(v * 64)).join()}`;
    let j = seen.get(key);
    if (j === undefined) {
      seen.set(key, (j = p.length / 3));
      p.push(...at);
      n.push(...to);
      u.push(...on);
      c.push(...tint);
    }
    index[i] = j;
  }
  const list = (from: unknown, to: number[]) => (from ? new Float32Array(to) : null);
  return { position: new Float32Array(p), normal: list(normal, n), uv: list(uv, u), colour: list(colour, c), index };
}

/** A mesh as it stands in the file: its place, bones and shapes applied. */
function shapeOf(mesh: T.Mesh, flat: boolean, look: Look | null): Shape | null {
  const g = mesh.geometry;
  const at = g.getAttribute('position');
  if (!at?.count) return null;
  const position = new Float32Array(at.count * 3);
  const p = new T.Vector3();
  for (let i = 0; i < at.count; i++) mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld).toArray(position, i * 3);
  if (!position.every(Number.isFinite)) return null;
  // Bent by bones, or a printer's flat triangles: the normals are made again.
  const own = flat || (mesh as T.SkinnedMesh).isSkinnedMesh || g.morphAttributes.position?.length ? null : g.getAttribute('normal');
  let normal: Float32Array | null = null;
  if (own) {
    const m = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
    normal = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) p.fromBufferAttribute(own, i).applyMatrix3(m).normalize().toArray(normal, i * 3);
  }
  const lies = look?.picture != null ? g.getAttribute(look.uv) : undefined;
  let uv: Float32Array | null = null;
  if (lies) {
    const q = new T.Vector2();
    uv = new Float32Array(at.count * 2);
    for (let i = 0; i < at.count; i++) {
      q.set(lies.getX(i), lies.getY(i));
      if (look!.lay) q.applyMatrix3(look!.lay);
      uv.set([Number.isFinite(q.x) ? q.x : 0, Number.isFinite(q.y) ? q.y : 0], i * 2);
    }
  }
  const tints = g.getAttribute('color');
  let colour: Float32Array | null = null;
  if (tints) {
    colour = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) colour.set([tints.getX(i), tints.getY(i), tints.getZ(i)].map((v) => Math.min(1, Math.max(0, v || 0))), i * 3);
  }
  const made = g.index ? { position, normal, uv, colour, index: Uint32Array.from(g.index.array) } : weld(position, normal, uv, colour);
  if (mesh.matrixWorld.determinant() < 0) for (let i = 0; i + 2 < made.index.length; i += 3) [made.index[i], made.index[i + 1]] = [made.index[i + 1]!, made.index[i]!];
  if (!made.normal) {
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.BufferAttribute(made.position, 3));
    q.setIndex(new T.BufferAttribute(made.index, 1));
    q.computeVertexNormals();
    made.normal = q.getAttribute('normal').array as Float32Array;
  }
  return { position: made.position, normal: made.normal, index: made.index, uv: made.uv, colour: made.colour };
}

/** As dark as this, over a patch at least this large (a share of the picture), is the picture's empty background. */
const EMPTY = { dark: 14, patch: 0.002 };
/**
 * A picture's empty black background takes the colour of what is beside it: the statue's sides, which fall just outside its
 * outline, would have black stripes. Only when hardly any of the shape lies on it (`uvs`), so black clothes stay black.
 */
export function bleed(px: Buffer, w: number, h: number, uvs: Float32Array[]) {
  const empty = new Uint8Array(w * h);
  const line = new Int32Array(w * h);
  let [from, to] = [0, 0];
  const dark = (i: number) => Math.max(px[i * 3]!, px[i * 3 + 1]!, px[i * 3 + 2]!) <= EMPTY.dark;
  const beside = (i: number, act: (j: number) => void) => {
    const x = i % w;
    if (x) act(i - 1);
    if (x < w - 1) act(i + 1);
    if (i >= w) act(i - w);
    if (i < w * (h - 1)) act(i + w);
  };
  const reach = (i: number) => {
    if (!empty[i] && dark(i)) line[to++] = ((empty[i] = 1), i);
  };
  let found = 0;
  for (let i = 0; i < empty.length; i++) {
    [from, to] = [0, 0];
    reach(i);
    while (from < to) beside(line[from++]!, reach);
    // Small dark spots (an eye, a line) are the picture's own: seen, and left as they are.
    if (to < EMPTY.patch * w * h) for (let k = 0; k < to; k++) empty[line[k]!] = 2;
    else found += to;
  }
  for (let i = 0; i < empty.length; i++) if (empty[i] === 2) empty[i] = 0;
  if (!found || found === w * h) return false;
  let [on, all] = [0, 0];
  const place = (v: number, n: number) => Math.min(n - 1, Math.floor((v - Math.floor(v)) * n));
  for (const uv of uvs) for (let i = 0; i < uv.length; i += 2) [on, all] = [on + empty[place(uv[i + 1]!, h) * w + place(uv[i]!, w)]!, all + 1];
  if (!on || on / all > 0.15) return false;
  // The outline itself is half background: it goes too.
  for (let k = 0; k < 4; k++) {
    const rim: number[] = [];
    for (let i = 0; i < empty.length; i++) if (empty[i]) beside(i, (j) => !empty[j] && rim.push(j));
    for (const j of rim) empty[j] = 1;
  }
  [from, to] = [0, 0];
  for (let i = 0; i < empty.length; i++) {
    let edge = false;
    if (!empty[i]) beside(i, (j) => (edge ||= empty[j] === 1));
    if (edge) line[to++] = i;
  }
  while (from < to) {
    const i = line[from++]!;
    beside(i, (j) => {
      if (!empty[j]) return;
      empty[j] = 0;
      px.copyWithin(j * 3, i * 3, i * 3 + 3);
      line[to++] = j;
    });
  }
  return true;
}

/** The file's pictures as the museum gets them: JPEGs, smaller the more there are. One that can't be read is left out. */
async function pictures(from: Read, used: Map<number, Float32Array[]>) {
  const side = used.size <= 2 ? 2048 : used.size <= 8 ? 1024 : 512;
  const made = new Map<number, Buffer>();
  for (const [i, uvs] of [...used].slice(0, 32)) {
    const bytes = from.picture(i);
    if (!bytes?.length) continue;
    const read = await sharp(bytes, { limitInputPixels: 16384 * 16384 }).flatten({ background: '#ffffff' }).resize(side, side, { fit: 'inside', withoutEnlargement: true }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true }).catch(() => null);
    if (read?.info.channels !== 3) continue;
    const { data, info: { width, height } } = read;
    bleed(data, width, height, uvs);
    made.set(i, await sharp(data, { raw: { width, height, channels: 3 } }).jpeg({ quality: 88 }).toBuffer());
  }
  return made;
}

/** `colours`: the file has colours of its own (a picture, or tinted). */
export type Prepared = { glb: Buffer; triangles: number; from: number; colours: boolean };

/** `reach`: how far from its middle it may be, for its height. */
export async function prepareStatue(file: Buffer, name: string, reach = REACH): Promise<Prepared> {
  const source = await read(file, name);
  const { root, looks } = source;
  root.updateMatrixWorld(true);
  // Triangles without normals of their own (printers' files, some .obj): the reader gives them flat ones, we make smooth ones.
  const flat = /\.stl$/i.test(name) || (/\.obj$/i.test(name) && !/^vn /m.test(file.toString('latin1')));
  // Together: what is the same marble and the same own colour.
  const groups = new Map<string, { part: StatuePart; look: Look | null; shapes: Shape[] }>();
  let from = 0;
  root.traverse((o) => {
    const mesh = o as T.Mesh;
    if (!mesh.isMesh) return;
    from += (mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position')?.count ?? 0) / 3;
    if (from > MOST_TRIANGLES) throw new StatueError('tooDetailed');
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const [, number, called] = /^(?:(\d+)\|)?(.*)$/s.exec(material?.name ?? '')!;
    const look = looks[Number(number ?? -1)] ?? null;
    const shape = shapeOf(mesh, flat, look);
    if (!shape?.index.length) return;
    const part = partOf(`${called} ${mesh.name}`);
    const same = `${part} ${look ? `${look.colour.join()} ${shape.uv ? look.picture : ''}` : ''}`;
    const group = groups.get(same) ?? { part, look, shapes: [] };
    group.shapes.push(shape);
    groups.set(same, group);
  });
  from = Math.round(from);
  const every = [...groups.values()].flatMap((g) => g.shapes);
  const box = new T.Box3();
  const p = new T.Vector3();
  for (const s of every) for (let i = 0; i < s.position.length; i += 3) box.expandByPoint(p.fromArray(s.position, i));
  const tall = box.max.y - box.min.y;
  if (box.isEmpty() || !(tall > 0)) throw new StatueError('noShape');
  const mid = box.getCenter(new T.Vector3());
  let wide = 0;
  for (const s of every) for (let i = 0; i < s.position.length; i += 3) wide = Math.max(wide, Math.hypot(s.position[i]! - mid.x, s.position[i + 2]! - mid.z));
  const unit = Math.max(tall, wide / reach);

  await MeshoptSimplifier.ready;
  const keep = Math.min(1, STATUE_TRIANGLES / from);
  const chunks: Buffer[] = [];
  let size = 0;
  const views: object[] = [];
  const accessors: object[] = [];
  const primitives: object[] = [];
  const materials: object[] = [];
  let triangles = 0;
  const add = (data: Buffer, view: object, accessor: object) => {
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
    views.push({ buffer: 0, byteOffset: size, byteLength: data.length, ...view });
    chunks.push(padded);
    size += padded.length;
    accessors.push({ bufferView: views.length - 1, ...accessor });
    return accessors.length - 1;
  };
  const lies = new Map<number, Float32Array[]>();
  for (const { look, shapes } of groups.values()) for (const s of shapes) if (s.uv && look?.picture != null) lies.set(look.picture, [...(lies.get(look.picture) ?? []), s.uv]);
  const pics = await pictures(source, lies);
  const lying = new Map<number, number>();
  let colours = false;
  for (const { part, look, shapes } of groups.values()) {
    const count = shapes.reduce((n, s) => n + s.position.length / 3, 0);
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const picture = look?.picture != null && shapes.some((s) => s.uv) ? pics.get(look.picture) : undefined;
    const uv = picture ? new Float32Array(count * 2) : null;
    const tint = shapes.some((s) => s.colour) ? new Float32Array(count * 3).fill(1) : null;
    let index = new Uint32Array(shapes.reduce((n, s) => n + s.index.length, 0));
    let [v, k] = [0, 0];
    for (const s of shapes) {
      position.set(s.position, v * 3);
      normal.set(s.normal, v * 3);
      if (uv && s.uv) uv.set(s.uv, v * 2);
      if (tint && s.colour) tint.set(s.colour, v * 3);
      for (const i of s.index) index[k++] = i + v;
      v += s.position.length / 3;
    }
    for (let i = 0; i < count; i++) {
      position[i * 3] = (position[i * 3]! - mid.x) / unit;
      position[i * 3 + 1] = (position[i * 3 + 1]! - box.min.y) / unit;
      position[i * 3 + 2] = (position[i * 3 + 2]! - mid.z) / unit;
    }
    if (keep < 1) {
      const goal = Math.floor((index.length * keep) / 3) * 3;
      // Its normals, and where its colours change.
      const lists = [[normal, 3, 0.4], ...(uv ? [[uv, 2, 0.4]] : []), ...(tint ? [[tint, 3, 0.2]] : [])] as [Float32Array, number, number][];
      const wide = lists.reduce((n, [, k]) => n + k, 0);
      const marks = new Float32Array(count * wide);
      for (let i = 0; i < count; i++) {
        let q = i * wide;
        for (const [list, k] of lists) for (let j = 0; j < k; j++) marks[q++] = list[i * k + j]!;
      }
      const weights = lists.flatMap(([, k, w]) => Array<number>(k).fill(w));
      [index] = MeshoptSimplifier.simplifyWithAttributes(index, position, 3, marks, wide, weights, null, goal, 0.02) as [Uint32Array<ArrayBuffer>, number];
      // A shape that won't go so far (many loose pieces) is made lighter anyway.
      if (index.length > goal * 1.5) [index] = MeshoptSimplifier.simplifySloppy(index, position, 3, null, goal, 0.05) as [Uint32Array<ArrayBuffer>, number];
    }
    if (!index.length) continue;
    const [remap, used] = MeshoptSimplifier.compactMesh(index);
    const [at, to, on, dye] = [Buffer.alloc(used * 12), Buffer.alloc(used * 4), Buffer.alloc(uv ? used * 8 : 0), Buffer.alloc(tint ? used * 4 : 0, 255)];
    const [min, max] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    // `remap` ends with the last corner that is still used.
    for (let i = 0; i < remap.length; i++) {
      const j = remap[i]!;
      if (j === 0xffffffff) continue;
      for (let q = 0; q < 3; q++) {
        const value = position[i * 3 + q]!;
        at.writeFloatLE(value, j * 12 + q * 4);
        min[q] = Math.min(min[q]!, value);
        max[q] = Math.max(max[q]!, value);
        to.writeInt8(Math.max(-127, Math.min(127, Math.round((normal[i * 3 + q] || 0) * 127))), j * 4 + q);
        if (tint) dye.writeUInt8(Math.round(tint[i * 3 + q]! * 255), j * 4 + q);
      }
      if (uv) for (let q = 0; q < 2; q++) on.writeFloatLE(uv[i * 2 + q]!, j * 8 + q * 4);
    }
    triangles += index.length / 3;
    if (picture && !lying.has(look!.picture!)) {
      views.push({ buffer: 0, byteOffset: size, byteLength: picture.length });
      const padded = Buffer.concat([picture, Buffer.alloc((4 - (picture.length % 4)) % 4)]);
      chunks.push(padded);
      size += padded.length;
      lying.set(look!.picture!, views.length - 1);
    }
    colours ||= Boolean(picture || tint || look?.colour.some((c) => c < 0.98));
    materials.push({
      name: part, ...(look ? { pbrMetallicRoughness: { baseColorFactor: [...look.colour, 1], metallicFactor: 0 } } : {}), ...(picture ? { extras: { picture: lying.get(look!.picture!) } } : {}),
    });
    primitives.push({
      attributes: {
        POSITION: add(at, { target: 34962 }, { componentType: 5126, count: used, type: 'VEC3', min, max }),
        NORMAL: add(to, { target: 34962, byteStride: 4 }, { componentType: 5120, normalized: true, count: used, type: 'VEC3' }),
        ...(uv ? { TEXCOORD_0: add(on, { target: 34962 }, { componentType: 5126, count: used, type: 'VEC2' }) } : {}),
        ...(tint ? { COLOR_0: add(dye, { target: 34962, byteStride: 4 }, { componentType: 5121, normalized: true, count: used, type: 'VEC4' }) } : {}),
      },
      indices: add(Buffer.from(index.buffer, index.byteOffset, index.byteLength), { target: 34963 }, { componentType: 5125, count: index.length, type: 'SCALAR' }),
      material: materials.length - 1,
    });
  }
  if (!primitives.length) throw new StatueError('noShape');
  const json = Buffer.from(
    JSON.stringify({
      asset: { version: '2.0', generator: 'Bahja statue' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
      scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Statue', mesh: 0 }], meshes: [{ primitives }], materials, accessors, bufferViews: views, buffers: [{ byteLength: size }],
    }),
  );
  const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(20);
  [0x46546c67, 2, 28 + text.length + size, text.length, 0x4e4f534a].forEach((x, i) => head.writeUInt32LE(x, i * 4));
  const bin = Buffer.alloc(8);
  bin.writeUInt32LE(size, 0);
  bin.writeUInt32LE(0x004e4942, 4);
  return { glb: Buffer.concat([head, text, bin, ...chunks]), triangles, from, colours };
}
