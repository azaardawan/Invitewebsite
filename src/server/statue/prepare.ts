import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

/**
 * Makes a statue ready for the museum from whatever was uploaded (.glb, .obj, .stl): its shapes only (no pictures, colours,
 * bones or movement), light enough for a phone, standing on the ground in its own middle, and fitted: one tall, or less when its pose
 * is so wide that it would leave the circle (`REACH`). The museum gives it its
 * marble; the parts are told apart by their names (`partOf`).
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

type Shape = { position: number[] | Float32Array; normal: Float32Array; index: Uint32Array };

/** A .glb without its pictures and materials' looks: only the materials' names stay. */
function bare(file: Buffer): ArrayBuffer {
  if (file.length < 20 || file.readUInt32LE(0) !== 0x46546c67 || file.readUInt32LE(4) !== 2 || file.readUInt32LE(16) !== 0x4e4f534a) throw new StatueError('notModel');
  const long = file.readUInt32LE(12);
  let json;
  try {
    json = JSON.parse(file.toString('utf8', 20, 20 + long)) as Record<string, unknown> & { materials?: { name?: string }[]; extensionsRequired?: string[]; extensionsUsed?: string[]; buffers?: { uri?: string }[] };
  } catch {
    throw new StatueError('notModel');
  }
  // Its shapes must be in the file itself: nothing is ever fetched.
  if (json.buffers?.some((b) => b.uri)) throw new StatueError('notModel');
  if (json.extensionsRequired?.includes('KHR_draco_mesh_compression')) throw new StatueError('compressed');
  for (const key of ['images', 'textures', 'samplers', 'animations', 'cameras']) delete json[key];
  json.materials = json.materials?.map((m) => ({ name: m.name ?? '' }));
  const ours = (e: string) => /^(KHR_mesh_quantization|EXT_meshopt_compression)$/.test(e);
  json.extensionsUsed = json.extensionsUsed?.filter(ours);
  json.extensionsRequired = json.extensionsRequired?.filter(ours);
  const text = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(20);
  const rest = file.subarray(20 + long);
  [0x46546c67, 2, 20 + padded.length + rest.length, padded.length, 0x4e4f534a].forEach((v, i) => head.writeUInt32LE(v, i * 4));
  return new Uint8Array(Buffer.concat([head, padded, rest])).buffer;
}

async function read(file: Buffer, name: string): Promise<T.Object3D> {
  const kind = name.toLowerCase().split('.').pop();
  const bytes = () => new Uint8Array(file).buffer;
  try {
    if (kind === 'obj') return new OBJLoader().parse(file.toString('utf8'));
    if (kind === 'stl') {
      const mesh = new T.Mesh(new STLLoader().parse(bytes()));
      // Printers' files lie on their back: up is z.
      mesh.rotation.x = -Math.PI / 2;
      return mesh;
    }
    const glb = bare(file);
    await MeshoptDecoder.ready;
    return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, '')).scene;
  } catch (e) {
    if (e instanceof StatueError) throw e;
    throw new StatueError('notModel');
  }
}

/** Corners at the same place (and, when they have one, with the same normal) become one, so the shape can be made lighter. */
function weld(position: Float32Array, normal: Float32Array | null) {
  const seen = new Map<string, number>();
  const index = new Uint32Array(position.length / 3);
  const [p, n]: [number[], number[]] = [[], []];
  for (let i = 0; i < index.length; i++) {
    const at = [0, 1, 2].map((k) => position[i * 3 + k]!);
    const to = normal ? [0, 1, 2].map((k) => normal[i * 3 + k]!) : [];
    const key = `${at.join()};${to.map((v) => Math.round(v * 60)).join()}`;
    let j = seen.get(key);
    if (j === undefined) {
      seen.set(key, (j = p.length / 3));
      p.push(...at);
      n.push(...to);
    }
    index[i] = j;
  }
  return { position: new Float32Array(p), normal: normal ? new Float32Array(n) : null, index };
}

/** A mesh as it stands in the file: its place, bones and shapes applied. */
function shapeOf(mesh: T.Mesh, flat: boolean): Shape | null {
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
  const made = g.index ? { position, normal, index: Uint32Array.from(g.index.array) } : weld(position, normal);
  if (mesh.matrixWorld.determinant() < 0) for (let i = 0; i + 2 < made.index.length; i += 3) [made.index[i], made.index[i + 1]] = [made.index[i + 1]!, made.index[i]!];
  if (!made.normal) {
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.BufferAttribute(made.position, 3));
    q.setIndex(new T.BufferAttribute(made.index, 1));
    q.computeVertexNormals();
    made.normal = q.getAttribute('normal').array as Float32Array;
  }
  return { position: made.position, normal: made.normal, index: made.index };
}

export type Prepared = { glb: Buffer; triangles: number; from: number };

export async function prepareStatue(file: Buffer, name: string): Promise<Prepared> {
  const root = await read(file, name);
  root.updateMatrixWorld(true);
  // Triangles without normals of their own (printers' files, some .obj): the reader gives them flat ones, we make smooth ones.
  const flat = /\.stl$/i.test(name) || (/\.obj$/i.test(name) && !/^vn /m.test(file.toString('latin1')));
  const parts = new Map<StatuePart, Shape[]>();
  let from = 0;
  root.traverse((o) => {
    const mesh = o as T.Mesh;
    if (!mesh.isMesh) return;
    from += (mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position')?.count ?? 0) / 3;
    if (from > MOST_TRIANGLES) throw new StatueError('tooDetailed');
    const shape = shapeOf(mesh, flat);
    if (!shape?.index.length) return;
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const part = partOf(`${material?.name ?? ''} ${mesh.name}`);
    parts.set(part, [...(parts.get(part) ?? []), shape]);
  });
  from = Math.round(from);
  const box = new T.Box3();
  const p = new T.Vector3();
  for (const s of [...parts.values()].flat()) for (let i = 0; i < s.position.length; i += 3) box.expandByPoint(p.fromArray(s.position as Float32Array, i));
  const tall = box.max.y - box.min.y;
  if (box.isEmpty() || !(tall > 0)) throw new StatueError('noShape');
  const mid = box.getCenter(new T.Vector3());
  let wide = 0;
  for (const s of [...parts.values()].flat()) for (let i = 0; i < s.position.length; i += 3) wide = Math.max(wide, Math.hypot(s.position[i]! - mid.x, s.position[i + 2]! - mid.z));
  const unit = Math.max(tall, wide / REACH);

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
  for (const [part, shapes] of parts) {
    const count = shapes.reduce((n, s) => n + s.position.length / 3, 0);
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    let index = new Uint32Array(shapes.reduce((n, s) => n + s.index.length, 0));
    let [v, k] = [0, 0];
    for (const s of shapes) {
      position.set(s.position, v * 3);
      normal.set(s.normal, v * 3);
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
      [index] = MeshoptSimplifier.simplifyWithAttributes(index, position, 3, normal, 3, [0.4, 0.4, 0.4], null, goal, 0.02) as [Uint32Array<ArrayBuffer>, number];
      // A shape that won't go so far (many loose pieces) is made lighter anyway.
      if (index.length > goal * 1.5) [index] = MeshoptSimplifier.simplifySloppy(index, position, 3, null, goal, 0.05) as [Uint32Array<ArrayBuffer>, number];
    }
    if (!index.length) continue;
    const [remap, used] = MeshoptSimplifier.compactMesh(index);
    const [at, to] = [Buffer.alloc(used * 12), Buffer.alloc(used * 4)];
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
      }
    }
    triangles += index.length / 3;
    materials.push({ name: part });
    primitives.push({
      attributes: {
        POSITION: add(at, { target: 34962 }, { componentType: 5126, count: used, type: 'VEC3', min, max }),
        NORMAL: add(to, { target: 34962, byteStride: 4 }, { componentType: 5120, normalized: true, count: used, type: 'VEC3' }),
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
  return { glb: Buffer.concat([head, text, bin, ...chunks]), triangles, from };
}
