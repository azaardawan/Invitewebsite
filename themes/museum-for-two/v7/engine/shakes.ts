/**
 * The three handshakes two friends may greet each other with in room 1 (owner's own movements, 2027-01-02, `shakes.json` from
 * scripts/museum/shakes.py). As with `gestures.ts`, each was made for the man on the left and the woman on the right; anyone
 * else's is its mirror. These also curl the hand between them, turn them all the way round and lift them off the floor.
 */
import * as T from 'three';
import type { ShakeKey } from './data';
import { across } from './twin';

type Turns = Record<string, number[]>;
type Is = 'man' | 'woman';
export type Shakes = { clips: Record<ShakeKey, Record<Is, Turns> & { up: number[]; curl: number[] }>; curls: Record<Is, { hand: Float32Array; nails: Float32Array }> };

/** Seconds of each (the last quarter of a second they only stand); samples a second. */
export const SHAKE_LASTS = 3.75;
const RATE = 30;
/** How far each stands from the middle of the two (metres). */
export const SHAKING = 0.54;

const read = (packed: string, step: number) => Float32Array.from(atob(packed), (c) => ((c.charCodeAt(0) << 24) >> 24) * step);
export async function loadShakes(): Promise<Shakes> {
  const m = await import('./shakes.json');
  const { clips, curls, step } = (m.default ?? m) as unknown as { clips: Record<string, Shakes['clips'][ShakeKey]>; curls: Record<Is, { hand: string; nails: string }>; step: number };
  const hands = (is: Is) => ({ hand: read(curls[is].hand, step), nails: read(curls[is].nails, step) });
  return { clips: { spark: clips.Spark!, switchback: clips.Switchback!, orbit: clips.Orbit! }, curls: { man: hands('man'), woman: hands('woman') } };
}

/** `t` seconds in: every joint's turn for that character (`twin`: on the other side), metres off the floor, the curl of the hand (0 to 1). */
export function shakeAt(all: Shakes, key: ShakeKey, is: Is, twin: boolean, t: number) {
  const clip = all.clips[key];
  const at = Math.min(SHAKE_LASTS, Math.max(0, t)) * RATE;
  const [i, part] = [Math.floor(at), at - Math.floor(at)];
  const number = (v: number[]) => v[i]! + (v[Math.min(v.length - 1, i + 1)]! - v[i]!) * part;
  const turns = new Map(
    Object.entries(clip[is]).map(([name, v]) => {
      const turn = (k: number) => new T.Quaternion().fromArray(v, Math.min(v.length / 4 - 1, k) * 4).normalize();
      const q = turn(i).slerp(turn(i + 1), part);
      if (twin) q.set(q.x, -q.y, -q.z, q.w);
      return [twin ? across(name) : name, q] as const;
    }),
  );
  return { turns, up: number(clip.up) / 1000, curl: number(clip.curl) / 100 };
}

/**
 * Made for a man and a woman, their hands pass each other a few centimetres to the side and clasp palm to palm. Two of the same
 * are each other's mirror and would meet fingertip in fingertip, so their hands are moved that much apart then: [seconds, metres]…
 */
const SLIPS: Record<ShakeKey, [number, number][]> = {
  spark: [[0.22, 0], [0.34, 0.05], [1.2, 0.05], [1.45, 0], [2.32, 0], [2.42, 0.06], [2.6, 0.06], [2.72, 0], [3.15, 0], [3.25, 0.06], [3.5, 0.06], [3.6, 0]],
  switchback: [[0.18, 0], [0.28, 0.05], [0.4, 0.05], [0.5, 0]],
  orbit: [[0.18, 0], [0.3, 0.05], [1, 0.05], [1.12, 0], [2.3, 0], [2.38, 0.05], [2.6, 0.05], [2.7, 0], [2.95, 0], [3.05, 0.05], [3.4, 0.05], [3.5, 0]],
};
export function slipAt(key: ShakeKey, t: number) {
  const at = SLIPS[key];
  const i = at.findIndex(([s]) => s > t);
  if (i < 1) return 0;
  const [[s, a], [e, b]] = [at[i - 1]!, at[i]!];
  return a + (b - a) * ((t - s) / (e - s));
}
