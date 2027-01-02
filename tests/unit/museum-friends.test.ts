import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { Couple as Before } from '../../themes/museum-for-two/v6/engine/couple';
import { Couple } from '../../themes/museum-for-two/v7/engine/couple';
import { twoFriends } from '../../themes/museum-for-two/v7/engine/friends';
import { inflate, unpack } from '../../themes/museum-for-two/v7/engine/unpack';
import { museumOf } from '../../themes/museum-for-two/v7/museum';

const load = async () => new GLTFLoader().parseAsync(unpack(await inflate(new Uint8Array(readFileSync('themes/museum-for-two/v7/assets/models/cast/Bahjaaa_Hands.glb')))), '');
const museum = (words: Record<string, string>) => museumOf((k) => words[k] ?? '', { you: 'Aram', guest: 'Sara' }, '', 'ltr');
const joint = (top: T.Object3D, name: string) => {
  let found: T.Object3D | null = null;
  top.traverse((o) => {
    if (!found && (o as T.Bone).isBone && o.name.replace(/_\d+$/, '') === name) found = o;
  });
  return found!.getWorldPosition(new T.Vector3());
};

describe('two friends in the museum', () => {
  it('is a couple unless the customer chose friends', () => {
    expect(museum({}).friends).toBeNull();
    expect(museum({ mode: 'couples', personA: 'man', personB: 'man' }).friends).toBeNull();
    expect(museum({ mode: 'friends' }).friends).toMatchObject({ you: { is: 'man' }, guest: { is: 'woman' } });
  });

  for (const [a, b] of [['man', 'man'], ['woman', 'woman'], ['man', 'woman'], ['woman', 'man']] as const)
    it(`a ${a} and a ${b} walk side by side, upright, their hands their own`, async () => {
      const model = await load();
      const of = museum({ mode: 'friends', personA: a, personB: b, hairManA: 'curly', hairWomanB: 'scarf', wearB: 'kurdish' }).friends!;
      expect([of.you.is, of.guest.is]).toEqual([a, b]);
      const { pair, couple, dispose } = twoFriends(model.scene, model.animations[0]!, of);
      for (const t of [0, 0.35, 0.9]) {
        couple.pose(t, 1);
        pair.updateMatrixWorld(true);
        const [left, right] = pair.children as [T.Object3D, T.Object3D];
        const [l, r] = [joint(left, 'Head'), joint(right, 'Head')];
        expect(l.x).toBeLessThan(-0.25);
        expect(r.x).toBeGreaterThan(0.25);
        for (const [top, who] of [[left, a], [right, b]] as const) {
          const head = joint(top, 'Head').y;
          expect(head).toBeGreaterThan(who === 'man' ? 1.55 : 1.4);
          expect(Math.min(joint(top, 'FootL').y, joint(top, 'FootR').y)).toBeLessThan(0.16);
        }
        // Between them, two hands that don't touch.
        expect(joint(left, 'HandL').distanceTo(joint(right, 'HandR'))).toBeGreaterThan(0.1);
      }
      dispose();
    });

  it('leaves a couple exactly as it was', async () => {
    const [x, y] = [await load(), await load()];
    const [before, now] = [new Before(x.scene, x.animations[0]!), new Couple(y.scene, y.animations[0]!)];
    for (const c of [before, now]) c.seat = 0;
    for (const [t, gait, seat] of [[0.2, 1, 0], [0, 0, 0], [0, 0, 1]] as const) {
      const [p, q] = [[before, x.scene], [now, y.scene]].map(([c, s]) => {
        (c as Couple).seat = seat;
        (c as Couple).pose(t, gait);
        (s as T.Object3D).updateMatrixWorld(true);
        const out: number[] = [];
        (s as T.Object3D).traverse((o) => void ((o as T.Bone).isBone && out.push(...o.matrixWorld.elements)));
        return out;
      }) as [number[], number[]];
      expect(Math.max(...p.map((v, i) => Math.abs(v - q[i]!)))).toBeLessThan(1e-6);
    }
  });
});
