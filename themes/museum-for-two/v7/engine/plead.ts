/**
 * The entrance (owner, 2026-12-26): the one who invites stands at the museum's doors and answers every «No» with another pose,
 * the designer's own twelve, a little more desperate each time; and a leap for joy at the «Yes».
 */
import * as T from 'three';

/** Arms (raised, elbow; their left, then their right), the body to a side, the knees, the bow, the feet (left, right). */
type Pose = readonly [number, number, number, number, number, number, number, number, number];
const POSES: readonly Pose[] = [
  [0.19, 0.08, 0.18, 0.12, 0, 0, 0, 0, 0],
  [0.58, 1.56, 0.54, 1.57, -0.08, 0.12, 0, 0, 0],
  [0.22, 0.14, 1.13, 1.32, 0.24, 0.25, 0.08, 0, 0],
  [1.41, 0.45, 0.62, -1.59, -0.31, 0.19, 0, 0, 0.45],
  [0.34, -0.58, 0.36, -0.6, 0, 0.78, 0.64, 0, 0],
  [0.83, -1.94, 0.84, -1.92, 0.12, 0.14, 0, 0, 0],
  [2.23, 2.28, 0.16, 0.25, -0.1, 0.21, 0.18, 0, 0],
  [1.07, 1.08, 1.05, 1.12, 0.05, 0.3, -0.18, 0, 0],
  [0.28, 0.16, 0.23, 0.21, -0.21, 0.56, 0.63, 0, 0],
  [2.23, 2.2, 2.23, 2.2, 0.03, 0.37, 0.15, 0, 0],
  [0.35, 0.04, 1.74, 0.47, 0.29, 0.12, 0, 0.63, 0],
  [0.98, -1.89, 1.07, -1.94, -0.14, 0.18, 0.1, 0, 0],
  [0.16, 0.1, 0.11, 0.12, 0.1, 0.8, 0.64, 0, 0],
  // (13 is the joy.) Between friends: a finger to the temple, and hands on the hips.
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [2.3, 2.02, 0.16, 0.25, -0.1, 0.16, 0.05, 0, 0],
  [0.92, -1.72, 0.92, -1.72, 0.1, 0.12, 0, 0, 0],
];
const JOY: Pose = [2.16, 0.08, 2.16, 0.09, 0.03, 0.04, 0, 0, 0];

/** How they stand at one moment. */
export type Plea = {
  /** Upper arm from hanging, and the elbow; their left, their right. */
  arms: { L: [number, number]; R: [number, number] };
  lean: number;
  bow: number;
  knees: number;
  jump: number;
  feet: { L: number; R: number };
  head: { pitch: number; yaw: number; roll: number };
  /** The face: how fed up (0 to 1), the blink, how happy, the brows' start. */
  face: { fed: number; blink: number; happy: number; start: number };
};

const { PI, sin, cos, min, max, abs, exp } = Math;
const clamp = (v: number) => min(1, max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/**
 * Between friends (owner, 2027-01-02), one pose for each of their six «No»s: why not (both hands up), not even me (a hand to
 * the chest), think about it (a hand to the head), offended (hands on the hips), last chance (hands up), still here (worn out).
 */
const BETWEEN_FRIENDS = [1, 3, 14, 15, 9, 12] as const;

export class Plead {
  constructor(private friends = false) {}
  /** The pose of the `n`th «No». */
  private pose = (n: number) => (this.friends ? BETWEEN_FRIENDS[(n - 1) % BETWEEN_FRIENDS.length]! : ((n - 1) % 12) + 1);
  private taps = 0;
  private yes = false;
  private since = 100;
  private time = 0;
  private prev: Pose = POSES[0]!;
  private live: number[] = [...POSES[0]!];
  private to: Pose = POSES[0]!;
  private fed = { from: 0, to: 0, now: 0 };
  private tilt = { from: 0.09, to: 0.09, now: 0.09 };

  /** Another «No» (the `n`th), or the «Yes». From how they stand now, also when the taps come fast. */
  react(n: number | 'yes') {
    this.yes = n === 'yes';
    this.taps = n === 'yes' ? 0 : n;
    this.prev = [...this.live] as unknown as Pose;
    this.to = this.yes ? JOY : this.taps ? POSES[this.pose(this.taps)]! : POSES[0]!;
    this.fed.from = this.fed.now;
    this.fed.to = this.yes ? 0 : min(1, (this.taps / 12) ** 0.64);
    this.tilt.from = this.tilt.now;
    this.tilt.to = this.yes ? -0.07 : this.taps ? (this.taps % 2 ? -1 : 1) * (0.17 - 0.13 * this.fed.to) : 0.09;
    this.since = 0;
  }

  /** `reduced`: the pose they come to, at once and still. */
  at(dt: number, reduced: boolean): Plea {
    this.since += dt;
    this.time += dt;
    const t = reduced ? 10 : this.since;
    const time = reduced ? 0 : this.time;
    const i = this.yes ? 13 : this.taps ? this.pose(this.taps) : 0;
    const a = smooth((t - 0.085) / 0.39) + sin(clamp((t - 0.32) / 0.34) * PI) * 0.105;
    const wind = sin(clamp(t / 0.21) * PI);
    this.live = this.prev.map((v, j) => v + (this.to[j]! - v) * a);
    let [l, le, r, re, lean, knees, bow, fl, fr] = this.live as [number, number, number, number, number, number, number, number, number];
    const w = sin(time * 2.8);
    const beat = sin(clamp((t - 0.24) / 0.66) * PI);
    const u = clamp((t - 0.19) / 0.51);
    const hop = 4 * u * (1 - u);
    if (i === 2 || i === 10) re += beat * sin(t * 24) * 0.5;
    if (i === 6 || i === 9) lean += beat * sin(t * 24) * 0.11;
    if (i === 7 || i === 11) {
      fl += max(0, sin(t * 18)) * beat * 1.25;
      fr += max(0, -sin(t * 18)) * beat * 1.25;
    }
    if (i === 4 || i === 12) bow += 0.24 * beat;
    const jump = i === 13 ? 0.17 * hop : i === 7 ? 0.05 * hop : 0;
    if (i === 13) {
      fl += hop * 0.85;
      fr += hop * 0.5;
      lean += hop * 0.12;
    }
    [l, le, r, re, lean, knees] = [l + 0.028 * w, le + 0.04 * w, r + 0.02 * w, re - 0.04 * w, lean + 0.018 * w, knees + wind * 0.23 + 0.026 * (1 + w)];

    const b = smooth(t / 0.56);
    const kick = sin(min(1, t / 0.4) * PI);
    const f = (this.fed.now = this.fed.from + (this.fed.to - this.fed.from) * b);
    const tilt = (this.tilt.now = this.tilt.from + (this.tilt.to - this.tilt.from) * b);
    const blink = max(0, 1 - abs((time % 3.7) - 2.9) * 12, 1 - abs(t - 0.14) * 13);
    let yaw = 0.035 * cos(time * 1.6) + sin(t * 15) * exp(-t * 3.8) * (0.11 + 0.51 * f);
    let pitch = 0.01 + 0.061 * f - 0.2 * kick + (this.yes ? 0.19 * sin(12 * t) * exp(-2 * t) : 0);
    // From the fourth time on, a sideways glance and a sigh.
    const sigh = this.taps >= 4 ? sin(PI * min(1, t / 0.83)) ** 2 : 0;
    pitch -= sigh * (0.15 + 0.06 * f);
    yaw += sigh * (this.taps % 2 ? 0.24 : -0.24);
    return {
      arms: { L: [l, le], R: [r, re] },
      lean, bow, knees, jump,
      feet: { L: fl, R: fr },
      head: { pitch, yaw, roll: tilt + 0.012 * sin(time * 2) },
      // A friend is only ever joking: half as fed up, and it begins with a smile.
      face: this.friends ? { fed: CHEER.fed + 0.6 * f, blink, happy: this.yes ? 1 : 1 - 0.8 * f, start: max(CHEER.start, kick) } : { fed: f, blink, happy: this.yes ? b : 0, start: kick },
    };
  }
}

export const CHEER: Plea['face'] = { fed: -0.3, blink: 0, happy: 1, start: 0.1 };

/** Their brows, eyes and mouth, moved in the face itself (the designer's measures, metres). */
export class Face {
  private parts: { at: T.BufferAttribute; was: Float32Array; kind: 'brows' | 'eyes' | 'mouth' }[] = [];
  private last = '';
  private middle: number;
  private eyes: number;

  constructor(root: T.Object3D) {
    const eyes = new T.Box3();
    root.traverse((o) => {
      const mesh = o as T.Mesh;
      const kind = /gaze_7$/.test(o.name) ? 'brows' : /gaze_\d$/.test(o.name) ? 'eyes' : /smile_\d$/.test(o.name) ? 'mouth' : null;
      if (!mesh.isMesh || !kind) return;
      const at = mesh.geometry.getAttribute('position') as T.BufferAttribute;
      if (/gaze_1$/.test(o.name)) eyes.setFromBufferAttribute(at);
      this.parts.push({ at, was: Float32Array.from({ length: at.count * 3 }, (_, i) => at.getComponent(Math.floor(i / 3), i % 3)), kind });
    });
    const c = eyes.getCenter(new T.Vector3());
    [this.middle, this.eyes] = [c.x, c.y];
  }

  show({ fed: f, blink, happy, start }: Plea['face']) {
    const now = [f, blink, happy, start].map((n) => n.toFixed(3)).join();
    if (now === this.last) return;
    this.last = now;
    for (const { at, was, kind } of this.parts) {
      for (let i = 0; i < at.count; i++) {
        const [x, z] = [was[i * 3]!, was[i * 3 + 2]!];
        let y = was[i * 3 + 1]!;
        let out = 0;
        const s = abs(x - this.middle);
        if (kind === 'brows') y += (0.014 * f + 0.003 * happy) * min(1, max(-1, (s - 0.037) / 0.026)) - 0.006 * f + 0.009 * start;
        else if (kind === 'eyes') y = this.eyes + (y - this.eyes) * (1 - 0.34 * f) * (1 - 0.95 * blink);
        else {
          const w = clamp(s / 0.03);
          y += 0.004 * f - (0.02 * f - 0.004 * happy) * w * w;
          out = 0.003 * f * w;
        }
        at.setXYZ(i, x, y, z + out);
      }
      at.needsUpdate = true;
    }
  }
  /** Between friends: a smile, the brows up (as they were made they look stern). */
  cheer() {
    this.show(CHEER);
  }
  /** As it was made. */
  rest() {
    this.show({ fed: 0, blink: 0, happy: 0, start: 0 });
  }
}
