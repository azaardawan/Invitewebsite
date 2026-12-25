/**
 * The museum's models as they are downloaded: gzip, and most of them squeezed by `scripts/museum/squeeze.mjs` (only the
 * differences between neighbours are kept). Nothing is lost: `unpack` gives the same numbers back as a plain glTF file.
 */
import { gunzipSync } from 'three/addons/libs/fflate.module.js';

/** Where a list of numbers goes: its place in the file, how many, parts of each, bytes of each part, the step, and whether they are corners of triangles. */
type View = [at: number, count: number, parts: number, bytes: number, step: number, corners: 0 | 1];

/** Opens the gzip, beside the page's own work where the browser can (a server that already opened it sends the rest). */
export async function inflate(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
  if (typeof DecompressionStream !== 'undefined') {
    try {
      return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    } catch {
      // As before, below.
    }
  }
  return new Uint8Array(gunzipSync(data));
}

/** The glTF file (binary) of an opened model. */
export function unpack(data: Uint8Array<ArrayBuffer>): ArrayBuffer {
  const magic = String.fromCharCode(...data.subarray(0, 4));
  if (magic !== 'MFT1') return data.buffer.slice(data.byteOffset, data.byteOffset + data.length);
  const words = new DataView(data.buffer, data.byteOffset);
  let from = 8 + words.getUint32(4, true);
  const { size, views, gltf } = JSON.parse(new TextDecoder().decode(data.subarray(8, from))) as { size: number; views: View[]; gltf: unknown };
  let json = new TextEncoder().encode(JSON.stringify(gltf));
  const padded = new Uint8Array((json.length + 3) & ~3).fill(32);
  padded.set(json);
  json = padded;
  const start = 28 + json.length;
  const glb = new Uint8Array(start + size);
  const head = new DataView(glb.buffer);
  [0x46546c67, 2, glb.length, json.length, 0x4e4f534a].forEach((v, i) => head.setUint32(i * 4, v, true));
  glb.set(json, 20);
  head.setUint32(start - 8, size, true);
  head.setUint32(start - 4, 0x004e4942, true);

  for (const [at, count, parts, bytes, step, corners] of views) {
    const to = start + at;
    if (corners) {
      const third = count / 3;
      for (let i = 0, top = 0; i < count; i++) {
        const o = from + ((i / 3) | 0) + (i % 3) * third;
        const v = (top - (data[o]! | (data[o + count]! << 8) | (data[o + 2 * count]! << 16) | (data[o + 3 * count]! << 24))) >>> 0;
        if (v >= top) top = v + 1;
        for (let b = 0; b < bytes; b++) glb[to + i * step + b] = v >>> (8 * b);
      }
      from += count * 4;
      continue;
    }
    for (let k = 0; k < parts; k++, from += count * bytes) {
      for (let i = 0, last = 0; i < count; i++) {
        let z = 0;
        for (let b = 0; b < bytes; b++) z |= data[from + b * count + i]! << (8 * b);
        last = (last + ((z >>> 1) ^ -(z & 1))) | 0;
        for (let b = 0; b < bytes; b++) glb[to + i * step + k * bytes + b] = last >>> (8 * b);
      }
    }
  }
  return glb.buffer;
}
