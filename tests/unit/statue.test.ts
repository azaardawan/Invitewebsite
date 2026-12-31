import sharp from 'sharp';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { bleed, partOf, prepareStatue, REACH, STATUE_TRIANGLES } from '@/server/statue/prepare';
import { statueLook } from '@/lib/statue';
import { isValidStorageKey } from '@/server/storage';
import { mediaServedHere } from '@/server/storage/served-here';

const open = async (glb: Buffer) => (await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer, '')).scene;
const obj = (g: T.BufferGeometry, name: string, from = 0) => {
  const [p, i] = [g.getAttribute('position'), g.index!];
  let s = `o ${name}\nusemtl ${name}\n`;
  for (let k = 0; k < p.count; k++) s += `v ${p.getX(k)} ${p.getY(k)} ${p.getZ(k)}\n`;
  for (let k = 0; k < i.count; k += 3) s += `f ${i.getX(k) + 1 + from} ${i.getX(k + 1) + 1 + from} ${i.getX(k + 2) + 1 + from}\n`;
  return s;
};

describe('a customer’s own statue made ready (owner, 2026-12-31)', () => {
  it('stands on the ground in its middle, one tall, whatever its size and place; its parts named', async () => {
    const body = new T.CylinderGeometry(20, 30, 170, 24).translate(500, 300, -40);
    const eye = new T.SphereGeometry(4, 12, 8).translate(500, 370, -20);
    const made = await prepareStatue(Buffer.from(obj(body, 'Skin') + obj(eye, 'Left_Iris', body.getAttribute('position').count)), 'two.obj');
    const scene = await open(made.glb);
    const box = new T.Box3().setFromObject(scene, true);
    expect(box.min.y).toBeCloseTo(0, 4);
    expect(box.max.y).toBeCloseTo(1, 4);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 4);
    const names: string[] = [];
    scene.traverse((o) => (o as T.Mesh).isMesh && names.push(((o as T.Mesh).material as T.Material).name));
    expect(names.sort()).toEqual(['deep', 'skin']);
  });
  it('any pose stays in the circle: a wide one is made smaller, never past the plinth', async () => {
    const made = await prepareStatue(Buffer.from(obj(new T.BoxGeometry(300, 100, 60), 'stone')), 'lying.obj');
    const { min, max } = new T.Box3().setFromObject(await open(made.glb), true);
    expect(Math.hypot(max.x, max.z)).toBeCloseTo(REACH, 3);
    expect(max.y).toBeLessThan(1);
    expect(min.y).toBeCloseTo(0, 4);
  });
  it('is made light enough for a phone, and keeps its shape', async () => {
    const g = new T.SphereGeometry(1, 420, 300);
    const made = await prepareStatue(Buffer.from(obj(g, 'stone')), 'heavy.OBJ');
    expect(made.from).toBeGreaterThan(200_000);
    expect(made.triangles).toBeLessThanOrEqual(STATUE_TRIANGLES * 1.5);
    expect(made.glb.byteLength).toBeLessThan(4_000_000);
    const size = new T.Box3().setFromObject(await open(made.glb), true).getSize(new T.Vector3());
    expect(size.x).toBeCloseTo(2 * REACH, 2);
    expect(size.y).toBeCloseTo(2 * REACH, 2);
  });
  it('keeps the file’s own colours: its picture as a plain JPEG no page has to fetch, its tints and its materials’ colours', async () => {
    const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#c08040' } }).png().toBuffer();
    const [at, uv, tint] = [new Float32Array([0, 0, 0, 1, 0, 0, 0, 2, 0]), new Float32Array([0, 0, 1, 0, 0, 1]), new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1])].map((a) => Buffer.from(a.buffer));
    const pad = Buffer.alloc((4 - (png.length % 4)) % 4);
    const bin = Buffer.concat([at!, uv!, tint!, png, pad]);
    const json = Buffer.from(JSON.stringify({
      asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0, 1] }], nodes: [{ mesh: 0 }, { mesh: 1 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, material: 0 }] }, { primitives: [{ attributes: { POSITION: 0, COLOR_0: 2 }, material: 1 }] }],
      materials: [{ name: 'Dress', pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }, { name: 'Hair', pbrMetallicRoughness: { baseColorFactor: [0.5, 0.25, 0.1, 1] } }],
      textures: [{ source: 0 }], images: [{ bufferView: 3, mimeType: 'image/png' }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 2, 0] }, { bufferView: 1, componentType: 5126, count: 3, type: 'VEC2' }, { bufferView: 2, componentType: 5126, count: 3, type: 'VEC3' }],
      bufferViews: [[0, 36], [36, 24], [60, 36], [96, png.length]].map(([byteOffset, byteLength]) => ({ buffer: 0, byteOffset, byteLength })), buffers: [{ byteLength: bin.length }],
    }));
    const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
    const words = (...v: number[]) => Buffer.from(new Uint32Array(v).buffer);
    const file = Buffer.concat([words(0x46546c67, 2, 28 + text.length + bin.length, text.length, 0x4e4f534a), text, words(bin.length, 0x004e4942), bin]);
    const made = await prepareStatue(file, 'dressed.glb');
    expect(made.colours).toBe(true);
    const { scene, parser } = await new GLTFLoader().parseAsync(new Uint8Array(made.glb).buffer, '');
    const found = new Map<string, T.Mesh>();
    scene.traverse((o) => (o as T.Mesh).isMesh && found.set(((o as T.Mesh).material as T.Material).name, o as T.Mesh));
    const [cloth, hair] = [found.get('cloth')!, found.get('hair')!];
    // No glTF picture in it: older museums and the site's rules never have to load one.
    expect(parser.json.images).toBeUndefined();
    const jpeg = Buffer.from(await parser.getDependency('bufferView', (cloth.material as T.Material).userData.picture));
    const { data } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true });
    expect([...data.subarray(0, 3)].map((v, i) => Math.abs(v - [0xc0, 0x80, 0x40][i]!)).every((d) => d < 5)).toBe(true);
    expect(cloth.geometry.getAttribute('uv').count).toBe(3);
    expect((hair.material as T.MeshStandardMaterial).color.g).toBeCloseTo(0.25, 3);
    expect(hair.geometry.getAttribute('color')).toBeTruthy();
    expect((await prepareStatue(Buffer.from(obj(new T.BoxGeometry(1, 2, 1), 'stone')), 'plain.obj')).colours).toBe(false);
  });
  it('a picture’s black background never shows on the statue’s sides; black clothes stay black', () => {
    // A light square on black, in 40 x 40.
    const picture = () => Buffer.from(Array.from({ length: 1600 }, (_, i) => (i % 40 > 9 && i % 40 < 30 && i > 399 && i < 1200 ? [220, 200, 180] : [0, 0, 0])).flat());
    const inside = Array.from({ length: 40 }, () => [0.5, 0.5]).flat();
    const px = picture();
    expect(bleed(px, 40, 40, [new Float32Array([...inside, 0.22, 0.5])])).toBe(true);
    expect([...px.subarray(0, 3)]).toEqual([220, 200, 180]);
    // Half of the shape is on the black: that is its colour.
    const worn = picture();
    expect(bleed(worn, 40, 40, [new Float32Array([0.5, 0.5, 0.1, 0.1])])).toBe(false);
    expect(worn.equals(picture())).toBe(true);
  });
  it('says what is wrong with a file it can’t use', async () => {
    await expect(prepareStatue(Buffer.from('hello, not a model at all'), 'x.glb')).rejects.toMatchObject({ code: 'notModel' });
    await expect(prepareStatue(Buffer.from('v 0 0 0\n'), 'x.obj')).rejects.toMatchObject({ code: 'noShape' });
  });
  it('tells eyes, hair and clothes apart by name; anything else is skin', () => {
    expect(['Eyebrow', 'Eyelid', 'Beard_01', 'Red dress', 'tripo_node_7'].map(partOf)).toEqual(['deep', 'skin', 'hair', 'cloth', 'skin']);
  });
  it('is served by the site itself, and its size stays within the curtain', () => {
    const key = 'statues/00000000-0000-4000-8000-000000000000.glb';
    expect(isValidStorageKey(key)).toBe(true);
    expect(mediaServedHere(key, 's3')).toBe('model/gltf-binary');
    expect(statueLook.safeParse({ size: 1.2, turn: 90 }).success).toBe(true);
    expect(statueLook.safeParse({ size: 1.4, turn: 0 }).success).toBe(false);
  });
});
