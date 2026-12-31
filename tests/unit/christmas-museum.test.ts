import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { manifestSchema } from '@/theme-sdk/manifest';
import { COPY } from '../../themes/christmas-museum/v4/copy';
import { Christmas, PRESENTS, TREES } from '../../themes/christmas-museum/v4/engine/christmas';
import { arrange, Roam, WALKS } from '../../themes/christmas-museum/v4/engine/roam';
import { inflate, unpack } from '../../themes/christmas-museum/v4/engine/unpack';
import { GUIDE_COPY } from '../../themes/christmas-museum/v4/guide-copy';
import manifest from '../../themes/christmas-museum/v4/manifest';
import { museumOf } from '../../themes/christmas-museum/v4/museum';

const written: string[] = [];
/** A canvas that only remembers what is written on it. */
const canvas = () => ({ width: 1, height: 1, getContext: () => new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'fillText' ? (t: string) => written.push(t) : () => ({ addColorStop() {} })), set: () => true }) }) as unknown as HTMLCanvasElement;

/** The garden with its trees and presents, as the stage builds it. */
async function garden() {
  const file = await inflate(new Uint8Array(readFileSync('themes/christmas-museum/v4/assets/models/rooms/11.glb')));
  const { scene } = await new GLTFLoader().parseAsync(unpack(file), '');
  arrange(scene, WALKS[11]!);
  const trees = new Christmas(['Aram', 'نور']);
  scene.add(trees.group);
  return { room: scene, trees };
}

describe('the Christmas edition of the museum', () => {
  beforeAll(() => void vi.stubGlobal('document', { createElement: canvas }));
  afterAll(() => void vi.unstubAllGlobals());

  it('starts in the sweater and the evening dress, not the Kurdish clothes (owner, 2026-12-28)', () => {
    expect(museumOf(() => '', { you: 'Aram', guest: 'Noor' }, '', 'ltr').outfits).toEqual({ man: 'classic', woman: 'classic' });
  });

  it('is a design of its own, written in full in the four languages', () => {
    expect(manifestSchema.safeParse(manifest).success).toBe(true);
    expect([manifest.key, manifest.version]).toEqual(['christmas-museum', 4]);
    const shape = (v: unknown): unknown => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);
    for (const all of [COPY, GUIDE_COPY] as Record<string, unknown>[]) for (const l of ['ar', 'ckb', 'bdn']) expect(shape(all[l]), l).toEqual(shape(all.en));
  });

  it('each present has a name; the trees light from the foot up, one after the other, their stars last', async () => {
    const { trees } = await garden();
    expect(written).toEqual(expect.arrayContaining(['Aram', 'نور']));
    const chains = (trees.group.children.filter((o) => o.type === 'Group').flatMap((o) => o.children) as T.Points[]).filter((o) => o.isPoints);
    const lit = () => chains.map((c) => c.geometry.drawRange.count);
    const all = chains[0]!.geometry.getAttribute('position').count;
    expect(lit()).toEqual([0, 0]);
    trees.light(0.4);
    const [left, right] = lit();
    expect(left).toBeGreaterThan(right!);
    expect(left).toBeLessThan(all - 1);
    trees.light(1);
    expect(lit()).toEqual([all, all]);
  });

  it('they walk between the presents and the trees, led any way, and reach every place', async () => {
    const pair = new T.Group();
    const { room } = await garden();
    const roam = new Roam(room, pair, WALKS[11]!, canvas());
    const run = (seconds: number, until: () => boolean = () => false) => {
      for (let t = 0; t < seconds; t += 1 / 30) {
        roam.step(1 / 30, false);
        const { x, z } = pair.position;
        for (const s of [-1, 1]) {
          expect(Math.hypot(x - s * TREES.x, z - TREES.z), `${x}, ${z}: a tree`).toBeGreaterThan(0.75);
          expect(Math.hypot(x - s * PRESENTS.x, z - PRESENTS.z), `${x}, ${z}: a present`).toBeGreaterThan(0.45);
        }
        if (until()) return true;
      }
      return false;
    };
    for (const spot of ['exhibit', 'hug', 'stamp']) {
      let there = false;
      roam.aim(spot, () => (there = true));
      roam.goTo(false);
      expect(run(20, () => there), spot).toBe(true);
    }
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(1.5);
    }
  }, 30_000);
});
