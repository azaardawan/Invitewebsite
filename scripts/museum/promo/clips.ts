/** The promo's shots: what happens when, and where the camera is. Seconds from the clip's first picture (a second of handle at each end). */
import { facade } from './facade';
import { ease, mix, soft, way, type Cam, type Set, type V3 } from './stage';

export type Clip = {
  seconds: number;
  room: number;
  /** The customer's photo is on the wall. */
  photo?: boolean;
  /** Before the first picture. */
  ready?: (set: Set) => Promise<void> | void;
  /** At a moment. */
  at?: readonly (readonly [number, (set: Set) => void])[];
  cam: (t: number, set: Set) => Cam;
  /** The ticket over the picture (ticket.tsx): what is tapped when. */
  ticket?: readonly (readonly [number, 'no' | 'yes'])[];
};

/** The camera before the doors: a level lens as in the painting, its frame moved up or down (`shift`, shares of its height). */
const doors = (z: number, x: number, y: number, fov: number, shift: number): Cam => ({ from: [x, y, z], to: [x * 0.4, y, 0], fov, shift });

/** Where the camera that comes after them is. */
let behind: { x: number; z: number } | null = null;
const before = async (set: Set) => {
  set.stage.scene.add(await facade());
  set.shade(0.95);
};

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
};
export const lean = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export { way };
