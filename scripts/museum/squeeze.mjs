/**
 * Makes the museum's models about half as big to download, without losing anything that is seen (owner, 2026-12-25: less waiting between rooms):
 * the corners and triangles of a room are put in an order where each is close to the one before, and only the
 * differences are stored, byte by byte, then gzip. `engine/unpack.ts` makes the same glTF file of it again.
 *
 *   node scripts/museum/squeeze.mjs <file.glb> [<file.glb> ...]      after pack.py; one already done is left alone
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { MeshoptEncoder } from 'meshoptimizer';

const PARTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const OF = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array };

function squeeze(file) {
  const glb = file[0] === 0x1f ? gunzipSync(file) : file;
  if (glb.toString('latin1', 0, 4) === 'MFT1') return null;
  const size = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.toString('utf8', 20, 20 + size));
  const bin = glb.subarray(28 + size);
  const place = (i) => {
    const a = gltf.accessors[i];
    const v = gltf.bufferViews[a.bufferView];
    const [parts, bytes] = [PARTS[a.type], BYTES[a.componentType]];
    if (a.sparse) throw new Error('sparse accessors are not known here');
    return { at: (v.byteOffset ?? 0) + (a.byteOffset ?? 0), count: a.count, parts, bytes, step: v.byteStride ?? parts * bytes };
  };
  const read = ({ at, count, parts, bytes, step }) => {
    const out = new Uint8Array(count * parts * bytes);
    for (let i = 0; i < count; i++) out.set(bin.subarray(at + i * step, at + i * step + parts * bytes), i * parts * bytes);
    return new OF[bytes](out.buffer);
  };
  const primitives = gltf.meshes.flatMap((m) => m.primitives);
  const corners = (p) => [...Object.values(p.attributes), ...(p.targets ?? []).flatMap((t) => Object.values(t))];
  const uses = new Map();
  for (const p of primitives) for (const i of [p.indices, ...corners(p)]) uses.set(i, (uses.get(i) ?? 0) + 1);

  const views = [];
  const streams = [];
  const done = new Set();
  const numbers = (i, order) => {
    done.add(i);
    const p = place(i);
    const from = read(p);
    const to = new OF[p.bytes](from.length);
    for (let c = 0; c < p.count; c++) for (let k = 0; k < p.parts; k++) to[(order ? order[c] : c) * p.parts + k] = from[c * p.parts + k];
    const out = new Uint8Array(from.length * p.bytes);
    const shift = 32 - p.bytes * 8;
    for (let k = 0, o = 0; k < p.parts; k++, o += p.count * p.bytes) {
      for (let c = 0, last = 0; c < p.count; c++) {
        const d = ((to[c * p.parts + k] - last) << shift) >> shift;
        last = to[c * p.parts + k];
        const z = (d << 1) ^ (d >> 31);
        for (let b = 0; b < p.bytes; b++) out[o + b * p.count + c] = z >>> (8 * b);
      }
    }
    views.push([p.at, p.count, p.parts, p.bytes, p.step, 0]);
    streams.push(out);
  };
  for (const p of primitives) {
    let order = null;
    if (p.indices !== undefined && !done.has(p.indices)) {
      done.add(p.indices);
      const where = place(p.indices);
      const index = Uint32Array.from(read(where));
      // Skinned bodies keep their order (parts of them are found by it), and what two pieces share.
      const own = !gltf.skins && [p.indices, ...corners(p)].every((i) => uses.get(i) === 1) && (p.mode ?? 4) === 4;
      if (own) {
        const [remap, used] = MeshoptEncoder.reorderMesh(index, true, true);
        if (used !== gltf.accessors[p.attributes.POSITION].count) throw new Error('a corner is in no triangle');
        order = remap;
      }
      const n = index.length;
      const out = new Uint8Array(n * 4);
      if (n % 3) throw new Error('not triangles');
      for (let i = 0, top = 0; i < n; i++) {
        const d = (top - index[i]) >>> 0;
        if (index[i] >= top) top = index[i] + 1;
        const to = ((i / 3) | 0) + (i % 3) * (n / 3);
        for (let b = 0; b < 4; b++) out[to + b * n] = d >>> (8 * b);
      }
      views.push([where.at, n, 1, where.bytes, where.step, 1]);
      streams.push(out);
    }
    for (const i of corners(p)) if (!done.has(i)) numbers(i, order);
  }
  // The skeletons and the clips as they are. What nothing in the file uses isn't stored (it opens as zeros).
  for (const s of gltf.skins ?? []) if (s.inverseBindMatrices !== undefined && !done.has(s.inverseBindMatrices)) numbers(s.inverseBindMatrices, null);
  for (const a of gltf.animations ?? []) for (const s of a.samplers) for (const i of [s.input, s.output]) if (!done.has(i)) numbers(i, null);
  const head = Buffer.from(JSON.stringify({ size: bin.length, views, gltf }));
  const start = Buffer.alloc(8);
  start.write('MFT1', 'latin1');
  start.writeUInt32LE(head.length, 4);
  const packed = gzipSync(Buffer.concat([start, head, ...streams]), { level: 9 });
  packed[9] = 255; // The same file whatever computer packs it.
  return packed;
}

await MeshoptEncoder.ready;
for (const path of process.argv.slice(2)) {
  const file = readFileSync(path);
  const small = squeeze(file);
  const better = small && small.length < file.length;
  if (better) writeFileSync(path, small);
  console.log(path, better ? `${file.length >> 10} -> ${small.length >> 10} KB` : 'left as it is');
}
