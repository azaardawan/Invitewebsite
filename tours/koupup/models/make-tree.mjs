// The owner's Christmas tree with gifts (owner, 2026-12-08: "add this tree and gifts next to the megaphone"), made light
// enough for a laptop. The file is a photo scan of a room: only the tree (a cone up to its tip) and the gifts round its
// foot are kept, without the scanned floor, the cabinet and figure beside it and the stray shards; the trunk is put at
// the middle. Its 100,000 triangles are brought down to about a quarter (meshoptimizer, the UV seams kept closed),
// its 4096 px pictures to 1024 px (the colours and the surface detail; the baked shadow left out), smooth normals added
// (the file has none). Run once when the owner sends a new tree:
//   node tours/koupup/models/make-tree.mjs <the owner's .glb> [triangles]
// and commit tours/koupup/models/tree_gifts.glb.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(path.join(repo, 'package.json'));
const sharp = require('sharp');
// meshoptimizer comes with three's tools in the package store (not a dependency of its own)
const store = path.join(repo, 'node_modules/.pnpm');
const mo = fs.readdirSync(store).find((d) => d.startsWith('meshoptimizer@'));
if (!mo) throw new Error('meshoptimizer is not in node_modules/.pnpm');
const { MeshoptSimplifier } = await import(path.join(store, mo, 'node_modules/meshoptimizer/index.module.js'));

const [, , src, trisArg] = process.argv;
if (!src) throw new Error('usage: node tours/koupup/models/make-tree.mjs <tree.glb> [triangles]');
const want = Number(trisArg ?? 25000);

// ---- read the GLB ----
const glb = fs.readFileSync(src);
const jsonLen = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
const bin = glb.subarray(20 + jsonLen + 8);
const view = (i) => {
  const v = gltf.bufferViews[i];
  return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
};
const read = (ai) => {
  const a = gltf.accessors[ai];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type] * a.count;
  const b = view(a.bufferView);
  const off = a.byteOffset ?? 0;
  const C = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
  return new C(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + n * C.BYTES_PER_ELEMENT));
};
if (gltf.meshes.length !== 1 || gltf.meshes[0].primitives.length !== 1) throw new Error('expected one mesh with one part');
const prim = gltf.meshes[0].primitives[0];
const pos = read(prim.attributes.POSITION);
const uv = read(prim.attributes.TEXCOORD_0);
const idx0 = Uint32Array.from(read(prim.indices));

// ---- only the tree and its gifts ----
// the tip: the highest point (below the shards floating over the scan, at 2.4 m and more)
let tip = -1;
for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3 + 1] < 2.2 && (tip < 0 || pos[i * 3 + 1] > pos[tip * 3 + 1])) tip = i;
const ax = pos[tip * 3],
  az = pos[tip * 3 + 2],
  topY = pos[tip * 3 + 1];
// the branches: a cone from 0.55 m round at the lowest branches (0.45 m up) to the tip, with a little room; the gifts and
// the tree's foot within 0.52 m of the trunk; the scanned floor (flat and low) left out
const LOW = 0.45;
// the colour under each triangle (the scan's own picture): below the branches the almost black scraps (the shadow under
// the cabinet beside it, dark ones further out) are left out; the gifts' shaded sides are kept
const colourTex = gltf.materials[prim.material].pbrMetallicRoughness.baseColorTexture.index;
const colImg = gltf.images[gltf.textures[colourTex].source];
const { data: px, info } = await sharp(view(colImg.bufferView)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const colourAt = (u, v) => {
  const x = Math.min(info.width - 1, Math.max(0, Math.floor(u * info.width)));
  const y = Math.min(info.height - 1, Math.max(0, Math.floor(v * info.height)));
  const o = (y * info.width + x) * 3;
  return [px[o], px[o + 1], px[o + 2]];
};
const roomLike = ([r, g, b], r0) => (r + g + b) / 3 < (r0 > 0.3 ? 60 : 28);
const FOOT = 0.35;
const cone = (y) => 0.55 * ((topY - y) / (topY - LOW)) + 0.07;
const keepTri = [];
for (let t = 0; t < idx0.length; t += 3) {
  const vs = [idx0[t], idx0[t + 1], idx0[t + 2]];
  const cx = vs.reduce((s, v) => s + pos[v * 3], 0) / 3 - ax,
    cy = vs.reduce((s, v) => s + pos[v * 3 + 1], 0) / 3,
    cz = vs.reduce((s, v) => s + pos[v * 3 + 2], 0) / 3 - az;
  const r = Math.hypot(cx, cz);
  if (vs.every((v) => pos[v * 3 + 1] < 0.02)) continue; // the floor
  // the scanned floor round it (lying flat, low), beyond the tree's skirt
  const [a, b, c] = vs.map((v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]]);
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const flat = Math.abs(n[1]) / (Math.hypot(...n) || 1) > 0.85;
  if (flat && cy < 0.07 && r > 0.3) continue;
  if (cy > topY + 0.02) continue;
  if (cy < FOOT && r > 0.1) {
    const cu = vs.reduce((s, v) => s + uv[v * 2], 0) / 3,
      cv = vs.reduce((s, v) => s + uv[v * 2 + 1], 0) / 3;
    if (roomLike(colourAt(cu, cv), r)) continue;
  }
  if (cy > LOW ? r < cone(cy) : r < 0.52) keepTri.push(...vs);
}
// the pieces left: the tree and the gifts touch each other; the scraps of furniture and floor caught at the edge of the
// crop are pieces of their own, much smaller, and are left out (corners at the same place belong together)
const idxAll = Uint32Array.from(keepTri);
const parent = new Int32Array(pos.length / 3).map((_, i) => i);
const find = (i) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
const join = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
const same = new Map();
for (const v of idxAll) {
  const k = `${pos[v * 3].toFixed(5)},${pos[v * 3 + 1].toFixed(5)},${pos[v * 3 + 2].toFixed(5)}`;
  if (same.has(k)) join(v, same.get(k)); else same.set(k, v);
}
for (let t = 0; t < idxAll.length; t += 3) (join(idxAll[t], idxAll[t + 1]), join(idxAll[t], idxAll[t + 2]));
const size = new Map();
for (let t = 0; t < idxAll.length; t += 3) { const r = find(idxAll[t]); size.set(r, (size.get(r) ?? 0) + 1); }
const biggest = Math.max(...size.values());
const keepPiece = (r) => size.get(r) >= biggest * 0.02;
console.log('pieces', size.size, 'sizes', [...size.values()].sort((a, b) => b - a).slice(0, 12).join(' '));
const kept0 = [];
for (let t = 0; t < idxAll.length; t += 3) if (keepPiece(find(idxAll[t]))) kept0.push(idxAll[t], idxAll[t + 1], idxAll[t + 2]);
const idx = Uint32Array.from(kept0);
// the trunk at the middle, the lowest point on the floor
let minY = Infinity;
for (const v of idx) minY = Math.min(minY, pos[v * 3 + 1]);
for (let i = 0; i < pos.length / 3; i++) {
  pos[i * 3] -= ax;
  pos[i * 3 + 1] -= minY;
  pos[i * 3 + 2] -= az;
}

// ---- fewer triangles ----
await MeshoptSimplifier.ready;
const [kept, err] = MeshoptSimplifier.simplify(idx, pos, 3, want * 3, 0.02, ['LockBorder']);
// only the corners still used, in order
const remap = new Int32Array(pos.length / 3).fill(-1);
let nv = 0;
for (const i of kept) if (remap[i] < 0) remap[i] = nv++;
const P = new Float32Array(nv * 3),
  T = new Float32Array(nv * 2);
for (let i = 0; i < remap.length; i++) {
  const j = remap[i];
  if (j < 0) continue;
  P.set(pos.subarray(i * 3, i * 3 + 3), j * 3);
  T.set(uv.subarray(i * 2, i * 2 + 2), j * 2);
}
const I = nv < 65536 ? Uint16Array.from(kept, (i) => remap[i]) : Uint32Array.from(kept, (i) => remap[i]);

// ---- smooth normals (corners at the same place, on either side of a UV seam, share theirs) ----
const N = new Float32Array(nv * 3);
for (let t = 0; t < I.length; t += 3) {
  const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
  const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
  const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  for (const k of [a, b, c]) {
    N[k * 3] += nx;
    N[k * 3 + 1] += ny;
    N[k * 3 + 2] += nz;
  }
}
const at = new Map();
const keyOf = (k) => `${P[k * 3].toFixed(5)},${P[k * 3 + 1].toFixed(5)},${P[k * 3 + 2].toFixed(5)}`;
for (let k = 0; k < nv; k++) {
  const key = keyOf(k);
  if (!at.has(key)) at.set(key, []);
  at.get(key).push(k);
}
for (const ks of at.values()) {
  let x = 0, y = 0, z = 0;
  for (const k of ks) (x += N[k * 3]), (y += N[k * 3 + 1]), (z += N[k * 3 + 2]);
  const l = Math.hypot(x, y, z) || 1;
  for (const k of ks) N.set([x / l, y / l, z / l], k * 3);
}

// ---- smaller pictures: the colours and the surface detail ----
const mat = gltf.materials[prim.material];
const picture = async (texIndex, quality) => {
  const img = gltf.images[gltf.textures[texIndex].source];
  return sharp(view(img.bufferView)).resize(1024, 1024).jpeg({ quality, mozjpeg: true }).toBuffer();
};
const colour = await picture(mat.pbrMetallicRoughness.baseColorTexture.index, 82);
const normalMap = mat.normalTexture ? await picture(mat.normalTexture.index, 90) : null;

// ---- write the GLB ----
const parts = [];
let length = 0;
const views = [];
const add = (buf, target) => {
  const pad = (4 - (length % 4)) % 4;
  if (pad) parts.push(Buffer.alloc(pad)), (length += pad);
  const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength);
  views.push({ buffer: 0, byteOffset: length, byteLength: b.length, ...(target ? { target } : {}) });
  parts.push(b);
  length += b.length;
  return views.length - 1;
};
const min = [0, 1, 2].map((a) => Math.min(...Array.from({ length: nv }, (_, k) => P[k * 3 + a])));
const max = [0, 1, 2].map((a) => Math.max(...Array.from({ length: nv }, (_, k) => P[k * 3 + a])));
const accessors = [
  { bufferView: add(I, 34963), componentType: I instanceof Uint16Array ? 5123 : 5125, count: I.length, type: 'SCALAR' },
  { bufferView: add(P, 34962), componentType: 5126, count: nv, type: 'VEC3', min, max },
  { bufferView: add(N, 34962), componentType: 5126, count: nv, type: 'VEC3' },
  { bufferView: add(T, 34962), componentType: 5126, count: nv, type: 'VEC2' },
];
const images = [{ bufferView: add(colour), mimeType: 'image/jpeg' }];
if (normalMap) images.push({ bufferView: add(normalMap), mimeType: 'image/jpeg' });
const out = {
  asset: { version: '2.0', generator: 'tours/koupup/models/make-tree.mjs' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: 'tree_gifts', mesh: 0 }],
  meshes: [{ primitives: [{ attributes: { POSITION: 1, NORMAL: 2, TEXCOORD_0: 3 }, indices: 0, material: 0 }] }],
  materials: [
    {
      name: 'tree_gifts',
      pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.85 },
      ...(normalMap ? { normalTexture: { index: 1 } } : {}),
    },
  ],
  textures: images.map((_, i) => ({ sampler: 0, source: i })),
  samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
  images,
  accessors,
  bufferViews: views,
  buffers: [{ byteLength: length }],
};
const binOut = Buffer.concat(parts, length);
let json = Buffer.from(JSON.stringify(out));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const head = Buffer.alloc(12);
head.writeUInt32LE(0x46546c67, 0);
head.writeUInt32LE(2, 4);
head.writeUInt32LE(12 + 8 + json.length + 8 + binOut.length, 8);
const chunk = (len, type) => {
  const b = Buffer.alloc(8);
  b.writeUInt32LE(len, 0);
  b.writeUInt32LE(type, 4);
  return b;
};
const dest = path.join(here, 'tree_gifts.glb');
fs.writeFileSync(dest, Buffer.concat([head, chunk(json.length, 0x4e4f534a), json, chunk(binOut.length, 0x004e4942), binOut]));
console.log(`${dest}: ${(I.length / 3) | 0} triangles (from ${idx0.length / 3}, ${idx.length / 3} kept as the tree, error ${err.toFixed(4)}), ${nv} corners, ${(fs.statSync(dest).size / 1e6).toFixed(2)} MB`);
