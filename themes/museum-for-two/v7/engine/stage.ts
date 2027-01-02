/**
 * The museum in 3D (three.js): the couple, the room they are in and the camera. From the owner's handoff
 * ("Bahjaaa, a museum for two"): the characters, rooms, camera moves and hand hold are as approved there. Loaded on its
 * own (dynamic import), one room at a time, and draws only when something moves.
 */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { dinosaurPlate, initials, letterOf, lightWord, pairOf, plinthRows, skyLines, type DanceKey, type GiftKey, type Museum, type PoseKey } from './data';
import { Heads } from './hair';
import { Wardrobe } from './wardrobe';
import { halo, paint, type Living, type Tint } from './baked';
import { Couple, type Who } from './couple';
import { Plead } from './plead';
import { Kerchief, PHRASE, ROUNDS } from './dance';
import { Fireflies } from './fireflies';
import { named, sized, Souvenir } from './souvenir';
import { Ahead } from './ahead';
import { asMade, twoFriends } from './friends';
import { type GestureKey, type Gestures, LASTS, loadGestures, MEETING } from './gestures';
import { loadShakes, SHAKE_LASTS, SHAKING } from './shakes';
import { BAKED, CAST, GIFT_MODELS, HALLS, ON_COUNTERS, PATHS, ROOMS, SILK, standsIn } from './models';
import { unpack } from './unpack';
import { across, arrival, aside, barred, Doorway, frameOf, JOINS, onward, passage, past, through, type Seam, unseen } from './join';
import { loadPicture, pages, PANE, pixelled, plaque, stamp, writeFitted, writeLetter, star, stripes } from './pixels';
import { Marble } from './marble';
import { Mirrors } from './mirrors';
import { contact, Globe, PAST, SWUNG } from './globe';
import { inRoom, MOMENTS, Swans } from './swans';
import { Woven } from './woven';
import { arrange, CIRCLE, CREST, DESK, FOSSIL, PLASMA, PULL, Roam, stages, TASSEL, THEATER, WALKS, type Shot } from './roam';
import { Silk } from './silk';
import type { Scene, Scenes } from './scene';

const v3 = (...p: [number, number, number]) => new T.Vector3(...p);
const PI = Math.PI;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const FONT = "'MFT Serif', 'MFT Arabic', serif";

/** The court: the guest's steps to the one who waits, then the hand, then a look up at their names. */
const MEET = { reach: 1150, clasp: 900, look: 1700, names: 2300 };
/** Two friends: into the greeting and out of it, how much slower than it was made, a step closer; the camera before them. */
const GREET = { ready: 420, slower: 1.1, closer: 900 };
const GREETING: Shot = { from: [0.3, 1.9, 3.75], to: [0, 1.17, 0], fov: 37, width: 2.7, tall: [0, 0] };
/** The bench: back to the seat, down, a look at the paint, and back. */
const SIT = { back: 700, down: 1500, rest: 900, paint: 2100, up: 1250, out: 620 };
/** Where they stand before the bench: at the ring, and with their knees at the seat. */
const BENCH = { ring: -0.4, seat: -0.02 };
/** The recliner under the dome, the same way. */
const RECLINER = { ring: 0.28, seat: 0.61 };
/** The marble couple (the owner's room 3): the statue's size, its middle (z) and the plinth's top; where the two take its pose. */
const STATUE = { size: 1.48, z: -0.255, y: 0.78, match: 2.216 };
/** The tassel: the hand to it, the pull, let go; the silk; the camera along the marble, and the two beside it. */
const UNVEIL = { reach: 800, pull: 420, rest: 220, free: 900, silk: 2100, still: 700, marble: 5200, match: 1900 };
const GRIP_Y = 1.535;
/** The designer's lens (millimetres on a 36 wide film) as an angle, in a 16 to 9 picture. */
const lens = (mm: number) => (2 * Math.atan(10.125 / mm) * 180) / PI;
/** What the long mirrors behind the hall are the colour of: its own dusk. */
const GLASS: Record<DanceKey, string> = { govend: '#5a3a26', chobi: '#54382f', waltz: '#8a6a50', freestyle: '#8a6a50' };
/**
 * The dance (room 12), in milliseconds: the curtain drawn as they take their places; then the phrase, twice over: their feet, once
 * round them, and the look they share.
 */
const DANCE = { curtain: 2100, feet: 1750, look: 1200, glance: 1500, back: 1000, home: 1150 };
const STEPS: Shot = { from: [-0.56, 0.481, 2.32], to: [0.378, 0.3855, -1.567], fov: lens(38), width: 1.7, tall: [0, 0] };
/** Round the two of them, from one side to the other. */
const arcShot = (u: number): Shot => {
  const a = -0.42 + 0.84 * u;
  return { from: [3.95 * Math.sin(a), 1.58 - 0.24 * (2 * u - 1) ** 2, 3.95 * Math.cos(a)], to: [0, 1.067, -0.02], fov: lens(33), width: 2.9, tall: [0, 0] };
};
/** A camera round a point of the floor, looking at `y`, `lift` over it. */
const round = (z: number, y: number, turn: number, far: number, mm: number, lift: number, width: number): Shot => ({
  from: [far * Math.sin(turn), y + lift, z + far * Math.cos(turn)], to: [0, y, z], fov: lens(mm), width, tall: [0, 0],
});

/** Along the statue: from the hands up to the faces, then a quarter round it. */
const marbleShot = (u: number, pose: PoseKey): Shot => {
  const frame = u * 78;
  const v = ease(frame / 38);
  const t = ease((frame - 38) / 40);
  // Hand in hand, their hands are lower and nearer to them, and their heads higher.
  const [hands, near, back, heads] = pose === 'hands' ? [2.19, 0.23, 0.45, 3.2] : [2.369, 0.452, 0, 3.109];
  return round(STATUE.z + near * (1 - v), hands + (heads - hands) * v - 0.152 * t, ((-14 - 34 * v + 90 * t) * PI) / 180, 1.365 + (0.45 + back) * v + 0.606 * t, 65 - 20 * v - 9 * t, 0.106, 0.85 + 0.6 * t);
};
/**
 * A statue made for them, whatever its pose, always from in front (owner, 2026-12-31: one made from a picture looks flat from the
 * side): the middle of it, up to the faces, then back until all of it is seen.
 */
const ownShot = (u: number, { high, reach, low = 0.52 }: { high: number; reach: number; low?: number }): Shot => {
  const v = ease((u * 78) / 38);
  const t = ease((u * 78 - 38) / 40);
  const y = STATUE.y + high * (low + (0.8 - low) * v - 0.28 * t);
  const far = Math.max(reach + 1, high * (0.8 + 0.08 * v)) + high * 0.8 * t;
  return round(STATUE.z, y, ((-4 + 4 * v + 3 * t) * PI) / 180, far, 36 - 6 * t, 0.106, reach * (1.1 + 0.2 * v + 0.9 * t));
};
/** The same view of the two of them, in the same pose. */
const matchShot = (t: number, side = 42, wide = 0, lower = 0): Shot =>
  round(STATUE.match, 1.474 - lower + 0.024 * t + 0.012 * wide, ((side - (side - 7) * t) * PI) / 180, 2.421 / STATUE.size + 0.246 * t, 36 + wide, 0.072 + 0.087 * t, 1 + wide * 0.03);
/** The dinosaur: they turn to it; along its ribs to the skull; the whole hall; a glance at each other, then up into the jaws; its plaque. */
const FOSSILS = { turn: 700, ribs: 3200, wide: 1700, faces: 3000, plaque: 900 };
const JAWS = v3(4.05, 3.41, 0.1);
const PLAQUE = v3(2.36, 0.916, 1.09);
/** The designer's own moments of the first move: when, from where, to where, with which lens. */
const RIBS = [
  { u: 0, from: v3(0.206, 1.181, 3.532), to: v3(1.066, 2.17, -0.036), mm: 40 },
  { u: 0.345, from: v3(2.108, 1.814, 3.891), to: v3(2.04, 2.766, -0.028), mm: 39.3 },
  { u: 0.776, from: v3(4.814, 2.686, 3.559), to: v3(3.818, 3.686, -0.049), mm: 35.6 },
  { u: 1, from: v3(5.172, 2.738, 3.415), to: v3(3.989, 3.704, -0.058), mm: 34 },
];
const RIBS_FROM = new T.CatmullRomCurve3(RIBS.map((k) => k.from));
const RIBS_TO = new T.CatmullRomCurve3(RIBS.map((k) => k.to));
const ribShot = (u: number): Shot => {
  const i = Math.max(1, RIBS.findIndex((k) => k.u >= u));
  const [a, b] = [RIBS[i - 1]!, RIBS[i]!];
  const t = (u - a.u) / (b.u - a.u);
  const along = (i - 1 + t) / 3;
  return { from: RIBS_FROM.getPoint(along).toArray(), to: RIBS_TO.getPoint(along).toArray(), fov: lens(a.mm + (b.mm - a.mm) * t), width: 1, near: 2.059 };
};
/** Over the south wall: the skeleton, the amber window and the two of them, small. */
const hallShot = (t: number): Shot => ({ from: [-3.17 + 0.5 * t, 5.34, 15.65 - 0.4 * t], to: [-0.267, 2.57, -0.13], fov: lens(40.81), width: 14.6, near: 10.2 });
/** Where something else stands in place of the dinosaur (owner, 2026-12-31): its middle, the rock's top, its usual height and its front. */
const BEAST = { x: 1.05, y: 0.2, high: 5, front: 0.75 };
/** Where the skeleton is, and nothing else. */
const BONES = new T.Box3(v3(-5.6, 0.2, -2.12), v3(5.12, 4.8, 0.45));
/** The same moments before it, from in front: low at its side, up to its face. */
const beastShot = (u: number, { top, x }: { top: number; x: number }): Shot => ({
  from: [x - 1.5 + 2.2 * u, 1.1 + 0.9 * u, 4.3], to: [x, BEAST.y + (top - BEAST.y) * (0.35 + 0.35 * u), -0.6], fov: lens(20 + 3 * u), width: 2, near: 1.5,
});
/** Two friends looking up, from before them and a little above. */
const lookingUp = ({ x, z, heading }: { x: number; z: number; heading: number }, t: number): Shot => {
  const [s, c] = [Math.sin(heading + 0.35), Math.cos(heading + 0.35)];
  const far = 2.25 - 0.15 * t;
  return { from: [x + s * far, 1.95 + 0.1 * t, z + c * far], to: [x, 1.38, z], fov: lens(36), width: 1.5, near: 0.3 };
};
/** From between the jaws, down to their faces. */
const facesShot = (t: number): Shot => ({ from: [4.103 - 0.02 * t, 2.869 + 0.215 * t, 1.279 + 0.091 * t], to: [3.212, 1.33, 2.473], fov: lens(38 + 4 * t), width: 1.2 });
/**
 * The crest: the hands to the two stars, the halves together, a moment; then from the entrance: the hands back, the crest up
 * over the gate, and four pairs of knights bowing, the nearest first (seconds between them; down, held, up again).
 */
const CEREMONY = { turn: 350, reach: 1000, join: 750, rest: 550, free: 700, rise: 1900, after: 600 };
const BOW = { next: 0.417, down: 0.625, held: 1.167, up: 1.875, angle: 0.29, /** The hands on the hilt, from the sword's tip. */ grip: 1.29, /** Two friends are saluted for longer: every sword up at once. */ salute: [0.9, 2.9, 4] as [number, number, number] };
const BOWS = (BOW.next * 3 + BOW.up) * 1000;
/** Where the knights stand turned to (their pairs from the entrance on). */
const RANKS = [0.888, 0.888, 0.888, 0.47];
/** The halves in front of the two, how far apart, and over the gate; the star on each, from its half's middle. */
const HALF = { apart: 0.146, low: [1.58, -3.916], high: [3.105, -6.118], grown: 0.087, star: [0.457, -0.232, 0.066] } as const;
const bowAt = (s: number, [down, held, up]: readonly [number, number, number] = [BOW.down, BOW.held, BOW.up]) => (s < held ? ease(s / down!) : 1 - ease((s - held!) / (up! - held!)));
/** From the entrance, a little nearer as they bow. */
const knightsShot = (t: number): Shot => ({ from: [0, 1.75, 6.95 - 0.5 * t], to: [0, 2.5, -1.2], fov: lens(24), width: 5.4 });
/**
 * The globe: they let go, each walks round to their side, a fingertip each on the glass; the arcs meet; the needle runs past
 * its numbers and the words are lit; then the two of them again. Pushed on, they meet behind the globe, hand in hand.
 */
const RESONANCE = { turn: 300, part: 450, gather: 550, reach: 1050, arcs: 700, glow: 1300, read: 1700, faces: 1500, back: 650, /** Seconds held, from nothing to full. */ hold: 2 };
const touchShot = (t: number): Shot => ({ from: [0, 1.48, 2.95 - 0.23 * t], to: [0, 1.497, 0], fov: lens(40), width: 2.62 });
const meterShot = (t: number): Shot => ({ from: [0, 0.566, 1.76 - 0.1 * t], to: [0, 0.532, 0.6], fov: lens(42), width: 0.93 });
/** Both their hands and the whole meter. */
const fillShot: Shot = { from: [0, 1.25, 3.3], to: [0, 1.06, 0], fov: lens(33), width: 2.7 };
/** From one shot to another. */
const blend = (a: Shot, b: Shot, u: number): Shot => {
  const mix = (x: readonly number[], y: readonly number[]) => x.map((v, i) => v + (y[i]! - v) * u) as [number, number, number];
  return { from: mix(a.from, b.from), to: mix(a.to, b.to), fov: a.fov + (b.fov - a.fov) * u, width: (a.width ?? 0) + ((b.width ?? 0) - (a.width ?? 0)) * u };
};
const pairShot = (t: number): Shot => ({ from: [0, 1.6, 3.25 - 0.4 * t], to: [0, 1.5, 0], fov: 35, width: 2.95 });
/** The two colours as light: as chosen, deeper, as strong as each other. */
const asLight = (hex: string) => {
  const c = new T.Color(hex);
  const low = Math.min(c.r, c.g, c.b) * 0.82;
  c.setRGB(c.r - low, c.g - low, c.b - low);
  return c.multiplyScalar(0.86 / Math.max(c.r, c.g, c.b));
};
/**
 * The circle: from behind their heels the first threads leave their shoes; the camera climbs over the two loops and comes down
 * before the heart, its two ends almost touching. Woven: they join, the word lights up from its middle, near, then all of it.
 */
const WEAVING = { turn: 300, heels: 1500, climb: 4600, join: 500, word: 1100, near: 3000, back: 900 };
const APART = 0.972;
const heelShot = (t: number): Shot => ({ from: [0, 0.36 + 0.06 * t, 3.05 - 0.2 * t], to: [0, 0.24, 1.3], fov: lens(32), width: 1.5, tall: [0, 0] });
/** Over the circle and down again: where, looking at, lens; how far along. */
const CLIMB: readonly (readonly [number, T.Vector3Tuple, T.Vector3Tuple, number])[] = [
  [0, [0, 1.85, 5.45], [0, 0.55, 1], 26], [0.3, [0, 4.3, 4.7], [0, 0.21, 0.79], 25], [0.52, [0, 5.85, 1.45], [0, 0, 0.534], 25], [0.64, [0, 5.85, 1.45], [0, 0, 0.534], 25],
  [1, [0, 2.05, 6.04], [0, 1.72, -0.58], 22.8],
];
const climbShot = (t: number): Shot => {
  const i = Math.max(1, CLIMB.findIndex(([at]) => at >= t));
  const [[a, p, q, m], [b, p1, q1, m1]] = [CLIMB[i - 1]!, CLIMB[i]!];
  const u = ease((t - a) / (b - a));
  const mix = (x: T.Vector3Tuple, y: T.Vector3Tuple) => x.map((v, k) => v + (y[k]! - v) * u) as T.Vector3Tuple;
  return { from: mix(p, p1), to: mix(q, q1), fov: lens(m + (m1 - m) * u), width: 4.6, tall: [0, 0] };
};
const wordShot = (t: number): Shot => ({ from: [0, 2.62, 3.6 - 0.3 * t], to: [0, 2.66, -1.3], fov: lens(32), width: 3.7, tall: [0, 0] });
/**
 * The letter: a step to the desk, the guest's hand on the case's knob, the case lifted; the envelope slides out and leans to
 * them; the seal pressed; the flap, the page rising out of it, held; folded, back in its envelope.
 */
const LETTER = { turn: 250, step: 650, reach: 650, lift: 800, open: 900, back: 650, slide: 950, press: 620, wax: 420, flap: 620, rise: 1000, held: 900, near: 1300, turned: 620, fold: 900 };
/** In radians: how far the case opens, how far the hand goes with it, how the envelope leans, the flap; the page's own place. */
const CASE = { open: -1.37, led: -0.42, knob: [0.704, 0.128] } as const;
const LEAN = { y: 1.313, z: 0.461, turn: 0.752 };
const FLAP = -2.55;
const PAGE = { w: 0.676, h: 0.708, y: 1.422, z: 0.454, turn: 1.097 - PI / 2 };
/** The knob, with the case so far open. */
const knobAt = (turn: number) => {
  const [r, up] = CASE.knob;
  return v3(0, 1.05 + up * Math.cos(turn) - r * Math.sin(turn), -0.362 + up * Math.sin(turn) + r * Math.cos(turn));
};
/** From the seal to what the hand closes on (`GRIP` in couple.ts), so that its fingertips are on the heart. */
const TOUCH = { side: 0.068, up: 0.03, back: 0.085 };
/** Beside the guest's free hand (`s`: 1 on the right): the case; from above: the envelope. */
const caseShot = (s: number, t: number): Shot => ({ from: [s * (1.42 - 0.1 * t), 1.92, 1.62 - 0.1 * t], to: [s * 0.1, 1.18, 0.12], fov: lens(30), width: 1.7, tall: [0, 0] });
const sealShot = (t: number): Shot => ({ from: [0, 2.5 - 0.1 * t, 0.98], to: [0, 1.22 + 0.05 * t, 0.36], fov: lens(33 + 5 * t), width: 1, tall: [0, 0] });
/** The designer's shoulder and reading views. */
const shoulderShot = (t: number): Shot => ({ from: [-0.72 + 0.12 * t, 2.02, 1.68], to: [0, 1.28, 0.27], fov: lens(30), width: 1.4, tall: [0, 0] });
const readShot = (t: number): Shot => ({ from: [0, 2.0, 1.36 - 0.08 * t], to: [0, 1.422, 0.454], fov: lens(24 + t), width: 0.95, tall: [0, 0] });
/** The page held before their eyes, straight on: as high as the picture, so that it is read on the paper itself. */
const nearShot = (t: number): Shot => {
  const u = ease(t);
  const far = 0.95 - 0.19 * u;
  const [a, b] = [readShot(1), { from: [0, PAGE.y - Math.sin(PAGE.turn) * far, PAGE.z + Math.cos(PAGE.turn) * far], to: [0, PAGE.y, PAGE.z] }];
  const mix = (x: readonly number[], y: readonly number[]) => x.map((v, i) => v + (y[i]! - v) * u) as unknown as T.Vector3Tuple;
  return { from: mix(a.from, b.from), to: mix(a.to, b.to), fov: a.fov + ((360 / PI) * Math.atan((PAGE.h * 0.515) / far) - a.fov) * u, width: 0.72, tall: [0, 0] };
};
/** The lift: its doors close on the two of them; from inside, up past the dusk to the first stars. */
const LIFT = { height: 3.85, doors: 1500, rise: 5600, stars: 1500 };
const doorsShot = (t: number): Shot => ({ from: [0, 1.62, -0.9 - 0.25 * t], to: [0, 1.5, -5], fov: lens(26), width: 2.4, tall: [0, 0] });
/** The camera rides behind them: the wall over the doors, between it and them, is not drawn (`near`). */
const rideShot = (t: number, up: number): Shot => ({ from: [0.34 - 0.1 * t, 1.62 + up, -4.02], to: [-0.1, 1.5 + up, -6.2], fov: lens(20), width: 1.8, tall: [0, 0], most: 86, near: 0.7 });
/** A shot between the owner's own moments: [moment, from, looking at, lens]. */
type Moment = readonly [number, T.Vector3Tuple, T.Vector3Tuple, number];
const between = (moments: readonly Moment[], at: number, width: number): Shot => {
  const i = Math.max(1, moments.findIndex(([f]) => f >= at) + (at > moments.at(-1)![0] ? moments.length : 0));
  const [a, b] = [moments[Math.min(i, moments.length - 1) - 1]!, moments[Math.min(i, moments.length - 1)]!];
  const u = ease((at - a[0]) / (b[0] - a[0]));
  const mix = (x: T.Vector3Tuple, y: T.Vector3Tuple) => x.map((v, k) => v + (y[k]! - v) * u) as T.Vector3Tuple;
  return { from: mix(a[1], b[1]), to: mix(a[2], b[2]), fov: lens(a[3] + (b[3] - a[3]) * u), width, tall: [0, 0] };
};
/**
 * The planetarium, in milliseconds and the owner's moments: one points up, the first star comes where they point, then the
 * other's; joined, the wire runs from star to star, wide, and the words are lit under the swans.
 */
const SKY = { find: 3900, found: 60, join: 1300, joined: 78, trace: 3400, read: 1300, hold: 900 };
const LOOK_UP: readonly Moment[] = [
  [12, [-1.294, 1.3, 2.518], [0.2, 1.49, 0.7], 37], [31, [-1.294, 1.3, 2.518], [0.2, 1.49, 0.7], 37], [48, [-0.825, 1.361, 2.249], [0.14, 1.612, 0.23], 29], [60, [0, 1.598, 2.648], [0, 4.42, -2.46], 31],
];
const bothSwans = (t: number): Shot => ({ from: [0.12, 1.43, 4.56 - 0.25 * t], to: [0, 2.637, -1.84], fov: lens(20.68), width: 4.6, tall: [0, 0] });
/** The dishes on the shop's counters, from the teddy's on (z): what lies there for two friends, left and right. */
const COUNTER: readonly (readonly [number, (typeof ON_COUNTERS)[number], (typeof ON_COUNTERS)[number]])[] = [[0.69, 'duck', 'cup'], [0.15, 'cup', 'pizza'], [-0.39, 'bracelets', 'duck'], [-0.93, 'pizza', 'bracelets'], [-1.46, 'duck', 'cup']];
/** The garden: the first lantern, near; the lights run on as they walk to the middle; the hug, an arc round it. */
const GARDEN = { spark: 1100, rest: 500, run: 4600, still: 700, part: 420, turn: 1000, close: 1900, hold: 1500, open: 1100, dark: -3.8, all: 14.6 };
/** Two friends there: their secret handshake, from before them, near for the hands; then a photograph of two heroes. */
const SHAKE = { apart: 800, ready: 450, slower: 1.3, pose: 620, still: 900, close: 800 };
const SHAKE_SHOTS: readonly Moment[] = [
  [0, [0.25, 1.85, -3.3], [0, 1.08, 0], 36], [0.12, [0.25, 1.85, -3.2], [0, 1.1, 0], 36], [0.24, [0.14, 1.66, -2.3], [0, 1.36, 0], 33], [0.8, [-0.1, 1.64, -2.2], [0, 1.36, 0], 33], [1, [-0.2, 1.75, -3], [0, 1.1, 0], 36],
];
const HEROES_SHOT: Shot = { from: [0.25, 1.6, -3.5], to: [0, 1.3, 0], fov: 41, width: 2.6, tall: [0, 0] };
const LANTERN = v3(-1.197, 0.66, 2.807);
const sparkShot = (t: number): Shot => ({ from: [-1.64 + 0.05 * t, 1.02, 3.974 - 0.08 * t], to: [-1.195, 0.625, 2.806], fov: lens(42), width: 0.9, tall: [0, 0] });
const TO_MIDDLE: readonly Moment[] = [[0, [-1.518, 1.286, 4.5], [-0.178, 1.292, 1.158], 27], [0.55, [-0.429, 1.697, 4.5], [0, 1.42, 0.388], 25], [1, [0.19, 1.529, 4.98], [0, 1.565, 0], 24.2]];
const ROUND_THEM: readonly Moment[] = [[0, [-0.73, 1.667, 3.407], [0, 1.078, 0], 33], [0.48, [-0.142, 1.584, 2.747], [0, 1.245, 0], 43], [1, [0.52, 1.712, 2.401], [0, 1.401, 0], 47.5]];
/** One of the two on a way of their own: along it at a walk, slowing at its end, turning to a point over its last steps. */
function stroll(way: readonly (readonly [number, number])[], side: -1 | 1, from: number, to: number) {
  const curve = new T.CatmullRomCurve3(way.map(([x, z]) => v3(side * x, 0, z)), false, 'centripetal');
  const long = curve.getLength();
  // Along one curve: up to speed over the first steps, down over the last.
  const seconds = long / 0.98 + 0.5;
  const turned = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  return {
    seconds,
    at(s: number) {
      const u = clamp(s / seconds);
      const along = u < 0.18 ? (u * u) / 0.36 / 0.82 : u > 0.82 ? 1 - (1 - u) ** 2 / 0.36 / 0.82 : (u - 0.09) / 0.82;
      const p = curve.getPointAt(clamp(along));
      const d = curve.getTangentAt(clamp(along));
      const gone = along * long;
      const heading = turned(turned(from, Math.atan2(d.x, d.z), ease(gone / 0.4)), to, ease((gone - long + 0.62) / 0.62));
      return { p, heading, gone, gait: ease(u / 0.12) * ease((1 - u) / 0.12) };
    },
  };
}
/** Room 9, in milliseconds: the two of them waiting, the view gone to the next stage, its curtain, and a look at it. */
const THEATRE = { faces: 1700, across: 1000, raise: 1250, rest: 1500 };
/** A little stage, from between it and the two of them; nearer as its curtain goes up (`t`). A little to the left of the
 * picture's middle: the card is on the right. */
const stageShot = (x: number, t: number): Shot => ({ from: [x + 0.32, 2.23 - 0.04 * t, 1.1 - 0.3 * t], to: [x + 0.32, 2.0, THEATER.z], fov: 57, width: 2.9, tall: [0, 0], most: 80 });
/** The two of them, seen from the stages. */
const waitingShot = (x: number, t: number): Shot => ({ from: [x * 0.12 + 0.35 - 0.12 * t, 1.62, -0.95 + 0.12 * t], to: [0, 1.5, 1.33], fov: 34, width: 1.5, tall: [0, 0] });
/**
 * Room 13, for a stand on the left (the giver is on the left then; `side` 1: mirrored). In milliseconds: the first step, along
 * the counter, the gift turning on its stand; then the giver's hands, the lift, the guest's hands, the weight, hand in hand.
 */
const SHOP = { look: 2300, turn: 1100, swap: 520, step: 800, reach: 900, lift: 1350, meet: 950, pass: 1500, join: 1000, rest: 700 };
/** The stand's middle, the tray's place on its top (nearer the giver, in reach); where the tray is as it changes hands; and where the two are: before it, apart, and after. */
const STAND = { x: 0.427, z: 0.557, top: 0.944, tray: [0.372, 0.43] as const, between: [0.06, 1.05, 0.325] as const, at: 0.075, home: -0.2 };
const shelfShot = (s: number, u: number): Shot => ({ from: [s * 0.45, 1.482, 2.044 - 0.498 * u], to: [s * 1.674, 1.187, -0.14], fov: lens(35), width: 1.6, tall: [0, 0] });
/** A little to the left of the picture's middle: the card is on the right. */
const tagShot = (s: number): Shot => ({ from: [s * STAND.tray[0] + 0.16, 1.386, 1.66], to: [s * STAND.tray[0] + 0.16, 1.105, STAND.tray[1]], fov: lens(40), width: 0.82, tall: [0, 0] });
const liftShot = (s: number): Shot => ({ from: [s * 0.37, 1.54, 2.6], to: [s * 0.16, 1.3, 0.4], fov: lens(33), width: 1.3, tall: [0, 0] });
const passShot = (s: number): Shot => ({ from: [-s * 0.12, 1.517, 2.62], to: [-s * 0.017, 1.27, 0.18], fov: lens(38), width: 1.4, tall: [0, 0] });
const keepShot = (s: number): Shot => ({ from: [s * 0.12, 1.53, 2.75], to: [-s * 0.05 + 0.16, 1.27, -0.15], fov: lens(38), width: 1.5, tall: [0, 0] });

/**
 * Room 14, on the bridge, in milliseconds: down through the glass, round them as their arms go round each other, their look; then
 * to the camera and back (`turn`), and their arms apart as they walk on. The designer's cameras are for a guest on the right of
 * the picture, the gift at the outside (`s` 1; -1: mirrored).
 */
const LAST = { look: 2700, round: 3400, rest: 900, turn: 1000, open: 1200 };
const FIVE_SHOT: Shot = { from: [0.25, 1.62, 3.55], to: [0, 1.2, 0], fov: 38, width: 2.5, tall: [0, 0] };
const FIVE_NEAR: Shot = { from: [0.18, 1.72, 2.9], to: [0, 1.36, 0], fov: 36, width: 1.9, tall: [0, 0] };
/** Where the gift is held meanwhile, before the guest's outer shoulder, clear of the other's arms. */
const HELD: Record<Who, readonly [number, number, number]> = { woman: [0.5, 1.126, 0.403], man: [0.52, 1.17, 0.31] };
const courtShot = (s: number, u: number): Shot => ({ from: [s * (-0.81 + 0.136 * u), 2.73 - 0.115 * u, -1.41 + 0.03 * u], to: [s * (1.04 + 0.136 * u), -0.292 - 0.115 * u, 0.384 + 0.03 * u], fov: lens(21), width: 3.4, tall: [0, 0] });
const roundShot = (s: number, u: number): Shot => {
  const a = 1.905 * (1 - u) + 0.148;
  return { from: [s * -2.75 * Math.sin(a), 1.737 - 0.155 * u, 2.75 * Math.cos(a)], to: [s * 0.032, 1.36, 0], fov: lens(30), width: 2.3, tall: [0, 0] };
};
/** Their look, and the portrait: the designer's two frames. `aside`: a little to the left of the picture's middle, for the card. */
const faceShot = (s: number, glance: boolean, aside = 0): Shot =>
  glance
    ? { from: [s * 0.14 + aside, 1.585, 2.317], to: [s * 0.068 + aside, 1.41, 0], fov: lens(39), width: 1.7, tall: [0, 0] }
    : { from: [s * 0.11 + aside, 1.526, 2.66], to: [s * 0.096 + aside, 1.47, 0.069], fov: lens(43), width: 1.7, tall: [0, 0] };
const ASIDE: Record<number, number> = { 1: 0.26, [-1]: 0.17 };

type Served = NonNullable<Couple['serve']>;
type Phase = 'intro' | 'still' | 'performance' | 'detail' | 'gate' | 'walking' | 'performanceDone' | 'detailDone' | 'gateDone' | 'walkingDone';
type Special = { beast?: { top: number; x: number }; globe?: Globe; woven?: Woven; tint?: Tint; crest?: { apart: number; risen: number; bows: number }; letter?: Letter; star?: T.Mesh; read?: number; silk?: Silk; pulled?: number; swans?: Swans; garden?: { flies: Fireflies; spark: number; run: number }; stages?: Little[]; ball?: { drawn: number; kerchief: Kerchief | null; mirrors: Mirrors }; shop?: { side: -1 | 1; stand: T.Object3D; opened: boolean } };
/** A little stage of room 9: where it stands (null: not there), how far its curtain is up, and whether its lights are on. */
type Little = { x: number | null; raised: number; lit: boolean; cloth: T.Mesh | null; photo: boolean };

/** The case and what is in it; how far each has moved. */
/** The letter's sheets: the one read (`front`), the one it is turned to (`back`). */
type Paper = { sheets: ReturnType<typeof pages>; front: T.Mesh; back: T.Mesh; at: number };
type Letter = { lid: T.Object3D[]; envelope: T.Object3D; flap: T.Object3D; wax: T.Object3D; page: T.Object3D; paper: Paper; lifted: number; out: number; pressed: number; torn: number; shown: number };

/** A room as it stands, with what happens in it: the one they are in, or the next one, seen through its doorway. */
type Hall = {
  id: number; room: T.Group; live: Living | null; special: Special; roam: Roam; statue: T.Object3D | null; marble: Marble | null;
  phase: Phase; p: number; open: number; entered: number; revealed: boolean; gone: number | null; risen: number; slide: number; shown: number | null; turned: number;
};
/** The doorway at the end of a room's way on, and the room behind it. */
type Joint = { n: number; door: Doorway; hall: Hall | null; ready: Promise<boolean> | null; crossed: boolean; shut: boolean };
/** Each room's air: what is behind everything, and the light on the two of them. */
const AIR: Record<number, readonly [ground: string, exposure: number, light?: string]> = {
  1: ['#ffe9cd', 1.4], 2: ['#0d0508', 1.4], 3: ['#1b3a2e', 1.4], 4: ['#0c0b14', 1.05], 5: ['#0b0d1a', 1.2], 6: ['#05040b', 0.78], 7: ['#07040f', 0.78],
  8: ['#1a0709', 1.1], 9: ['#04141c', 1.1], 10: ['#040a1c', 0.95], 11: ['#10091c', 1.4, '#ffc6ad'], 12: ['#140a08', 1.15, '#ffb066'], 13: ['#0c1433', 1.2, '#ffd9b8'], 14: ['#0b1238', 1.15],
};

/** On the other side of the doorway after room `n`, near it. */
/** The view goes through a doorway as they do: by its middle. */
const led = (seam: Seam) => (eye: T.Vector3) => {
  const most = 0.5 + Math.max(0, Math.abs(past(seam, eye.x, eye.z)) - 0.3) * 1.6;
  const off = aside(seam, eye.x, eye.z);
  if (Math.abs(off) <= most || Math.hypot(eye.x - seam.at[0], eye.z - seam.at[1]) > 2.4) return;
  const back = off - Math.sign(off) * most;
  eye.x -= Math.cos(seam.turn) * back;
  eye.z += Math.sin(seam.turn) * back;
};
const wrapped = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const isMesh = (o: T.Object3D): o is T.Mesh => (o as T.Mesh).isMesh;

function panel(parent: T.Object3D, c: HTMLCanvasElement, w: number, h: number, x: number, y: number, z: number) {
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, toneMapped: false }));
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
/** Takes a model out of the scene and frees its memory (`keep`: a copy that shares its shapes with the couple). */
function release(root: T.Object3D | null) {
  if (!root) return;
  root.removeFromParent();
  root.traverse((o) => {
    if (!isMesh(o)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as T.MeshBasicMaterial[]) {
      m.map?.dispose();
      m.dispose();
    }
  });
}

export class Stage implements Scene {
  readonly flat = false;
  reduced = false;
  revealed = false;
  dance: DanceKey = 'govend';
  private renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(42, 1, 0.025, 62);
  private spot = new T.PointLight(0xffc075, 6, 5);
  /** The lamps on the two of them, turned with them from one room into the next. */
  private lamps = new T.Group();
  /** The two coloured lights of rooms 6 and 7 on them. */
  private sides = new T.Group();
  /** The doorway ahead, and the one they came in by until it is shut behind them. */
  private next: Joint | null = null;
  private last: Joint | null = null;
  /** They have just come from another room: its light on them goes over into this one's. */
  private fade: { t: number; exposure: number; color: T.Color; intensity: number; at: T.Vector3; turn: number } | null = null;
  private shadow: T.Mesh;
  /** A soft round shadow, drawn. */
  private soft: HTMLCanvasElement;
  private observer: ResizeObserver;
  private pair!: T.Group;
  /** At the doors: how whoever asks takes a «No». */
  private pleading = new Plead();
  private heads: Heads | null = null;
  private wardrobe: Wardrobe | null = null;
  private couple: Couple | null = null;
  /** The shadow of the one who waits. */
  private second: T.Mesh;
  private live: Living | null = null;
  /** Something the couple does by itself (a meeting, sitting down): the joystick waits. */
  private acting: ((dt: number) => boolean) | null = null;
  /** They are on the bench; pushed or called, they stand up first. */
  private seated = false;
  private stick: [number, number] = [0, 0];
  /** The room is walked freely. */
  private roam: Roam | null = null;
  private room: T.Group | null = null;
  private corridor: T.Group | null = null;
  private statue: T.Object3D | null = null;
  private marble: Marble | null = null;
  /** Each stands on their side of the globe, a finger on the glass; pushed or called, they meet again behind it. */
  private parted = false;
  /** In each other's arms; pushed or called, they let go and take hands again. */
  private hugging = false;
  /** Dancing, or looking at each other after it; pushed or called, they stand hand in hand again. */
  private dancing = false;
  /** When they walked out of the circle (null: not yet): the threads let go of their shoes. */
  private gone: number | null = null;
  /** How much higher or lower the guest drew their fingers. */
  private slide = 0;
  /** They stand in the statue's pose; pushed or called, they take each other's hand again. */
  private posing = false;
  private moves: Gestures | null = null;
  /** The gift on its tray; the guest carries it (from room 13 on). */
  private present: Souvenir | null = null;
  private carrying = false;
  /** The letter is before their eyes: they stay until it is folded. */
  private reading = false;
  /** Room 14: an arm round each other, side by side; and whether they look at each other (or at the camera). */
  private near = false;
  private glancing = false;
  private special: Special = {};
  private id = 0;
  private museum: Museum | null = null;
  private sender: Who = 'man';
  /** The couple as they came, and the two friends in their place. */
  private usual: { pair: T.Object3D; clip: T.AnimationClip } | null = null;
  private friends: ReturnType<typeof twoFriends> | null = null;
  private phase: Phase = 'intro';
  private p = 0;
  private open = 0;
  /** The doors they came in by: 0 open, 1 closed behind them. */
  private entered = 0;
  private step = 0;
  private dirty = true;
  private alive = true;

  constructor(
    private canvas: HTMLCanvasElement,
    private dir: 'rtl' | 'ltr',
    /** What is downloaded, now and ahead. */
    private files = new Ahead(),
  ) {
    this.renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true });
    this.renderer.toneMapping = T.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.4;
    this.scene.background = new T.Color(0x112737);
    this.scene.add(new T.HemisphereLight(0xffe7d4, 0xc1a5a2, 1.12), this.lamps);
    for (const [x, y, z, c, n] of [
      [-2, 2.8, 1.7, 0xffdfbc, 2.55],
      [1.2, 1.7, 2, 0xffe0d3, 0.84],
      [-0.55, 1.5, -1.34, 0xffcf8b, 4],
      [2, 1, -1, 0xd3c9ee, 1.17],
    ] as const) {
      const l = new T.DirectionalLight(c, n);
      l.position.set(x, y, z);
      this.lamps.add(l, l.target);
    }
    for (const x of [-3.4, 3.4]) {
      const l = new T.PointLight('#fff', 26, 9, 1.6);
      l.position.set(x, 2.3, 0);
      this.sides.add(l);
    }
    this.spot.position.set(0, 2.85, 0.24);
    this.scene.add(this.spot);
    this.renderer.localClippingEnabled = true;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, '#190e09dd');
    grad.addColorStop(1, '#190e0900');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    this.soft = c;
    this.shadow = panel(this.scene, c, 1.78, 1.1, 0, 0.045, 0);
    this.shadow.rotation.x = -PI / 2;
    this.second = panel(this.scene, c, 0.95, 0.95, 0, 0.045, 0);
    this.second.rotation.x = -PI / 2;
    this.second.visible = false;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
  }

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const q = Math.min(window.devicePixelRatio || 1, 1.8, 1480 / Math.max(w, h, 1));
    this.renderer.setSize(Math.max(1, w * q), Math.max(1, h * q), false);
    this.camera.aspect = Math.max(1, w) / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  /** Room `room` comes next: it is downloaded in the background. */
  ahead(room: number, dance: DanceKey, gift: GiftKey) {
    void this.files.from(room, dance, gift);
  }
  private async model(url: string, progress?: (share: number) => void) {
    return new GLTFLoader().parseAsync(unpack(await this.files.model(url, progress)), '');
  }

  async init(progress: (share: number) => void) {
    // The plates are written on canvases: their typefaces must be there first.
    await Promise.all([document.fonts.load("40px 'MFT Sans'", 'Aa'), document.fonts.load("italic 40px 'MFT Serif'", 'Aa'), document.fonts.load(`40px ${FONT}`, 'Aa'), document.fonts.load(`40px ${FONT}`, 'نا')]).catch(() => {});
    const b = await this.model(CAST.couple, progress);
    if (!this.alive) return;
    this.pair = b.scene;
    this.scene.add(this.pair);
    this.usual = { pair: asMade(this.pair), clip: b.animations[0]! };
    this.couple = new Couple(this.pair, b.animations[0]!);
    this.couple.pose(0, 1);
    this.pair.traverse((o) => {
      if (!isMesh(o)) return;
      o.frustumCulled = false;
      const m = o.material as T.MeshStandardMaterial;
      if (/skin|ear/.test(m.name)) m.roughness = 0.86;
    });
    this.heads = new Heads(this.pair);
    this.couple.wardrobe = this.wardrobe = new Wardrobe(this.pair);
    this.intro();
    let last = performance.now();
    this.renderer.setAnimationLoop((now) => {
      if (document.hidden) return;
      const d = Math.max(0, Math.min(0.06, (now - last) / 1000));
      last = now;
      const lively = !this.reduced && (this.id === 0 || ((this.id === 6 || this.id === 7) && this.phase === 'still'));
      const flows = this.live && !this.reduced;
      if (!this.dirty && !lively && !flows && !this.acting && !this.roam?.lively(this.reduced)) return;
      this.dirty = false;
      try {
        this.tick(d);
      } catch (e) {
        // One picture is lost, never the ones after it.
        console.error(e);
      }
    });
  }

  dispose() {
    this.alive = false;
    this.files.close();
    this.observer.disconnect();
    this.renderer.setAnimationLoop(null);
    this.clearRoom();
    this.heads?.dispose();
    this.wardrobe?.dispose();
    this.friends?.dispose();
    release(this.pair ?? null);
    release(this.shadow);
    release(this.second);
    this.couple?.dispose();
    this.renderer.dispose();
  }

  redraw() {
    this.dirty = true;
  }

  /** The couple as the customer made them: hair, beard, hijab, skin, and the colours of Aram's sweater and Noor's dress. */
  dress(m: Museum) {
    this.sender = m.guestIs === 'man' ? 'woman' : 'man';
    if (m.friends && this.usual) {
      if (this.friends?.of === m.friends) return;
      // Two friends take the couple's place, before the visit begins.
      const two = twoFriends(this.usual.pair, this.usual.clip, m.friends);
      this.friends?.dispose();
      this.pair.removeFromParent();
      two.pair.position.copy(this.pair.position);
      two.pair.rotation.copy(this.pair.rotation);
      this.pair = two.pair;
      this.scene.add(this.pair);
      this.friends = two;
      this.couple = two.couple;
      two.couple.gestures = this.moves;
      this.dirty = true;
      return;
    }
    this.wardrobe?.dress(m);
    this.heads?.style(m.looks, this.wardrobe?.over());
    this.couple?.wardrobe?.settle(this.couple.seat);
    this.dirty = true;
  }

  intro() {
    this.clearRoom();
    this.id = 0;
    this.pleading = new Plead(Boolean(this.friends));
    this.shadow.visible = false;
    this.phase = 'intro';
    this.pair.position.set(0, 0, 0);
    this.pair.rotation.set(0, 0, 0);
    this.spot.intensity = 0;
    // The doors behind them are a picture on the page.
    this.scene.background = null;
    this.tick(0);
  }
  plead(answer: number | 'yes') {
    if (this.id) return;
    this.pleading.react(answer);
    this.dirty = true;
  }

  /** A room they have left. */
  private discard({ statue, marble, special, room }: Pick<Hall, 'statue' | 'marble' | 'special'> & { room: T.Group | null }) {
    // The usual one shares its shapes with the couple: only the marble is its own.
    statue?.removeFromParent();
    if (statue?.userData.own) release(statue);
    marble?.dispose();
    special.ball?.mirrors.dispose();
    special.ball?.kerchief?.dispose();
    release(room);
  }

  private clearRoom() {
    for (const joint of [this.next, this.last]) {
      if (!joint) continue;
      joint.door.dispose();
      if (joint.hall) this.discard(joint.hall);
      joint.hall = null;
    }
    this.next = this.last = this.fade = null;
    this.lamps.rotation.y = 0;
    this.sides.removeFromParent();
    this.discard({ statue: this.statue, marble: this.marble, special: this.special, room: this.room });
    this.statue = this.marble = null;
    this.room = null;
    this.live = null;
    this.acting = this.leaving = null;
    this.slide = 0;
    this.gone = null;
    this.risen = 0;
    this.camera.near = 0.025;
    this.renderer.toneMappingExposure = 1.4;
    this.calm();
    if (this.roam) {
      this.roam = null;
      this.couple!.pose(0, 1);
    }
    this.corridor = null;
    this.special = {};
    this.shadow.visible = true;
    this.scene.background ??= new T.Color();
  }

  /** The two of them hand in hand, nothing else going on. */
  private calm() {
    this.seated = this.posing = this.parted = this.hugging = this.dancing = this.near = this.reading = false;
    this.second.visible = false;
    if (!this.couple) return;
    this.couple.apart = this.couple.carved = this.couple.grip = this.couple.press = this.couple.gaze = this.couple.two = this.couple.tips = this.couple.point = this.couple.dance = this.couple.close = this.couple.plea = null;
    this.couple.gesture = {};
    this.couple.laugh = null;
    this.waved = 0;
    this.couple.only(null);
    this.couple.recline = false;
    this.couple.hand = { man: 1, woman: 1 };
    this.couple.seat = this.couple.glance = this.couple.hug = 0;
  }

  private words(parent: T.Object3D, text: string, w: number, x: number, y: number, z: number, color = '#ffe0ab', ground: string | null = '#102f29', shape = 228 / 1024) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round(1024 * shape);
    const g = c.getContext('2d')!;
    if (ground) {
      g.fillStyle = ground;
      g.fillRect(0, 0, 1024, 228);
      g.strokeStyle = color;
      g.lineWidth = 6;
      g.strokeRect(10, 10, 1004, 208);
    }
    g.direction = this.dir;
    writeFitted(g, text, 512, c.height / 2 - 2, 940, shape < 0.2 ? c.height * 0.72 : 104, FONT, color);
    return panel(parent, c, w, w * shape, x, y, z);
  }

  /** A room's part by the end of its name ("DoorL", "Glass"…). */
  private part(root: T.Object3D, tag: string) {
    return root.children.find((q) => q.name.endsWith(`_${tag}`)) ?? null;
  }

  /** A room's model in its own light. */
  private async load(id: number, m: Museum) {
    const { scene: room } = await this.model(id === 12 ? HALLS[m.dance].room : ROOMS[id - 1]!);
    const pictures = id === 12 ? { floor: HALLS[m.dance].floor } : BAKED[id];
    const [mine, theirs] = m.lights;
    // Rooms 6 and 7 are lit by their two colours, each on its own side: hers on the left.
    const [left, right] = m.guestIs === 'woman' ? [theirs, mine] : [mine, theirs];
    const tint = id === 6 || id === 7 ? { left: asLight(left), right: asLight(right), charge: { value: id === 7 ? 0.45 : 1 }, polish: id === 7 ? 0.5 : 0.22 } : undefined;
    const live = pictures ? await paint(room, pictures, tint) : null;
    // A statue made for them; when it doesn't come, the usual one stands there.
    const own = id === 3 && m.statue ? await this.model(m.statue.src).then((g) => this.dyed(g, m.statue!.colours), () => null) : null;
    // The owner's own for this invitation, or the giant two friends chose.
    const giant = id === 4 ? standsIn(m) : null;
    const beast = giant ? await this.model(giant.src).then((g) => this.dyed(g, true), () => null) : null;
    // Two friends' movements, before anything is made of them (their statue).
    if (m.friends && !this.moves) {
      this.moves = await loadGestures().catch(() => null);
      if (this.couple) this.couple.gestures = this.moves;
    }
    return { room, live, tint, own: own ?? beast, silk: id === 3 ? await loadPicture(SILK) : null };
  }
  /** That room with the customer's words and pictures, ready to be walked in. */
  private build(id: number, { room, live, tint, silk, own }: Awaited<ReturnType<Stage['load']>>, m: Museum, photo: HTMLCanvasElement | null, scenes: Scenes): Hall {
    const hall: Hall = { id, room, live, special: tint ? { tint } : {}, roam: null!, statue: null, marble: null, phase: 'still', p: 0, open: 0, entered: this.reduced ? 1 : 0, revealed: false, gone: null, risen: 0, slide: 0, shown: null, turned: 0 };
    let walk = onward(WALKS[id]!, id);
    if (id === 1) {
      // The guest's place, beside the one who waits.
      const at = this.couple!.beside(m.guestIs, 0, 0, 0);
      walk = { ...walk, spots: { ...walk.spots, exhibit: { ...walk.spots.exhibit!, at } } };
    }
    if (id === 3) {
      const { spot, view } = PULL[m.guestIs];
      walk = { ...walk, spots: { ...walk.spots, exhibit: spot }, views: { ...walk.views, exhibit: view } };
    }
    if (id === 8) walk = { ...walk, spots: { ...walk.spots, exhibit: { ...walk.spots.exhibit!, at: [DESK.aside[m.guestIs], DESK.stop] } } };
    arrange(room, walk);
    room.traverse((o) => {
      if (!isMesh(o)) return;
      const mat = o.material as T.MeshStandardMaterial;
      if (mat.name === '7CBBBC' || mat.name === '3E728C') {
        mat.transparent = true;
        mat.opacity = 0.23;
        mat.depthWrite = false;
        mat.roughness = 0.09;
      }
    });
    if (silk) room.add((hall.special.silk = new Silk(silk)).group);
    this.within(hall, () => {
      this.furnish(id, room, m, photo, scenes, own);
      this.play(room, 0);
    });
    // Beside whoever gave the gift, never behind it.
    if (hall.special.shop?.side === 1) walk = { ...walk, spots: { ...walk.spots, stamp: { ...walk.spots.stamp!, at: [-walk.spots.stamp!.at[0], walk.spots.stamp!.at[1]] } } };
    hall.roam = new Roam(room, this.pair, walk, stamp(id - 1));
    if (id === 5) hall.roam.fence = CREST.fence;
    return hall;
  }
  /** What the stage holds of the room they are in. */
  private get hall(): Hall {
    const { id, live, special, statue, marble, phase, p, open, entered, revealed, gone, risen, slide, shown, turned } = this;
    return { id, room: this.room!, live, special, roam: this.roam!, statue, marble, phase, p, open, entered, revealed, gone, risen, slide, shown, turned };
  }
  /** Something done in another room than theirs. */
  private within<R>(hall: Hall, fn: () => R): R {
    const mine = this.hall;
    const { exposure, intensity, acting } = { exposure: this.renderer.toneMappingExposure, intensity: this.spot.intensity, acting: this.acting };
    Object.assign(this, hall);
    const out = fn();
    Object.assign(hall, this.hall);
    Object.assign(this, mine, { acting });
    this.renderer.toneMappingExposure = exposure;
    this.spot.intensity = intensity;
    return out;
  }
  /** They are in this room now. */
  private settle(hall: Hall) {
    const { id, room } = hall;
    Object.assign(this, hall);
    const [ground, exposure, light = '#ffcc89'] = AIR[id]!;
    (this.scene.background as T.Color).set(ground);
    // The dinosaur's hall is dark: less light on the two of them (the room's own is in its colours).
    this.renderer.toneMappingExposure = exposure;
    this.spot.position.set(0, 2.85, 0.24);
    this.spot.intensity = 5.5;
    this.spot.color.set(light);
    this.sides.removeFromParent();
    if (id === 6 || id === 7) this.coloured(hall);
    this.scene.add(room);
    room.visible = true;
    room.matrixAutoUpdate = true;
    if (!JOINS[id]) return;
    this.next = { n: id, door: new Doorway(id), hall: null, ready: null, crossed: false, shut: false };
    this.next.door.put(frameOf(JOINS[id]!.out));
    this.scene.add(this.next.door.group);
  }
  /** The couple's two colours on them too. */
  private coloured({ id, special }: Hall) {
    const { left, right } = special.tint!;
    this.sides.children.forEach((l, i) => ((l as T.PointLight).color.copy(i ? right : left), (l.position.z = id === 6 ? 0.4 : -0.6)));
    this.scene.add(this.sides);
  }

  async place(id: number, m: Museum, photo: HTMLCanvasElement | null, scenes: Scenes = []) {
    const loaded = await this.load(id, m);
    if (!this.alive) return;
    this.clearRoom();
    this.museum = m;
    this.pair.rotation.set(0, 0, 0);
    this.pair.position.set(id === 1 ? 0 : -0.843, 0.024, id === 1 ? 0.07 : 0.73);
    this.dress(m);
    this.settle(this.build(id, loaded, m, photo, scenes));
    const { next } = this;
    // Never through the doorway before they walk through it.
    if (next) this.roam!.wall = (x, z) => (barred(next.n, x, z) ? true : null);
    if (id === 1) this.apart(m.guestIs);
    this.tick(0);
  }

  // ---- from room to room (join.ts) ----

  join(m: Museum, photo: () => Promise<HTMLCanvasElement | null>, scenes: () => Promise<Scenes>, gift: GiftKey) {
    const { next } = this;
    if (!next || next.ready || this.reduced) return;
    const id = next.n + 1;
    const here = () => this.alive && this.next === next;
    next.ready = (async () => {
      const [loaded, picture, small, item] = await Promise.all([this.load(id, m), id === 2 ? photo() : null, id === 9 ? scenes() : [], id === 13 ? this.model(GIFT_MODELS[gift]) : null]);
      if (!here()) return false;
      const hall = this.build(id, loaded, m, picture, small);
      if (item) this.within(hall, () => this.lay(gift, named(gift, item.scene, m), m.guest));
      // In its own place, seen only through the doorway.
      hall.room.visible = false;
      hall.room.matrixAutoUpdate = false;
      this.scene.add(hall.room);
      // Made ready to be drawn before it is seen, a little at a time.
      const coloured = id === 6 || id === 7;
      if (coloured) this.coloured(hall);
      const made = this.renderer.compileAsync(this.scene, this.camera);
      if (coloured && this.id !== 6) this.sides.removeFromParent();
      await Promise.race([made, new Promise((r) => setTimeout(r, 4000))]);
      const maps = new Set<T.Texture>();
      hall.room.traverse((o) => {
        if (!isMesh(o)) return;
        for (const mat of [o.material].flat()) {
          const own = Object.values((mat as T.ShaderMaterial).uniforms ?? {}).map((u) => u?.value as unknown);
          for (const map of [(mat as T.MeshBasicMaterial).map, ...own]) if (map instanceof T.Texture) maps.add(map);
        }
      });
      for (const map of maps) {
        if (!here()) return false;
        this.renderer.initTexture(map);
        await new Promise((r) => setTimeout(r, 30));
      }
      if (!here()) return false;
      next.hall = hall;
      return true;
    })().catch(() => false);
  }
  /** From the room they are in into the other one, through the doorway that is open now. */
  private over(joint: Joint) {
    const to = across(joint.n, joint.n === 8 ? (joint.crossed ? joint.hall!.risen : this.risen) : undefined);
    return joint.crossed ? to.invert() : to;
  }
  /** The doors: open as they come near the next room, closed again once they and the view are through. */
  private doors(dt: number) {
    const { next, last, roam } = this;
    if (next?.n === 8) next.door.put(frameOf({ ...JOINS[8]!.out, y: this.risen }));
    if (next?.hall && roam) {
      const { x, z } = roam.place;
      const { out, near = 3.4 } = JOINS[next.n]!;
      const far = Math.hypot(x - out.at[0], z - out.at[1]);
      // (A stair that winds is on the other side of it before too.)
      const through = far < 1.1 && next.door.wide > 0.5;
      // Only on their way (`path`): in the doorway beside the ring they are as good as on it, or the visit would be left behind.
      if (this.passing) {
        if (through && past(out, x, z) > 0) this.cross(next);
      } else if (through && past(out, x, z) > -0.35) roam.reached('door');
      if (this.next === next && next.door.wide < 1 && far < near && (next.n !== 8 || this.risen > LIFT.height - 0.01)) next.door.swing(Math.min(1, next.door.wide + dt / 0.9));
    }
    if (last && this.roam) {
      const { into } = JOINS[last.n]!;
      const [x, z] = this.roam.camera;
      const { x: px, z: pz } = this.roam.place;
      if (!last.shut && past(into, x, z) > 0.4 && past(into, px, pz) > 1.2) last.shut = true;
      if (!last.shut) return;
      last.door.swing(Math.max(0, last.door.wide - dt / 0.9));
      if (last.door.wide) return;
      // It is a part of this room from now on.
      this.room!.add(last.door.group);
      this.roam.lead = null;
      if (last.hall) this.discard(last.hall);
      this.last = null;
    }
  }
  /** Over the threshold: the next room is theirs, and they go on in it as they walked. */
  private cross(joint: Joint) {
    const to = this.over(joint);
    const [near, far] = [this.hall, joint.hall!];
    const { n } = joint;
    const { into } = JOINS[n]!;
    if (this.present && this.carrying) this.scene.attach(this.present.group);
    this.fade = {
      t: 0, exposure: this.renderer.toneMappingExposure, color: this.spot.color.clone(), intensity: this.spot.intensity,
      at: this.spot.position.clone().applyMatrix4(to), turn: this.lamps.rotation.y + Math.atan2(to.elements[8]!, to.elements[0]!),
    };
    if (this.last) {
      this.last.door.dispose();
      if (this.last.hall) this.discard(this.last.hall);
    }
    this.last = joint;
    this.calm();
    this.settle(far);
    joint.hall = near;
    joint.crossed = true;
    joint.door.put(frameOf(into));
    near.room.visible = false;
    near.room.matrixAutoUpdate = false;
    const roam = far.roam;
    roam.take(near.roam, to);
    const back = this.over(joint);
    const lane = past(into, ...arrival(n, WALKS[n + 1]!));
    const at = new T.Vector3();
    roam.wall = passage(n, lane, () => joint.shut, (x, z) => {
      at.set(x, 0, z).applyMatrix4(back);
      return near.roam.sees(at.x, at.z);
    });
    roam.swift = true;
    roam.lead = led(into);
    roam.follow([arrival(n, WALKS[n + 1]!)]);
  }
  /** The picture: the room they see from, and through an open doorway the other one. */
  private render() {
    const { renderer, scene, camera } = this;
    const joint = this.last ?? this.next;
    const far = joint?.hall;
    const ball = this.special.ball;
    if (!joint || !far || !joint.door.wide) {
      renderer.render(scene, camera);
      ball?.mirrors.draw(renderer, scene, camera);
      return;
    }
    const mine = this.room!;
    const ground = scene.background as T.Color;
    const other = new T.Color(AIR[far.id]![0]);
    const to = this.over(joint);
    const { x, z } = camera.position;
    const { into } = JOINS[joint.n]!;
    // In the doorway itself its opening is nearer than the camera sees: they are in the new room already.
    const before = joint.crossed ? -past(into, x, z) : 0;
    const outside = before > unseen(camera);
    const there = (cam: T.Camera, air: T.Color | null) => {
      mine.visible = false;
      far.room.visible = true;
      scene.background = air;
      scene.matrixAutoUpdate = false;
      scene.matrix.copy(to);
      far.room.matrix.copy(to).invert();
      scene.updateMatrixWorld(true);
      renderer.render(scene, cam);
      if (air) far.special.ball?.mirrors.draw(renderer, scene, cam, to);
      mine.visible = true;
      far.room.visible = false;
      scene.background = ground;
      scene.matrix.identity();
      scene.matrixAutoUpdate = true;
      scene.updateMatrixWorld(true);
    };
    if (outside) {
      there(joint.door.beyond(camera, to, false), other);
      joint.door.open(renderer, camera, new T.Matrix4(), ground, (cam) => {
        scene.background = null;
        renderer.render(scene, cam);
        scene.background = ground;
      });
    } else if (before > 0) {
      renderer.render(scene, joint.door.beyond(camera, new T.Matrix4()));
    } else {
      renderer.render(scene, camera);
      ball?.mirrors.draw(renderer, scene, camera);
      joint.door.open(renderer, camera, to, other, (cam) => there(cam, null));
    }
  }

  /** The guest comes in alone; the other waits on the medallion. */
  private apart(guest: Who) {
    const couple = this.couple!;
    couple.apart = { guest, at: v3(0, 0.024, 0), heading: 0 };
    couple.hand = { man: 0, woman: 0 };
    const waits = guest === 'man' ? 'woman' : 'man';
    // Friends stand farther from each other, an arm's length for each.
    if (this.friends) couple.apart.at.x = (waits === 'man' ? -1 : 1) * (SHAKING - 0.264);
    const [x, z] = this.friends ? [waits === 'man' ? -SHAKING : SHAKING, 0] : couple.beside(waits, 0, 0, 0);
    this.roam!.solo({ x, z });
    this.second.visible = true;
    this.second.position.set(x, 0.045, z);
    this.shadow.scale.set(0.55, 0.85, 1);
  }
  /** Friends: how long they have been waving (0: not yet). */
  private waved = 0;
  private together() {
    const couple = this.couple!;
    couple.apart = null;
    couple.glance = 0;
    couple.hand = { man: 1, woman: 1 };
    this.roam!.stand(0, 0, 0);
    this.roam!.solo(null);
    this.second.visible = false;
    this.shadow.scale.set(1, 1, 1);
  }

  /** Runs `step` every frame until it answers true. */
  private act(step: (dt: number) => boolean): Promise<void> {
    return new Promise((done, fail) => {
      this.acting = (dt) => {
        let over = true;
        try {
          over = step(dt);
        } catch (e) {
          // The visit offers this room again (`Visit.run`).
          this.acting = null;
          fail(e as Error);
          return true;
        }
        if (over) {
          this.acting = null;
          done();
        }
        return over;
      };
    });
  }
  /** Getting up, letting go, turning back to the room: begun by a push of the stick, finished before anything else plays. */
  private leaving: Promise<void> | null = null;
  private leave(way: Promise<void>, over: () => void) {
    const { roam } = this;
    const leaving = way
      .catch(() => {})
      .then(() => {
        if (this.leaving === leaving) this.leaving = null;
        if (this.alive && this.roam === roam) over();
      });
    this.leaving = leaving;
  }
  /** `fn(0…1)` over so many milliseconds. */
  private during(ms: number, fn: (t: number) => void = () => {}) {
    let t = 0;
    return this.act((dt) => {
      t = clamp(t + (dt * 1000) / ms);
      fn(t);
      return t === 1;
    });
  }

  /** The first time they take each other's hand: a step to their side, the hand reached and held, the names above the doors. */
  private async meet() {
    const [couple, roam] = [this.couple!, this.roam!];
    const guest = couple.apart!.guest;
    const waits = guest === 'man' ? 'woman' : 'man';
    if (this.reduced) return this.together();
    if (this.friends) return this.greet();
    const [x, z] = couple.beside(guest, 0, 0, 0);
    roam.walkTo(x, z, [x, 9]);
    let t = 0;
    await this.act((dt) => {
      t += dt;
      couple.hand[waits] = Math.min(0.62, couple.hand[waits] + dt / 1.1);
      return roam.still || t > 6;
    });
    const from = roam.place;
    roam.view('hands');
    await this.during(MEET.reach, (u) => {
      const e = ease(u);
      roam.stand(from.x + (x - from.x) * e, from.z + (z - from.z) * e, from.heading * (1 - e));
      couple.hand[guest] = 0.72 * e;
      couple.hand[waits] = 0.62 + 0.16 * e;
      couple.glance = 1 - 0.6 * e;
    });
    await this.during(MEET.clasp, (u) => {
      const e = ease(u);
      couple.hand[guest] = 0.72 + 0.28 * e;
      couple.hand[waits] = 0.78 + 0.22 * e;
      couple.glance = 0.4 * (1 - e);
    });
    this.together();
    await this.during(MEET.look, () => {});
    roam.view('names');
    await this.during(MEET.names, () => {});
  }

  /** Two friends meet (the owner's three handshakes, `shakes.ts`): beside each other at arm's length, the one the customer chose, and a step closer. */
  private async greet() {
    const [couple, roam] = [this.couple!, this.roam!];
    couple.shakes ??= await loadShakes();
    const guest = couple.apart!.guest;
    const waits = guest === 'man' ? 'woman' : 'man';
    const x = guest === 'man' ? -SHAKING : SHAKING;
    roam.walkTo(x, 0, [x, 9]);
    let t = 0;
    await this.act((dt) => {
      t += dt;
      couple.glance = Math.max(0.5, couple.glance);
      // A wave already begun is finished first.
      if (couple.gesture[waits]) this.hail(couple, 0, dt);
      return (roam.still || t > 6) && !couple.gesture[waits];
    });
    const from = roam.place;
    roam.hold(GREETING);
    await this.during(500, (u) => {
      const e = ease(u);
      roam.stand(from.x + (x - from.x) * e, from.z * (1 - e), from.heading * (1 - e));
      couple.glance = 0.5 * (1 - e);
    });
    const key = this.friends!.of.shake;
    const both = (at: number, w: number) => void (couple.gesture = { man: { key, t: at, w }, woman: { key, t: at, w } });
    await this.during(GREET.ready, (u) => both(0, u));
    await this.during(SHAKE_LASTS * 1000 * GREET.slower, (u) => both(u * SHAKE_LASTS, 1));
    await this.during(GREET.ready, (u) => both(SHAKE_LASTS, 1 - u));
    couple.gesture = {};
    // One of them no longer waits: a step closer, to walk on side by side.
    const y = couple.apart!.at.y;
    couple.apart = null;
    roam.stand(0, 0, 0);
    const near = { man: couple.beside('man', 0, 0, 0)[0], woman: couple.beside('woman', 0, 0, 0)[0] };
    this.paces = 0;
    roam.view('names');
    await this.during(GREET.closer, (u) => {
      const gait = 0.5 * Math.sin(u * PI);
      this.paces = 0.55 * u;
      const at = (who: Who) => ({ at: v3((who === 'man' ? -SHAKING : SHAKING) * (1 - ease(u)) + near[who] * ease(u), y, 0), heading: 0, time: this.paces, gait });
      couple.two = { man: at('man'), woman: at('woman') };
    });
    couple.two = null;
    this.together();
    await this.during(MEET.names, () => {});
  }

  /** Down on the seat (the bench, the recliner), hand in hand: from the side, then from behind. */
  private async down() {
    const [couple, roam] = [this.couple!, this.roam!];
    const { seat } = this.id === 10 ? RECLINER : BENCH;
    this.seated = true;
    if (this.reduced) {
      couple.seat = 1;
      return roam.stand(0, seat, PI);
    }
    roam.view('side');
    let t = 0;
    await this.act((dt) => (t += dt) > 0.4 && (roam.still || t > 2.5));
    const from = roam.place;
    const turn = Math.atan2(Math.sin(PI - from.heading), Math.cos(PI - from.heading));
    // Back to the seat, a small step.
    await this.during(SIT.back, (u) => {
      roam.stand(from.x * (1 - ease(u)), from.z + (seat - from.z) * ease(u), from.heading + turn * ease(u * 1.6));
      this.shuffle = Math.sin(u * PI) * 0.55;
    });
    this.shuffle = 0;
    let behind = false;
    await this.during(SIT.down, (u) => {
      couple.seat = u;
      // From behind before her skirt folds.
      if (u > 0.27 && !behind) {
        behind = true;
        roam.view('exhibit');
        roam.cutTo();
      }
    });
  }
  /** On the bench before the painting: close to the paint, and back. */
  private async sit() {
    const roam = this.roam!;
    await this.down();
    if (this.reduced) return;
    if (this.friends) {
      // Something only the two of them know: seen from before them.
      const couple = this.couple!;
      couple.gestures ??= await loadGestures();
      await this.during(SIT.rest / 2);
      roam.view('faces');
      roam.cutTo();
      await this.during(SIT.rest / 2);
      await this.during(LASTS * 1000, (u) => (couple.laugh = { t: u * LASTS, w: ease(Math.min(u, 1 - u) / 0.12) }));
      couple.laugh = null;
      await this.during(SIT.rest / 2);
      roam.view('exhibit');
      roam.cutTo();
    }
    await this.during(SIT.rest);
    roam.view('paint');
    await this.during(SIT.paint);
    roam.view('exhibit');
    await this.during(SIT.rest);
  }

  /** Up again, hand in hand, and a step away from the seat. */
  private rise() {
    if (!this.seated || this.acting) return;
    const [couple, roam] = [this.couple!, this.roam!];
    const { ring, seat } = this.id === 10 ? RECLINER : BENCH;
    couple.point = null;
    const over = () => {
      this.shuffle = 0;
      couple.seat = 0;
      couple.recline = false;
      if (this.id === 10) couple.gaze = null;
      this.seated = false;
      roam.stand(0, ring, PI);
      if (this.wants) roam.goTo(this.reduced);
      this.wants = false;
      roam.steer(...this.stick);
    };
    if (this.reduced) return over();
    roam.view('exhibit');
    let front = false;
    const looked = couple.gaze?.w ?? 0;
    this.leave(
      this.during(SIT.up, (u) => {
      couple.seat = 1 - u;
      if (couple.gaze) couple.gaze.w = looked * (1 - ease(u * 1.6));
      if (u > 0.73 && !front) {
        front = true;
        roam.view('side');
        roam.cutTo();
      }
    })
      .then(() =>
        this.during(SIT.out, (u) => {
          roam.stand(0, seat + (ring - seat) * ease(u), PI);
          this.shuffle = Math.sin(u * PI) * 0.6;
        }),
      ),
      over,
    );
  }

  /** Room 3: the guest draws the silk by its tassel; along the marble; then the two of them in the same pose. */
  private async unveil(m: Museum, again: boolean) {
    const [couple, roam, f] = [this.couple!, this.roam!, this.special];
    if (this.reduced) {
      f.silk!.set(1);
      roam.reread();
      return roam.view('statue');
    }
    if (!again) {
      const grip = (couple.grip = { who: m.guestIs, at: v3(TASSEL[0], GRIP_Y, TASSEL[1]), w: 0 });
      let t = 0;
      // Facing it, exactly where the hand comes to it.
      roam.walkTo(...PULL[m.guestIs].spot.at, PULL[m.guestIs].spot.face!);
      await this.act((dt) => (t += dt) > 0.3 && (roam.still || t > 4));
      await this.during(UNVEIL.reach, (u) => (grip.w = u));
      await this.during(UNVEIL.pull, (u) => {
        f.pulled = -0.197 * ease(u);
        grip.at.y = GRIP_Y + f.pulled;
      });
      await this.during(UNVEIL.rest);
      let wide = false;
      await this.during(UNVEIL.free, (u) => {
        grip.w = 1 - u;
        // Let go, it springs back a little too far.
        f.pulled = -0.197 * (1 - ease(u * 2.6)) + 0.014 * Math.sin(clamp((u - 0.35) / 0.65) * PI);
        if (u > 0.62 && !wide) {
          wide = true;
          roam.view('wide');
          roam.cutTo();
        }
      });
      couple.grip = null;
      f.pulled = 0;
      await this.during(UNVEIL.silk, (u) => f.silk!.set(ease(u)));
      await this.during(UNVEIL.still);
    }
    // Two friends' statue is looked at from in front, too.
    const own = (this.statue?.userData.own as { high: number; reach: number; low?: number } | undefined) ?? (this.friends ? (m.pose === 'heroes' ? { high: 2.62, reach: 1.25, low: 0.7 } : { high: 2.6, reach: 0.8, low: 0.66 }) : undefined);
    // From in front they would stand in the way: they stay by the tassel until it has been seen.
    if (own) await this.during(UNVEIL.marble, (u) => roam.hold(ownShot(u, own)));
    // Out of the camera's way, where they are found again in the statue's pose.
    this.posing = true;
    couple.carved = m.pose;
    roam.stand(0, STATUE.match, 0);
    this.shadow.scale.set(0.72, 1, 1);
    if (!own) await this.during(UNVEIL.marble, (u) => roam.hold(marbleShot(u, m.pose)));
    await this.during(UNVEIL.match, (u) => roam.hold(matchShot(ease(u), own ? 14 : 42, this.friends && m.pose === 'heroes' ? 20 : 0, m.friends?.you.is === 'woman' && m.friends.guest.is === 'woman' ? 0.14 : 0)));
    roam.reread();
  }
  /** Hand in hand again, on their way. */
  private unpose() {
    this.posing = false;
    this.couple!.carved = null;
    this.shadow.scale.set(1, 1, 1);
    this.roam!.stand(0, STATUE.match + 0.12, -PI / 2);
    this.roam!.behind();
  }
  /** Room 4: along the bones to the skull; the two glance at each other and look up; then their plaque is lit. */
  private async wonder() {
    const [couple, roam, f] = [this.couple!, this.roam!, this.special];
    const beast = f.beast;
    const jaws = beast ? v3(beast.x + 0.6, beast.top * 0.8, 0.1) : JAWS;
    const gaze = (couple.gaze = { other: 0, at: jaws.clone(), w: 0 });
    if (this.reduced) {
      f.read = 1;
      gaze.at.copy(PLAQUE);
      gaze.w = 1;
      return roam.view('plaque');
    }
    f.read = 0;
    let t = 0;
    roam.walkTo(...FOSSIL.stop, [jaws.x, jaws.z]);
    await this.act((dt) => (t += dt * 1000) > FOSSILS.turn && (roam.still || t > 3500));
    await this.during(FOSSILS.ribs, (u) => roam.hold(beast ? beastShot(ease(u), beast) : ribShot(ease(u))));
    await this.during(FOSSILS.wide, (u) => roam.hold(hallShot(u)));
    await this.during(FOSSILS.faces, (u) => {
      roam.hold(this.friends ? lookingUp(roam.place, ease(u)) : facesShot(ease(u)));
      gaze.other = ease(u / 0.24) * (1 - ease((u - 0.4) / 0.3));
      gaze.w = ease((u - 0.4) / 0.3);
    });
    roam.view('plaque');
    roam.cutTo();
    gaze.at.copy(PLAQUE);
    await this.during(FOSSILS.plaque, (u) => (f.read = ease(u)));
  }
  /** Room 5: each presses the star on their half; the crest is whole, rises over the gate, and the knights bow to them. */
  private async ceremony() {
    const [couple, roam, f] = [this.couple!, this.roam!, this.special];
    const crest = f.crest!;
    const again = crest.risen === 1;
    const top = v3(0, HALF.high[0], HALF.high[1]);
    if (this.reduced) {
      Object.assign(crest, { apart: 0, risen: 1 });
      roam.fence = -Infinity;
      return roam.view('crest');
    }
    roam.walkTo(...CREST.stop, [0, -9]);
    let t = 0;
    await this.act((dt) => (t += dt * 1000) > CEREMONY.turn && (roam.still || t > 3500));
    const gaze = (couple.gaze = { other: 0, at: v3(0, HALF.low[0], HALF.low[1]), w: 0 });
    if (!again) {
      roam.view('exhibit');
      const star = (s: number) => v3(s * (HALF.star[0] + HALF.apart * crest.apart), HALF.low[0] + HALF.star[1], HALF.low[1] + HALF.star[2]);
      const press = (couple.press = { man: star(1), woman: star(-1), w: 0 });
      await this.during(CEREMONY.reach, (u) => {
        press.w = u;
        gaze.w = 0.6 * ease(u);
      });
      f.star!.visible = false;
      await this.during(CEREMONY.join, (u) => {
        crest.apart = 1 - ease(u);
        press.man.copy(star(1));
        press.woman.copy(star(-1));
      });
      await this.during(CEREMONY.rest);
    }
    roam.hold(knightsShot(0));
    const all = Math.max(BOWS + (this.friends ? (BOW.salute[2] - BOW.up) * 1000 : 0), again ? 0 : CEREMONY.rise) + CEREMONY.after;
    await this.during(all, (u) => {
      const ms = u * all;
      roam.hold(knightsShot(ease(u)));
      if (couple.press) couple.press.w = 1 - clamp(ms / CEREMONY.free);
      if (!again) crest.risen = clamp(ms / CEREMONY.rise);
      crest.bows = ms / 1000;
      gaze.at.copy(top);
      gaze.at.y = HALF.low[0] + (HALF.high[0] - HALF.low[0]) * ease(crest.risen);
      gaze.w = 1;
    });
    couple.press = null;
    crest.bows = 0;
    crest.risen = 1;
    roam.fence = -Infinity;
    roam.view('crest');
    roam.cutTo();
  }
  /** Room 6: each round the globe to their own side, a fingertip each; the arcs, the meter, the sender's words. */
  private async resonance() {
    const [couple, roam, f] = [this.couple!, this.roam!, this.special];
    const globe = f.globe!;
    const again = this.parted;
    const sides = { woman: -1, man: 1 } as const;
    const place = (who: Who, x: number, z: number, heading: number, time = 0, gait = 0) => ({ at: v3(x, 0.024 + (1 - gait) * 0.026, z), heading, time, gait });
    this.parted = true;
    this.second.visible = true;
    const end = PLASMA.there.at(-1)!;
    const settle = () => {
      couple.two = { woman: place('woman', -end[0], end[1], PI / 2), man: place('man', end[0], end[1], -PI / 2) };
      couple.hand = { man: 0, woman: 0 };
    };
    const gaze = (couple.gaze = { other: 0, at: v3(0, 1.52, 0), w: 0 });
    couple.tips ??= { man: globe.tips.right, woman: globe.tips.left, w: 0 };
    const tips = couple.tips;
    if (this.reduced) {
      settle();
      Object.assign(globe, { reach: 1, swung: SWUNG });
      tips.w = gaze.w = 1;
      return roam.view('exhibit');
    }
    if (!again) {
      let t = 0;
      roam.walkTo(...PLASMA.stop, [0, -9]);
      await this.act((dt) => (t += dt * 1000) > RESONANCE.turn && (roam.still || t > 3500));
      const { x, z } = roam.place;
      // From exactly where each of them stands.
      const ways = (['woman', 'man'] as const).map((who) => {
        const s = sides[who];
        const [ax, az] = couple.beside(who, x, z, PI);
        return { who, way: stroll([[s * ax, az], ...PLASMA.there.slice(1)], s, PI, (-s * PI) / 2) };
      });
      const all = Math.max(...ways.map((w) => w.way.seconds));
      roam.view('ready');
      const began = roam.place;
      await this.act((dt) => {
        // Their hands part on the first steps.
        t += dt;
        const u = clamp(couple.hand.man - (dt * 1000) / RESONANCE.part);
        couple.hand = { man: u, woman: u };
        return u === 0;
      });
      let s = 0;
      await this.act((dt) => {
        s += dt;
        couple.two = Object.fromEntries(
          ways.map(({ who, way }) => {
            const at = way.at(s);
            return [who, place(who, at.p.x, at.p.z, at.heading, at.gone / 0.672, at.gait)];
          }),
        ) as NonNullable<Couple['two']>;
        gaze.w = 0.7 * ease((s - all * 0.55) / (all * 0.4));
        return s >= all;
      });
      settle();
      roam.stand(began.x, began.z, began.heading);
    }
    Object.assign(globe, { swung: null, level: this.friends ? 0 : null });
    if (again) globe.reach = 0.35;
    roam.hold(touchShot(0));
    await this.during(again ? 300 : RESONANCE.gather, (u) => roam.hold(touchShot(0.2 * ease(u))));
    await this.during(again ? 1 : RESONANCE.reach, (u) => {
      tips.w = Math.max(tips.w, u);
      gaze.w = 0.7 + 0.3 * u;
      roam.hold(touchShot(0.2 + 0.4 * ease(u)));
    });
    await this.during(RESONANCE.arcs, (u) => {
      globe.reach = Math.max(globe.reach, 0.05 + 0.95 * ease(u));
      roam.hold(touchShot(0.6 + 0.2 * u));
    });
    // Two friends: the guest holds the globe, and it fills (`fill`).
    if (this.friends) return this.during(700, (u) => roam.hold(blend(touchShot(0.8), fillShot, ease(u))));
    await this.during(RESONANCE.glow, (u) => roam.hold(touchShot(0.8 + 0.2 * u)));
    const time = SWUNG * 1000 + RESONANCE.read;
    await this.during(time, (u) => {
      globe.swung = (u * time) / 1000;
      roam.hold(meterShot(ease(u)));
    });
    await this.glance();
  }
  /** The guest's finger is on the globe (or a tap: it stays there by itself). */
  private pressing = false;
  press(on: boolean) {
    this.pressing = on;
  }
  /** The friendship meter: it rises while the guest holds the globe, waits when they let go, and always gets there. */
  private async fill() {
    const [roam, globe] = [this.roam!, this.special.globe!];
    if (this.reduced) return;
    globe.level = 0;
    let t = 0;
    await this.act((dt) => {
      t += dt;
      if (this.pressing) globe.level = Math.min(1, globe.level! + dt / RESONANCE.hold);
      globe.reach = Math.max(0, Math.min(1, 0.55 + 0.45 * globe.level! + (this.pressing ? 0.04 * Math.sin(t * 23) : 0)));
      this.filling?.(globe.level!);
      roam.hold(fillShot);
      return globe.level === 1;
    });
    this.pressing = false;
    // Over the last number and back a little; then its words.
    const time = SWUNG - PAST;
    globe.reach = 1;
    await this.during(time * 1000 + RESONANCE.read, (u) => {
      globe.swung = PAST + u * (time + RESONANCE.read / 1000);
      roam.hold(blend(fillShot, meterShot(1), ease(u * 2)));
    });
    await this.glance();
  }
  /** How full the meter is, for the button. */
  filling: ((level: number) => void) | null = null;
  /** The two of them, in the light of it: from the glass to each other. */
  private async glance() {
    const { roam } = this;
    const gaze = this.couple!.gaze!;
    await this.during(RESONANCE.faces, (u) => {
      roam!.hold(pairShot(ease(u)));
      gaze.other = ease((u - 0.25) / 0.6);
      gaze.w = 1 - gaze.other;
    });
    roam!.view('exhibit');
  }
  /** Room 7: in the circle, the two threads leave their shoes, sweep apart, cross and climb to the crown, almost touching. */
  private async circle() {
    const [couple, roam, w] = [this.couple!, this.roam!, this.special.woven!];
    const gaze = (couple.gaze = { other: 0, at: v3(0, 2.72, -1.28), w: 0 });
    Object.assign(w, { reach: 0, tail: 0, open: 0, lit: 1 });
    this.gone = null;
    if (this.reduced) {
      w.reach = APART;
      gaze.w = 1;
      return roam.view('exhibit');
    }
    let t = 0;
    roam.walkTo(...CIRCLE, [0, -9]);
    await this.act((dt) => (t += dt * 1000) > WEAVING.turn && (roam.still || t > 3500));
    roam.hold(heelShot(0));
    roam.cutTo();
    const all = WEAVING.heels + WEAVING.climb;
    const grow = (ms: number) => (w.reach = APART * (0.12 * clamp(ms / WEAVING.heels) + 0.88 * ease((ms - WEAVING.heels * 0.7) / (all * 0.96 - WEAVING.heels * 0.7))));
    await this.during(WEAVING.heels, (u) => {
      grow(u * WEAVING.heels);
      roam.hold(heelShot(u));
    });
    roam.hold(climbShot(0));
    roam.cutTo();
    await this.during(WEAVING.climb, (u) => {
      grow(WEAVING.heels + u * WEAVING.climb);
      // They look at each other as the lights sweep round them, then up.
      gaze.w = ease((u - 0.5) / 0.25);
      gaze.other = ease(u / 0.15) * (1 - ease((u - 0.45) / 0.2));
      roam.hold(climbShot(u));
    });
    roam.view('exhibit');
  }
  /** The two ends join; the word lights up between them. */
  private async weave() {
    const [couple, roam, w] = [this.couple!, this.roam!, this.special.woven!];
    this.gone = null;
    couple.gaze ??= { other: 0, at: v3(0, 2.72, -1.28), w: 1 };
    const gaze = couple.gaze;
    if (this.reduced) {
      Object.assign(w, { reach: 1, open: 1 });
      return roam.view('exhibit');
    }
    await this.during(WEAVING.join, (u) => (w.reach = APART + (1 - APART) * ease(u)));
    await this.during(WEAVING.word, (u) => (w.open = ease(u)));
    roam.hold(wordShot(0));
    roam.cutTo();
    await this.during(WEAVING.near, (u) => roam.hold(wordShot(ease(u))));
    roam.view('exhibit');
    roam.cutTo();
    await this.during(WEAVING.back, (u) => {
      gaze.other = ease(u);
      gaze.w = 1 - gaze.other;
    });
  }
  /** Room 8: to the desk; the guest's hand lifts the case, and the envelope comes to them. */
  private async uncover() {
    const [couple, roam, l] = [this.couple!, this.roam!, this.special.letter!];
    const guest = this.museum!.guestIs;
    const [x, s] = [DESK.aside[guest], guest === 'man' ? 1 : -1];
    const seal = v3(0, 1.32, 0.5);
    if (this.reduced) {
      Object.assign(l, { lifted: 1, out: 1 });
      roam.stand(x, DESK.press, PI);
      return roam.hold(sealShot(1));
    }
    let t = 0;
    roam.walkTo(x, DESK.press, [x, -30]);
    await this.act((dt) => (t += dt * 1000) > LETTER.turn && (roam.still || t > 3500));
    roam.hold(caseShot(s, 0));
    const from = roam.place;
    const gaze = (couple.gaze = { other: 0, at: knobAt(0), w: 0 });
    await this.during(LETTER.step, (u) => {
      roam.stand(from.x + (x - from.x) * ease(u), from.z + (DESK.near - from.z) * ease(u), PI);
      this.shuffle = Math.sin(u * PI) * 0.6;
      gaze.w = 0.8 * ease(u);
    });
    this.shuffle = 0;
    const grip = (couple.grip = { who: guest, at: knobAt(0), w: 0 });
    await this.during(LETTER.reach, (u) => (grip.w = u));
    // The hand goes up with the knob; the case opens the rest of the way on its hinge.
    await this.during(LETTER.lift, (u) => {
      l.lifted = (CASE.led / CASE.open) * ease(u);
      grip.at.copy(knobAt(CASE.open * l.lifted));
      gaze.at.copy(grip.at);
      roam.hold(caseShot(s, ease(u)));
    });
    const led = l.lifted;
    await this.during(LETTER.open, (u) => {
      l.lifted = led + (1 - led) * (1 - (1 - u) ** 2);
      grip.w = 1 - clamp(u * 1.5);
      gaze.at.lerp(seal, 0.1);
      gaze.w = 0.8;
    });
    couple.grip = null;
    await this.during(LETTER.back, (u) => {
      roam.stand(x, DESK.near + (DESK.press - DESK.near) * ease(u), PI);
      this.shuffle = Math.sin(u * PI) * 0.6;
    });
    this.shuffle = 0;
    roam.hold(sealShot(0));
    await this.during(LETTER.slide, (u) => {
      l.out = ease(u);
      roam.hold(sealShot(ease(u)));
    });
  }
  /** The guest presses the heart in the wax; the flap opens and the page rises (again: from the desk). */
  private async unseal() {
    const [couple, roam, l] = [this.couple!, this.roam!, this.special.letter!];
    const guest = this.museum!.guestIs;
    const [x, s] = [DESK.aside[guest], guest === 'man' ? 1 : -1];
    const gaze = (couple.gaze ??= { other: 0, at: v3(0, 1.3, 0.5), w: 0 });
    this.reading = true;
    const over = () => {
      Object.assign(l, { lifted: 1, out: 0, pressed: 1, torn: 1, shown: 1 });
      couple.grip = null;
      roam.stand(0, DESK.read, PI);
      gaze.at.set(0, 1.42, 0.454);
      gaze.w = 0.85;
      roam.hold(nearShot(1));
    };
    if (this.reduced) return over();
    if (l.out < 1) {
      // Read again: it comes to them once more.
      roam.stand(x, DESK.press, PI);
      await this.during(LETTER.slide, (u) => {
        l.out = ease(u);
        roam.hold(sealShot(ease(u)));
      });
    }
    const wax = l.wax.getWorldPosition(v3(0, 0, 0));
    // The fingertips, ahead of the hand's middle, come to the heart.
    const grip = (couple.grip = { who: guest, at: wax.clone().add(v3(-s * TOUCH.side, TOUCH.up, TOUCH.back)), w: 0 });
    await this.during(LETTER.press, (u) => (grip.w = u));
    const y = grip.at.y;
    await this.during(LETTER.wax, (u) => {
      l.pressed = ease(u);
      grip.at.y = y - 0.012 * ease(u);
    });
    await this.during(LETTER.flap, (u) => {
      grip.w = 1 - clamp(u * 1.7);
      l.torn = ease((u - 0.3) / 0.7);
    });
    couple.grip = null;
    // Behind them now, both heads over the page.
    roam.stand(0, DESK.read, PI);
    gaze.at.set(0, 1.42, 0.454);
    gaze.w = 0.85;
    roam.hold(shoulderShot(0));
    await this.during(LETTER.rise, (u) => {
      l.out = 1 - ease(u);
      l.shown = ease((u - 0.1) / 0.9);
      roam.hold(shoulderShot(ease(u)));
    });
    roam.hold(readShot(0));
    await this.during(LETTER.held, (u) => roam.hold(readShot(ease(u))));
    await this.during(LETTER.near, (u) => roam.hold(nearShot(u)));
  }
  /** Which sheet of the letter is before them, and how many there are. */
  get sheet(): readonly [at: number, of: number] {
    const paper = this.special.letter?.paper;
    return [paper?.at ?? 0, paper?.sheets.count ?? 1];
  }
  /** The next sheet (or the one before): this one is drawn aside and put behind it. */
  async turnSheet(by: 1 | -1) {
    const paper = this.special.letter?.paper;
    if (!paper || !paper.sheets.count) return;
    const to = paper.at + by;
    if (to < 0 || to >= paper.sheets.count) return;
    const show = (o: T.Mesh, n: number) => {
      const map = (o.material as T.MeshBasicMaterial).map!;
      map.image = paper.sheets.draw(n);
      map.needsUpdate = true;
    };
    const { front, back } = paper;
    show(back, to);
    if (!this.reduced) {
      back.visible = true;
      // Forward, the one read leaves to where the line begins; back, the last one comes from there.
      const side = (paper.sheets.rtl ? 1 : -1) * 0.78 * PAGE.w * 1.35;
      const [moving, resting] = by > 0 ? [front, back] : [back, front];
      const place = (out: number, behind: boolean) => {
        moving.position.x = side * out;
        moving.position.z = behind ? -0.008 : 0.008;
        moving.rotation.z = (side < 0 ? 1 : -1) * 0.07 * out;
        resting.position.set(0, PAGE.h / 2, 0);
      };
      await this.during(LETTER.turned, (u) => (by > 0 ? place(ease(u * 2), false) : place(ease(u * 2), true)));
      await this.during(LETTER.turned, (u) => (by > 0 ? place(1 - ease(u), true) : place(1 - ease(u), false)));
    }
    show(front, to);
    for (const o of [front, back]) {
      o.position.set(0, PAGE.h / 2, 0);
      o.rotation.z = 0;
    }
    back.visible = false;
    paper.at = to;
    this.dirty = true;
  }
  /** Between friends a star wherever the archive has a heart: on the wax and over the lift; and an airmail envelope. */
  private friendly8(room: T.Object3D, envelope: T.Object3D, wax: T.Object3D, airmail: boolean) {
    const disc = (color: string, ink: string, edge?: string) => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d')!;
      g.fillStyle = color;
      g.beginPath();
      g.arc(128, 128, 126, 0, 7);
      g.fill();
      if (edge) {
        g.strokeStyle = edge;
        g.lineWidth = 7;
        g.beginPath();
        g.arc(128, 128, 120, 0, 7);
        g.stroke();
      }
      star(g, 128, 134, 84, ink);
      return c;
    };
    const flat = (c: HTMLCanvasElement, w: number, h: number, x: number, y: number, z: number, on: T.Object3D) => {
      const o = panel(room as T.Group, c, w, h, x, y, z);
      o.rotation.x = -PI / 2;
      (o.material as T.MeshBasicMaterial).map!.anisotropy = 8;
      o.updateWorldMatrix(true, false);
      on.attach(o);
    };
    flat(disc('#d4392f', '#f6d9b4', '#b32a25'), 0.112, 0.112, 0.001, 1.0985, 0.035, wax);
    panel(room as T.Group, disc('#2c110c', '#f4dcc0'), 0.54, 0.54, 0, 2.65, -3.49).userData.air = true;
    if (!airmail) return;
    const c = document.createElement('canvas');
    [c.width, c.height] = [1188, 690];
    stripes(c.getContext('2d')!, c.width, c.height, 44);
    flat(c, 0.792, 0.46, 0, 1.0672, 0, envelope);
  }
  /** The page goes back into its envelope, under its seal. */
  async fold() {
    const [couple, roam, l] = [this.couple!, this.roam!, this.special.letter];
    if (!l || !roam || this.id !== 8) return;
    const over = () => {
      Object.assign(l, { out: 0, pressed: 0, torn: 0, shown: 0 });
      this.reading = false;
      couple.gaze = null;
      roam.view('exhibit');
    };
    if (this.reduced) {
      if (l.paper.at) await this.turnSheet(-l.paper.at as -1);
      return over();
    }
    await this.during(LETTER.near * 0.7, (u) => roam.hold(nearShot(1 - u)));
    roam.hold(shoulderShot(1));
    await this.during(LETTER.fold, (u) => {
      l.shown = 1 - ease(u / 0.6);
      l.torn = 1 - ease((u - 0.55) / 0.4);
      l.pressed = 1 - ease((u - 0.55) / 0.4);
    });
    over();
    // Read again, it begins with its first sheet.
    const { reduced } = this;
    this.reduced = true;
    if (l.paper.at) await this.turnSheet(-l.paper.at as -1);
    this.reduced = reduced;
    roam.cutTo();
    roam.steer(...this.stick);
  }
  /** The brass lift closes on the two of them and carries them up, from the last daylight to the first stars. */
  private async ride() {
    const [couple, roam] = [this.couple!, this.roam!];
    if (this.reduced) return;
    roam.stand(...DESK.board, PI);
    const gaze = (couple.gaze = { other: 0, at: v3(0, 1.6, -9), w: 0 });
    roam.hold(doorsShot(0));
    await this.during(LIFT.doors, (u) => {
      this.open = 1 - ease(u);
      roam.hold(doorsShot(u));
    });
    await this.during(LIFT.rise, (u) => {
      this.risen = LIFT.height * ease(u);
      gaze.at.y = 1.6 + this.risen;
      gaze.other = ease((u - 0.12) / 0.12) * (1 - ease((u - 0.42) / 0.14));
      gaze.w = ease((u - 0.42) / 0.14);
      roam.hold(rideShot(ease(u), this.risen));
    });
    await this.during(LIFT.stars, () => {});
  }
  /** Their fingers leave the glass; they go on round it and take each other's hand behind it. */
  private rejoin() {
    if (!this.parted || this.acting) return;
    const [couple, roam, f] = [this.couple!, this.roam!, this.special];
    const globe = f.globe!;
    const over = () => {
      this.parted = false;
      couple.two = couple.tips = couple.gaze = null;
      couple.hand = { man: 1, woman: 1 };
      globe.reach = 0;
      this.second.visible = false;
      roam.stand(...PLASMA.meet, PI);
      roam.behind();
      roam.cutTo();
      if (this.wants) roam.goTo(this.reduced);
      this.wants = false;
      roam.steer(...this.stick);
    };
    if (this.reduced) return over();
    const ways = { woman: stroll(PLASMA.on, -1, PI / 2, PI), man: stroll(PLASMA.on, 1, -PI / 2, PI) };
    const from = { w: couple.tips!.w, other: couple.gaze?.other ?? 0 };
    this.leave(
      this.during(RESONANCE.back, (u) => {
      couple.tips!.w = from.w * (1 - u);
      globe.reach = clamp(1 - u * 2.2);
      if (couple.gaze) couple.gaze.other = from.other * (1 - ease(u));
      if (couple.gaze) couple.gaze.w = 0;
    })
      .then(() => {
        // Cut to the gate's side: never through the globe.
        roam.view('meet');
        roam.cutTo();
        let s = 0;
        const all = ways.man.seconds;
        return this.act((dt) => {
          s += dt;
          for (const who of ['woman', 'man'] as const) {
            const at = ways[who].at(s);
            couple.two![who] = { at: v3(at.p.x, 0.024 + (1 - at.gait) * 0.026, at.p.z), heading: at.heading, time: at.gone / 0.672, gait: at.gait };
          }
          // Beside each other again, each gives their hand.
          const u = clamp((s - all + 0.75) / 0.75);
          couple.hand = { man: u, woman: u };
          return s >= all;
        });
      }),
      over,
    );
  }
  /** How high the lift has carried them. */
  private risen = 0;
  private wants = false;
  /** Small steps that aren't a walk. */
  private shuffle = 0;
  private paces = 0;

  // ---- walking freely (roam.ts) ----

  get roaming() {
    return this.roam !== null;
  }
  steer(x: number, y: number) {
    this.stick = [x, y];
    if (this.seated && Math.hypot(x, y) > 0.2 && this.revealed) this.rise();
    if (this.posing && !this.acting && Math.hypot(x, y) > 0.2) this.unpose();
    if (this.parted && Math.hypot(x, y) > 0.2 && this.revealed) this.rejoin();
    if (this.hugging && Math.hypot(x, y) > 0.2 && this.revealed) this.relax();
    if (this.dancing && Math.hypot(x, y) > 0.2 && this.revealed) this.home();
    if (this.near && Math.hypot(x, y) > 0.2 && this.revealed) this.unwind();
    if (this.acting || this.seated || this.posing || this.parted || this.hugging || this.dancing || this.near || this.reading) return;
    this.roam?.steer(x, y);
  }
  turnView(dx: number, dy: number) {
    // Fingers drawn over the glass: the arcs follow, the other's hand is its mirror.
    if (this.parted) return void (this.slide = Math.max(-1, Math.min(1, this.slide - dy * 0.008)));
    if (this.acting || this.reading) return;
    this.roam?.turnView(dx, dy);
  }
  view(name: string) {
    this.roam?.view(name);
  }
  aim(spot: string | null, arrive?: () => boolean) {
    this.roam?.aim(spot, arrive);
  }
  async come(name: string) {
    await this.leaving;
    const roam = this.roam;
    const spot = roam?.back(name);
    if (!roam || !spot) return;
    const [x, z] = spot.at;
    if (this.reduced) return roam.stand(x, z, spot.face ? Math.atan2(spot.face[0] - x, spot.face[1] - z) : roam.place.heading);
    roam.walkTo(x, z, spot.face ?? null);
    let t = 0;
    await this.act((dt) => (t += dt) > 0.2 && (roam.still || t > 4));
  }
  stay(tell: ((here: boolean) => void) | null) {
    this.roam?.stay(tell);
  }
  goTo() {
    if (this.acting) return;
    if (this.seated) {
      this.wants = true;
      return this.rise();
    }
    if (this.parted) {
      this.wants = true;
      return this.rejoin();
    }
    if (this.hugging) {
      this.wants = true;
      return this.relax();
    }
    if (this.dancing) {
      this.wants = true;
      return this.home();
    }
    if (this.near) {
      this.wants = true;
      return this.unwind();
    }
    if (this.posing) this.unpose();
    this.roam?.goTo(this.reduced);
  }

  /** The customer's words and pictures in the room. */
  private furnish(id: number, room: T.Group, m: Museum, photo: HTMLCanvasElement | null, scenes: Scenes, own: T.Object3D | null) {
    const f = this.special;
    if (id === 12) {
      // In the govend the one who invited leads, with the handkerchief.
      const kerchief = m.dance === 'govend' ? new Kerchief() : null;
      const mirrors = new Mirrors(GLASS[m.dance]);
      f.ball = { drawn: 0, kerchief, mirrors };
      room.add(mirrors.group);
      if (kerchief) room.add(kerchief.mesh);
    }
    // Over the court's doors, on the blue lintel.
    if (id === 1) this.words(room, [m.you, m.guest].filter(Boolean).join('   &   '), 2.1, 0, 3.335, -5.558, '#ffe6b0', null, 0.155);
    if (id === 2) {
      if (photo) panel(room, photo, 2.62, 1.965, 0, 2.5025, -3.034);
      else {
        // Nothing chosen yet: their initials on a plain canvas.
        const c = document.createElement('canvas');
        c.width = 640;
        c.height = 480;
        const g = c.getContext('2d')!;
        g.fillStyle = '#4a2a3c';
        g.fillRect(0, 0, 640, 480);
        g.direction = this.dir;
        writeFitted(g, initials(m), 320, 240, 540, 170, FONT, '#ffeac3');
        panel(room, c, 2.62, 1.965, 0, 2.5025, -3.034);
      }
      this.words(room, m.portrait, 0.98, 0, 1.19, -2.955, '#f6dd9c', null, 0.13);
    }
    if (id === 3) {
      // The two of them as they are dressed, in the pose they chose.
      const couple = this.couple!;
      couple.carved = m.pose;
      couple.pose(0, 0);
      const statue = (this.statue = clone(this.pair));
      couple.carved = null;
      couple.pose(0, 1);
      const marble = (this.marble = new Marble());
      statue.visible = true;
      statue.userData.air = true;
      statue.traverse((o) => {
        if (!isMesh(o)) return;
        const carved = (q: T.Material) => marble.of(q, /^(man|woman|beard) /.test(o.name));
        o.material = Array.isArray(o.material) ? o.material.map(carved) : carved(o.material);
      });
      statue.position.set(0, STATUE.y, STATUE.z);
      statue.rotation.set(0, 0, 0);
      statue.scale.setScalar(STATUE.size);
      room.add(statue);
      if (own) this.statue = this.replace(statue, own, m, marble);
      // Their weight on the stone.
      const under = panel(room, this.soft, 1.5, 1.05, 0, STATUE.y + 0.012, STATUE.z);
      under.rotation.x = -PI / 2;
      (under.material as T.Material).opacity = 0.55;
      const rows = plinthRows(m);
      const middle = m.date ? 0.455 : 0.41;
      if (rows.length === 1) this.words(room, rows[0]!, 0.98, 0, middle, 0.872, '#efe7d2', null, 0.19);
      // Long words in two lines, never smaller than the date; with the names above them, three.
      else if (rows.length === 2) rows.forEach((row, i) => this.words(room, row, 0.98, 0, middle + 0.022 + (i ? -0.052 : 0.052), 0.872, '#efe7d2', null, 0.112));
      else rows.forEach((row, i) => this.words(room, row, 0.98, 0, middle + 0.01 + (1 - i) * (m.date ? 0.069 : 0.085), 0.872, '#efe7d2', null, m.date ? 0.095 : 0.112));
      if (m.date) this.words(room, m.date, 0.8, 0, 0.318, 0.872, '#efe7d2', null, 0.11);
    }
    if (id === 4) {
      if (own) this.special.beast = this.stand(room, own, standsIn(m)!);
      const plate = panel(room, plaque(dinosaurPlate(m), m.city || m.date, m.joke, this.dir, !this.special.beast), 2.1, 0.76, 2.327, 0.663, 1.104);
      plate.name = 'Inscription';
      room.add(halo(this.live!, Array.from({ length: FOSSIL.prints }, (_, i) => FOSSIL.print(i)), 1.25, this.soft));
    }
    if (id === 5) {
      f.crest = { apart: 1, risen: 0, bows: 0 };
      // Each one's letter on the half before them: she is on the left, he on the right.
      const names = pairOf(m);
      for (const [side, s, name] of [['L', -1, names.woman], ['R', 1, names.man]] as const) {
        const c = document.createElement('canvas');
        c.width = c.height = 320;
        const g = c.getContext('2d')!;
        g.direction = this.dir;
        writeLetter(g, letterOf(name), 160, 160, 224, 216, '#f7f0df');
        panel(this.part(room, `Crest${side}`)! as T.Group, c, 0.44, 0.44, s * 0.29, 0.093, 0.084);
      }
      // The guest's star shines until it is touched.
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d')!;
      const light = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, '#fff1c4');
      light.addColorStop(0.3, '#ffcf7088');
      light.addColorStop(1, '#ffb84a00');
      g.fillStyle = light;
      g.fillRect(0, 0, 128, 128);
      const s = m.guestIs === 'man' ? 1 : -1;
      f.star = panel(this.part(room, `Crest${s > 0 ? 'R' : 'L'}`)! as T.Group, c, 0.42, 0.42, s * HALF.star[0], HALF.star[1], HALF.star[2] + 0.045);
      const mat = f.star.material as T.MeshBasicMaterial;
      mat.blending = T.AdditiveBlending;
      mat.depthWrite = false;
    }
    if (id === 6 || id === 7) {
      const { left, right } = f.tint!;
      room.add((id === 6 ? (f.globe = new Globe([left, right], m.glow, this.dir, this.soft)) : (f.woven = new Woven([left, right], lightWord(m), this.dir, m.friends?.shape))).group);
    }
    if (id === 8) {
      const [envelope, flap, wax] = [this.part(room, 'Envelope')!, this.part(room, 'Flap')!, this.part(room, 'Wax')!];
      room.updateWorldMatrix(true, true);
      // The seal is on the flap, the flap on its envelope.
      flap.attach(wax);
      envelope.attach(flap);
      const sheet = new T.Group();
      // From its foot up, out of the envelope.
      const sheets = pages(m.letter, m.friends?.paper);
      if (m.friends) this.friendly8(room, envelope, wax, m.friends.paper === 'airmail');
      const [front, back] = [0, 0].map((n) => {
        const o = panel(sheet, sheets.draw(n), PAGE.w, PAGE.h, 0, PAGE.h / 2, 0);
        const mat = o.material as T.MeshBasicMaterial;
        mat.transparent = false;
        mat.alphaTest = 0.5;
        mat.map!.anisotropy = 8;
        return o;
      }) as unknown as [T.Mesh, T.Mesh];
      back.visible = false;
      sheet.userData.air = true;
      sheet.visible = false;
      room.add(sheet);
      f.letter = { lid: [this.part(room, 'Lid')!, this.part(room, 'Glass')!], envelope, flap, wax, page: sheet, paper: { sheets, front, back, at: 0 }, lifted: 0, out: 0, pressed: 0, torn: 0, shown: 0 };
    }
    if (id === 9) f.stages = this.theater(room, m, scenes);
    if (id === 10) room.add((f.swans = new Swans(m.guestIs === 'man' ? 1 : -1, skyLines(m), this.dir, Boolean(m.friends))).group);
    if (id === 11) {
      f.garden = { flies: new Fireflies(), spark: 0, run: GARDEN.dark };
      room.add(f.garden.flies.points);
      this.live?.from.value.copy(LANTERN);
    }
    if (id === 13) {
      // On the giver's side.
      const side = m.guestIs === 'man' ? 1 : -1;
      const stand = this.part(room, 'Stand')!;
      stand.position.x = side * STAND.x;
      const under = panel(room, this.soft, 1.15, 1.15, side * STAND.x, 0.012, STAND.z);
      under.rotation.x = -PI / 2;
      under.userData.air = true;
      f.shop = { side, stand, opened: false };
      if (m.friends) void this.counters(room, m);
    }
  }

  /** Two friends' shop: their own things on the counters' dishes, in place of the bouquets and the hearts. */
  private async counters(room: T.Object3D, m: Museum) {
    const at = (z: number) => [-1, 1].map((s) => [s * 1.67, z] as const);
    const dishes = COUNTER.flatMap(([z]) => at(z));
    room.updateWorldMatrix(true, true);
    const into = room.matrixWorld.clone().invert();
    room.traverse((o) => {
      const mesh = o as T.Mesh;
      const { index, attributes } = mesh.isMesh ? mesh.geometry : { index: null, attributes: null };
      if (!index || !attributes || !/^Shell/.test(mesh.name)) return;
      const to = into.clone().multiply(mesh.matrixWorld);
      const p = attributes.position as T.BufferAttribute;
      const c = v3(0, 0, 0);
      const gone = Array.from({ length: p.count }, (_, i) => (c.fromBufferAttribute(p, i).applyMatrix4(to), c.y > 1.003 && c.y < 1.6 && dishes.some(([x, z]) => Math.hypot(c.x - x, c.z - z) < 0.237)));
      const kept: number[] = [];
      for (let i = 0; i < index.count; i += 3) {
        const three = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
        if (!three.every((k) => gone[k])) kept.push(...three);
      }
      mesh.geometry.setIndex(kept);
    });
    const models = await Promise.all(ON_COUNTERS.map((k) => this.model(GIFT_MODELS[k])));
    if (!this.alive) return;
    const things = new Map(ON_COUNTERS.map((k, i) => [k, sized(k, named(k, models[i]!.scene, m), 0.82)]));
    for (const [z, left, right] of COUNTER)
      at(z).forEach(([x], i) => {
        const o = things.get(i ? right : left)!.clone();
        o.position.set(x, 1.0, z);
        // Towards whoever walks between the counters, and a little to the door.
        o.rotation.y = i ? -1.15 : 1.15;
        room.add(o);
      });
    this.dirty = true;
  }

  /** The hills behind the puppy: the corners hidden inside a flower were baked black; they take the green round them. */
  private evened(world: T.Object3D | null | undefined) {
    world?.traverse((o) => {
      const colour = isMesh(o) && o.geometry.getAttribute('color');
      const index = isMesh(o) && o.geometry.index;
      if (!colour || !index) return;
      // Each hill is a piece of its own: every corner by the piece it belongs to.
      const of = Array.from({ length: colour.count }, (_, i) => i);
      const root = (i: number): number => (of[i] === i ? i : (of[i] = root(of[i]!)));
      for (let i = 0; i < index.count; i += 3) for (const k of [1, 2]) of[root(index.getX(i + k))] = root(index.getX(i));
      const light = (i: number) => colour.getX(i) + colour.getY(i) + colour.getZ(i);
      const best = new Map<number, number>();
      for (let i = 0; i < of.length; i++) if (light(i) > light(best.get(root(i)) ?? i) || !best.has(root(i))) best.set(root(i), i);
      for (let i = 0; i < of.length; i++) {
        const b = best.get(root(i))!;
        const [red, green, blue] = [colour.getX(b), colour.getY(b), colour.getZ(b)];
        if (green < 1.05 * red || green < 1.2 * blue || light(i) > 0.72 * light(b)) continue;
        colour.setXYZ(i, red * 0.7, green * 0.74, blue * 0.62);
      }
      colour.needsUpdate = true;
    });
  }

  /** A statue made for them, with the pictures of its own colours when they are shown (plain JPEGs in its file). */
  private async dyed({ scene, parser }: Awaited<ReturnType<Stage['model']>>, colours = false) {
    const shown = new Map<number, Promise<T.Texture | null>>();
    const found: Promise<unknown>[] = [];
    if (colours)
      scene.traverse((o) => {
        if (!isMesh(o)) return;
        const material = o.material as T.Material;
        const at = material.userData.picture as number | undefined;
        if (at === undefined) return;
        if (!shown.has(at))
          shown.set(
            at,
            (parser.getDependency('bufferView', at) as Promise<ArrayBuffer>)
              .then((bytes) => createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })))
              .then((picture) => {
                const t = new T.Texture(picture);
                t.flipY = false;
                t.colorSpace = T.SRGBColorSpace;
                t.wrapS = t.wrapT = T.RepeatWrapping;
                t.anisotropy = 8;
                t.needsUpdate = true;
                return t;
              })
              // Without its picture, its plain colour.
              .catch(() => null),
          );
        found.push(shown.get(at)!.then((t) => (material.userData.shown = t)));
      });
    await Promise.all(found);
    return scene;
  }

  /** The statue made for them, where the usual one stood and as high (times the size the owner chose). */
  private replace(usual: T.Object3D, own: T.Object3D, m: Museum, marble: Marble) {
    usual.updateWorldMatrix(true, false);
    usual.updateMatrixWorld(true);
    // Only what is seen: the hair and clothes they don't wear are there too.
    const box = new T.Box3();
    usual.traverseVisible((o) => isMesh(o) && box.expandByObject(o, true));
    const tall = box.max.y - usual.getWorldPosition(v3(0, 0, 0)).y;
    const { size, turn } = m.statue!;
    own.traverse((o) => {
      if (!isMesh(o)) return;
      // In metres, as the marble's veins are.
      o.geometry.scale(tall / STATUE.size, tall / STATUE.size, tall / STATUE.size);
      const own = o.material as T.MeshStandardMaterial;
      o.material = m.statue!.colours ? marble.own(own, (own.userData.shown as T.Texture | undefined) ?? null) : marble.part(own.name);
      o.frustumCulled = false;
    });
    own.position.copy(usual.position);
    own.rotation.set(0, (turn * PI) / 180, 0);
    own.scale.setScalar(STATUE.size * size);
    const { parent } = usual;
    usual.removeFromParent();
    parent!.add(own);
    // How high and how far from its middle it reaches, for the camera.
    const { min, max } = new T.Box3().setFromObject(own, true);
    own.userData = { air: true, own: { high: max.y - min.y, reach: Math.max(max.x - min.x, max.z - min.z) / 2 } };
    return own;
  }

  /** Room 4 without the dinosaur: what the owner put there stands in its place, facing the two, in the light of the hall. */
  private stand(room: T.Group, own: T.Object3D, { size, turn }: NonNullable<Museum['beast']>) {
    room.updateMatrixWorld(true);
    const p = v3(0, 0, 0);
    for (const o of room.children) {
      if (!isMesh(o) || !o.name.startsWith('Shell_plain')) continue;
      const { index, attributes } = o.geometry;
      const at = attributes.position!;
      const bone = Array.from({ length: at.count }, (_, i) => BONES.containsPoint(p.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld)));
      const kept: number[] = [];
      for (let i = 0; i < index!.count; i += 3) {
        const [a, b, c] = [index!.getX(i), index!.getX(i + 1), index!.getX(i + 2)];
        if (!(bone[a] && bone[b] && bone[c])) kept.push(a, b, c);
      }
      o.geometry.setIndex(kept);
    }
    own.traverse((o) => {
      if (!isMesh(o)) return;
      const was = o.material as T.MeshStandardMaterial;
      const map = (was.userData.shown as T.Texture | undefined) ?? null;
      const m = new T.MeshLambertMaterial({ color: was.color, map, vertexColors: was.vertexColors, side: T.DoubleSide });
      // Its own colours by themselves too: the hall's light on everything else is in its colours already.
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 N = inverseTransformDirection(normal, viewMatrix);
float over = N.y * 0.5 + 0.5;
float lamp = max(dot(N, normalize(vec3(0.45, 0.55, 0.7))), 0.0);
outgoingLight = diffuseColor.rgb * (mix(vec3(0.20, 0.16, 0.13), vec3(0.42, 0.36, 0.30), over) + vec3(0.62, 0.52, 0.40) * lamp);
#include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => 'beast';
      o.material = m;
      o.frustumCulled = false;
    });
    // As it was made, whatever its size: brought to the usual height.
    own.scale.setScalar(1);
    const tall = new T.Box3().setFromObject(own, true);
    own.scale.setScalar((BEAST.high * size) / (tall.max.y - tall.min.y));
    own.rotation.set(0, (turn * PI) / 180, 0);
    own.position.set(0, 0, 0);
    const { min, max } = new T.Box3().setFromObject(own, true);
    own.position.set(BEAST.x - (min.x + max.x) / 2, BEAST.y - min.y, BEAST.front - max.z);
    own.userData.air = true;
    room.add(own);
    return { top: BEAST.y + max.y - min.y, x: BEAST.x };
  }

  /** Room 9's little stages: those with a dream, side by side; a photo in place of its little world. */
  private theater(room: T.Group, m: Museum, scenes: Scenes): Little[] {
    const places = stages(m.dreams);
    // The puppy has no tail (owner, 2026-12-26).
    release(this.part(room, 'Tail'));
    this.evened(this.part(room, 'World3'));
    // Two stages stand where the posts between three are.
    if (places.filter((x) => x !== null).length === 2) for (const o of room.children) if (o.name.startsWith('Posts_')) o.visible = false;
    return places.map((x, j) => {
      const parts = [`Frame${j + 1}`, `World${j + 1}`, `Curtain${j + 1}`, ['Window', 'Boat'][j]].flatMap((tag) => (tag && this.part(room, tag)) || []);
      const [frame, , curtain] = parts as [T.Object3D, T.Object3D, T.Object3D];
      const scene = scenes[j] ?? null;
      const little: Little = { x, raised: 0, lit: false, cloth: null, photo: Boolean(scene) };
      if (x === null) {
        for (const o of parts) o.visible = false;
        return little;
      }
      const by = x - frame.position.x;
      for (const o of parts) o.position.x += by;
      const under = new T.Mesh(new T.PlaneGeometry(3.1, 1.75), new T.MeshBasicMaterial({ map: new T.CanvasTexture(this.soft), transparent: true, depthWrite: false, opacity: 0.8 }));
      under.rotation.x = -PI / 2;
      under.position.set(x, 0.012, THEATER.z + 0.05);
      under.userData.air = true;
      room.add(under);
      little.cloth = this.pleats(curtain);
      if (scene) {
        for (const o of [parts[1]!, parts[3]]) if (o) o.visible = false;
        const arch = new T.Shape();
        arch.moveTo(-PANE.r, PANE.foot).lineTo(PANE.r, PANE.foot).lineTo(PANE.r, PANE.rise).absarc(0, PANE.rise, PANE.r, 0, PI, false).closePath();
        const g = new T.ShapeGeometry(arch, 40);
        const [at, uv] = [g.getAttribute('position'), g.getAttribute('uv')];
        for (let i = 0; i < at.count; i++) uv.setXY(i, 0.5 + at.getX(i) / (2 * PANE.r), (at.getY(i) - PANE.foot) / (PANE.r + PANE.rise - PANE.foot));
        const map = new T.CanvasTexture(scene);
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = 8;
        const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, toneMapped: false }));
        o.position.set(x, THEATER.y, THEATER.z - 0.16);
        room.add(o);
      }
      return little;
    });
  }
  /** The curtain's other shape: drawn up, every fold at the arch. */
  private pleats(curtain: T.Object3D): T.Mesh {
    let cloth!: T.Mesh;
    curtain.traverse((o) => void (isMesh(o) && (cloth = o)));
    const at = cloth.geometry.getAttribute('position');
    const up = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i) * cloth.scale.x + cloth.position.x;
      up[i * 3 + 1] = (0.344 + Math.sqrt(Math.max(0, 1.09 ** 2 - x ** 2)) - cloth.position.y) / cloth.scale.y - at.getY(i);
    }
    cloth.geometry.morphAttributes.position = [new T.BufferAttribute(up, 3)];
    cloth.geometry.morphTargetsRelative = true;
    cloth.updateMorphTargets();
    cloth.frustumCulled = false;
    return cloth;
  }
  /** The next curtain to go up is dream `j`'s (from 0). */
  reveal(j: number) {
    this.dream = j;
  }
  private dream = 0;
  /** Room 9: they stay on the circle and look at the stage; the view goes to it, its curtain rises, its lights come on. */
  private async raise() {
    const [couple, roam] = [this.couple!, this.roam!];
    const all = this.special.stages!;
    const little = all[this.dream]!;
    const x = little.x ?? 0;
    const at = v3(x, THEATER.y, THEATER.z);
    if (this.reduced) {
      Object.assign(little, { raised: 1, lit: true });
      couple.gaze = { other: 0, at, w: 1 };
      return roam.hold(stageShot(x, 1));
    }
    const before = this.shown;
    const gaze = (couple.gaze ??= { other: 0, at: at.clone(), w: 0 });
    const [from, w] = [gaze.at.clone(), gaze.w];
    const look = (u: number) => {
      gaze.at.lerpVectors(from, at, ease(u));
      gaze.w = w + (1 - w) * ease(u);
      gaze.other = 0;
    };
    if (before === null) {
      // The first: their faces, waiting; then the stage.
      roam.hold(waitingShot(x, 0));
      await this.during(THEATRE.faces, (u) => {
        gaze.at.copy(at);
        gaze.w = ease(u * 2);
        gaze.other = 0.7 * ease(u / 0.3) * (1 - ease((u - 0.5) / 0.3));
        roam.hold(waitingShot(x, u));
      });
      roam.hold(stageShot(x, 0));
    } else
      await this.during(THEATRE.across, (u) => {
        look(u);
        roam.hold(stageShot(before + (x - before) * ease(u), 1 - ease(u)));
      });
    this.shown = x;
    const all_ = THEATRE.raise + THEATRE.rest;
    await this.during(THEATRE.raise, (u) => {
      little.raised = ease(u);
      roam.hold(stageShot(x, ease((u * THEATRE.raise) / all_)));
    });
    little.raised = 1;
    await this.during(THEATRE.rest, (u) => {
      little.lit ||= u > 0.12;
      roam.hold(stageShot(x, ease((THEATRE.raise + u * THEATRE.rest) / all_)));
    });
  }
  /** Room 10: they lean back on the recliner; the guest points up, and two stars come, one for each of them. */
  private async firstStar() {
    const [couple, roam, swans] = [this.couple!, this.roam!, this.special.swans!];
    const { guestIs } = this.museum!;
    const s = guestIs === 'man' ? 1 : -1;
    Object.assign(swans, { told: 0, read: 0 });
    couple.recline = true;
    const [mine, theirs] = [inRoom(s * 0.22, 0.315), inRoom(-s * 0.22, 0.315)];
    if (!this.seated) await this.down();
    if (this.reduced) {
      swans.told = SKY.found;
      return roam.view('sky');
    }
    const gaze = (couple.gaze = { other: couple.gaze?.other ?? 0, at: mine.clone(), w: couple.gaze?.w ?? 0 });
    const [was, w] = [gaze.other, gaze.w];
    const point = (couple.point = { who: guestIs, u: 0 });
    await this.during(SKY.find, (u) => {
      const frame = SKY.found * u;
      swans.told = frame;
      point.u = clamp((frame - 9) / 12) + clamp((frame - 21) / 16);
      gaze.other = was * (1 - ease(u * 4));
      gaze.w = w + (1 - w) * ease((frame - 9) / 26);
      gaze.at.lerpVectors(mine, theirs, 0.5 * ease((frame - 40) / 14));
      roam.hold(between(LOOK_UP, frame, 1.7));
    });
    roam.view('sky');
  }
  /** The two stars joined: the wire bridges them, both swans open their wings, and their words are lit. */
  private async connect() {
    const [couple, roam, swans] = [this.couple!, this.roam!, this.special.swans!];
    if (this.reduced) return void Object.assign(swans, { told: MOMENTS.all + 8, read: 1 });
    const point = couple.point;
    await this.during(SKY.join, (u) => (swans.told = SKY.found + (SKY.joined - SKY.found) * u));
    roam.hold(bothSwans(0));
    await this.during(SKY.trace, (u) => {
      swans.told = SKY.joined + (MOMENTS.all + 4 - SKY.joined) * u;
      if (point) point.u = 2 * (1 - ease(u * 1.7));
      roam.hold(bothSwans(ease(u)));
    });
    couple.point = null;
    roam.view('sky');
    await this.during(SKY.read, (u) => (swans.read = ease((u - 0.25) / 0.75)));
    await this.during(SKY.hold);
  }
  /** Room 11: the first lantern is lit; the light runs along both sides as they walk to the middle, under the wisteria. */
  private async lantern() {
    const [couple, roam, garden] = [this.couple!, this.roam!, this.special.garden!];
    if (this.reduced) {
      Object.assign(garden, { spark: 1, run: GARDEN.all });
      roam.stand(0, 0, PI);
      return roam.view('wide');
    }
    const gaze = (couple.gaze = { other: 0, at: LANTERN.clone(), w: 0 });
    await this.during(GARDEN.rest, (u) => {
      gaze.w = ease(u);
      roam.hold(sparkShot(0));
    });
    await this.during(GARDEN.spark, (u) => {
      garden.spark = ease(u);
      roam.hold(sparkShot(ease(u)));
    });
    await this.during(GARDEN.rest, () => {});
    const from = roam.place.z;
    roam.walkTo(0, 0, [0, -9]);
    let t = 0;
    const up = v3(0, 2.4, -3);
    await this.act((dt) => {
      t += dt * 1000;
      garden.run = GARDEN.dark + (GARDEN.all - GARDEN.dark) * ease(t / GARDEN.run);
      const there = clamp((from - roam.place.z) / from);
      // From the lantern to the lights that come on over their heads.
      gaze.at.lerpVectors(LANTERN, up, ease(t / 1200));
      gaze.w = 0.75;
      roam.hold(between(TO_MIDDLE, there, 2.9));
      // (`still` never comes while the view is held.)
      return t > GARDEN.run && (Math.hypot(roam.place.x, roam.place.z) < 0.1 || t > GARDEN.run * 2);
    });
    await this.during(GARDEN.still, (u) => (gaze.w = 0.75 * (1 - ease(u))));
    couple.gaze = null;
    roam.view('wide');
  }
  /** How the two stand face to face: `turned` 0 beside each other, 1 turned; `near`: how close they came. */
  private faced(turned: number, near: number, time = 0, gait = 0) {
    const close = near < 0.5 ? 0.65 * ease(near * 2) : 0.65 + 0.35 * ease(near * 2 - 1);
    const couple = this.couple!;
    const one = (who: Who, s: 1 | -1) => {
      const [x] = couple.beside(who, 0, 0, PI);
      return { at: v3(x + (s * 0.264 - x) * turned - s * 0.11 * close, 0.024 + (1 - gait) * 0.026, -s * 0.075 * close), heading: PI + (s * turned * PI) / 2, time, gait };
    };
    couple.two = { man: one('man', 1), woman: one('woman', -1) };
  }
  /** They let go of each other's hand, turn to each other, and hold each other. */
  private async embrace() {
    const [couple, roam] = [this.couple!, this.roam!];
    const again = this.hugging;
    this.hugging = true;
    if (this.friends) return this.shake(again);
    if (this.reduced) {
      roam.stand(0, 0, PI);
      couple.hand = { man: 0, woman: 0 };
      couple.hug = 1;
      this.second.visible = true;
      this.faced(1, 1);
      return roam.view('hug');
    }
    const all = GARDEN.turn + GARDEN.close + GARDEN.hold;
    couple.gaze = null;
    if (again)
      await this.during(GARDEN.open, (u) => {
        couple.hug = 1 - 0.55 * ease(u);
        this.faced(1, couple.hug);
      });
    else {
      roam.walkTo(0, 0, [0, -9]);
      let t = 0;
      await this.act((dt) => (t += dt) > 0.2 && (roam.still || t > 3));
      roam.stand(0, 0, PI);
      roam.hold(between(ROUND_THEM, 0, 1.5));
      await this.during(GARDEN.part, (u) => (couple.hand = { man: 1 - u, woman: 1 - u }));
      this.second.visible = true;
      await this.during(GARDEN.turn, (u) => {
        this.faced(ease(u), 0, u * 0.9, 0.42 * Math.sin(u * PI));
        roam.hold(between(ROUND_THEM, (u * GARDEN.turn) / all, 1.5));
      });
    }
    const from = couple.hug;
    await this.during(GARDEN.close, (u) => {
      couple.hug = from + (1 - from) * u;
      this.faced(1, couple.hug, u * 0.8, again ? 0 : 0.26 * Math.sin(u * PI));
      roam.hold(between(ROUND_THEM, (GARDEN.turn + u * GARDEN.close) / all, 1.5));
    });
    this.faced(1, 1);
    await this.during(GARDEN.hold, (u) => roam.hold(between(ROUND_THEM, (GARDEN.turn + GARDEN.close + u * GARDEN.hold) / all, 1.5)));
    roam.view('hug');
  }
  /** Their arms relax, they turn to the way on, and their hands meet again. */
  /** Each at their own side of the other, `far` (0 beside each other as they walk, 1 as far as their movements are made for). */
  private abreast(far: number, time = 0, gait = 0, heading = PI) {
    const couple = this.couple!;
    const at = (who: Who) => {
      const [x] = couple.beside(who, 0, 0, heading);
      return { at: v3(x + (Math.sign(x) * MEETING - x) * far, 0.024 + (1 - gait) * 0.026, 0), heading, time, gait };
    };
    couple.two = { man: at('man'), woman: at('woman') };
  }
  /** Room 11 between friends: palm, grip, knuckles; then two heroes, and the flash of a camera. */
  private async shake(again: boolean) {
    const [couple, roam] = [this.couple!, this.roam!];
    couple.gaze = null;
    const both = (key: GestureKey, t: number, w: number) => void (couple.gesture = { man: { key, t, w }, woman: { key, t, w } });
    if (this.reduced) {
      roam.stand(0, 0, PI);
      this.second.visible = true;
      this.abreast(1);
      both('Superheroes', 1.4, 1);
      return roam.view('front');
    }
    if (!again) {
      roam.walkTo(0, 0, [0, -9]);
      let t = 0;
      await this.act((dt) => (t += dt) > 0.2 && (roam.still || t > 3));
      roam.stand(0, 0, PI);
      roam.hold(between(SHAKE_SHOTS, 0, 2.2));
      roam.cutTo();
      this.second.visible = true;
      await this.during(SHAKE.apart, (u) => this.abreast(ease(u), 0.5 * u, 0.5 * Math.sin(u * PI)));
      this.abreast(1);
    }
    const look = (couple.gaze = { other: 0, at: v3(0, 0, 0), w: 0 });
    await this.during(SHAKE.ready, (u) => {
      both('Secret-Handshake', 0, u);
      look.other = 0.7 * ease(u);
    });
    await this.during(LASTS * 1000 * SHAKE.slower, (u) => {
      both('Secret-Handshake', u * LASTS, 1);
      roam.hold(between(SHAKE_SHOTS, u, u > 0.14 && u < 0.9 ? 1.15 : 2.2));
    });
    await this.during(SHAKE.ready, (u) => {
      both('Secret-Handshake', LASTS, 1 - u);
      look.other = 0.7 * (1 - ease(u));
    });
    couple.gaze = null;
    roam.hold(HEROES_SHOT);
    await this.during(SHAKE.pose, (u) => both('Superheroes', 0.9 * u, ease(u)));
    await this.during(SHAKE.still, (u) => {
      both('Superheroes', 0.9 + 0.9 * u, 1);
      this.flash(u < 0.45 ? 0 : 0.95 * (1 - (u - 0.45) / 0.55) ** 2);
    });
    this.flash(0);
    await this.during(SHAKE.pose * 1.4, (u) => both('Superheroes', 1.8 + 1.2 * u, 1 - ease(u)));
    couple.gesture = {};
    roam.view('front');
  }
  /** A camera's flash over the whole picture: 0 none, 1 all white. */
  private light: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | null = null;
  private flash(power: number) {
    if (!this.light) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      this.light = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { power: { value: 0 } }, vertexShader: 'void main() {\n  gl_Position = vec4(position.xy, 0.0, 1.0);\n}', fragmentShader: 'uniform float power;\nvoid main() {\n  gl_FragColor = vec4(1.0, 0.98, 0.94, power);\n}' }));
      this.light.frustumCulled = false;
      this.light.renderOrder = 999;
      this.scene.add(this.light);
    }
    this.light.visible = power > 0;
    this.light.material.uniforms.power!.value = power;
  }
  private relax() {
    if (!this.hugging || this.acting) return;
    const [couple, roam] = [this.couple!, this.roam!];
    const over = () => {
      this.hugging = false;
      couple.two = null;
      couple.hug = 0;
      couple.gesture = {};
      couple.hand = { man: 1, woman: 1 };
      this.second.visible = false;
      this.shadow.scale.set(1, 1, 1);
      roam.stand(0, 0, PI);
      roam.behind();
      if (this.wants) roam.goTo(this.reduced);
      this.wants = false;
      roam.steer(...this.stick);
    };
    if (this.reduced) return over();
    if (this.friends) return void this.leave(this.during(SHAKE.close, (u) => this.abreast(1 - ease(u), 0.5 * u, 0.5 * Math.sin(u * PI))), over);
    this.leave(
      this.during(GARDEN.open, (u) => {
      couple.hug = 1 - u;
      this.faced(1, 1 - u, u * 0.8, 0.22 * Math.sin(u * PI));
    })
      .then(() =>
        this.during(GARDEN.turn, (u) => {
          this.faced(1 - ease(u), 0, u * 0.9, 0.42 * Math.sin(u * PI));
          const w = ease((u - 0.55) / 0.45);
          couple.hand = { man: w, woman: w };
        }),
      ),
      over,
    );
  }
  /** Room 12: the curtain is drawn as they take their places; the dance the customer chose; then the look they share. */
  private async ball() {
    const [couple, roam, hall] = [this.couple!, this.roam!, this.special.ball!];
    const key = this.museum!.dance;
    const over = { t: 1, arms: 1, look: 1 };
    if (this.reduced) {
      roam.stand(0, 0, 0);
      hall.drawn = 1;
      if (hall.kerchief) hall.kerchief.out = 1;
      couple.dance = { key, at: over, w: 1, from: null };
      this.dancing = true;
      return roam.view('glance');
    }
    const again = this.dancing;
    if (!again) {
      let t = 0;
      if (Math.hypot(roam.place.x, roam.place.z) > 0.03 || Math.abs(roam.place.heading) > 0.03) roam.walkTo(0, 0, [0, 30]);
      await this.act((dt) => (t += dt) > 0.2 && (roam.still || t > 4));
      roam.stand(0, 0, 0);
    }
    this.dancing = true;
    this.second.visible = true;
    roam.view('exhibit');
    if (again) roam.cutTo();
    // From where they stand (or from the look of the last dance) to its first step.
    const from = again ? couple.danced : null;
    await this.during(again ? DANCE.back : DANCE.curtain, (u) => {
      const w = again ? u : clamp((u - 0.2) / 0.8);
      hall.drawn = Math.max(hall.drawn, ease(u * 1.15));
      if (hall.kerchief) hall.kerchief.out = Math.max(hall.kerchief.out, ease((u - 0.45) / 0.55));
      couple.dance = { key, at: { t: 0, arms: again ? 1 : ease(w), look: 0 }, w, from };
    });
    const all = PHRASE * ROUNDS * 1000;
    await this.during(all, (u) => {
      couple.dance = { key, at: { t: u, arms: 1, look: ease((u * all - all + DANCE.look) / DANCE.look) }, w: 1, from: null };
      const s = u * all;
      if (s < DANCE.feet) roam.hold(STEPS);
      else if (s < all - 150) roam.hold(arcShot(ease((s - DANCE.feet) / (all - 150 - DANCE.feet)) * 0.6 + 0.4 * ((s - DANCE.feet) / (all - 150 - DANCE.feet))));
      else {
        roam.view('glance');
        roam.cutTo();
      }
    });
    couple.dance = { key, at: over, w: 1, from: null };
    roam.reread();
    await this.during(DANCE.glance);
  }
  /** Out of the dance: a step each, side by side, hand in hand; and on. */
  private home() {
    if (!this.dancing || this.acting) return;
    const [couple, roam, hall] = [this.couple!, this.roam!, this.special.ball!];
    const over = () => {
      this.dancing = false;
      couple.dance = null;
      if (hall.kerchief) hall.kerchief.out = 0;
      this.second.visible = false;
      roam.stand(0, 0, 0);
      // The way on is behind them: the view stays on them until they have turned.
      if (this.wants) roam.goTo(this.reduced);
      this.wants = false;
      roam.steer(...this.stick);
    };
    if (this.reduced) return over();
    const { dance } = couple;
    this.leave(
      this.during(DANCE.home, (u) => {
      couple.dance = { ...dance!, w: 1 - u };
      if (hall.kerchief) hall.kerchief.out = 1 - ease(u / 0.7);
    }),
      over,
    );
  }
  /** The stage the view is on (null: none yet). */
  private shown: number | null = null;

  async displayGift(key: GiftKey, name: string) {
    const { scene: item } = await this.model(GIFT_MODELS[key]);
    if (!this.alive) return;
    const gift = named(key, item, this.museum!);
    const shop = this.special.shop;
    const { present } = this;
    if (present && shop?.opened && !this.carrying && !this.reduced) {
      // Another one from the shelves: it turns to them as the last one did.
      await this.during(SHOP.swap * 0.5, (u) => (this.turned = 1.3 * ease(u)));
      release(present.put(key, gift));
      await this.during(SHOP.swap, (u) => (this.turned = -1.3 * (1 - ease(u))));
      return;
    }
    if (present) release(present.put(key, gift));
    else this.lay(key, gift, name);
    this.tick(0);
  }
  private lay(key: GiftKey, item: T.Object3D, name: string) {
    const shop = this.special.shop;
    this.present = new Souvenir(name, this.dir);
    this.present.put(key, item);
    this.present.wrapped = Boolean(shop && !shop.opened);
    this.present.group.userData.air = true;
    (shop ? this.room! : this.scene).add(this.present.group);
    this.onStand();
  }
  /** How far the tray is turned on its stand. */
  private turned = 0;
  /** The tray on the stand, nobody's hands on it. */
  private onStand() {
    const shop = this.special.shop;
    if (!this.present || !shop || this.carrying || this.couple!.serve) return;
    this.present.group.position.set(shop.side * STAND.tray[0], STAND.top, STAND.tray[1]);
    this.present.group.rotation.set(0, this.turned, 0);
  }

  /** The guest carries the tray on their free arm, whatever the walk does. */
  carry() {
    const { present, couple, museum } = this;
    if (!present || !couple || !museum) return;
    this.carrying = true;
    const who = museum.guestIs;
    const none = { inner: 0, outer: 0 };
    couple.serve = { tray: present.group, who, at: v3(0, 0, 0), turn: 0, carried: 1, hands: { man: { ...none }, woman: { ...none }, [who]: { inner: 0, outer: 1 } } as Served['hands'], lean: { man: 0, woman: 0 } };
    this.tick(0);
  }

  drop() {
    if (this.couple) this.couple.serve = null;
    this.carrying = false;
    this.turned = 0;
    release(this.present?.group ?? null);
    this.present = null;
  }

  /** Room 13: along the counter; then the parcel is a gift, turning to them on its stand, their name before it. */
  private async display() {
    const [roam, shop] = [this.roam!, this.special.shop!];
    const { side } = shop;
    const open = () => {
      shop.opened = true;
      if (this.present) this.present.wrapped = false;
    };
    if (this.reduced) {
      open();
      return roam.hold(tagShot(side));
    }
    await this.during(SHOP.look, (u) => roam.hold(shelfShot(side, ease(u))));
    open();
    await this.during(SHOP.turn, (u) => {
      this.turned = -side * 0.95 * (1 - ease(u));
      roam.hold(tagShot(side));
    });
  }
  /** The giver lifts the tray off the stand, the guest takes its weight, and they hold hands again. */
  private async give() {
    const [couple, roam, shop, tray] = [this.couple!, this.roam!, this.special.shop!, this.present!];
    const guest = this.museum!.guestIs;
    const giver = guest === 'man' ? 'woman' : 'man';
    const { side } = shop;
    if (this.reduced) {
      this.carry();
      return roam.hold(keepShot(side));
    }
    // Once more: the tray is on its stand again.
    this.carrying = false;
    couple.serve = null;
    this.onStand();
    roam.stand(0, STAND.home, 0);
    const stand = v3(side * STAND.tray[0], STAND.top, STAND.tray[1]);
    const between = v3(side * STAND.between[0], STAND.between[1], STAND.between[2]);
    const hands = { man: { inner: 0, outer: 0 }, woman: { inner: 0, outer: 0 } };
    const lean = { man: 0, woman: 0 };
    const serve: Served = (couple.serve = { tray: tray.group, who: guest, at: stand.clone(), turn: 0, carried: 0, hands, lean });
    const gaze = (couple.gaze = { other: 0, at: v3(0, 0, 0), w: 0 });
    this.second.visible = true;
    const from = { man: couple.beside('man', 0, STAND.home, 0), woman: couple.beside('woman', 0, STAND.home, 0) };
    /** The giver faces the stand until the tray is off it. */
    let turned = 0;
    /** Where each stands: together, or apart and turned to each other (`u` 0 to 1). */
    const apart = (u: number, gait = 0) => {
      const at = (who: Who) => {
        const s = who === giver ? side : -side;
        const [x, z] = from[who];
        return { at: v3(x + (s * 0.3 - x) * u, 0.024 + (1 - gait) * 0.026, z + (STAND.at - z) * u), heading: -s * 0.3 * u * (who === giver ? turned : 1), time: this.paces, gait };
      };
      couple.two = { man: at('man'), woman: at('woman') };
    };
    const look = () => void gaze.at.copy(tray.group.position).add(v3(0, 0.16, 0));
    roam.hold(liftShot(side));
    this.paces = 0;
    await this.during(SHOP.step, (u) => {
      this.paces = u * 0.55;
      apart(ease(u), 0.55 * Math.sin(u * PI));
      const w = 1 - ease(u / 0.6);
      couple.hand = { man: w, woman: w };
      gaze.w = 0.8 * ease(u);
      look();
    });
    await this.during(SHOP.reach, (u) => {
      hands[giver].outer = hands[giver].inner = u;
      lean[giver] = 0.42 * ease(u);
    });
    await this.during(SHOP.lift, (u) => {
      // Off the stand first, then towards them.
      const [up, on] = [ease(u / 0.6), ease((u - 0.25) / 0.75)];
      serve.at.set(stand.x + (between.x - stand.x) * on, stand.y + (between.y - stand.y) * up, stand.z + (between.z - stand.z) * on);
      lean[giver] = 0.42 * (1 - 0.72 * on);
      turned = on;
      apart(1);
      look();
    });
    roam.hold(passShot(side));
    // Their hand under it before the giver's nearer one lets go; then their other hand.
    await this.during(SHOP.meet, (u) => {
      hands[guest].inner = clamp(u / 0.62);
      hands[giver].inner = 1 - clamp((u - 0.66) / 0.34);
      lean[guest] = 0.27 * ease(u / 0.62);
      gaze.other = 0;
    });
    await this.during(SHOP.pass, (u) => {
      hands[guest].outer = clamp(u / 0.45);
      lean[guest] = 0.27 * (1 - ease((u - 0.12) / 0.5));
      serve.carried = ease((u - 0.12) / 0.88);
      hands[giver].outer = 1 - clamp((u - 0.46) / 0.28);
      lean[giver] = 0.118 * (1 - ease(u));
      look();
    });
    roam.hold(keepShot(side));
    await this.during(SHOP.join, (u) => {
      hands[guest].inner = 1 - clamp(u / 0.4);
      const back = ease(u / 0.85);
      this.paces = -0.45 * back;
      apart(1 - back, 0.5 * Math.sin(clamp(u / 0.85) * PI));
      const w = ease((u - 0.4) / 0.6);
      couple.hand = { man: w, woman: w };
      gaze.w = 0.8 * (1 - u);
      gaze.other = 0.9 * ease(u);
      look();
    });
    couple.two = null;
    couple.hand = { man: 1, woman: 1 };
    this.second.visible = false;
    this.carry();
    roam.stand(0, STAND.home, 0);
    await this.during(SHOP.rest);
  }

  /** 1: the guest, and the gift, are on the right of the picture. */
  private get side() {
    return this.museum!.guestIs === 'woman' ? 1 : -1;
  }
  /** On the bridge, side by side: how far their arms are round each other, how far they have turned to each other. */
  private nestled(t: number, hug: number, gait = 0) {
    // (Friends never turn into each other's arms: one arm behind the other's shoulders, and that is all.)
    if (this.friends) hug = 0;
    const { couple, museum } = this;
    const guest = museum!.guestIs;
    const [k, h] = [ease(t), ease(hug)];
    const one = (s: 1 | -1) => ({ at: v3(s * (0.264 - (this.friends ? 0.03 : 0.078) * k), 0.024 + (1 - gait) * 0.026, s * 0.077 * k), heading: -s * (0.42 * h + 0.12 * k), time: this.paces, gait });
    couple!.two = { man: one(-1), woman: one(1) };
    couple!.close = { t, hug, giver: guest === 'man' ? 'woman' : 'man' };
    // The held hands let go first.
    const w = 1 - clamp(t / 0.3);
    couple!.hand = { man: w, woman: w };
    const serve = couple!.serve;
    if (serve) {
      const [x, y, z] = HELD[guest];
      serve.at.set(this.side * x, y, z);
      serve.turn = 0;
      serve.carried = 1 - k;
    }
  }
  /** How far they turn to each other in their last look. (Friends only glance: they face whoever takes the picture.) */
  private get glances() {
    return this.friends ? 0.3 : 0.8;
  }
  private get facing() {
    return this.friends ? 0.6 : 0;
  }
  /** Two friends' last moment: a high five over the court, and a wave to whoever is watching; the gift stays in the guest's other hand. */
  private async farewell(gaze: NonNullable<Couple['gaze']>) {
    const [couple, roam] = [this.couple!, this.roam!];
    const at = gaze.at.clone();
    couple.gestures ??= await loadGestures();
    const both = (key: GestureKey, t: number, w: number) => void (couple.gesture = { man: { key, t, w }, woman: { key, t, w } });
    const meanwhile = (ms: number, each: (u: number) => void) => this.during(ms, each);
    roam.hold(FIVE_SHOT);
    roam.cutTo();
    await meanwhile(SHAKE.apart, (u) => {
      this.abreast(ease(u), 0.5 * u, 0.5 * Math.sin(u * PI), 0);
      gaze.w = 0.9 * (1 - ease(u / 0.4));
      gaze.other = 0.75 * ease((u - 0.3) / 0.7);
    });
    await meanwhile(SHAKE.ready, (u) => both('High-Five', 0, u));
    await meanwhile(LASTS * 850 * 1.15, (u) => {
      const t = u * LASTS * 0.85;
      both('High-Five', t, 1);
      roam.hold(t < 0.75 || t > 1.5 ? FIVE_SHOT : FIVE_NEAR);
    });
    // Then both of them wave.
    await meanwhile(SHAKE.ready, (u) => {
      both('High-Five', LASTS * 0.85, 1 - u);
      gaze.other = 0.75 * (1 - ease(u));
    });
    await meanwhile(SHAKE.ready, (u) => both('Wave', 0, u));
    await meanwhile(LASTS * 800, (u) => both('Wave', u * LASTS * 0.8, 1));
    await meanwhile(SHAKE.ready, (u) => both('Wave', LASTS * 0.8, 1 - u));
    couple.gesture = {};
    await meanwhile(SHAKE.close, (u) => this.abreast(1 - ease(u), 0.5 * u, 0.5 * Math.sin(u * PI), 0));
    gaze.at.copy(at);
  }
  private async finale() {
    const [couple, roam, s] = [this.couple!, this.roam!, this.side];
    roam.stand(0, 0, 0);
    this.near = this.glancing = true;
    this.second.visible = true;
    this.paces = 0;
    const gaze = (couple.gaze = { other: 0, at: v3(s * 2.3, -4.6, 2), w: 0 });
    if (this.reduced) {
      this.nestled(1, 1);
      gaze.other = this.glances;
      gaze.w = this.facing;
      if (this.friends) gaze.at.set(...faceShot(s, false).from);
      return roam.hold(faceShot(s, true, ASIDE[s]!));
    }
    await this.during(LAST.look, (u) => {
      gaze.w = 0.9 * ease(u / 0.35);
      roam.hold(courtShot(s, u));
    });
    if (this.friends) await this.farewell(gaze);
    await this.during(LAST.round, (u) => {
      gaze.w = 0.9 * (1 - ease(u / 0.35));
      gaze.other = this.glances * ease((u - 0.45) / 0.45);
      if (this.friends && u > 0.35) {
        gaze.at.set(...faceShot(s, false).from);
        gaze.w = this.facing * ease((u - 0.45) / 0.45);
      }
      const t = clamp((u - 0.05) / 0.75);
      this.paces = 0.5 * ease(t);
      this.nestled(t, clamp((u - 0.4) / 0.6), 0.3 * Math.sin(t * PI));
      roam.hold(roundShot(s, this.friends ? 0.66 + 0.34 * ease(u) : ease(u)));
    });
    this.nestled(1, 1);
    await this.during(LAST.rest, () => {});
    roam.hold(faceShot(s, true, ASIDE[s]!));
  }
  /** For the photograph: they look at each other, or into the camera (back at their place first, if they walked on). */
  async frame(glance: boolean) {
    await this.leaving;
    const [couple, roam, s] = [this.couple!, this.roam!, this.side];
    if (!this.near) {
      await this.come('exhibit');
      roam.stand(0, 0, 0);
      this.near = true;
      this.glancing = glance;
      this.second.visible = true;
      this.paces = 0;
      couple.gaze = { other: 0, at: v3(0, 1.5, 2.6), w: 0 };
      if (!this.reduced)
        await this.during(LAST.round * 0.7, (u) => {
          this.paces = 0.5 * ease(u);
          this.nestled(u, glance ? u : 0, 0.3 * Math.sin(u * PI));
        });
    }
    const from = this.glancing ? 1 : 0;
    const to = glance ? 1 : 0;
    this.glancing = glance;
    const gaze = (couple.gaze ??= { other: 0, at: v3(0, 0, 0), w: 0 });
    roam.hold(faceShot(s, glance, ASIDE[s]!));
    const lens = () => gaze.at.set(...faceShot(s, false).from);
    const [other, w] = [gaze.other, gaze.w];
    const toLens = glance ? this.facing : 1;
    const step = (u: number) => {
      lens();
      this.nestled(1, from + (to - from) * u, from === to ? 0 : 0.2 * Math.sin(u * PI));
      gaze.other = other + (this.glances * to - other) * ease(u);
      gaze.w = w + (toLens - w) * ease(u);
    };
    if (!this.reduced && (from !== to || other !== this.glances * to || w !== toLens)) await this.during(LAST.turn, step);
    step(1);
    this.dirty = true;
  }
  /** They walk on: their arms apart, side by side, hand in hand again. */
  private unwind() {
    if (!this.near || this.acting) return;
    const [couple, roam] = [this.couple!, this.roam!];
    const over = () => {
      this.near = false;
      couple.two = couple.close = null;
      this.second.visible = false;
      this.shadow.scale.set(1, 1, 1);
      this.carry();
      couple.hand = { man: 1, woman: 1 };
      roam.stand(0, 0, 0);
      roam.behind();
      if (this.wants) roam.goTo(this.reduced);
      this.wants = false;
      roam.steer(...this.stick);
    };
    if (this.reduced) return over();
    const hug = this.glancing ? 1 : 0;
    const gaze = couple.gaze;
    const [other, w] = [gaze?.other ?? 0, gaze?.w ?? 0];
    this.leave(
      this.during(LAST.open, (u) => {
      this.nestled(1 - u, hug * (1 - u), 0.25 * Math.sin(u * PI));
      if (gaze) [gaze.other, gaze.w] = [other * (1 - ease(u)), w * (1 - ease(u))];
    }),
      over,
    );
  }

  /** Opens the room's gate onto the passage behind it. */
  async openGate(n: number) {
    if (this.live) {
      // The way on is the room's own: a stair, a gallery.
      if (this.roam) this.roam.open = true;
      if (n === 4 || n >= 6) this.roam?.view('gate');
      if (n === 5) {
        this.roam?.view('gate');
        // The swords first, then the doors.
        await this.glide('gate', 2600);
        return this.roam?.reread();
      }
      return this.glide('gate', n === 4 || n >= 6 ? 1900 : 1300);
    }
    const { scene } = await this.model(PATHS[n - 1]!);
    if (!this.alive || !this.room) return;
    this.corridor = scene;
    scene.position.set(0, 0, -10.73);
    // The room stays as it is: they go to the gate themselves.
    this.cut(scene, [new T.Plane(v3(0, 0, -1), -4.88)]);
    this.room.add(scene);
    this.spot.position.set(0, 2.37, -6.22);
    await this.glide('gate', 920);
    if (this.roam) this.roam.open = true;
  }

  /** Shows the passage only behind the gate's wall, while the room is still there to walk in. */
  private cut(passage: T.Object3D, planes: T.Plane[] | null) {
    passage.traverse((o) => {
      if (isMesh(o)) for (const m of [o.material].flat()) m.clippingPlanes = planes;
    });
  }

  /** Through the doorway into the next room, never stopping; false when there is none to walk into (yet). */
  get waiting() {
    return Boolean(this.next?.ready && !this.next.hall);
  }
  private passing = false;
  async path() {
    await this.leaving;
    if (this.id === 8) await this.ride();
    const { next } = this;
    if (this.reduced || !next?.ready) return false;
    // Before closed doors until the room behind them is there.
    let ready: boolean | null = null;
    void next.ready.then((yes) => (ready = yes));
    await this.act(() => ready !== null);
    if (!ready || !this.alive || this.next !== next) return false;
    this.passing = true;
    let going = false;
    const [x, z] = arrival(next.n, WALKS[next.n + 1]!);
    await this.act((dt) => {
      const { gaze } = this.couple!;
      if (gaze) gaze.w = Math.max(0, gaze.w - dt * 1.4);
      if (!next.crossed) {
        if (!going && next.door.wide > 0.5) {
          this.roam!.swift = true;
          this.roam!.follow(through(next.n));
        }
        going ||= next.door.wide > 0.5;
        return false;
      }
      const { place, still } = this.roam!;
      // A stick held all the while: they never stop.
      return still || (Math.hypot(...this.stick) > 0.2 && Math.hypot(place.x - x, place.z - z) < 0.7);
    }).finally(() => (this.passing = false));
    this.roam!.swift = false;
    this.roam!.steer(...this.stick);
    return true;
  }

  async glide(mode: 'performance' | 'detail' | 'gate' | 'walking', duration: number): Promise<void> {
    await this.leaving;
    // In a room the camera is the guest's: only what moves there takes time.
    if (this.roam && ((mode === 'performance') || (mode === 'detail' && ([3, 4, 7, 8, 10, 11, 13].includes(this.id) || (this.id === 6 && this.friends))))) {
      this.phase = mode;
      this.p = 0;
      const { id, roam } = this;
      return (id === 1 ? this.meet() : id === 2 ? this.sit() : id === 4 ? this.wonder() : id === 5 ? this.ceremony() : id === 6 ? (mode === 'detail' ? this.fill() : this.resonance()) : id === 7 ? (mode === 'detail' ? this.weave() : this.circle()) : id === 8 ? (mode === 'detail' ? this.unseal() : this.uncover()) : id === 9 ? this.raise() : id === 10 ? (mode === 'detail' ? this.connect() : this.firstStar()) : id === 11 ? (mode === 'detail' ? this.embrace() : this.lantern()) : id === 12 ? this.ball() : id === 13 ? (mode === 'detail' ? this.give() : this.display()) : id === 14 ? this.finale() : this.unveil(this.museum!, mode === 'detail')).then(() => {
        if (!this.alive || this.roam !== roam) return;
        this.phase = 'performanceDone';
        this.revealed = true;
        if (id === 1) roam.view('exhibit');
        this.dirty = true;
        // A stick held all the while.
        if (id === 1) roam.steer(...this.stick);
      });
    }
    if (this.roam && mode === 'detail') return Promise.resolve();
    this.phase = mode;
    this.p = 0;
    return new Promise((done) => {
      const start = performance.now();
      const step = () => {
        if (!this.alive) return done();
        const f = this.reduced ? 1 : clamp((performance.now() - start) / duration);
        if (!this.reduced) this.step = (f * duration) / 1000;
        this.p = f;
        this.tick(0);
        if (f < 1) return void requestAnimationFrame(step);
        this.phase = `${mode}Done`;
        if (mode === 'performance') this.revealed = true;
        this.tick(0);
        // The guards and the curtains stand elsewhere now.
        if (mode === 'performance') this.roam?.reread();
        done();
      };
      step();
    });
  }

  private look(x: number, y: number, z: number, lx: number, ly: number, lz: number, f = 43, minWidth = 0) {
    const c = this.camera;
    c.position.set(x, y, z);
    c.lookAt(lx, ly, lz);
    c.fov = Math.max(f, (2 * Math.atan(minWidth / (2 * c.aspect * Math.max(0.3, c.position.distanceTo(v3(lx, ly, lz))))) * 180) / PI);
    c.updateProjectionMatrix();
  }

  private tick(dt: number) {
    if (!this.couple || !this.alive) return;
    const M = this.phase;
    const N = this.id;
    const t = this.reduced ? 0 : performance.now() / 1000;
    const walking = M === 'walking' || M === 'intro';
    if (walking && !this.reduced) this.step += dt;
    if (this.roam) {
      this.doors(dt);
      return this.roamed(this.roam, dt, t);
    }
    if (N === 0) {
      this.couple.only(this.sender);
      this.couple.plea = { who: this.sender, at: this.pleading.at(dt, this.reduced) };
    }
    this.couple.pose(walking && !this.reduced ? this.step : 0, 1);
    const ac = this.pair;
    const u = ease(this.p);
    if (N === 0) this.look(0, 1.22, 4.74, 0, 1.075, 0, 27.4);
    else if (N === -1) {
      ac.position.z = -2.8 + u * 5.62;
      this.look(0.25 * Math.sin(u * PI), 1.31, ac.position.z + 3.66, 0, 1.074, ac.position.z, 35, 2.14);
    }
    this.shadow.position.set(ac.position.x, ac.position.y + 0.014, ac.position.z);
    this.shadow.rotation.z = 0;
    this.renderer.render(this.scene, this.camera);
  }

  /** The friend who waits waves once as the guest comes in. */
  private hail(couple: Couple, far: number, dt: number) {
    const who = couple.apart!.guest === 'man' ? 'woman' : 'man';
    if (this.reduced || !couple.gestures || this.waved > LASTS || (!this.waved && far > 7.5)) return;
    this.waved += dt;
    const w = clamp(Math.min(this.waved, LASTS - this.waved) / 0.4);
    if (this.waved > LASTS) couple.gesture = {};
    else couple.gesture = { [who]: { key: 'Wave', t: this.waved, w } };
  }
  private roamed(roam: Roam, dt: number, t: number) {
    roam.busy = Boolean(this.acting);
    this.acting?.(dt);
    const { time, gait } = roam.step(dt, this.reduced);
    // The visit may have moved on at the step's arrival.
    if (this.roam !== roam) return;
    if (this.risen) this.pair.position.y += this.risen;
    const couple = this.couple!;
    if (this.shuffle) this.paces -= dt * 0.9;
    if (couple.apart && !this.acting) {
      // The one who waits sees them come.
      const far = Math.hypot(this.pair.position.x, this.pair.position.z);
      couple.glance = Math.min(1, couple.glance + dt * 1.2) * clamp((9 - far) / 2);
      if (this.friends) this.hail(couple, far, dt);
      else if (far < 1.9) couple.hand[couple.apart.guest === 'man' ? 'woman' : 'man'] = Math.min(0.62, couple.hand[couple.apart.guest === 'man' ? 'woman' : 'man'] + dt / 1.4);
    }
    // They look ahead again as they walk on.
    if (couple.gaze && !this.acting && (gait || !roam.still)) {
      couple.gaze.w = Math.max(0, couple.gaze.w - dt * 1.6);
      couple.gaze.other = 0;
      if (!couple.gaze.w) couple.gaze = null;
    }
    if (this.id < 4) this.spot.position.set(0, 2.85, 0.24);
    else this.spot.position.set(this.pair.position.x + 0.5, this.risen + 2.7, this.pair.position.z + 0.6);
    couple.pose(this.shuffle ? this.paces : time, this.shuffle || gait);
    if (this.live) this.live.time.value = t;
    // Room 2's own doors: once the view is in.
    if (this.id === 2 && (!this.last || this.camera.position.x < 2.95)) this.entered = clamp(this.entered + dt / 1.6);
    this.play(this.room!, t);
    this.changing(dt);
    const seen = this.next?.door.wide ? this.next.hall : null;
    if (seen) {
      // As if they were in it already.
      const at = this.pair.position.clone();
      this.pair.position.applyMatrix4(this.over(this.next!));
      this.within(seen, () => {
        if (this.live) this.live.time.value = t;
        this.play(seen.room, t);
      });
      this.pair.position.copy(at);
    }
    this.onStand();
    roam.frame(dt, this.reduced, t, this.camera.aspect < 0.8, (...at) => this.look(...at));
    if (this.camera.near !== roam.nearest) {
      this.camera.near = roam.nearest;
      this.camera.updateProjectionMatrix();
    }
    // Seen from outside, over the wall behind the bench; or the whole length of the dinosaur.
    const south = this.id === 2 ? 3.02 : this.id === 4 ? 4.6 : 0;
    if (south) for (const o of this.room!.children) if (o.name.startsWith('South_')) o.visible = this.camera.position.z < south;
    // A tall phone: as wide as it can be without bending the room.
    const most = roam.widest;
    if (this.camera.fov > most) {
      this.camera.fov = most;
      this.camera.updateProjectionMatrix();
    }
    this.shadow.position.set(this.pair.position.x, this.pair.position.y + 0.014 - (1 - gait) * 0.026, this.pair.position.z);
    this.shadow.rotation.z = this.pair.rotation.y;
    const ball = this.special.ball;
    if (ball) {
      ball.kerchief?.play(couple.fingers(this.museum!.guestIs === 'man' ? 'woman' : 'man'), dt);
      ball.mirrors.open = this.open > 0;
    }
    if (couple.dance && couple.danced) {
      // Under each of them, where their hips are.
      for (const [o, who] of [[this.shadow, 'man'], [this.second, 'woman']] as const) {
        const { p } = couple.danced[who].spots.Hips!;
        o.position.set(p.x, 0.045, -p.y);
        o.scale.set(0.55, 0.85, 1);
      }
    } else if (couple.two) {
      for (const [o, { at }] of [[this.shadow, couple.two.man], [this.second, couple.two.woman]] as const) o.position.set(at.x, 0.045, at.z);
      this.shadow.scale.set(0.55, 0.85, 1);
    } else if (this.id === 6 || this.id === 11 || this.id === 12 || this.id >= 13) this.shadow.scale.set(1, 1, 1);
    this.render();
  }
  /** The light on them goes over from the last room's into this one's. */
  private changing(dt: number) {
    const f = this.fade;
    if (!f) return;
    f.t = clamp(f.t + dt / 1.8);
    const u = ease(f.t);
    const [, exposure, light = '#ffcc89'] = AIR[this.id]!;
    const garden = this.id === 11;
    this.renderer.toneMappingExposure = f.exposure + ((garden ? this.renderer.toneMappingExposure : exposure) - f.exposure) * u;
    this.spot.intensity = f.intensity + ((garden ? this.spot.intensity : 5.5) - f.intensity) * u;
    this.spot.color.copy(f.color).lerp(new T.Color(light), u);
    this.spot.position.lerp(f.at, 1 - u);
    this.lamps.rotation.y = wrapped(f.turn) * (1 - u);
    if (f.t === 1) this.fade = null;
  }

  /** A room's moving parts. */
  private play(root: T.Group, t: number) {
    const N = this.id;
    const f = this.special;
    const u = ease(this.p);
    if (this.phase === 'gate') this.open = u;
    const at = (tag: string) => this.part(root, tag);
    if (N === 5) this.knights(at, t);
    for (const k of ['L', 'R'] as const) {
      const s = k === 'L' ? -1 : 1;
      const door = at(`Door${k}`);
      if (N === 5) continue;
      if (door && (N === 6 || N === 7)) door.position.x = s * (N === 6 ? 1.236 : 1.46) * this.open;
      else if (door && N === 8) door.position.x = s * 1.08 * this.open;
      else if (door && N === 13) door.position.x = s * (0.509 + 1.076 * this.open);
      else if (door && N === 10) door.position.x = s * 1.88 * this.open;
      else if (door && N === 9) door.position.z = -s * 1.434 * this.open;
      else if (door && N === 4) door.position.z = s * 1.384 * this.open;
      else if (door && this.live) door.rotation.y = -s * this.open * (N === 1 ? 1.66 : N === 3 ? 0.257 : 1.567);
      else if (door) door.position.x = s * this.open * 1.17;
      // The doors they came in by close behind them.
      if (N === 12) {
        door!.scale.x = 1 - 0.921 * this.open;
        at(`Stage${k}`)!.scale.x = 1 - 0.826 * (f.ball?.drawn ?? 0);
        continue;
      }
      const back = this.live && at(`In${k}`);
      if (back) back.rotation.y = -s * 1.567 * (1 - ease(this.entered));
    }
    if (this.live) this.live.glow.value = N === 4 ? (f.read ?? 0) : N === 11 ? (f.garden?.spark ?? 0) : this.open;
    // The footprints come up before them as they walk; the gate lights those of the tunnel.
    if (this.live && N === 4) this.live.lit.value = this.open ? FOSSIL.walked + (FOSSIL.far - FOSSIL.walked) * this.open : Math.max(this.live.lit.value, Math.min(FOSSIL.walked, this.pair.position.x + 1.35));
    if (N === 3) {
      const drop = f.pulled ?? 0;
      at('Tassel')!.position.y = 1.681 + drop;
      at('Cord')!.scale.y = 1 - drop / 2.189;
    }
    if (f.letter) {
      const l = f.letter;
      for (const o of l.lid) o.rotation.x = CASE.open * l.lifted;
      l.envelope.position.set(0, 1.055 + (LEAN.y - 1.055) * l.out, LEAN.z * l.out);
      l.envelope.rotation.x = LEAN.turn * l.out;
      // Pressed flat it lets go of the paper, and stays on the flap.
      l.wax.scale.set(1 + 0.1 * l.pressed, 1 - 0.5 * l.pressed, 1 + 0.1 * l.pressed);
      l.flap.rotation.x = FLAP * l.torn;
      l.page.visible = l.shown > 0;
      l.page.rotation.x = PAGE.turn;
      const foot = PAGE.h / 2;
      const [sin, cos] = [Math.sin(PAGE.turn), Math.cos(PAGE.turn)];
      const u = Math.max(0.02, l.shown);
      l.page.scale.set(1, u, 1);
      l.page.position.set(0, 1.09 + (PAGE.y - cos * foot - 1.09) * u, 0.02 + (PAGE.z - sin * foot - 0.02) * u);
    }
    const lift = N === 8 && at('Lift');
    if (lift) lift.position.y = this.risen;
    f.swans?.play(t);
    if (f.garden && this.live) {
      const { flies, spark, run } = f.garden;
      this.live.lit.value = run;
      flies.play(t);
      // The two of them are lit by the lanterns round them.
      const near = Math.max(0.55 * spark * clamp(1.6 - Math.hypot(this.pair.position.x + 1.2, this.pair.position.z - 2.8)), ease((run - 3.4 + this.pair.position.z) / 1.7));
      this.renderer.toneMappingExposure = 0.62 + 0.42 * near;
      this.spot.intensity = 1.2 + 5 * near;
    }
    f.stages?.forEach((little, j) => {
      const { x, raised, lit, cloth, photo } = little;
      if (x === null || !cloth) return;
      cloth.morphTargetInfluences![0] = raised;
      cloth.visible = raised < 1;
      if (photo) return;
      if (j === 0) at('Window')!.visible = lit;
      // The boat rocks on its waves, as soon as they can be seen.
      if (j === 1) at('Boat')!.rotation.z = raised && !this.reduced ? 0.1 * Math.sin(t * 2.1) : 0;
    });
    if (f.globe) {
      const u = 0.5 + 0.5 * this.slide + (this.slide ? 0 : 0.12 * Math.sin(t * 0.9));
      f.globe.tips.left.copy(contact(-1, u * 0.494));
      f.globe.tips.right.copy(contact(1, u * 0.494));
      f.globe.play(t);
      f.tint!.charge.value = 0.82 + 0.4 * f.globe.reach;
    }
    if (f.woven) {
      const w = f.woven;
      // They walk out from under it: the threads let go of their shoes, the heart stays over them until the curtain opens.
      if (this.roam && w.open && !this.acting && this.gone === null && Math.hypot(this.pair.position.x - CIRCLE[0], this.pair.position.z - CIRCLE[1]) > 0.35) {
        this.gone = t;
        if (this.couple) this.couple.gaze = null;
      }
      const left = this.gone === null ? 0 : this.reduced ? 1 : ease((t - this.gone) / 1.5);
      if (this.revealed) w.tail = w.risen * left + (1.01 - w.risen) * this.open;
      w.lit = 1 - this.open;
      w.play(t);
      f.tint!.charge.value = 0.5 + 0.6 * w.reach * (1 - 0.35 * left) + 0.15 * w.open;
    }
  }

  /** The halves of the crest, the bows, the gate's swords and doors. */
  private knights(at: (tag: string) => T.Object3D | null, t: number) {
    const { crest, star } = this.special;
    if (!crest) return;
    const gate = this.phase === 'gate' ? this.p : this.open;
    const [swords, doors] = [ease(gate / 0.42), ease((gate - 0.46) / 0.54)];
    const [up, on] = [ease(crest.risen * 1.25), ease((crest.risen - 0.2) / 0.8)];
    const { low, high } = HALF;
    for (const [side, s] of [['L', -1], ['R', 1]] as const) {
      at(`Door${side}`)!.position.x = s * 1.679 * doors;
      at(`Sword${side}`)!.rotation.z = -s * 1.332 * swords;
      const half = at(`Crest${side}`)!;
      half.position.set(s * (HALF.apart * crest.apart + 1.679 * doors), low[0] + (high[0] - low[0]) * up, low[1] + (high[1] - low[1]) * on);
      half.scale.setScalar(1 + HALF.grown * up);
      RANKS.forEach((turn, i) => {
        const b = bowAt(crest.bows - i * BOW.next, this.friends ? BOW.salute : undefined);
        const across = v3(Math.cos(turn), 0, s * Math.sin(turn));
        at(`Bow${i + 1}${s < 0 ? 'W' : 'E'}`)!.quaternion.setFromAxisAngle(across, (this.friends ? 0.03 : BOW.angle) * b);
        // The sword stays on its stone; its hilt goes with the hands.
        const blade = at(`Blade${i + 1}${s < 0 ? 'W' : 'E'}`)!;
        if (!this.friends) return void blade.quaternion.setFromAxisAngle(across, 0.05 * b);
        // For two friends, a salute: swung up about the hands that hold it, and upright before the face.
        const home = (blade.userData.home ??= blade.position.clone()) as T.Vector3;
        blade.quaternion.setFromAxisAngle(across, -0.965 * PI * b);
        const grip = v3(0, BOW.grip, 0);
        blade.position.copy(home).add(grip).sub(grip.clone().applyQuaternion(blade.quaternion));
      });
    }
    if (star?.visible) {
      const beat = this.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4);
      (star.material as T.MeshBasicMaterial).opacity = 0.35 + 0.5 * beat;
      star.scale.setScalar(0.9 + 0.2 * beat);
    }
  }

  /**
   * The photograph, 1632 x 1020: the designer's own frame of how they stand now, without a mark or a word of the screen's.
   * `cutout`: the two of them and the gift alone, small, in pixels.
   */
  faces(): HTMLCanvasElement[] | null {
    const { couple, museum } = this;
    if (!couple || !museum?.friends) return null;
    const ground = this.scene.background;
    const gaze = couple.gaze;
    const hidden = [this.room!, this.shadow, this.second, ...(this.present ? [this.present.group] : [])].filter((o) => o.visible);
    for (const o of hidden) o.visible = false;
    this.scene.background = null;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(720, 720, false);
    this.camera.aspect = 1;
    const made = (['man', 'woman'] as const).map((who) => {
      const head = couple.headOf(who);
      const near = head.clone().add(v3(0, 0.02, 2));
      couple.gaze = { other: 0, at: near, w: 0.9 };
      this.tick(0);
      for (const o of hidden) o.visible = false;
      couple.alone(who);
      this.look(near.x, near.y, near.z, head.x, head.y - 0.02, head.z, 15.5);
      this.renderer.render(this.scene, this.camera);
      couple.alone(null);
      const c = document.createElement('canvas');
      c.width = c.height = 720;
      c.getContext('2d')!.drawImage(this.canvas, 0, 0);
      return c;
    });
    couple.gaze = gaze;
    for (const o of hidden) o.visible = true;
    this.scene.background = ground;
    this.resize();
    this.tick(0);
    return made;
  }
  snapshot(cutout = false): HTMLCanvasElement {
    const ground = this.scene.background;
    const room = this.room!;
    if (cutout) this.scene.background = null;
    const hidden = [this.shadow, this.second, room, ...room.children.filter((o) => o.userData.air)].filter((o) => o.visible && (cutout || (o !== room && o !== this.shadow && o !== this.second)));
    for (const o of hidden) o.visible = false;
    const { glancing } = this;
    const [w, h] = [1632, 1020];
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const { from, to } = faceShot(this.side, glancing);
    this.look(...(from as T.Vector3Tuple), ...(to as T.Vector3Tuple), (2 * Math.atan(11.25 / (glancing ? 39 : 43)) * 180) / PI);
    this.renderer.render(this.scene, this.camera);
    const c = document.createElement('canvas');
    [c.width, c.height] = cutout ? [99, 96] : [w, h];
    const g = c.getContext('2d', { willReadFrequently: cutout })!;
    g.imageSmoothingQuality = 'high';
    // The middle of the frame, a little to the side of the gift.
    const left = this.side === 1 ? 140 : 36;
    if (cutout) g.drawImage(this.canvas, left * 2, 0, 1280, 1020, 0, 17, 99, 79);
    else g.drawImage(this.canvas, 0, 0);
    for (const o of hidden) o.visible = true;
    this.scene.background = ground;
    this.resize();
    this.tick(0);
    return cutout ? pixelled(c) : c;
  }
}
