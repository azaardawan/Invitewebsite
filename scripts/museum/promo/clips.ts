/** The promo's shots: what happens when, and where the camera is. Seconds from the clip's first picture (a second of handle at each end). */
import { facade } from './facade';
import { keepsakes } from './keepsakes';
import { ease, mix, soft, way, type Cam, type Set, type V3 } from './stage';

export type Clip = {
  seconds: number;
  room: number;
  /** The customer's photo is on the wall. */
  photo?: boolean;
  /** What this clip's order has otherwise. */
  order?: Record<string, string>;
  /** Before the first picture. */
  ready?: (set: Set) => Promise<void> | void;
  /** At a moment. */
  at?: readonly (readonly [number, (set: Set) => void])[];
  cam: (t: number, set: Set) => Cam | null;
  /** The ticket over the picture (ticket.tsx): what is tapped when. */
  ticket?: readonly (readonly [number, 'no' | 'yes'])[];
};

/** The camera before the doors: a level lens as in the painting, its frame moved up or down (`shift`, shares of its height). */
const doors = (z: number, x: number, y: number, fov: number, shift: number): Cam => ({ from: [x, y, z], to: [x * 0.4, y, 0], fov, shift });

/** Where the camera that comes after them is. */
let behind: { x: number; z: number } | null = null;
/** The gift is in her hands. */
let held = false;
let show: ((s: number, fov: number) => void) | null = null;
const before = async (set: Set) => {
  set.stage.scene.add(await facade());
  set.shade(0.95);
};

/** A dance in its own hall, the camera round the two of them. */
/** `wide`: how far to each side (radians); `far`: from how far. */
const dance = (order: Record<string, string>, wide = 1.42, far = 4.2): Clip => ({
  seconds: 8,
  room: 12,
  order,
  ready: async (set) => {
    void set.stage.glide('performance', 0);
    await set.run(null, 30, () => set.stage.couple.dance?.at.t > 0.005);
  },
  cam: (t) => {
    const a = mix(-wide, wide, mix(t / 8, soft(t / 8), 0.7));
    const r = far - 0.05 * Math.cos(a);
    return { from: [r * Math.sin(a), 1.42, r * Math.cos(a)], to: [0, 1.28, 0], fov: 55 };
  },
});

export const CLIPS: Record<string, Clip> = {
  '01_Museum_Entrance': {
    seconds: 6,
    room: 0,
    ready: before,
    cam: (t) => {
      const u = soft(t / 6);
      return doors(mix(5.5, 2.8, u), mix(-0.34, 0.06, u), mix(1.69, 1.5, u), 70.6, mix(0.16, 0.062, u));
    },
  },
  '02_Invitation': {
    seconds: 8,
    room: 0,
    ready: before,
    ticket: [[1.35, 'no'], [2.75, 'no'], [4.15, 'no'], [5.6, 'yes']],
    cam: (t) => {
      const u = soft(t / 8);
      return doors(mix(3.5, 3.3, u), mix(-0.14, 0.12, u), 1.5, 74, mix(0.292, 0.306, u));
    },
  },
  // Their meeting, the doors and the walk are the museum's; only its pause to look at each other is shortened.
  '03_Entering_Museum': {
    seconds: 8.5,
    room: 1,
    ready: async (set) => {
      const { stage } = set;
      stage.join(set.museum, async () => null, async () => ({}), 'bear');
      await stage.next.ready;
      // Unseen: the guest walks in and round to the hand held out.
      void stage.glide('performance', 0);
      await set.run(null, 30, () => stage.couple.hand[set.museum.guestIs] > 0.14);
      behind = null;
    },
    at: [
      [1.85, ({ stage }) => void stage.openGate(1)],
      [2.35, (set) => {
        const { stage } = set;
        // Round to the doors, a step at a time.
        stage.acting = null;
        set.over(1.3, (u) => {
          stage.shuffle = Math.sin(u * Math.PI) * 0.7;
          stage.roam.stand(0, 0, Math.PI * soft(u) * 0.999);
          if (u < 1) return;
          stage.shuffle = 0;
          void stage.come('door').then(() => stage.path());
        });
      }],
    ],
    cam: (t, { stage }) => {
      const { x, z } = t < 2.35 ? { x: 0, z: 0 } : stage.pair.position;
      behind ??= { x, z };
      // The camera is carried: it comes after them a little late.
      behind.x += (x - behind.x) * 0.045;
      behind.z += (z - behind.z) * 0.045;
      const u = way([
        [0, { from: [-0.42, 0.98, 1.3], to: [0, 0.8, 0.05], fov: 37 }],
        [1.6, { from: [-0.26, 0.96, 1.12], to: [0, 0.8, 0.05], fov: 36 }],
        [3.7, { from: [0, 1.62, 2.55], to: [0, 1.42, -1], fov: 58 }],
        [8.5, { from: [0, 1.72, 2.5], to: [0, 1.5, -1], fov: 62 }],
      ])(t);
      return { ...u, from: [u.from[0] + behind.x, u.from[1], u.from[2] + behind.z], to: [u.to[0] + behind.x, u.to[1], u.to[2] + behind.z] };
    },
  },
  '04_Painting': {
    seconds: 6,
    room: 2,
    photo: true,
    ready: async (set) => {
      void set.stage.glide('performance', 0);
      await set.run(null, 12, () => set.stage.couple.seat > 0.999);
      await set.run(null, 1.2, (() => { let n = 0; return () => ++n > 60; })());
    },
    cam: (t) => {
      const u = soft((t - 0.1) / 5.8);
      return way([
        [0, { from: [-0.42, 1.12, 2.75], to: [0, 1.12, -0.6], fov: 47 }],
        [0.5, { from: [-0.22, 1.5, 2.2], to: [0, 1.62, -2], fov: 58 }],
        [1, { from: [0, 1.86, 1.62], to: [0, 2.0, -3], fov: 66.5 }],
      ])(u);
    },
  },
  '05_Sculpture': {
    seconds: 6,
    room: 3,
    ready: () => {},
    at: [[0.55, (set) => void set.over(2.5, (u) => set.stage.special.silk.set(ease(u)))]],
    cam: (t) => {
      const turn = mix(0.46, -0.44, soft(t / 6));
      const r = mix(4.25, 3.75, soft((t - 0.6) / 5.4));
      return { from: [r * Math.sin(turn), 1.75, -0.255 + r * Math.cos(turn)], to: [0, 1.74, -0.255], fov: 60 };
    },
  },
  /** Room 3 as the visitor sees it, the museum's own camera: to look at a customer's own statue (`--statue`). */
  'look-statue': {
    seconds: 17,
    room: 3,
    ready: () => {},
    at: [[0.2, ({ stage, museum }) => void stage.unveil(museum, false)]],
    cam: () => null,
  },
  '06_Dinosaur': {
    seconds: 5,
    room: 4,
    ready: async (set) => {
      const { stage } = set;
      stage.roam.stand(3.21, 2.5, Math.atan2(0.84, -2.4));
      void stage.glide('performance', 0);
      let n = 0;
      await set.run(null, 5, () => ++n > 60);
      stage.acting = () => {};
      stage.couple.gaze.w = 0.001;
    },
    at: [[0.35, (set) => set.over(1.7, (u) => (set.stage.couple.gaze.w = mix(0.001, 1, soft(u))))]],
    cam: (t) =>
      way([
        [0, { from: [4.75, 0.55, 1.45], to: [3.2, 1.42, 2.45], fov: 58 }],
        [0.45, { from: [5.75, 0.45, 2.95], to: [3.35, 1.72, 1.95], fov: 67 }],
        [1, { from: [4.0, 0.4, 4.55], to: [3.5, 2.12, 1.3], fov: 75 }],
      ])(soft((t - 0.5) / 4)),
  },
  '07_Plasma': {
    seconds: 5,
    room: 6,
    // The arms rise in the first second; the glass is touched at its end.
    ready: async (set) => {
      void set.stage.glide('performance', 0);
      await set.run(null, 40, () => set.stage.couple.tips?.w > 0.01);
    },
    cam: (t) =>
      way([
        [0, { from: [-0.98, 1.6, 1.0], to: [-0.52, 1.47, 0.1], fov: 44 }],
        [0.4, { from: [-1.02, 1.62, 1.75], to: [-0.25, 1.48, 0], fov: 49 }],
        [1, { from: [0, 1.5, 4.45], to: [0, 1.42, 0], fov: 59 }],
      ])(soft((t - 0.9) / 3.6)),
  },
  // The museum's lights, heart and word in its own order; only faster than a guest sees them.
  '08_Light_Installation': {
    seconds: 6,
    room: 7,
    ready: async (set) => {
      const { stage } = set;
      stage.roam.stand(0, 1.33, Math.PI);
      void stage.glide('performance', 0);
      await set.run(null, 30, () => stage.special.woven.reach > 0);
      stage.acting = () => {};
      stage.special.woven.reach = 0;
      // Up at the heart; at nothing yet (a gaze of 0 is let go of).
      stage.couple.gaze = { other: 0, at: stage.camera.position.clone().set(0, 2.72, -1.28), w: 0.001 };
    },
    at: [
      [1, (set) => set.over(3, (u) => (set.stage.special.woven.reach = 0.972 * mix(u, soft(u), 0.6)))],
      [1.7, (set) => set.over(1.2, (u) => (set.stage.couple.gaze.w = mix(0.001, 1, soft(u))))],
      [4, (set) => set.over(0.5, (u) => (set.stage.special.woven.reach = mix(0.972, 1, ease(u))))],
      [4.3, (set) => set.over(0.9, (u) => (set.stage.special.woven.open = ease(u)))],
    ],
    cam: (t) =>
      way([
        [0, { from: [0, 0.85, 3.55], to: [0, 0.86, 1], fov: 52 }],
        [1, { from: [0, 1.4, 6.1], to: [0, 1.72, -0.5], fov: 57 }],
      ])(soft((t - 0.7) / 4.4)),
  },
  '09_Love_Letter': {
    seconds: 7.5,
    room: 8,
    ready: async (set) => {
      await set.run(set.stage.glide('performance', 0), 30);
    },
    at: [[0.75, ({ stage }) => void stage.glide('detail', 0)]],
    cam: (t) =>
      way([
        [0, { from: [0, 2.0, 1.12], to: [0, 1.3, 0.44], fov: 50 }],
        [2.3, { from: [0, 1.86, 1.04], to: [0, 1.32, 0.45], fov: 48 }],
        [3.45, { from: [0, 2.06, 1.62], to: [0, 1.42, 0.454], fov: 53 }],
        [7.5, { from: [0, 1.89, 1.36], to: [0, 1.42, 0.454], fov: 53 }],
      ])(t),
  },
  // In at the gate as the lanterns come on, the trees one after the other, then the hug: the museum's own order, closer together.
  '10_Christmas_Garden': {
    seconds: 8.5,
    room: 11,
    ready: ({ stage }) => stage.roam.stand(0, 3.7, Math.PI),
    at: [
      [0, (set) => {
        const { garden } = set.stage.special;
        set.stage.roam.walkTo(0, 0, [0, -9]);
        set.over(0.7, (u) => (garden.spark = ease(u)));
        set.over(2.6, (u) => (garden.run = mix(-3.8, 14.6, ease(u))));
      }],
      [1.1, (set) => set.over(2.6, (u) => set.stage.special.garden.trees.light(u))],
      [3.75, ({ stage }) => void stage.glide('detail', 0)],
    ],
    cam: (t) =>
      way([
        [0, { from: [0, 1.25, 6.35], to: [0, 1.2, 0.6], fov: 60 }],
        [3.1, { from: [0.05, 1.3, 5.15], to: [0, 1.42, -0.6], fov: 60 }],
        [5.2, { from: [0.55, 1.42, 3.4], to: [-0.1, 1.42, 0], fov: 57 }],
        [8.5, { from: [1.36, 1.5, 2.85], to: [-0.12, 1.42, 0], fov: 57 }],
      ])(t),
  },
  '11_Kurdish_Dance': dance({ dance: 'govend', wearA: 'kurdish', wearB: 'kurdish' }),
  '11b_Chobi': dance({ dance: 'chobi' }),
  '11c_Waltz': dance({ dance: 'waltz' }, 0.85, 3.7),
  '12_Souvenir': {
    seconds: 7,
    room: 13,
    ready: async (set) => {
      const { stage, museum } = set;
      await stage.displayGift('bear', museum.guest);
      await set.run(stage.glide('performance', 0), 30);
      void stage.glide('detail', 0);
      const giver = museum.guestIs === 'man' ? 'woman' : 'man';
      await set.run(null, 10, () => stage.couple.serve?.hands[giver].outer > 0.25);
    },
    cam: (t, set) => {
      const { stage } = set;
      const s = stage.special.shop.side;
      const { serve } = stage.couple;
      // It stays in both her hands: they look at each other (her free hand's way down would go through the skirt).
      if (!held && serve.carried > 0.97) {
        held = true;
        stage.acting = () => {};
        const { gaze } = stage.couple;
        const w = gaze.w;
        set.over(0.9, (u) => Object.assign(gaze, { w: w * (1 - soft(u)), other: 0.9 * soft(u) }));
      }
      // (A nearer lens plane leaves the shadow and the floor at one depth.)
      return { near: 0.4, ...way([
        [0, { from: [s * 0.42, 1.36, 1.42], to: [s * 0.37, 1.1, 0.43], fov: 48 }],
        [1.5, { from: [s * 0.34, 1.38, 1.55], to: [s * 0.25, 1.17, 0.4], fov: 49 }],
        [4, { from: [s * 0.02, 1.45, 2.35], to: [0, 1.26, 0.15], fov: 52 }],
        [7, { from: [-s * 0.16, 1.45, 2.6], to: [-s * 0.1, 1.29, 0], fov: 51 }],
      ])(t) };
    },
  },
  '13_Finale': {
    seconds: 7.5,
    room: 14,
    ready: async (set) => {
      const { stage, museum } = set;
      await stage.displayGift('bear', museum.guest);
      stage.carry();
      await set.run(stage.glide('performance', 0), 40);
      // The photograph the passport is made with, then their look at each other again.
      await set.run(stage.frame(false), 20);
      show = await keepsakes(set);
      await set.run(stage.frame(true), 20);
    },
    at: [[0.9, ({ stage }) => void stage.frame(false)]],
    cam: (t) => {
      const at = way([
        [0, { from: [-0.35, 1.5, 2.55], to: [0.2, 1.36, 0], fov: 52 }],
        [2.8, { from: [0.2, 1.5, 2.6], to: [0.2, 1.34, 0], fov: 52 }],
        [5.2, { from: [0.18, 1.5, 3.0], to: [0.12, 0.95, 0], fov: 56 }],
        [7.5, { from: [0.18, 1.5, 3.0], to: [0.12, 0.95, 0], fov: 56 }],
      ])(t);
      show!(t - 3.4, at.fov);
      return at;
    },
  },
};
export const lean = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export { way };
