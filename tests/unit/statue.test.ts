import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { partOf, prepareStatue, REACH, STATUE_TRIANGLES } from '@/server/statue/prepare';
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
