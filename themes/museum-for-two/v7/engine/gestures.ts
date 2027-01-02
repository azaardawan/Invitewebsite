/**
 * What two friends do together (owner's own movements, 2027-01-02, `gestures.json` from scripts/museum/gestures.py): each was made
 * for the man on the left and the woman on the right, half a metre from the middle; anyone else's is its mirror, so their
 * hands meet between them whoever they are.
 */
import * as T from 'three';
import { across } from './twin';

export type GestureKey = 'High-Five' | 'Secret-Handshake' | 'Superheroes' | 'Wave' | 'Laugh' | 'Low-Five-Salute' | 'Double-Shake';
type Turns = Record<string, number[]>;
export type Gestures = Record<GestureKey, Record<'man' | 'woman', Turns>>;

/** Seconds of each; samples a second. */
export const LASTS = 3;
const RATE = 15;
/** How far each stands from the middle of the two while their hands meet (metres). */
export const MEETING = 0.565;

export const loadGestures = (): Promise<Gestures> => import('./gestures.json').then((m) => (m.default ?? m) as unknown as Gestures);

/** How every joint is turned `t` seconds in, for that character (`twin`: on the other side). */
export function turnsAt(all: Gestures, key: GestureKey, is: 'man' | 'woman', twin: boolean, t: number): Map<string, T.Quaternion> {
  const at = Math.min(LASTS, Math.max(0, t)) * RATE;
  return new Map(
    Object.entries(all[key][is]).map(([name, v]) => {
      const n = v.length / 4;
      const i = Math.min(n - 1, Math.floor(at));
      const read = (k: number) => new T.Quaternion().fromArray(v, Math.min(n - 1, k) * 4).normalize();
      const q = read(i).slerp(read(i + 1), at - Math.floor(at));
      if (twin) q.set(q.x, -q.y, -q.z, q.w);
      return [twin ? across(name) : name, q];
    }),
  );
}
