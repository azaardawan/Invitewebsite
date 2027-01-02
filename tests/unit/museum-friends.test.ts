import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import type { ShakeKey } from '../../themes/museum-for-two/v7/engine/data';
import { Couple as Before } from '../../themes/museum-for-two/v6/engine/couple';
import { Couple } from '../../themes/museum-for-two/v7/engine/couple';
import { twoFriends } from '../../themes/museum-for-two/v7/engine/friends';
import { COPY } from '../../themes/museum-for-two/v7/copy';
import { FRIENDS_TEXTS, startOf, startsAnew, wordsFor } from '../../themes/museum-for-two/v7/friends-words';
import { TEXTS } from '../../themes/museum-for-two/v7/texts';
import { locales } from '@/i18n/config';
import { loadGestures, MEETING, type GestureKey } from '../../themes/museum-for-two/v7/engine/gestures';
import { loadShakes, SHAKING } from '../../themes/museum-for-two/v7/engine/shakes';
import { inflate, unpack } from '../../themes/museum-for-two/v7/engine/unpack';
import { guideFor } from '../../themes/museum-for-two/v7/friends-guide';
import { FRIENDS_DANCES, FRIENDS_GIFTS, FRIENDS_POSES, GIANTS, PAPERS, SHAKES, SHAPES, TITLES } from '../../themes/museum-for-two/v7/engine/data';
import { PICTURES } from '../../themes/museum-for-two/v7/pictures';
import { museumOf, roomPicture } from '../../themes/museum-for-two/v7/museum';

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

  for (const [a, b] of [['man', 'man'], ['woman', 'woman'], ['man', 'woman'], ['woman', 'man']] as const)
    it(`a ${a} and a ${b}: their hands meet between them, their feet stay on the floor`, async () => {
      const model = await load();
      const { pair, couple, dispose } = twoFriends(model.scene, model.animations[0]!, museum({ mode: 'friends', personA: a, personB: b }).friends!);
      couple.gestures = await loadGestures();
      const stand = (x: number) => ({ at: new T.Vector3(x, 0, 0), heading: 0, time: 0, gait: 0 });
      couple.two = { man: stand(-MEETING), woman: stand(MEETING) };
      const [left, right] = pair.children as [T.Object3D, T.Object3D];
      const doing = (key: GestureKey, t: number, w: number) => {
        couple.gesture = { man: { key, t, w }, woman: { key, t, w } };
        couple.pose(0, 1);
        pair.updateMatrixWorld(true);
        for (const top of [left, right]) for (const k of ['FootL', 'FootR']) expect(joint(top, k).y).toBeLessThan(0.2);
        return joint(left, 'HandL').distanceTo(joint(right, 'HandR'));
      };
      for (const [key, t] of [['Low-Five-Salute', 0.9], ['High-Five', 1.1], ['Secret-Handshake', 0.72], ['Secret-Handshake', 1.6], ['Secret-Handshake', 2.32]] as const) expect(doing(key, t, 1)).toBeLessThan(0.07);
      expect(doing('Double-Shake', 0.9, 1)).toBeLessThan(0.18);
      // Coming into it and out of it, too.
      for (const w of [0.2, 0.5, 0.8]) doing('Low-Five-Salute', 0, w);
      dispose();
    });

  for (const [a, b] of [['man', 'man'], ['woman', 'woman'], ['man', 'woman'], ['woman', 'man']] as const)
    it(`a ${a} and a ${b}: each of the owner’s three handshakes meets hand to hand, turns all the way round, and lands`, async () => {
      const model = await load();
      const { pair, couple, dispose } = twoFriends(model.scene, model.animations[0]!, museum({ mode: 'friends', personA: a, personB: b }).friends!);
      couple.shakes = await loadShakes();
      const stand = (x: number) => ({ at: new T.Vector3(x, 0, 0), heading: 0, time: 0, gait: 0 });
      couple.two = { man: stand(-SHAKING), woman: stand(SHAKING) };
      const [left, right] = pair.children as [T.Object3D, T.Object3D];
      const palm = (top: T.Object3D, name: string) => {
        let found: T.Object3D | null = null;
        top.traverse((o) => void (!found && (o as T.Bone).isBone && o.name.replace(/_\d+$/, '') === name && (found = o)));
        return found!.localToWorld(new T.Vector3(0, 0.1, 0));
      };
      const at = (key: ShakeKey, t: number) => {
        couple.gesture = { man: { key, t, w: 1 }, woman: { key, t, w: 1 } };
        couple.pose(0, 1);
        pair.updateMatrixWorld(true);
        return palm(left, 'HandL').distanceTo(palm(right, 'HandR'));
      };
      for (const [key, t] of [['spark', 0.7], ['spark', 1.1], ['spark', 2.05], ['switchback', 0.55], ['switchback', 1.2], ['switchback', 1.95], ['orbit', 0.7], ['orbit', 2.8]] as const) expect(at(key, t)).toBeLessThan(0.075);
      // The jump: off the floor, and down on it again.
      at('orbit', 2.8);
      expect(Math.min(joint(left, 'FootL').y, joint(right, 'FootR').y)).toBeGreaterThan(0.15);
      at('orbit', 3.7);
      for (const top of [left, right]) expect(joint(top, 'FootL').y).toBeLessThan(0.16);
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

describe('the words between friends', () => {
  it('leave a couple’s as they are, in every language', () => {
    for (const l of locales) expect(wordsFor(l, false)).toBe(COPY[l]);
  });
  it('have the owner’s six answers to «No», and a start of their own for the ticket', () => {
    expect(wordsFor('ar', true).pleas).toEqual(['ليش عاد؟', 'حتى آني؟', 'فكّر بيها', 'تره أزعل', 'آخر فرصة', 'بعدك هنا؟']);
    for (const l of locales) expect(wordsFor(l, true).pleas).toHaveLength(6);
    expect(startOf('line', true)!.ar).toBe('ندخل لو نضل عالباب؟');
  });
  it('change with the customer’s choice only where nothing was written by them', () => {
    for (const l of locales) {
      const [couple, friends] = [startOf('line', false)![l], startOf('line', true)![l]];
      expect(startsAnew(() => couple, true)).toEqual([['line', friends]]);
      expect(startsAnew(() => friends, false)).toEqual([['line', couple]]);
    }
    expect(startsAnew(() => 'تعال وياي', true)).toEqual([]);
  });
  it('fit where they are written', () => {
    for (const [key, text] of Object.entries(FRIENDS_TEXTS)) for (const l of locales) expect(text[l].length).toBeLessThanOrEqual(TEXTS.find((t) => t.key === key)!.max);
  });
});

describe('what two friends choose', () => {
  const friends = (words: Record<string, string> = {}) => museum({ mode: 'friends', ...words });
  it('starts with the first of each, and keeps what was chosen', () => {
    expect(friends().friends).toMatchObject({ giant: GIANTS[0], shape: SHAPES[0], paper: PAPERS[0], title: 'life', shake: 'spark' });
    expect(friends({ giant: 'penguin', shape: 'infinity', paper: 'classic', title: 'crime', shake: 'orbit' }).friends).toMatchObject({ giant: 'penguin', shape: 'infinity', paper: 'classic', title: 'crime', shake: 'orbit' });
    // A couple's own choices aren't theirs.
    expect(FRIENDS_DANCES).toContain(friends({ dance: 'waltz' }).dance);
    expect(FRIENDS_GIFTS).toContain(friends({ gift: 'globe' }).gift);
  });
  it('has a picture of every room, whatever they chose (the form, and a phone without 3D)', () => {
    for (const [key, all] of [['pose', FRIENDS_POSES], ['giant', GIANTS], ['shape', SHAPES], ['paper', PAPERS], ['dance', FRIENDS_DANCES], ['gift', FRIENDS_GIFTS]] as const)
      for (const choice of all)
        for (let room = 1; room <= 14; room++) {
          const m = friends({ [key]: choice });
          expect(PICTURES, `${choice}, room ${room}`).toHaveProperty([roomPicture(room, m, m.gift ?? FRIENDS_GIFTS[0]!).key]);
        }
  });
  it('never says a couple’s ready words, and keeps what the customer wrote', () => {
    for (const l of locales) {
      const couple = Object.fromEntries(Object.keys(FRIENDS_TEXTS).map((k) => [k, startOf(k, false)?.[l] ?? '']));
      const m = friends(couple);
      for (const k of ['joke', 'closing', 'glow', 'line'] as const) expect(m[k]).toBe(FRIENDS_TEXTS[k]![l]);
      expect(museum(couple).closing).toBe(couple.closing);
    }
    expect(friends({ closing: 'باچر نلتقي' }).closing).toBe('باچر نلتقي');
  });
  it('is named in every language', () => {
    for (const l of locales) {
      const copy = guideFor(l, true);
      for (const [names, keys] of [[copy.shakes, SHAKES], [copy.giants, GIANTS], [copy.shapes, SHAPES], [copy.papers, PAPERS], [copy.titles, TITLES]] as const) for (const k of keys) expect((names as Record<string, string>)[k]).toBeTruthy();
    }
  });
});
