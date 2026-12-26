import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { across, arrival, DOOR, JOINS, onward, past, through } from '../../themes/museum-for-two/v1/engine/join';
import { arrange, Roam, WALKS } from '../../themes/museum-for-two/v1/engine/roam';
import { inflate, unpack } from '../../themes/museum-for-two/v1/engine/unpack';

const canvas = { width: 1, height: 1 } as HTMLCanvasElement;
const DT = 1 / 30;
const ROOMS = Array.from({ length: 13 }, (_, i) => i + 1);

async function roomOf(id: number) {
  const file = await inflate(new Uint8Array(readFileSync(`themes/museum-for-two/v1/assets/models/rooms/${id === 12 ? '12-govend' : String(id).padStart(2, '0')}.glb`)));
  const { scene } = await new GLTFLoader().parseAsync(unpack(file), '');
  arrange(scene, WALKS[id]!);
  return scene;
}

describe('Museum for Two: from one room into the next (owner, 2026-12-26)', () => {
  beforeAll(() => {
    (globalThis as { self?: unknown }).self ??= globalThis;
  });

  it('every room but the last has its doorway', () => {
    expect(Object.keys(JOINS).map(Number)).toEqual(ROOMS);
  });

  it.each(ROOMS)('after room %i: the two sides of the doorway are one place', (n) => {
    const { out, into } = JOINS[n]!;
    const to = across(n);
    const p = new T.Vector3(out.at[0], out.y ?? 0, out.at[1]).applyMatrix4(to);
    expect(p.x).toBeCloseTo(into.at[0]);
    expect(p.y).toBeCloseTo(into.y ?? 0);
    expect(p.z).toBeCloseTo(into.at[1]);
    // Walked straight on: a step past it in the one is a step past it in the other.
    const step = new T.Vector3(out.at[0] + Math.sin(out.turn), out.y ?? 0, out.at[1] + Math.cos(out.turn)).applyMatrix4(to);
    expect(past(into, step.x, step.z)).toBeCloseTo(1);
    // They stop in the next room, not in its doorway.
    const [x, z] = arrival(n, WALKS[n + 1]!);
    expect(past(into, x, z)).toBeGreaterThan(1);
  });

  it.each(ROOMS)('after room %i: from the way on through the doorway into the next room, every step a step', async (n) => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(n), pair, onward(WALKS[n]!, n), canvas);
    roam.open = true;
    const { out, into } = JOINS[n]!;
    const way = WALKS[n]!.beyond!.way;
    const [x, z] = way[way.length - 1]!;
    roam.stand(x, z, Math.atan2(out.at[0] - x, out.at[1] - z));
    roam.follow(through(n));
    let last = pair.position.clone();
    let jump = 0;
    let wide = 0;
    let steps = 0;
    const walk = (r: Roam, seam: typeof out) => {
      r.step(DT, false);
      const p = pair.position;
      jump = Math.max(jump, Math.hypot(p.x - last.x, p.z - last.z));
      last = p.clone();
      // Through the opening, not through its wall.
      const by = past(seam, p.x, p.z);
      if (Math.abs(by) < DOOR.deep) wide = Math.max(wide, Math.abs(Math.hypot(p.x - seam.at[0], p.z - seam.at[1])));
    };
    last.set(roam.place.x, 0, roam.place.z);
    while (past(out, roam.place.x, roam.place.z) <= 0 || Math.hypot(roam.place.x - out.at[0], roam.place.z - out.at[1]) > 1.1) {
      walk(roam, out);
      expect(++steps, 'never through').toBeLessThan(400);
    }
    const to = across(n);
    const before = new T.Vector3(roam.place.x, 0, roam.place.z).applyMatrix4(to);
    const next = new Roam(await roomOf(n + 1), pair, WALKS[n + 1]!, canvas);
    next.take(roam, to);
    expect(next.place.x).toBeCloseTo(before.x);
    expect(next.place.z).toBeCloseTo(before.z);
    last.set(before.x, 0, before.z);
    const end = arrival(n, WALKS[n + 1]!);
    next.follow([end]);
    for (steps = 0; Math.hypot(next.place.x - end[0], next.place.z - end[1]) > 0.12; steps++) {
      walk(next, into);
      expect(steps, 'never there').toBeLessThan(400);
    }
    expect(jump).toBeLessThan(0.06);
    expect(wide).toBeLessThan(DOOR.half / 2);
  }, 30_000);
});
