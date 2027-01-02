/**
 * Free walking in a room: the guest leads the couple with the joystick, the arrow keys or a finger on the view. The floor
 * they can stand on is read from the room's own model, so nothing is walked through; their feet move with the distance
 * they really walk; the visit's button (keyboard, screen readers) takes them to the next place by itself.
 */
import * as T from 'three';

export type Point = readonly [number, number];
export type Shot = { from: readonly [number, number, number]; to: readonly [number, number, number]; fov: number; width: number;
  /** On a tall screen, whose words are above: how much higher to look, and how far towards the couple (0 to 1). */
  tall?: readonly [number, number];
  /** The view on a tall screen instead. */
  upright?: Shot;
  /** Nothing nearer than this is drawn: seen from outside, over a wall. */
  near?: number;
  /** A lens wider than any other view's (degrees). */
  most?: number;
};
export type Spot = {
  at: Point;
  /** What they turn to once there. */
  face?: Point;
  mark: 'ring' | 'stamp';
  /** How near is there. */
  near?: number;
};
export type WalkPlan = {
  start: Point;
  /** The view on entering, until they move. */
  opening: Shot;
  /** In the order of the visit: what the room shows (`exhibit`), more places in it, the stamp, the door. */
  spots: Record<string, Spot>;
  /** The view once something happened at the place of that name, until they move. */
  views: Record<string, Shot>;
  /** Which way they face on entering. */
  heading?: number;
  /** A room of its own size: how far they may stand from its middle. */
  bounds?: { x: Point; z: Point };
  /** Behind the open gate, walked too (a stair, a gallery): its middle line, and how far to each side. */
  beyond?: { way: Point[]; half: number };
  /** The way they came in by: only the view goes back into it. */
  entry?: { way: Point[]; half: number };
  /** A raised round floor, or the floor's height anywhere. */
  ground?: { at: Point; r: number; y: number } | ((x: number, z: number) => number);
  /** The camera passes under what is higher than this (2.7 m). */
  tall?: number;
  /** Something thin that hangs there: walked round. */
  post?: { at: Point; r: number };
  /** Small things of the model put aside, so that two can walk by. */
  aside?: { part: string; where: (x: number, y: number, z: number) => boolean; to: (p: T.Vector3) => void }[];
};

const ring = (x: number, z: number, faceX: number, faceZ: number, near = 0.45): Spot => ({ at: [x, z], face: [faceX, faceZ], mark: 'ring', near });
const stampAt = (x: number, z: number): Spot => ({ at: [x, z], mark: 'stamp', near: 0.6 });
/** The middle of the court's marble stair, `turn` round it. */
const STAIR = (turn: number): Point => [6.747 - 6.742 * Math.cos(turn), -6.285 - 6.742 * Math.sin(turn)];
/** Room 3's stair down, `n` steps along it. */
const STEP = Math.PI / 16;
const SPIRAL = (n: number): Point => [-6.881 - 1.39 * Math.sin(n * STEP), 1.392 - 1.39 * Math.cos(n * STEP)];
/** Room 9: where the two stay, and its stages: how far apart, how far away and how high their middles are. */
export const THEATER = { stop: [0, 1.33] as Point, apart: 2.87, z: -1.64, y: 2 };
/** Where each of the three stages stands when only those with a dream are there: side by side, in the middle (null: not there). */
export function stages(dreams: readonly string[]): (number | null)[] {
  // Nothing written yet (the customer's own walk while filling it): all three, their curtains down.
  const there = dreams.some(Boolean) ? dreams.map(Boolean) : dreams.map(() => true);
  const n = there.filter(Boolean).length;
  let k = 0;
  return there.map((t) => (t ? THEATER.apart * (k++ - (n - 1) / 2) : null));
}
/** Room 3's tassel, and where the two stand so that the guest's free hand comes to it: before the silk, facing it. */
export const TASSEL: Point = [1.597, 0.658];
const pull = (aside: number) => {
  const [fx, fz] = [-0.868, -0.496];
  const at = (forward: number, right: number): Point => [TASSEL[0] + fx * forward + fz * right, TASSEL[1] + fz * forward - fx * right];
  const middle = at(-0.42, -aside);
  const [x, z] = at(-0.62, Math.sign(aside) * 1.25);
  return {
    spot: { at: middle, face: [middle[0] + fx * 9, middle[1] + fz * 9], mark: 'ring', near: 0.45 } as Spot,
    view: { from: [x, 1.72, z], to: [TASSEL[0] + 0.1, 1.42, TASSEL[1] + 0.05], fov: 36, width: 1.1, tall: [0, 0] } as Shot,
  };
};
export const PULL = { man: pull(-0.415), woman: pull(0.4) };
/** Room 4: where the two stop under the jaws, and the footprints' line through the hall and the tunnel. */
export const FOSSIL = {
  stop: [3.21, 2.5] as Point,
  /** The footprint number `i`: its middle, and the last one lit by their walk (the gate lights the rest). */
  print: (i: number): Point => {
    const x = -8.257 + 0.758 * i;
    return [x, 1.967 + 1.23 * Math.exp(-(((x - 0.098) / 4.994) ** 2)) + (i % 2 ? -0.147 : 0.147)];
  },
  prints: 33,
  walked: 3.76,
  far: 17.2,
};
/** Room 7: the middle of the lit circle. */
export const CIRCLE: Point = [0, 1.33];
/** Room 8: before the desk so that the guest's free hand comes to the case and the seal; at the case, at the letter, in the lift. */
export const DESK = {
  /** How far the middle of the two is to the side: he is on the right, she on the left. */
  aside: { man: -0.3, woman: 0.3 },
  stop: 1.36,
  near: 0.84,
  press: 1.14,
  read: 1.33,
  board: [0, -5.32] as Point,
};
/** Room 6: the globe's two sides. */
export const PLASMA = {
  /** Where they stop before the globe, and where they meet again behind it. */
  stop: [0, 2.02] as Point,
  meet: [0, -2.02] as Point,
  /** Each one's way round it (the right one's; the left one's is its mirror): to the glass, and on. */
  there: [[0.264, 2.02], [0.72, 1.62], [1.22, 0.86], [1.27, 0.36], [1.13, 0]] as Point[],
  on: [[1.13, 0], [1.27, -0.36], [1.2, -0.9], [0.72, -1.55], [0.264, -2.02]] as Point[],
};
/** Room 5: where the two stop before the crest, and how near to the gate they come until its halves are joined. */
export const CREST = { stop: [0, -3.36] as Point, fence: -3.4 };
/** How each room is walked. */
export const WALKS: Record<number, WalkPlan> = {
  // The owner's Invitation Court: the guest comes in alone by the south door, round the fountain, to the hand held out
  // on the medallion; then through the west doors and up the marble stair.
  1: {
    start: [-5.3, 0.1],
    heading: Math.PI / 2,
    bounds: { x: [-5.35, 5.35], z: [-4.8, 5.2] },
    opening: {
      from: [-3.1, 2.35, 5.35], to: [-1.9, 1.25, -0.6], fov: 52, width: 7.4,
      upright: { from: [-6.9, 2.05, 1.15], to: [-3.6, 1.25, -0.75], fov: 60, width: 3.2 },
    },
    spots: { exhibit: { at: [0, 0], mark: 'ring', near: 1.05 }, stamp: stampAt(1.15, -2.9), door: { at: STAIR(0.46), mark: 'ring', near: 0.5 } },
    views: {
      hands: { from: [-0.62, 1.12, 1.5], to: [0, 0.86, 0.06], fov: 34, width: 1.05, tall: [0, 0] },
      exhibit: { from: [1.676, 1.411, 3.799], to: [0.46, 1.3, 0], fov: 42, width: 2.5, tall: [0.25, 0.2] },
      names: { from: [0.5, 1.75, 2.9], to: [0, 2.75, -5.6], fov: 40, width: 4.4, tall: [0, 0] },
    },
    beyond: { way: [[0, -4.3], [0, -6.2], STAIR(0.1), STAIR(0.2), STAIR(0.3), STAIR(0.4), STAIR(0.52)], half: 0.8 },
    ground: (x, z) => {
      const turn = Math.atan2(-z - 6.285, 6.747 - x);
      return z > -6.285 ? 0 : Math.max(0, Math.min(12, turn / 0.043 - 0.35)) * 0.081;
    },
  },
  // The owner's Portrait Bench: in from the stair on the right, to the bench before the one picture, out by the west doors.
  2: {
    start: [3.1, 0],
    heading: -Math.PI / 2,
    bounds: { x: [-3.6, 3.6], z: [-2.45, 2.5] },
    opening: { from: [-2.2, 1.95, 2.35], to: [1.6, 1.35, -1.2], fov: 50, width: 4.4, upright: { from: [-0.6, 1.9, 2.3], to: [2.35, 1.3, -0.35], fov: 60, width: 2.6 } },
    spots: { exhibit: { at: [0, -0.4], face: [0, -9], mark: 'ring', near: 0.4 }, stamp: stampAt(-2.05, -0.55), door: { at: [-7.9, -0.75], mark: 'ring', near: 0.5 } },
    views: {
      side: { from: [-2.35, 1.5, -2.1], to: [0.05, 0.88, 0.1], fov: 38, width: 2.5, tall: [0, 0] },
      exhibit: {
        from: [0, 2.044, 4.836], to: [0, 1.75, -1.6], fov: 45, width: 5.2,
        upright: { from: [-0.46, 1.927, 3.75], to: [-0.02, 1.79, -1.9], fov: 58, width: 3.1, tall: [0, 0] },
      },
      paint: { from: [-1.05, 2.15, -1.35], to: [0.15, 2.38, -3.03], fov: 38, width: 1.5, tall: [0, 0] },
      faces: { from: [-1.172, 1.35, -2.439], to: [0, 1.0, 0.4], fov: 30, width: 1.5, tall: [0, 0] },
    },
    beyond: { way: [[-3.4, 0], [-6.1, 0], [-6.8, -0.11], [-7.45, -0.42], [-7.95, -0.85], [-8.25, -1.3]], half: 0.42 },
  },
  // The owner's Marble Couple: in from the east, to the tassel that draws the silk; then by the west gate, down the stair.
  3: {
    start: [3.15, 0],
    heading: -Math.PI / 2,
    bounds: { x: [-4.3, 4.3], z: [-4.3, 4.3] },
    opening: { from: [2.5, 2.0, 3.15], to: [2.55, 1.55, -0.6], fov: 58, width: 4.4 },
    spots: { exhibit: PULL.woman.spot, stamp: stampAt(-2.85, 1.05), door: { at: SPIRAL(9), mark: 'ring', near: 0.45 } },
    views: {
      exhibit: PULL.woman.view,
      wide: { from: [0.07, 2.362, 7.626], to: [0, 1.83, -0.313], fov: 36.7, width: 5.4, tall: [0, 0], near: 4.5 },
      statue: { from: [0, 2.05, 4.25], to: [0, 1.72, -0.255], fov: 56, width: 3.2, tall: [0, 0] },
    },
    post: { at: TASSEL, r: 0.5 },
    beyond: { way: [[-4.2, 0], [-6.8, 0], ...Array.from({ length: 11 }, (_, i) => SPIRAL(i))], half: 0.4 },
    // The stair's turning steps, evened out.
    ground: (x, z) => {
      const [side, back] = [x + 6.881, 1.392 - z];
      if (x > -4.8 || (side > 0 && back < 0)) return 0;
      const turn = side > 0 ? -side / 0.273 : Math.atan2(-side, back) / STEP;
      return -0.162 * Math.max(0, Math.min(24, turn + 0.5));
    },
  },
  // The owner's Dinosaur Hall: in by the tunnel on the left, along the footprints under the skeleton to its plaque; then
  // through the footprint gate and the fossil tunnel on the right.
  4: {
    start: [-8.05, 2.02],
    heading: Math.PI / 2,
    bounds: { x: [-8.3, 8.25], z: [-1.4, 4.3] },
    opening: { from: [-6.2, 2.25, 4.35], to: [-2.6, 1.95, -0.6], fov: 56, width: 6.4 },
    spots: { exhibit: { at: FOSSIL.stop, face: [4.05, 0.09], mark: 'ring', near: 0.45 }, stamp: stampAt(5.75, 2.75), door: { at: [14.4, 1.96], mark: 'ring', near: 0.5 } },
    views: {
      plaque: { from: [1.62, 1.08, 3.05], to: [2.3, 0.7, 1.09], fov: 45, width: 2.6, tall: [0, 0] },
      gate: { from: [3.7, 1.75, 1.75], to: [8.9, 1.5, 1.98], fov: 46, width: 3.6, tall: [0, 0] },
    },
    entry: { way: [[-14, 1.96], [-8, 1.96]], half: 0.8 },
    beyond: { way: [[8.1, 1.96], [15.1, 1.96]], half: 0.62 },
  },
  // The owner's Hall of Knights: from the fossil tunnel up the sapphire runner, between four pairs of knights, to the two
  // halves of the crest; then under the lifted swords, through the gate and down the gallery where gold light turns blue.
  5: {
    start: [0, 6.3],
    heading: Math.PI,
    bounds: { x: [-2.8, 2.8], z: [-5, 7.2] },
    opening: { from: [0, 1.95, 8.75], to: [0, 2.2, -2.6], fov: 52, width: 5.2 },
    spots: { exhibit: { at: CREST.stop, face: [0, -9], mark: 'ring', near: 0.45 }, stamp: stampAt(0.55, -4.35), door: { at: [0, -12.3], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [0, 1.5, -3.33], to: [0, 1.44, -3.916], fov: 40, width: 2.3, tall: [0, 0], near: 0.2, most: 86 },
      crest: { from: [0, 1.72, 0.35], to: [0, 2.32, -5.6], fov: 50, width: 4.4, tall: [0, 0] },
      gate: { from: [-0.85, 1.95, -1.75], to: [0.12, 1.95, -6.4], fov: 50, width: 3.9, tall: [0, 0] },
    },
    entry: { way: [[0, 7], [0, 9.2]], half: 1.3 },
    beyond: { way: [[0, -4.8], [0, -12.8]], half: 0.9 },
  },
  // The owner's Plasma Globe: from the knights' hall to the glass, each round it on their own side, and out by the lit gate.
  6: {
    start: [0, 4.5],
    heading: Math.PI,
    bounds: { x: [-3.3, 3.3], z: [-3.35, 5.7] },
    opening: { from: [0, 1.95, 7.1], to: [0, 1.72, -1], fov: 46, width: 5 },
    spots: { exhibit: { at: PLASMA.stop, face: [0, -9], mark: 'ring', near: 0.45 }, stamp: stampAt(0.62, -2.75), door: { at: [0, -8.9], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      ready: { from: [0, 1.62, 4.35], to: [0, 1.36, 0], fov: 38, width: 3.3, tall: [0, 0] },
      exhibit: { from: [0, 1.55, 2.834], to: [0, 1.5, 0], fov: 35, width: 2.95, tall: [0, 0] },
      // From the gate: they come round the globe and take hands before it.
      meet: { from: [0.25, 1.62, -3.75], to: [0, 1.3, 0], fov: 50, width: 1.9, tall: [0, 0] },
      gate: { from: [0.35, 1.7, -0.95], to: [0, 1.62, -4.1], fov: 56, width: 3.1, tall: [0, 0] },
    },
    entry: { way: [[0, 5.5], [0, 9]], half: 1 },
    beyond: { way: [[0, -3.2], [0, -9.4]], half: 0.62 },
  },
  // The owner's Woven Lights: along the two lit lines to the circle, under the heart of light, and out through the curtain of beads.
  7: {
    start: [0, 5],
    heading: Math.PI,
    bounds: { x: [-1.95, 1.95], z: [-3.55, 5.9] },
    opening: { from: [0, 2.35, 7.2], to: [0, 1.95, -1], fov: 50, width: 5 },
    spots: { exhibit: { at: CIRCLE, face: [0, -9], mark: 'ring', near: 0.3 }, stamp: stampAt(-0.7, -2.6), door: { at: [0, -10.2], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      // The circle, the two of them in it, and the heart over them.
      exhibit: { from: [0, 2.05, 6.04], to: [0, 1.72, -0.58], fov: 48, width: 4.6, tall: [0, 0] },
      gate: { from: [0.1, 1.62, -0.4], to: [0.1, 1.6, -4.4], fov: 56, width: 3, tall: [0, 0] },
    },
    entry: { way: [[0, 5.7], [0, 9]], half: 1 },
    beyond: { way: [[0, -3.4], [0, -10.8]], half: 0.72 },
  },
  // The owner's Love Letter: along the runner to the desk, round it, and into the brass lift.
  8: {
    start: [0, 5.3],
    heading: Math.PI,
    bounds: { x: [-2.9, 2.9], z: [-3.1, 6.3] },
    opening: { from: [1.35, 2.5, 6.55], to: [-0.1, 1.72, -0.6], fov: 52, width: 5.4 },
    spots: { exhibit: { at: [0, DESK.stop], face: [0, -30], mark: 'ring', near: 0.4 }, stamp: stampAt(1.35, -2.45), door: { at: DESK.board, face: [0, -30], mark: 'ring', near: 0.4 } },
    views: {
      exhibit: { from: [0, 2.35, 3.7], to: [0, 1.25, -0.2], fov: 44, width: 3.4, tall: [0, 0] },
      gate: { from: [0.25, 1.75, -0.75], to: [0, 1.62, -4.6], fov: 54, width: 3.3, tall: [0, 0] },
    },
    entry: { way: [[0, 6.2], [0, 8.2]], half: 1 },
    beyond: { way: [[0, -3], [0, -5.6]], half: 0.55 },
  },
  // The owner's Future Memories: out of the lift to the brass circle, where they stay while the little stages open one after
  // another; then to the right, through the star doors and along the star walk.
  9: {
    start: [0, 5.6],
    heading: Math.PI,
    bounds: { x: [-4.1, 4.2], z: [-2, 7.05] },
    opening: { from: [0, 2.35, 7.3], to: [0, 1.95, -1.6], fov: 50, width: 6.4 },
    spots: { exhibit: { at: THEATER.stop, face: [0, -30], mark: 'ring', near: 0.4 }, stamp: stampAt(3.35, 1.27), door: { at: [10.1, 1.27], face: [40, 1.27], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [0, 2.28, 5.35], to: [0, 1.9, -1.6], fov: 48, width: 6.2, tall: [0, 0] },
      gate: { from: [-0.4, 1.72, 1.27], to: [6, 1.5, 1.27], fov: 50, width: 3.4, tall: [0, 0] },
    },
    beyond: { way: [[4, 1.27], [10.7, 1.27]], half: 0.95 },
  },
  // The owner's Planetarium: from the star walk round the recliner; they lean back under the dome; then through the two
  // shutters to the moonlit terrace over the lake.
  10: {
    start: [0, 4.35],
    heading: Math.PI,
    bounds: { x: [-5.1, 5.1], z: [-4.75, 5.2] },
    opening: { from: [0, 2.1, 7.7], to: [0, 1.95, -1], fov: 48, width: 3.4, tall: [0, 0] },
    spots: { exhibit: { at: [0, 0.1], face: [0, -30], mark: 'ring', near: 0.42 }, stamp: stampAt(1.75, -2.6), door: { at: [0, -10], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [-0.95, 1.8, 4.1], to: [0, 1.85, -1.2], fov: 50, width: 3.8, tall: [0, 0] },
      side: { from: [-2.5, 1.55, -1.35], to: [0.05, 1.02, 0.75], fov: 34, width: 2.3, tall: [0, 0] },
      sky: { from: [0, 1.598, 2.648], to: [0, 4.42, -2.46], fov: 37.5, width: 6.1, tall: [0, 0] },
      // Beside their card, once it is there.
      swans: { from: [1.25, 1.598, 3.05], to: [1.25, 4.4, -2.46], fov: 41, width: 7.4, tall: [0, 0] },
      dome: { from: [0, 1.25, 3.7], to: [0, 4.3, -1.3], fov: 82, width: 7, tall: [0, 0], most: 95 },
      gate: { from: [0, 1.6, -1.5], to: [0, 1.5, -5.34], fov: 54, width: 3.4, tall: [0, 0] },
    },
    entry: { way: [[0, 5], [0, 8.4]], half: 0.9 },
    beyond: { way: [[0, -4.5], [0, -10.4]], half: 1.3 },
  },
  // The owner's garden: the path between the streams, from the dark lantern to the middle under the wisteria; through the iron
  // gate and the flower arcade to the dance hall's doors.
  11: {
    start: [0, 4.75],
    heading: Math.PI,
    bounds: { x: [-0.78, 0.78], z: [-2.7, 6.3] },
    opening: { from: [0.1, 1.95, 6.75], to: [0, 1.75, -1], fov: 52, width: 3.6, tall: [0, 0] },
    spots: { exhibit: { at: [-0.2, 2.3], face: [-0.5, -30], mark: 'ring', near: 0.42 }, hug: { at: [0, 0], face: [0, -30], mark: 'ring', near: 0.4 }, stamp: stampAt(0.5, -1.75), door: { at: [0, -8], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [0.75, 1.75, 4.6], to: [-0.5, 1.05, 2], fov: 44, width: 2.6, tall: [0, 0] },
      wide: { from: [0.19, 1.529, 4.98], to: [0, 1.565, 0], fov: 45.4, width: 3.4, tall: [0, 0] },
      front: { from: [0.25, 1.85, -3.3], to: [0, 1.08, 0], fov: 36, width: 2.2, tall: [0, 0] },
      hug: { from: [0.52, 1.712, 2.401], to: [0, 1.401, 0], fov: 24, width: 1.5, tall: [0, 0] },
      gate: { from: [0, 1.6, 0.6], to: [0, 1.52, -4.1], fov: 50, width: 3, tall: [0, 0] },
    },
    entry: { way: [[0, 6], [0, 6.8]], half: 0.9 },
    beyond: { way: [[0, -2.5], [0, -8.3]], half: 0.85 },
  },
  // The owner's dance hall: from the garden's doors to the round floor under the chandeliers, where they turn to the guest's view;
  // then through the far curtain down the walk between the mirrors.
  12: {
    start: [0, 3.5],
    heading: Math.PI,
    bounds: { x: [-4, 4], z: [-2.75, 4.6] },
    opening: { from: [0.35, 1.75, 5.3], to: [0, 1.75, -1], fov: 58, width: 4.4, tall: [0, 0] },
    spots: { exhibit: { at: [0, 0], face: [0, 30], mark: 'ring', near: 0.4 }, stamp: stampAt(1.62, -1.35), door: { at: [0, -7.1], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [0, 1.48, 4.91], to: [0, 1.6184, 0.91], fov: 44.7, width: 4.2, tall: [0, 0] },
      glance: { from: [0.21, 1.57, 2.43], to: [-0.163, 1.3516, -1.547], fov: 29.1, width: 1.45, tall: [0, 0] },
      gate: { from: [0, 1.31, -1.04], to: [0, 1.6653, -5.024], fov: 51.5, width: 2.6, tall: [0, 0] },
    },
    beyond: { way: [[0, -2.5], [0, -7.5]], half: 0.62 },
  },
  // The souvenir boutique: between the counters past the stand to where they turn to it; north by the sliding doors, over the
  // glass bridge to the fountain.
  13: {
    start: [0.05, 2.95],
    heading: Math.PI,
    bounds: { x: [-1.3, 1.3], z: [-2.75, 3.6] },
    opening: { from: [0.18, 1.6, 4.25], to: [0, 1.4, 0], fov: 60, width: 4.2, tall: [0, 0] },
    spots: { exhibit: { at: [0, -0.2], face: [0, 30], mark: 'ring', near: 0.4 }, stamp: stampAt(-0.78, -0.95), door: { at: [0, -5.6], face: [0, -30], mark: 'ring', near: 0.5 } },
    views: {
      exhibit: { from: [0.18, 1.427, 4.265], to: [0.18, 1.248, 0], fov: 38.5, width: 3.2, tall: [0, 0] },
      gate: { from: [0, 1.415, -1.35], to: [0, 1.29, -4], fov: 45.7, width: 2.2, tall: [0, 0] },
    },
    beyond: { way: [[0, -2.5], [0, -5.9]], half: 0.42 },
  },
  14: {
    // The bridge over the court: in under the copper arch, to the light in its middle.
    start: [0, -4.05],
    heading: 0,
    bounds: { x: [-0.55, 0.55], z: [-4.6, 4.6] },
    tall: 2.2,
    opening: { from: [0.42, 1.92, -6.7], to: [0, 1.5, -1.6], fov: 46, width: 3.6, tall: [0, 0] },
    entry: { way: [[0, -4.6], [0, -6.8]], half: 0.6 },
    spots: { exhibit: ring(0, 0, 0, 30, 0.4) },
    views: { exhibit: { from: [0.3, 1.72, -2.55], to: [0.27, 1.2, 0.6], fov: 50, width: 2.4, tall: [0, 0] }, kept: { from: [0.42, 1.475, 3.411], to: [0.344, 1.431, 0], fov: 36, width: 2.6, tall: [0, 0] } },
  },
};

/** Readies a room's model for walking (`aside`). */
export function arrange(room: T.Object3D, plan: WalkPlan) {
  const p = new T.Vector3();
  const part = (tag: string) => room.children.find((q) => q.name.endsWith(`_${tag}`));
  const spot = (geometry: T.BufferGeometry, fit: (p: T.Vector3) => void) => {
    const old = geometry.getAttribute('position');
    const at = new Float32Array(old.count * 3);
    for (let i = 0; i < old.count; i++) {
      fit(p.fromBufferAttribute(old, i));
      p.toArray(at, i * 3);
    }
    geometry.setAttribute('position', new T.BufferAttribute(at, 3));
    geometry.computeBoundingSphere();
  };
  for (const { part: tag, where, to } of plan.aside ?? [])
    part(tag)?.traverse((o) => {
      const mesh = o as T.Mesh;
      if (mesh.isMesh) spot(mesh.geometry, (v) => where(v.x, v.y, v.z) && to(v));
    });
}

const CELL = 0.1;
const HALF_X = 17;
const HALF_Z = 14.4;
const COLS = Math.round((2 * HALF_X) / CELL);
const ROWS = Math.round((2 * HALF_Z) / CELL);
/** The other rooms, all of one size. */
const BOUNDS: NonNullable<WalkPlan['bounds']> = { x: [-3.2, 3.2], z: [-5.4, 5.4] };
/** Half of the couple's width, hand in hand; and of one of them alone. */
const GIRTH = 0.47;
const ALONE = 0.3;
/** In front of the gate, while it is closed. */
const GATE = -4.35;
/** Metres a second, and metres of ground to a second of the walking clip (its planted foot's own speed). */
const PACE = 1.15;
const STRIDE = 0.672;
/** How much lower the feet of the standing pose are than the walk's. */
const STAND_LIFT = 0.026;

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const towards = (now: number, goal: number, most: number) => now + Math.max(-most, Math.min(most, goal - now));
const cell = (x: number, z: number) => {
  const c = Math.floor((x + HALF_X) / CELL);
  const r = Math.floor((z + HALF_Z) / CELL);
  return c < 0 || r < 0 || c >= COLS || r >= ROWS ? -1 : r * COLS + c;
};
const middle = (i: number): Point => [((i % COLS) + 0.5) * CELL - HALF_X, (Math.floor(i / COLS) + 0.5) * CELL - HALF_Z];

/** How far a point is from a line through points. */
function beside(way: Point[], x: number, z: number) {
  let best = Infinity;
  for (let i = 1; i < way.length; i++) {
    const [[a, b], [c, d]] = [way[i - 1]!, way[i]!];
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    best = Math.min(best, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t));
  }
  return best;
}

/** The cells any shape of the room reaches into between two heights (`all`: the way on behind the gate too). */
function footprint(root: T.Object3D, low: number, high: number, all = false) {
  const grid = new Uint8Array(COLS * ROWS);
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()] as const;
  root.updateWorldMatrix(true, true);
  const read = (o: T.Object3D) => {
    // Light, signs and the marks on the way are walked through; what is hidden isn't there.
    if (!o.visible || o.userData.air || /_(Door|Crest)[LR]$|^(Water|Jets|Glass|Cord)_|_(Tassel|Cord)$/.test(o.name) || (!all && /^Beyond_/.test(o.name))) return;
    o.children.forEach(read);
    const mesh = o as T.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute('position');
    const order = mesh.geometry.index;
    const count = order?.count ?? at.count;
    for (let i = 0; i + 2 < count; i += 3) {
      v.forEach((p, k) => p.fromBufferAttribute(at, order ? order.getX(i + k) : i + k).applyMatrix4(mesh.matrixWorld));
      const [a, b, c] = v;
      if (Math.min(a.y, b.y, c.y) > high || Math.max(a.y, b.y, c.y) < low) continue;
      const n = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (CELL * 0.7)));
      for (let s = 0; s <= n; s++)
        for (let t = 0; t <= n - s; t++) {
          const [p, q, r] = [s / n, t / n, 1 - (s + t) / n];
          const y = a.y * p + b.y * q + c.y * r;
          if (y < low || y > high) continue;
          const k = cell(a.x * p + b.x * q + c.x * r, a.z * p + b.z * q + c.z * r);
          if (k >= 0) grid[k] = 1;
        }
    }
  };
  read(root);
  return grid;
}
/** The same cells and those nearer to them than `reach`. */
function widen(grid: Uint8Array, reach: number) {
  const out = new Uint8Array(grid.length);
  const n = Math.ceil(reach / CELL);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (!grid[r * COLS + c]) continue;
      for (let a = -n; a <= n; a++)
        for (let b = -n; b <= n; b++) {
          const [y, x] = [r + a, c + b];
          if (Math.hypot(a, b) * CELL <= reach && x >= 0 && y >= 0 && x < COLS && y < ROWS) out[y * COLS + x] = 1;
        }
    }
  return out;
}

export class Roam {
  /** The gate is open: the way out is floor too. */
  open = false;
  /** Something in the way, all across the room: no farther than this (z) for now. */
  fence = -Infinity;
  /** One of them walks alone; the other stands in the way. */
  private alone: { x: number; z: number; r: number } | null = null;
  private closed!: Uint8Array;
  private high!: Uint8Array;
  private x: number;
  private z: number;
  private heading = 0;
  private speed = 0;
  private walked = 0;
  private gait = 0;
  private stick = { x: 0, y: 0 };
  private route: Point[] = [];
  private face: Point | null = null;
  private goal: { spot: Spot; arrive: () => boolean; armed: boolean; there: boolean; from: Point } | null = null;
  private yaw = 0;
  private height = 1.95;
  private shot: Shot | null;
  private eye = new T.Vector3();
  private aimAt = new T.Vector3();
  private lens = { fov: 44, width: 4 };
  private settled = false;
  private seen = false;
  private mark = new T.Group();
  private ring: T.Mesh;
  private gem: T.Mesh;
  private stamp: T.Mesh;
  /** Something is acted in the room. */
  busy = false;
  /** On the floor by them, pointing the way to the next place. */
  private arrow: T.Mesh;
  private wayOn = { at: -1, turn: 0 };
  /** Where the view may or may not go by the doorways to and from here (`join.ts`; null: as the room says). */
  wall: ((x: number, z: number) => boolean | null) | null = null;
  private left: { x: number; z: number; tell: (here: boolean) => void; away: boolean; since: number } | null = null;

  constructor(
    private room: T.Object3D,
    private pair: T.Object3D,
    private plan: WalkPlan,
    stamp: HTMLCanvasElement,
  ) {
    this.reread();
    [this.x, this.z] = plan.start;
    this.heading = plan.heading ?? 0;
    this.yaw = plan.heading === undefined ? 0 : wrap(plan.heading + Math.PI);
    this.shot = plan.opening;
    const gold = (opacity: number) => new T.MeshBasicMaterial({ color: '#ffd277', transparent: true, opacity, side: T.DoubleSide, toneMapped: false, depthWrite: false });
    this.ring = new T.Mesh(new T.RingGeometry(0.33, 0.4, 48), gold(0.9));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.05;
    this.gem = new T.Mesh(new T.OctahedronGeometry(0.075), gold(1));
    const map = new T.CanvasTexture(stamp);
    map.colorSpace = T.SRGBColorSpace;
    this.stamp = new T.Mesh(new T.PlaneGeometry(0.46, 0.46), new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, toneMapped: false }));
    const tip = new T.Shape();
    tip.moveTo(0, 0.15).lineTo(0.13, -0.06).lineTo(0, 0).lineTo(-0.13, -0.06).closePath();
    this.arrow = new T.Mesh(new T.ShapeGeometry(tip), gold(0.95));
    this.arrow.rotation.order = 'YXZ';
    this.arrow.visible = false;
    this.arrow.userData.air = this.mark.userData.air = true;
    room.add(this.arrow);
    this.mark.add(this.ring, this.gem, this.stamp);
    this.mark.visible = false;
    // Part of the room: it leaves with it.
    room.add(this.mark);
  }

  /** Something in the room moved: reads the floor again. */
  reread() {
    this.closed = widen(footprint(this.room, 0.11, 1.85), this.alone ? ALONE : GIRTH);
    this.high = widen(footprint(this.room, 1, this.plan.tall ?? 2.7, true), 0.2);
  }
  /** The guest walks alone towards the one who waits at `x, z` (null: together again). */
  solo(who: { x: number; z: number } | null) {
    this.alone = who && { ...who, r: 0.44 };
    this.reread();
  }
  get place() {
    return { x: this.x, z: this.z, heading: this.heading };
  }
  /** Puts them down where they already are, seen another way (one of them, then the two). */
  stand(x: number, z: number, heading: number) {
    [this.x, this.z, this.heading] = [x, z, wrap(heading)];
    this.route = [];
    this.face = null;
    this.speed = 0;
    this.settled = false;
  }
  /** The place, if they are no longer at it. */
  back(name: string): Spot | null {
    const spot = this.plan.spots[name];
    return spot && Math.hypot(spot.at[0] - this.x, spot.at[1] - this.z) > (spot.near ?? 0.5) + 0.15 ? spot : null;
  }
  /** Walks to a place by itself, then faces another. */
  walkTo(x: number, z: number, face: Point | null) {
    this.route = [...this.way([x, z]).slice(0, -1), [x, z]];
    this.face = face;
    this.settled = false;
  }
  /** Through a doorway: the view comes round behind them sooner, and passes where `lead` says. */
  swift = false;
  lead: ((eye: T.Vector3) => void) | null = null;
  /** Along these points, wherever they are. */
  follow(route: readonly Point[], face: Point | null = null) {
    this.route = [...route];
    this.face = face;
    this.stick = { x: 0, y: 0 };
    this.settled = false;
  }
  /** Whether the view may be there (seen from the room after this one). */
  sees(x: number, z: number) {
    return !this.hidden(x, z);
  }
  /**
   * They come from another room (`to`: from its place into this one's) in the middle of a step: where they are, how they walk
   * and what is seen go on as they were.
   */
  take(from: Roam, to: T.Matrix4) {
    const turn = Math.atan2(to.elements[8]!, to.elements[0]!);
    const p = new T.Vector3(from.x, 0, from.z).applyMatrix4(to);
    [this.x, this.z, this.heading] = [p.x, p.z, wrap(from.heading + turn)];
    this.speed = from.speed;
    this.walked = from.walked;
    this.gait = from.gait;
    this.height = from.height;
    this.yaw = from.shot ? wrap(this.heading + Math.PI) : wrap(from.yaw + turn);
    this.eye.copy(from.eye).applyMatrix4(to);
    this.aimAt.copy(from.aimAt).applyMatrix4(to);
    this.lens = { ...from.lens };
    this.shot = null;
    this.seen = true;
    this.settled = false;
  }
  /** Where the camera is. */
  get camera(): Point {
    return [this.eye.x, this.eye.z];
  }
  get still() {
    return !this.route.length && this.settled;
  }
  wake() {
    this.settled = false;
  }

  /** Something moves (the marks on the way too, unless `reduced`): worth drawing again. */
  lively(reduced: boolean) {
    return !this.settled || (!reduced && (this.mark.visible || this.left !== null));
  }

  steer(x: number, y: number) {
    this.stick = Math.hypot(x, y) < 0.14 ? { x: 0, y: 0 } : { x, y };
    this.settled = false;
  }
  /** A finger dragged over the view, in pixels: looks around the couple. */
  turnView(dx: number, dy: number) {
    this.yaw = wrap(this.yaw - dx * 0.007);
    this.height = Math.max(1.1, Math.min(3, this.height + dy * 0.008));
    this.shot = null;
    this.settled = false;
  }
  /** What is not drawn of the view now (0.025: nothing). */
  get nearest() {
    return this.shot?.near ?? 0.025;
  }
  /** The widest the lens may be, however narrow the screen. */
  get widest() {
    return this.shot?.most ?? 74;
  }
  /** The camera is there now, exactly (a move made of moments). */
  hold(shot: Shot) {
    this.shot = shot;
    this.seen = false;
    this.settled = false;
  }
  /** The guest's own view again, behind them. */
  behind() {
    this.shot = null;
    this.yaw = wrap(this.heading + Math.PI);
    this.seen = false;
    this.settled = false;
  }
  /** The next view is there at once, not moved to. */
  cutTo() {
    this.seen = false;
  }
  view(name: string) {
    this.shot = this.plan.views[name] ?? this.shot;
    this.settled = false;
  }

  /** The next place to go; `arrive` answers whether the visit could take it (else it is asked again). */
  aim(name: string | null, arrive: () => boolean = () => true) {
    const spot = name ? this.plan.spots[name] : undefined;
    this.route = [];
    this.goal = spot ? { spot, arrive, armed: !this.near(spot), there: false, from: [this.x, this.z] } : null;
    this.settled = false;
  }
  /** They walk there by themselves (`now`: at once). */
  goTo(now: boolean) {
    const goal = this.goal;
    if (!goal) return;
    const way = now ? null : this.way(goal.spot.at);
    if (way?.length && !this.near(goal.spot)) {
      this.route = way;
      this.shot = null;
    } else {
      // No movement wanted, or no way there: they are there.
      if (!this.near(goal.spot)) [this.x, this.z] = goal.spot.at;
      goal.there = true;
    }
    this.settled = false;
  }

  /** They are as good as there: at the doorway, however they walked round the ring before it. */
  reached(name: string) {
    if (this.goal && this.goal.spot === this.plan.spots[name]) this.goal.there = true;
  }

  /** Tells when they walk on from where they are now, and when they come back. */
  stay(tell: ((here: boolean) => void) | null) {
    this.left = tell && { x: this.x, z: this.z, tell, away: false, since: 0 };
  }
  private floorAt(x: number, z: number) {
    const g = this.plan.ground;
    if (typeof g === 'function') return g(x, z);
    return g ? g.y * Math.max(0, Math.min(1, (g.r + 0.1 - Math.hypot(x - g.at[0], z - g.at[1])) / 0.2)) : 0;
  }

  private near(spot: Spot) {
    return Math.hypot(spot.at[0] - this.x, spot.at[1] - this.z) < (spot.near ?? 0.5);
  }
  private shut(x: number, z: number) {
    const k = cell(x, z);
    const { bounds = BOUNDS, beyond } = this.plan;
    if (k < 0 || z < this.fence) return true;
    if (this.alone && Math.hypot(x - this.alone.x, z - this.alone.z) < this.alone.r) return true;
    const { post } = this.plan;
    // By whole cells, like everything read from the room.
    if (post && Math.hypot(middle(k)[0] - post.at[0], middle(k)[1] - post.at[1]) < post.r) return true;
    const inside = x >= bounds.x[0] && x <= bounds.x[1] && z >= bounds.z[0] && z <= bounds.z[1];
    if (beyond) return !(inside && !this.closed[k]) && !(this.open && beside(beyond.way, x, z) < beyond.half);
    return !inside || this.closed[k] === 1 || (!this.open && z < GATE);
  }
  /** Where the camera may not be. */
  private hidden(x: number, z: number) {
    const shut = this.wall?.(x, z) ?? null;
    if (shut !== null) return shut;
    const k = cell(x, z);
    if (k < 0 || this.high[k]) return true;
    const { bounds, beyond, entry } = this.plan;
    if (!bounds) return Math.abs(x) > 3.35 || z > 4.7 || z < -4.5;
    const inside = x > bounds.x[0] - 0.35 && x < bounds.x[1] + 0.35 && z > bounds.z[0] - 0.35 && z < bounds.z[1] + 0.35;
    if (entry && beside(entry.way, x, z) < entry.half) return false;
    return !inside && !(this.open && beyond && beside(beyond.way, x, z) < beyond.half + 0.2);
  }

  /** The shortest way over the free floor, straightened. */
  private way(to: Point): Point[] {
    const start = cell(this.x, this.z);
    const end = cell(...to);
    if (start < 0 || end < 0) return [];
    const from = new Int32Array(COLS * ROWS).fill(-1);
    const cost = new Float32Array(COLS * ROWS).fill(Infinity);
    const guess = (i: number) => Math.hypot(...([0, 1].map((k) => middle(i)[k as 0 | 1] - to[k as 0 | 1]) as [number, number])) / CELL;
    const open = new Map([[start, guess(start)]]);
    cost[start] = 0;
    while (open.size) {
      let i = -1;
      let best = Infinity;
      for (const [k, f] of open) if (f < best) [i, best] = [k, f];
      open.delete(i);
      if (i === end) break;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const [x, z] = middle(i);
          const k = a || b ? cell(x + b * CELL, z + a * CELL) : -1;
          if (k < 0 || this.shut(...middle(k))) continue;
          const c = cost[i]! + Math.hypot(a, b);
          if (c >= cost[k]!) continue;
          cost[k] = c;
          from[k] = i;
          open.set(k, c + guess(k));
        }
    }
    if (from[end] === -1) return [];
    const path: Point[] = [to];
    for (let i = from[end]!; i !== start && i >= 0; i = from[i]!) path.unshift(middle(i));
    const out: Point[] = [];
    let here: Point = [this.x, this.z];
    for (let i = 0; i < path.length; ) {
      let j = path.length - 1;
      while (j > i && !this.clear(here, path[j]!)) j--;
      out.push((here = path[j]!));
      i = j + 1;
    }
    return out;
  }
  private clear(a: Point, b: Point) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CELL / 2));
    for (let i = 1; i <= n; i++) if (this.shut(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
    return true;
  }

  /** One moment: moves the couple. Returns their pose: seconds into the walk, and how much of it is walking. */
  step(dt: number, reduced: boolean): { time: number; gait: number } {
    let dx = 0;
    let dz = 0;
    let push = 0;
    if (this.stick.x || this.stick.y) {
      this.route = [];
      this.shot = null;
      this.face = null;
      const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)];
      dx = s * this.stick.y + c * this.stick.x;
      dz = c * this.stick.y - s * this.stick.x;
      push = Math.min(1, Math.hypot(dx, dz));
    } else if (this.route.length) {
      const next = this.route[0]!;
      dx = next[0] - this.x;
      dz = next[1] - this.z;
      const left = Math.hypot(dx, dz);
      push = this.route.length > 1 ? 1 : Math.min(1, 0.3 + left * 1.6);
      if (left < (this.route.length > 1 ? 0.18 : 0.06)) this.route.shift();
    }
    const going = push > 0;
    const facing = going ? Math.atan2(dx, dz) : this.face ? Math.atan2(this.face[0] - this.x, this.face[1] - this.z) : this.heading;
    const off = wrap(facing - this.heading);
    const turn = towards(0, off, dt * Math.min(4.2, 0.6 + Math.abs(off) * 5));
    this.heading = wrap(this.heading + turn);
    this.speed += (push * PACE * Math.max(0, Math.cos(off)) - this.speed) * (1 - Math.exp(-dt * 9));
    if (!going && this.speed < 0.03) this.speed = 0;

    const reach = this.speed * dt;
    const [mx, mz] = [Math.sin(this.heading) * reach, Math.cos(this.heading) * reach];
    const [ox, oz] = [this.x, this.z];
    const stuck = this.shut(ox, oz);
    // Along whatever is in the way, never into it.
    if (stuck || !this.shut(ox + mx, oz + mz)) [this.x, this.z] = [ox + mx, oz + mz];
    else if (!this.shut(ox + mx, oz)) this.x += mx;
    else if (!this.shut(ox, oz + mz)) this.z += mz;
    const moved = Math.hypot(this.x - ox, this.z - oz) + Math.abs(turn) * 0.22;
    this.walked += moved;
    const stepping = dt > 0 && moved / dt > 0.12;
    if (dt > 0) this.gait = towards(this.gait, stepping ? 1 : 0, dt * 5);

    // A thumb's push to the side brings the view round behind them.
    if (going && !this.shot) {
      const behind = wrap(this.heading + Math.PI - this.yaw);
      this.yaw = wrap(this.yaw + Math.sin(behind) * dt * (this.swift ? 3.6 : this.stick.x || this.stick.y ? 0.85 : 1.5));
    }

    const goal = this.goal;
    if (goal) {
      const near = this.near(goal.spot);
      // Offered where they already stand: a step is enough, they need not go away and come back.
      if (!near || Math.hypot(goal.from[0] - this.x, goal.from[1] - this.z) > 0.3) goal.armed = true;
      if (near && goal.armed && !this.route.length) goal.there = true;
      if (goal.there && goal.arrive()) {
        if (goal.spot.face) this.face = goal.spot.face;
        if (this.goal === goal) this.aim(null);
      }
    }
    const { left } = this;
    if (left) {
      const far = Math.hypot(left.x - this.x, left.z - this.z);
      left.since += dt;
      // Long enough to be read, even walking by.
      if (!left.away && far > 0.6 && left.since > 2.5) left.tell(!(left.away = true));
      else if (left.away && far < 0.45) left.tell(!(left.away = false));
    }
    if (reduced) {
      this.gait = 0;
      if (this.face) this.heading = Math.atan2(this.face[0] - this.x, this.face[1] - this.z);
    }
    this.pair.position.set(this.x, 0.024 + (1 - this.gait) * STAND_LIFT + this.floorAt(this.x, this.z), this.z);
    this.pair.rotation.set(0, this.heading, 0);
    this.settled = !going && this.speed === 0 && this.gait === 0 && Math.abs(off) < 0.01;
    return { time: this.walked / STRIDE, gait: this.gait };
  }

  /** The camera behind them (or a set view), eased. */
  frame(dt: number, reduced: boolean, t: number, tall: boolean, look: (x: number, y: number, z: number, lx: number, ly: number, lz: number, f: number, width: number) => void) {
    const s = (tall && this.shot?.upright) || this.shot;
    const from = new T.Vector3();
    const to = new T.Vector3();
    if (s) {
      from.set(...s.from);
      to.set(...s.to);
      if (tall && this.shot !== this.plan.opening) {
        const [up, near] = s.tall ?? [0.25, 0.4];
        to.x += (this.x - to.x) * near;
        to.y += up;
        to.z += (this.z - to.z) * near;
      }
    } else {
      const [a, b] = [Math.sin(this.yaw), Math.cos(this.yaw)];
      // As far back as nothing tall comes between.
      let far = 1.3;
      for (; far < 3.5; far += CELL / 2) {
        const [x, z] = [this.x + a * far, this.z + b * far];
        if (this.hidden(x, z)) break;
      }
      // Just up to it, not a step further or nearer each time: as they walk the view would tremble.
      if (far > 1.3 && far < 3.5) {
        let near = far - CELL / 2;
        for (let i = 0; i < 6; i++) {
          const half = (near + far) / 2;
          if (this.hidden(this.x + a * half, this.z + b * half)) far = half;
          else near = half;
        }
      }
      const y = this.floorAt(this.x, this.z);
      from.set(this.x + a * far, this.height + y, this.z + b * far);
      to.set(this.x - a * 0.5, 1.22 + y, this.z - b * 0.5);
    }
    if (!this.seen) {
      // The first moment of the room: there at once.
      this.seen = true;
      this.eye.copy(from);
      this.aimAt.copy(to);
      if (s) this.lens = { fov: s.fov, width: s.width };
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * (s ? 3.2 : 5));
    const rest = this.eye.distanceTo(from) + this.aimAt.distanceTo(to);
    this.eye.lerp(from, k);
    // On its way the camera goes round them, not through.
    if (k < 1) {
      const [x, z] = [this.eye.x - this.x, this.eye.z - this.z];
      const near = Math.hypot(x, z);
      const room = Math.min(1.15, Math.hypot(from.x - this.x, from.z - this.z));
      if (near < room) {
        const [a, b] = near > 0.05 ? [x / near, z / near] : [Math.cos(this.heading), -Math.sin(this.heading)];
        // A little to the side too, so that it doesn't stop in front of them.
        const side = 0.6 * (1 - near / room);
        this.eye.x = this.x + (a - b * side) * room;
        this.eye.z = this.z + (b + a * side) * room;
      }
    }
    this.lead?.(this.eye);
    this.aimAt.lerp(to, k);
    this.lens.fov += ((s?.fov ?? 44) - this.lens.fov) * k;
    this.lens.width += ((s?.width ?? 2.7) - this.lens.width) * k;
    if (rest > 0.004 && !reduced) this.settled = false;
    look(this.eye.x, this.eye.y, this.eye.z, this.aimAt.x, this.aimAt.y, this.aimAt.z, this.lens.fov, this.lens.width);
    const beat = reduced ? 0 : Math.sin(t * 3.2);
    this.ring.scale.setScalar(1 + beat * 0.08);
    this.gem.position.y = 0.62 + beat * 0.05;
    this.gem.rotation.y = t * 1.6;
    this.stamp.position.y = 1.15 + beat * 0.05;
    this.point(t, beat);
    this.stamp.rotation.y = Math.atan2(this.eye.x - this.mark.position.x, this.eye.z - this.mark.position.z);
  }

  /** The mark on the next place, and the arrow on the floor towards it. */
  private point(t: number, beat: number) {
    const { goal, left } = this;
    // Nowhere new to go while something they walked away from still waits for an answer: back there.
    const at = goal ? goal.spot.at : left?.away ? ([left.x, left.z] as const) : null;
    const far = at ? Math.hypot(at[0] - this.x, at[1] - this.z) : 0;
    this.arrow.visible = far > 1.2;
    const stamp = goal?.spot.mark === 'stamp';
    // Where they already are (its words are on the screen): nothing to find, but a stamp never goes unseen.
    this.mark.visible = Boolean(at) && (stamp || !goal || goal.armed || !this.near(goal.spot));
    if (!at) return;
    // Never in the way of a view that is acted, or of them meeting again.
    this.stamp.visible = stamp && !this.busy;
    this.gem.visible = !stamp;
    this.mark.position.set(at[0], this.floorAt(...at), at[1]);
    if (!this.arrow.visible) return;
    if (Math.abs(t - this.wayOn.at) > 0.3) {
      const next = this.way(at)[0] ?? at;
      this.wayOn = { at: t, turn: Math.atan2(next[0] - this.x, next[1] - this.z) };
    }
    const now = this.arrow.rotation.y - Math.PI;
    const turn = now + wrap(this.wayOn.turn - now) * 0.15;
    const reach = 0.92 + beat * 0.04;
    const [x, z] = [this.x + Math.sin(turn) * reach, this.z + Math.cos(turn) * reach];
    this.arrow.position.set(x, 0.06 + Math.max(this.floorAt(x, z), this.floorAt(this.x, this.z)), z);
    this.arrow.rotation.set(-Math.PI / 2, turn + Math.PI, 0);
  }
}
