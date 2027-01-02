/**
 * The hairstyles, hijab and beards in 3D, sculpted from code on the owner's own characters (the handoff's
 * `art/character/atelier`: the same skull and hair colours). The faces are never touched. Each style is one continuous
 * shape with the strands carved into it, and follows the character's own bones.
 *
 * Measured in centimetres on the head: x to its left, y forward, z up, from the middle of the eyes.
 */
import * as T from 'three';
import type { Beard, Looks, ManHair, WomanHair } from './data';

type P = [number, number, number];
/** `hair`: shaded by its strands; `crop`: hair cut close, fading into the skin; `cloth`: the hijab. */
type Ink = 'hair' | 'crop' | 'cloth';

const { sin, cos, abs, sqrt, exp, max, min, PI, floor } = Math;
const TAU = 2 * PI;
const clamp = (t: number, a = 0, b = 1) => max(a, min(b, t));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const blend = (a: number, b: number, t: number) => a * (1 - t) + b * t;
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const size = (a: P) => Math.hypot(...a);
const unit = (a: P): P => {
  const l = size(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: P, b: P, t: number): P => [blend(a[0], b[0], t), blend(a[1], b[1], t), blend(a[2], b[2], t)];
/** A smooth line through the numbers `l`, at `t`. */
function cat(l: readonly number[], t: number) {
  const n = l.length;
  t = clamp(t, 0, n - 1.000001);
  const i = floor(t);
  const u = t - i;
  const [a, b, c, d] = [l[max(0, i - 1)]!, l[i]!, l[i + 1]!, l[min(n - 1, i + 2)]!];
  return b + 0.5 * (c - a + (2 * a - 5 * b + 4 * c - d + (3 * (b - c) + d - a) * u) * u) * u;
}
const along = (l: readonly P[], t: number): P => [0, 1, 2].map((k) => cat(l.map((p) => p[k]!), t)) as P;
/** The value at `x` on a line drawn through `[x, value]` points. */
function line(points: readonly (readonly [number, number])[], x: number) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1]!, points[i]!];
    if (x <= b[0]) return blend(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0])));
  }
  return points[points.length - 1]![1];
}
/** Always the same "random" numbers, so a style never changes from one visit to the next. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** The approved heads, level by level: height, half width, face plane, middle at the ear, depth behind, nose, cheek. */
const SKULL: Record<'man' | 'woman', readonly (readonly number[])[]> = {
  man: [[-11.75, 1.53, 6.86, 5.15, 1.1, 0, 0], [-11.33, 2.91, 8.24, 4.16, 2.55, 0, 0], [-10.53, 4.07, 8.91, 2.32, 4.85, 0, 0], [-9.38, 5.31, 8.76, 0.66, 4.84, 0, 0], [-8.47, 6.2, 8.52, -0.05, 5.24, 0, 0], [-7.6, 6.72, 8.78, -0.5, 5.73, 0, 0], [-6.53, 7.04, 8.99, -0.89, 6.5, 0, 0.1], [-5.48, 7.31, 8.97, -1.07, 7.29, 0.18, 0.34], [-4.75, 7.56, 9.05, -1.05, 8.46, 1.85, 0.47], [-4.27, 7.69, 9.14, -0.97, 9.34, 2.69, 0.53], [-3.65, 7.88, 9.19, -0.93, 9.8, 2.27, 0.5], [-2.65, 8.07, 9.22, -0.89, 10.41, 1.66, 0.52], [-1.64, 8.19, 9.02, -0.85, 10.77, 1.29, 0.48], [-0.94, 8.24, 8.72, -0.83, 10.98, 1.28, 0.28], [0.06, 8.22, 8.59, -0.83, 11.01, 1.13, 0.03], [0.86, 8.24, 8.76, -0.78, 11.11, 0.83, 0.04], [1.69, 8.28, 9.38, -0.79, 11.08, 0.28, 0.23], [2.48, 8.33, 9.29, -0.73, 11.11, 0.03, 0.15], [4.08, 8.32, 8.95, -0.75, 10.72, 0, 0.04], [5.73, 8.11, 8.33, -0.83, 10.56, 0, 0], [7.48, 7.68, 7.26, -0.95, 9.93, 0, 0], [9.34, 6.49, 5.92, -1.11, 8.56, 0, 0], [10.61, 4.65, 3.05, -1.23, 6.33, 0, 0], [11.56, 1.38, -0.36, -1.49, 1.89, 0, 0]],
  woman: [[-10.33, 1.26, 6.95, 5.98, 1.08, 0, 0], [-10.03, 2.05, 7.72, 4.85, 1.81, 0, 0], [-9.38, 2.99, 8.27, 3.81, 3.92, 0, 0], [-8.48, 4.06, 8.1, 2.02, 5.59, 0, 0], [-7.58, 4.98, 7.97, 0.7, 6.12, 0, 0.13], [-6.96, 5.41, 8.24, 0.05, 6.41, 0, 0.27], [-6.09, 5.99, 8.61, -0.47, 6.81, 0, 0.29], [-5.3, 6.55, 8.58, -0.72, 7.2, 0.04, 0.41], [-4.62, 6.96, 8.49, -0.84, 7.94, 0.41, 0.58], [-4.14, 7.35, 8.58, -0.95, 8.41, 1.73, 0.61], [-3.67, 7.57, 8.66, -0.98, 9.09, 2.57, 0.61], [-3.18, 7.78, 8.74, -0.99, 9.55, 2.21, 0.64], [-2.31, 7.98, 8.93, -0.95, 10.07, 1.26, 0.51], [-1.53, 8.13, 8.85, -0.9, 10.48, 0.99, 0.29], [-0.72, 8.11, 8.55, -0.88, 10.76, 0.91, 0.14], [0.18, 8.04, 8.29, -0.81, 10.87, 0.79, 0.05], [1.02, 8.08, 8.53, -0.82, 11.08, 0.53, 0.15], [1.95, 8.21, 9.08, -0.79, 11.14, 0.08, 0.25], [2.95, 8.22, 9.17, -0.78, 11.1, 0.01, 0.09], [4.55, 8.1, 8.91, -0.83, 10.83, 0, 0.03], [6.26, 7.79, 8.1, -0.9, 10.47, 0, 0], [8.02, 7.05, 7.04, -1.08, 9.92, 0, 0], [9.65, 6.06, 5.47, -1.08, 8.29, 0, 0], [10.92, 4.15, 3.62, -1.04, 6.46, 0, 0], [11.8, 1.2, 0.06, -1.04, 1.79, 0, 0]],
};
function level(woman: boolean, z: number) {
  const data = SKULL[woman ? 'woman' : 'man'];
  for (let i = 1; i < data.length; i++) {
    const [p, q] = [data[i - 1]!, data[i]!];
    if (z <= q[0]!) return p.map((a, k) => blend(a, q[k]!, clamp((z - p[0]!) / (q[0]! - p[0]!))));
  }
  return data[data.length - 1]!;
}
/** How far forward the face is at `x`, `z`. */
function faceAt(woman: boolean, x: number, z: number) {
  const [, w, cen, edge, , nose, cheek] = level(woman, z) as [number, number, number, number, number, number, number];
  const a = abs(x);
  const t = clamp(a / w);
  const r = (woman ? 1.14 : 1.32) + (z > -0.64 ? 0.24 : 0) - (z < (woman ? -4.06 : -4.67) ? 0.2 : 0);
  return (
    edge + (cen - edge) * sqrt(max(0, 1 - t * t)) ** 0.84 + nose * exp(-((a / r) ** 2) * 1.66) + cheek * exp(-(((a - 4.46) / 1.91) ** 2)) -
    0.2 * exp(-(((a - 3.66) / 1.85) ** 2) - ((z - 0.08) / 1.03) ** 2) + 0.22 * exp(-(((a - 2.23) / 1.9) ** 2) - ((z + 6.2) / 1.7) ** 2)
  );
}
/** A point of the head, `a` round it (0: the face, a quarter turn: its left ear), `out` proud of the skin. */
function skin(woman: boolean, a: number, z: number, out = 0): P {
  const [, w, , edge, rear] = level(woman, z) as [number, number, number, number, number];
  const x = w * sin(a);
  const p: P = [x, cos(a) >= 0 ? faceAt(woman, x, z) : edge + rear * cos(a), z];
  return add(p, unit([p[0], p[1] + 0.9, max(0, z - 2) * 0.8]), out);
}
/** A point on the round of the hair in the direction `d` from the middle of the head, `out` proud of the skull. */
const HULL: P = [8.5, 10.5, 10.9];
const MIDDLE: P = [0, -0.9, 1];
const dome = (d: P, out: number): P => {
  const u = unit(d);
  return add(MIDDLE, u, (abs(u[0] / HULL[0]) ** 2.5 + abs(u[1] / HULL[1]) ** 2.5 + abs(u[2] / HULL[2]) ** 2.5) ** -0.4 + out);
};
const from = (p: P): P => add(p, MIDDLE, -1);
/** The same, lying on the real skull lower down, where the head narrows to the neck. */
function lie(woman: boolean, d: P, out: number): P {
  const p = dome(d, out);
  if (p[2] > 10) return p;
  return mix(skin(woman, Math.atan2(p[0], p[1] + 0.9), p[2], out), p, smooth((p[2] - 6) / 4));
}
/** The way from `a` to `b` over the head. */
function arc(a: P, b: P, t: number): P {
  const [u, v] = [unit(a), unit(b)];
  const w = Math.acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1));
  return w < 0.01 ? u : unit(add([u[0] * sin((1 - t) * w), u[1] * sin((1 - t) * w), u[2] * sin((1 - t) * w)], v, sin(t * w)));
}
const oval = (a: number, x: number, front: number, back: number, z: number, y = -0.9): P => [x * sin(a), y + (cos(a) > 0 ? front : back) * cos(a), z];
const rad = (deg: number) => (deg * PI) / 180;

/** The strands: soft ridges of uneven width with fine lines in them, 0 (between two) to 1. */
function strands(q: number, fine = 1) {
  const w = q + 0.22 * sin(q * 2.3 + 1.1) + 0.12 * sin(q * 5.1);
  const ridge = (x: number) => sin(PI * (x - floor(x))) ** 0.55;
  return fine ? ridge(w / 2) * 0.42 + ridge(w) * 0.34 + ridge(w * 3 + 0.4) * 0.24 : ridge(w);
}

/** How far each strand's end reaches: whole locks together. */
const ends = (q: number) => sin(PI * (q / 2 - floor(q / 2))) ** 0.7;

type Sculpt = {
  cols: number;
  rows: number;
  /** How many strands across, and how deep they are carved. */
  strands: number;
  depth: number;
  /** All the way round (a tail, hair drawn to a knot). */
  closed?: boolean;
  /** How far the ends run out to points. */
  taper?: number;
  thick?: number;
  /** The carving's strength along the strand. */
  along?: (t: number) => number;
  /** Turns of the strands along the way. */
  twist?: number;
  /** Which way is out, at a point (from the head's middle when left out). */
  out?: (u: number, t: number) => P;
  ink?: Ink;
  /** The tone at a place, when it isn't the strands'. */
  tone?: (u: number, t: number, h: number) => number;
};

/** Collects a style's surfaces, by material. `tones`: how light each point is, 0 to 1. */
class Carver {
  readonly points: P[] = [];
  readonly tones: number[] = [];
  readonly faces = new Map<Ink, number[]>();
  constructor(readonly woman: boolean) {}

  sheet(rows: P[][], tones: number[][], ink: Ink, wrap: boolean, cap = false) {
    const n = rows[0]!.length;
    const base = this.points.length;
    if (!this.faces.has(ink)) this.faces.set(ink, []);
    const f = this.faces.get(ink)!;
    for (const row of rows) this.points.push(...row);
    for (const row of tones) this.tones.push(...row);
    for (let j = 0; j < rows.length - 1; j++) {
      for (let i = 0; i < (wrap ? n : n - 1); i++) {
        const a = base + j * n + i;
        const b = base + j * n + ((i + 1) % n);
        f.push(a, b, b + n, a, b + n, a + n);
      }
    }
    if (cap) for (let i = 1; i < n - 1; i++) f.push(base, base + i + 1, base + i, base + (rows.length - 1) * n, base + (rows.length - 1) * n + i, base + (rows.length - 1) * n + i + 1);
  }

  /** One sculpted mass of hair: `way(u)` is a strand's path, from its root to its end, `u` across (0 to 1). */
  mass(way: (u: number) => P[], o: Sculpt) {
    const { cols, rows, depth, closed = false, taper = 0, thick = 0.9 } = o;
    const n = closed ? cols : cols + 1;
    const h = (u: number, t: number) => {
      const q = (u + (o.twist ?? 0) * t) * o.strands;
      return strands(closed ? ((q % o.strands) + o.strands) % o.strands : q);
    };
    const paths = Array.from({ length: n }, (_, i) => way(i / cols));
    const base: P[][] = [];
    for (let j = 0; j <= rows; j++) {
      base.push(paths.map((path, i) => along(path, (path.length - 1) * (j / rows - taper * (1 - ends((i / cols) * o.strands)) * smooth((j / rows - 0.5) / 0.5)))));
    }
    const at = (j: number, i: number) => base[clamp(j, 0, rows)]![closed ? (i + cols) % cols : clamp(i, 0, n - 1)]!;
    const normal = (j: number, i: number): P => {
      const v = unit(cross(add(at(j, i + 1), at(j, i - 1), -1), add(at(j + 1, i), at(j - 1, i), -1)));
      const out = o.out ? o.out(i / cols, j / rows) : from(at(j, i));
      return v[0] * out[0] + v[1] * out[1] + v[2] * out[2] < 0 ? [-v[0], -v[1], -v[2]] : v;
    };
    const outer: P[][] = [];
    const inner: P[][] = [];
    const tone: number[][] = [];
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const [a, b, c]: [P[], P[], number[]] = [[], [], []];
      for (let i = 0; i < n; i++) {
        const u = i / cols;
        const v = normal(j, i);
        const k = h(u, t);
        // The first and last strands turn in, so the mass has a thickness.
        const side = closed ? 1 : sqrt(clamp(min(u, 1 - u) * 22));
        a.push(add(at(j, i), v, (o.along?.(t) ?? 1) * depth * (k - 0.6) * side - (1 - side) * thick));
        b.push(add(at(j, i), v, -thick));
        c.push(o.tone ? o.tone(u, t, k) : (0.12 + 0.75 * k) * (0.86 + 0.14 * sin(floor((u + (o.twist ?? 0) * t) * o.strands) * 2.4)));
      }
      outer.push(a);
      inner.push(b);
      tone.push(c);
    }
    // Round the ends and back up inside.
    for (let j = rows; j >= 0; j -= 3) {
      outer.push(inner[j]!);
      tone.push(tone[j]!.map((x) => x * 0.35));
    }
    this.sheet(outer, tone, o.ink ?? 'hair', closed);
  }

  /** A round length of hair along `path`: a tail, a coil, a ringlet. */
  length(path: P[], radii: number[], o: { strands: number; depth: number; twist?: number; cols?: number; steps?: number; dim?: number }) {
    const { cols = 28, steps = 6, dim = 1 } = o;
    const rows: P[][] = [];
    const tones: number[][] = [];
    let side: P | null = null;
    const total = (path.length - 1) * steps;
    for (let k = 0; k <= total; k++) {
      const t = k / steps;
      const d = unit(add(along(path, t + 0.02), along(path, t - 0.02), -1));
      side = side ? unit(add(side, d, -(side[0] * d[0] + side[1] * d[1] + side[2] * d[2]))) : unit(cross(abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], d));
      const up = cross(d, side);
      const c = along(path, t);
      const r = max(0.02, cat(radii, t));
      const away = unit([c[0], c[1] + 0.9, max(0, c[2] - 1)]);
      const row: P[] = [];
      const tone: number[] = [];
      for (let i = 0; i < cols; i++) {
        const u = i / cols;
        const q = (((u + ((o.twist ?? 0) * k) / total) % 1) + 1) % 1;
        const h = o.strands ? strands(q * o.strands, cols > 20 ? 1 : 0) : 0.7;
        const w = r * (1 + o.depth * (h - 0.6));
        const turn = add(add([0, 0, 0], side, sin(TAU * u)), up, cos(TAU * u));
        row.push(add(c, turn, w));
        // A plain curl is darker on the side towards the head.
        const lit = o.strands ? 1 : 0.55 + 0.6 * (turn[0] * away[0] + turn[1] * away[1] + turn[2] * away[2]);
        tone.push((0.15 + 0.75 * h) * dim * max(0.05, lit));
      }
      rows.push(row);
      tones.push(tone);
    }
    this.sheet(rows, tones, 'hair', true, true);
  }

  /** Hair cut close, painted onto the skull: `amount(z)` of it at each height, fading out at the hairline. */
  crop(amount: (z: number) => number, out = 0.2, burns = !this.woman) {
    const n = 96;
    const rows: P[][] = [];
    const tones: number[][] = [];
    for (let j = 0; j <= 34; j++) {
      const u = j / 34;
      const row: P[] = [];
      const tone: number[] = [];
      for (let i = 0; i < n; i++) {
        const deg = (abs(i > n / 2 ? i - n : i) * 360) / n;
        const top = [[0, 7.5], [22, 7.4], [36, 6.7], [48, 4.9]] as const;
        const low = line(burns ? [...top, [58, 3.4], [63, -1.4], [70, -2.4], [77, 1.6], [97, 1.7], [108, -2], [124, -6], [180, -7]] : [...top, [60, 2.8], [70, 1.4], [78, 1.6], [97, 1.7], [110, -2], [126, -5.6], [180, -6.8]], deg);
        const z = blend(low, 11.5, sin((u * PI) / 2) ** 1.1);
        const rise = smooth((z - low - 0.35) / 1.2);
        row.push(skin(this.woman, (TAU * i) / n, z, blend(-0.12, out, smooth((z - low) / 1.1))));
        tone.push(rise * amount(z));
      }
      rows.push(row);
      tones.push(tone);
    }
    this.sheet(rows, tones, 'crop', true, true);
  }

  /** Hair from a parting `part` to the head's left, over both sides: `low(a, s, v)` is the way down from the ears' height. */
  parted(part: number, start: number, low: (a: number, s: number, v: number) => P[], o: Partial<Sculpt> & { out?: never; body?: number; lift?: number }) {
    const { body = 1.1, lift = 0, ...rest } = o;
    this.mass(
      (u) => {
        const w = 1 - 2 * u;
        const s = w < 0 ? -1 : 1;
        const v = 1 - abs(w);
        const y = 6.6 - 11.4 * v;
        const x = part * (1 - 0.75 * smooth(v * 1.1));
        const root = dome([x + s * 0.1, y + 0.9, 10.4 * sqrt(max(0.12, 1 - (x / 9) ** 2 - ((y + 0.9) / 11) ** 2))], 0.35);
        const a = s * rad(blend(start, 180, v ** 0.8));
        const side = from(skin(this.woman, a, 2.6, body * 0.9));
        const top = from(root);
        const rise = lift * (1 - smooth(v * 2.6));
        return [root, lie(this.woman, arc(top, side, 0.14), body * 0.8 + rise * 0.6), lie(this.woman, arc(top, side, 0.4), body + rise), lie(this.woman, arc(top, side, 0.72), body + rise * 0.5), add(MIDDLE, side), ...low(a, s, v)];
      },
      { cols: 220, rows: 44, strands: 30, depth: 0.5, taper: 0.07, along: (t) => smooth(t * 8), ...rest },
    );
  }

  /** Hair drawn back from the hairline to `to`. */
  drawn(to: P, body = 0.75) {
    this.crop(() => 0.92, 0.25, !this.woman);
    const end = from(to);
    this.mass(
      (u) => {
        const a = TAU * u;
        const deg = abs(u > 0.5 ? u - 1 : u) * 360;
        const start = skin(this.woman, a, line([[0, 7.9], [30, 7.5], [48, 5.4], [64, 3.2], [90, 2.6], [112, -1.4], [135, -5.2], [180, -6.2]], deg), 0.12);
        const d = from(start);
        const round = unit(cross(unit(end), [1, 0, 0]));
        const loose = add([sin(a) * 1.1, 0, 0], round, -cos(a) * 1.1);
        return [start, lie(this.woman, arc(d, end, 0.12), body * 0.75), lie(this.woman, arc(d, end, 0.36), body), lie(this.woman, arc(d, end, 0.64), body), lie(this.woman, arc(d, end, 0.88), body * 0.9), add(to, loose)];
      },
      { cols: 224, rows: 30, strands: 34, depth: 0.32, closed: true, thick: 0.3, along: (t) => smooth(t * 6) },
    );
  }

  /** A length of hair wound into a bun. */
  bun(at: P, r: number, up: P, turns = 1.9) {
    const e = unit(cross(abs(up[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], up));
    const f = cross(up, e);
    const n = 20;
    const path = Array.from({ length: n + 1 }, (_, i): P => {
      const t = i / n;
      const a = TAU * turns * t;
      const w = r * 0.62 * (1 - 0.8 * t);
      return add(add(add(at, e, w * cos(a)), f, w * sin(a)), up, r * (0.62 * t - 0.1));
    });
    this.length(path, path.map((_, i) => r * 0.46 * min(1, 0.3 + i / 3) * (i > n - 2 ? 0.55 : 1)), { strands: 7, depth: 0.16, twist: 1.6, steps: 5 });
  }

  /** Short curls all over, standing on the head. */
  curls(count: number, length: number, thick: number, seed: number, low: readonly (readonly [number, number])[]) {
    const roll = dice(seed);
    for (let i = 0; i < count; i++) {
      const z = clamp(1 - (2 * (i + 0.5)) / count + 0.07 * (roll() - 0.5), -1, 1);
      const a = i * 2.39996 + 0.35 * (roll() - 0.5);
      const d: P = [sqrt(1 - z * z) * sin(a), sqrt(1 - z * z) * cos(a), z];
      const root = lie(this.woman, d, 0.1);
      if (root[2] < line(low, (Math.atan2(abs(d[0]), d[1]) * 180) / PI)) continue;
      const e = unit(cross(abs(d[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], d));
      const g = cross(d, e);
      const phase = roll() * TAU;
      const l = length * (0.8 + 0.4 * roll());
      const path = Array.from({ length: 8 }, (_, k): P => {
        const t = k / 7;
        const w = 0.72 * thick * smooth(t * 3);
        // It rises, turns, and falls a little.
        return add(add(add(add(root, d, l * (t * 1.35 - 0.55 * t * t)), e, w * cos(phase + TAU * 1.3 * t)), g, w * sin(phase + TAU * 1.3 * t)), [0, 0, -0.5 * l * t * t]);
      });
      this.length(path, path.map((_, k) => thick * [0.7, 0.95, 1, 1, 0.98, 0.9, 0.7, 0.25][k]!), { strands: 0, depth: 0, cols: 9, steps: 3, dim: 0.85 + 0.6 * roll() });
    }
  }
}

const sweep = (c: Carver) => c.crop(() => 0.92, 0.25);
/** The short sides and back under a man's longer top. */
function trimmed(c: Carver, body = 0.7) {
  c.mass(
    (u) => {
      const w = 1 - 2 * u;
      const a = (w < 0 ? -1 : 1) * rad(blend(51, 180, (1 - abs(w)) ** 0.85));
      const deg = abs((a * 180) / PI);
      const low = line([[51, 4.6], [60, 2.9], [76, 2.3], [97, 2.2], [108, -1.4], [124, -5.4], [180, -6.6]], deg);
      return [0, 0.3, 0.62, 0.86, 1].map((t) => lie(c.woman, from(skin(c.woman, a, blend(9.2, low, t), 0)), blend(body, 0.12, t ** 4) * smooth(t * 4 + 0.1)));
    },
    { cols: 200, rows: 20, strands: 36, depth: 0.28, thick: 0.5, taper: 0.06 },
  );
}

/** Hair brushed back from the forehead, `half` wide and `lift` high, down to `low` behind. */
function back(c: Carver, half: number, lift: number, out: [number, number], low: number, count: number) {
  c.mass(
    (u) => {
      const x = (1 - 2 * u) * half;
      const e = sqrt(1 - (x / 9.4) ** 2);
      const start = skin(false, Math.asin(clamp(x / 8.6, -1, 1)) * 0.8, 7.6 - 0.055 * x * x, 0.05);
      const rise = 1 + lift * e * e;
      const at = (y: number, k: number): P => dome([x * (1 - 0.02 * max(0, -y)), y + 0.9, 10.9 * sqrt(max(0.05, 1 - (x / 9.2) ** 2 - ((y + 0.9) / 11.6) ** 2))], k);
      const a = PI - Math.asin(x / 9) * 1.05;
      const end = blend(low, max(low, 2), (x / half) ** 2);
      const rest = low > 5 ? [at(-7 * e, out[0]), at(-8.6 * e, out[1])] : [lie(false, from(skin(false, a, 7.4, 0)), 1.05), lie(false, from(skin(false, a, blend(7.4, end, 0.55), 0)), out[0]), skin(false, a, blend(7.4, end, 0.86), out[1]), skin(false, a, end, 0.12)];
      return [start, add(start, [0, 0.35 + 0.5 * e, 0.8 + 0.4 * rise]), at(5.6 * e, rise), at(1.5, rise * 0.85), at(-3.5, 1.2), ...rest];
    },
    { cols: 150, rows: 46, strands: count, depth: 0.7, thick: 0.9, taper: 0.03, along: (t) => smooth(t * 6) },
  );
}

const MEN: Record<ManHair, (c: Carver) => void> = {
  // Drawn back from the forehead with some height.
  swept(c) {
    sweep(c);
    trimmed(c);
    back(c, 7.7, 1.9, [0.95, 0.75], -6.4, 15);
  },
  side(c) {
    sweep(c);
    c.parted(4.6, 57, (a, s, v) => {
      const deg = abs((a * 180) / PI);
      const low = line([[57, 2.9], [97, 2.4], [110, -1], [126, -5], [180, -6.4]], deg) + (s > 0 ? 0.5 : 0) * (1 - v);
      return [skin(false, a, blend(2.6, low, 0.6), 0.6), skin(false, a, low, 0.4)];
    }, { body: 1.1, lift: 1.5, strands: 26, depth: 0.5, taper: 0.03, thick: 0.4 });
  },
  fade(c) {
    // From the skin at the ears to full at the top.
    c.crop((z) => 0.04 + 0.7 * smooth((z + 2) / 8.5), 0.22);
    back(c, 6.6, 1.1, [0.5, 0.1], 7.4, 11);
  },
  curly(c) {
    c.crop((z) => 0.5 + 0.42 * smooth(z / 5), 0.3);
    c.curls(880, 2.1, 0.62, 41, [[0, 8], [35, 7.2], [50, 5], [68, 3.4], [98, 3], [115, -1], [180, -5.2]]);
  },
  long(c) {
    sweep(c);
    c.parted(2.6, 66, (a, s, v) => {
      const b = blend(a, s * PI, 0.2);
      const wave = 0.45 + 0.4 * sin(v * 7);
      return [oval(b, 9.3, 8, 11.2, -3), oval(b * 1.02, 9 + wave, 6.5, 10.6, -8), oval(b * 1.02, 9.6 - wave, 6.5, 10.8, -12.4 - 1.2 * v)];
    }, { body: 1.3, lift: 1.7, strands: 22, depth: 0.85, taper: 0.17 });
  },
  tied(c) {
    c.drawn([0, -10.6, 7], 0.8);
    c.bun([0, -12.2, 7.9], 3.3, unit([0, -1, 0.5]));
  },
  buzz: (c) => c.crop((z) => 0.6 + 0.2 * smooth((z + 2) / 8), 0.26),
  bald() {},
};

const WOMEN: Record<Exclude<WomanHair, 'scarf'>, (c: Carver) => void> = {
  wavy(c) {
    sweep(c);
    c.parted(2.8, 60, (a, s, v) => {
      const b = blend(a, s * PI, 0.16);
      const wave = (z: number) => 0.8 * sin(z * 0.46 + v * 2.2 + 1) * smooth((-z - 1) / 7) * (1 - 0.8 * smooth((-z - 28) / 9));
      return [-3, -6, -9, -12, -15, -18, -21, -24, -27, -30, -33, -36 - 2 * v, -39 - 3 * v].map((z): P => oval(b + 0.05 * s * wave(z + 2), 10.2 + 2.6 * smooth((-z - 4) / 12) + wave(z), 8.6 + wave(z), 11.6 + wave(z), z));
    }, { body: 1.6, lift: 1.1, rows: 96, strands: 22, depth: 0.62, taper: 0.045, thick: 0.45 });
  },
  straight(c) {
    sweep(c);
    c.parted(0.3, 61, (a, s) => {
      const b = blend(a, s * PI, 0.16);
      return [[-3, 10], [-12, 9.7], [-22, 9.8], [-32, 9.7], [-41, 9]].map(([z, w]): P => oval(b, w!, 8, 11.2, z!));
    }, { body: 1.1, rows: 60, strands: 26, depth: 0.45, taper: 0.03 });
  },
  curly(c) {
    sweep(c);
    c.parted(1.5, 62, (a, s) => {
      const b = blend(a, s * PI, 0.12);
      return [oval(b, 10, 8, 11.6, -4), oval(b, 11, 8.4, 12, -11), oval(b, 10.6, 8.2, 11.8, -19)];
    }, { body: 1.2, strands: 24, depth: 0.6, taper: 0.1, tone: (_u, _t, h) => 0.1 + 0.3 * h });
    const roll = dice(23);
    const count = 96;
    for (let i = 0; i < count; i++) {
      const layer = (i % 4) / 3;
      const w = ((i + 0.5) / count) * 2 - 1;
      const s = w < 0 ? -1 : 1;
      const v = 1 - abs(w);
      const a = s * rad(blend(64, 180, v) + 5 * (roll() - 0.5));
      const top = blend(10.6, 1.5, layer) - 2.2 * (1 - v);
      const root = lie(true, from(skin(true, a, top, 0)), 0.9);
      const end = -13 - 11 * roll() - 3 * v;
      const [turns, phase, hand] = [(top - end) / (3.6 + 1.2 * roll()), roll() * TAU, i % 2 ? 1 : -1];
      const n = 44;
      const wide = 10.6 + 2.2 * roll();
      const path = Array.from({ length: n + 1 }, (_, k): P => {
        const t = k / n;
        const z = blend(root[2], end, t);
        const p = mix(root, oval(a, wide, wide - 1.8, wide + 1.2, z), smooth(t * 2.4));
        const r = 0.72 * smooth(t * 4);
        const q = phase + hand * TAU * turns * t;
        return [p[0] + r * cos(q), p[1] + r * sin(q), z];
      });
      c.length(path, path.map((_, k) => 0.82 * min(1, 0.4 + k / 5) * smooth((n - k + 0.8) / 8)), { strands: 0, depth: 0, cols: 9, steps: 2, dim: 0.8 + 0.7 * roll() });
    }
    c.curls(520, 3.6, 0.55, 97, [[0, 7.8], [35, 7], [52, 5], [70, 4], [180, 2]]);
  },
  shoulder(c) {
    sweep(c);
    c.parted(3.2, 60, (a, s, v) => {
      const b = blend(a, s * PI, 0.12);
      return [oval(b, 10.1, 8.6, 11.6, -4), oval(b, 10.7, 8.9, 11.9, -9), oval(b, 10.3, 8.5, 11.5, -12.6), oval(b, 11.7, 9.9, 12.9, -15.6 - 0.6 * v)];
    }, { body: 1.6, lift: 1.2, rows: 54, strands: 22, depth: 0.65, taper: 0.07 });
  },
  bob(c) {
    sweep(c);
    c.parted(0.3, 58, (a, s) => {
      const b = blend(a, s * PI, 0.06);
      return [oval(b, 10.3, 8.8, 11.8, -2.6), oval(b, 10.5, 9, 11.6, -6.4), oval(b, 9.2, 7.9, 9.6, -10)];
    }, { body: 1.5, strands: 26, depth: 0.42, taper: 0.025 });
    // The fringe, down to the brows.
    c.mass(
      (u) => {
        const x = (0.5 - u) * 14.6;
        const y = (z: number) => faceAt(true, clamp(x, -7.6, 7.6), z);
        const end = 3.5 - 0.035 * x * x;
        return [dome([x * 0.25, 4.4, 10], 1.2), dome([x * 0.62, 7.2, 8.2], 1.75), [x * 0.93, y(6.4) + 1.35, 6.6 - 0.02 * x * x], [x, y(4.6) + 0.95, blend(6.4, end, 0.6)], [x * 1.01, y(max(end, 2.4)) + 0.6, end]];
      },
      { cols: 110, rows: 24, strands: 17, depth: 0.36, thick: 0.45, taper: 0.05, along: (t) => smooth(t * 5) },
    );
  },
  ponytail(c) {
    c.drawn([0, -11, 6.8]);
    const ring = Array.from({ length: 13 }, (_, i): P => [1.5 * cos((TAU * i) / 12), -12 + 0.5 * sin((TAU * i) / 12), 7.3 + 1.45 * sin((TAU * i) / 12)]);
    c.length(ring, ring.map(() => 0.5), { strands: 0, depth: 0, cols: 10, steps: 2, dim: 0.3 });
    c.length([[0, -10.6, 6.7], [0, -12.6, 7.5], [0, -15.6, 7], [0, -17.6, 3], [0.3, -17.9, -4], [-0.2, -17.1, -12], [0.3, -16.2, -20], [0.7, -16.4, -27.5]], [1.2, 1.4, 2.5, 3.1, 3.3, 3, 2.1, 0.08], { strands: 13, depth: 0.2, twist: 0.12, cols: 84, steps: 8 });
  },
  // Drawn back to a soft knot on the neck, two locks loose beside the face (the owner's «Low bun»).
  low(c) {
    c.drawn([0, -11.2, -2.6], 1.1);
    c.bun([0, -12.8, -3.2], 4.9, unit([0, -1, -0.12]), 2.1);
    for (const s of [-1, 1])
      c.length([[s * 3.4, 7.6, 8.1], [s * 6.6, 6.7, 5.2], [s * 7.9, 5.4, 0.6], [s * 8, 5.1, -4], [s * 7.3, 5.9, -8.6], [s * 7.5, 5.6, -13]], [0.3, 0.75, 0.85, 0.75, 0.55, 0.05], { strands: 5, depth: 0.2, twist: 0.35, cols: 30, steps: 7 });
  },
  bun(c) {
    c.drawn([0, -5.6, 11.4]);
    c.bun([0, -6.2, 13], 4.3, unit([0, -0.4, 1]));
  },
};

/** The beard on the jaw: `thick` at its fullest, `trim` shorter at its lowest edge, `amount` of hair over the skin. */
function jaw(c: Carver, thick: number, trim: number, amount: number, ink: 'hair' | 'crop', grown = 0) {
  const top = [[0, -8.5], [1.14, -8.7], [1.94, -8.7], [2.68, -8.1], [3.3, -7.1], [3.9, -6.5], [4.9, -6.3], [5.61, -5.4], [6.18, -4], [6.66, -2], [6.96, 0.6], [7.3, 2.8]] as const;
  const lowZ = [-12.62, -12.58, -12.5, -12.3, -12, -11.6, -11, -10.2, -9.2, -7.8, -4.8, 0.4];
  const lowX = [0, 1.34, 2.15, 2.88, 3.52, 4.28, 4.91, 5.69, 6.32, 6.95, 7.6, 7.95];
  const angle = (x: number, z: number) => min(Math.asin(clamp(x / level(false, z)[1]!)), 1.36);
  const rows: P[][] = [];
  const tones: number[][] = [];
  const n = 66;
  let under: P[] = [];
  for (let j = 0; j <= 24; j++) {
    const t = j / 24;
    const row: P[] = [];
    const tone: number[] = [];
    under = [];
    for (let k = -n; k <= n; k++) {
      const u = (abs(k) / n) * 11;
      const of = (l: readonly number[]) => cat(l, u);
      const [xt, zt, xb, zb] = [of(top.map((q) => q[0])), of(top.map((q) => q[1])), of(lowX), of(lowZ) + trim * smooth((9 - u) / 4)];
      const z = blend(zt, zb, t);
      const a = Math.sign(k) * blend(angle(xt, zt), angle(xb, zb), t);
      const p = skin(false, a, z);
      p[0] = blend(p[0], Math.sign(k) * blend(xt, xb, t), smooth((-z - 8.4) / 2.6) * smooth((9.5 - u) / 3));
      const x = p[0];
      if (z < -8.4) {
        const chin = max(faceAt(false, x, max(z, -11.7)), 8.96 - 0.107 * x * x - 0.75 * max(0, -z - 10.7) ** 1.65);
        p[1] = blend(p[1], blend(chin, 8.95 - 0.109 * x * x - 0.58 * max(0, -z - 10.5) ** 1.75, smooth(-z - 10.4)), smooth((-z - 8.4) / 1.4));
      }
      if (z < -11.91) p[1] -= 0.67 * (-z - 11.91);
      const v = unit([p[0], p[1] + 0.9, z < -9 ? -1.6 * smooth((-z - 9) / 2) : 0]);
      const rim = smooth(min(t * 4.5, (11 - u) / 1.4, u > 8 ? (1 - t) * 4 + (9.6 - min(u, 9.6)) * 0.6 : 9));
      const h = strands((k / n) * 17 + 40);
      const slim = 1 - 0.75 * smooth((t - 0.6) / 0.4) * smooth((u - 3.5) / 3);
      // A long one falls from the chin, narrower on its way.
      const fall = grown * smooth((-z - 8.6) / 3.6) * smooth((9 - u) / 6);
      p[2] -= fall;
      p[1] += 0.12 * fall;
      p[0] *= 1 - 0.045 * fall;
      row.push(add(p, v, blend(-0.1, 0.08, min(1, rim * 5)) + rim * slim * (thick * (0.75 + 0.25 * sin(PI * t)) + 0.16 * min(1, thick) * (h - 0.6))));
      tone.push(ink === 'crop' ? rim * amount : 0.1 + 0.55 * h);
      under.push(add(p, v, -0.7));
    }
    rows.push(row);
    tones.push(tone);
  }
  // Under the chin, back to the neck.
  rows.push(under.map(([x, y, z]): P => [x * 0.94, y - 1.6 * smooth((-z - 9) / 2), z + 0.7]));
  tones.push(tones[24]!.map((x) => x * 0.8));
  c.sheet(rows, tones, ink, false);
}
/** The moustache, from the middle to `ends` (its corners, or down to the chin). */
function moustache(c: Carver, k: number, down: boolean) {
  for (const s of [-1, 1]) {
    const line0 = down
      ? [[0.02, -5.95, 0.3], [0.7, -5.75, 0.46], [1.7, -5.72, 0.5], [2.8, -5.95, 0.46], [3.5, -6.6, 0.44], [3.8, -7.8, 0.44], [3.6, -9.1, 0.46], [2.8, -10.4, 0.4]]
      : [[0.02, -5.95, 0.32], [0.8, -5.72, 0.55], [1.9, -5.72, 0.62], [3, -6.1, 0.52], [3.9, -6.65, 0.32], [4.6, -6.75, 0.03]];
    c.length(line0.map(([x, z]): P => [x! * s, faceAt(false, x!, z!) + 0.18, z!]), line0.map(([, , w]) => w! * k), { strands: 5, depth: 0.14, twist: 0.2, cols: 24, steps: 6, dim: 0.75 });
  }
}
const FACIAL: Record<Beard, (c: Carver) => void> = {
  none() {},
  moustache: (c) => moustache(c, 1.15, false),
  stubble(c) {
    jaw(c, 0.1, 0.4, 0.62, 'crop');
    lip(c, 0.55);
  },
  goatee(c) {
    moustache(c, 0.95, true);
    c.mass(
      (u) => {
        const x = (0.5 - u) * 2;
        const at = (z: number, w: number, out: number): P => [x * w, max(faceAt(false, x * w, max(z, -11.4)), 8.7 - 0.12 * (x * w) ** 2) + out - 0.9 * max(0, -z - 12) ** 1.3, z];
        return [at(-8.55, 1.7, 0.25), at(-9.6, 3.6, 0.65), at(-10.9, 3.7, 0.85), at(-12, 3, 0.8), at(-13 + 0.7 * x * x, 2.1, 0.5)];
      },
      { cols: 60, rows: 20, strands: 8, depth: 0.26, thick: 0.25, out: () => [0, 1, 0], along: (t) => smooth(t * 5) },
    );
  },
  short(c) {
    jaw(c, 0.32, 0.45, 0.8, 'crop');
    lip(c, 0.8, 0.3);
  },
  long(c) {
    jaw(c, 1.25, 0, 1, 'hair', 3.4);
    moustache(c, 1.25, true);
  },
  full(c) {
    jaw(c, 1, 0, 1, 'hair');
    moustache(c, 1.15, true);
  },
};
/** Stubble over the lip. */
function lip(c: Carver, amount: number, thick = 0.09) {
  const rows: P[][] = [];
  const tones: number[][] = [];
  for (let j = 0; j <= 8; j++) {
    const t = j / 8;
    rows.push([]);
    tones.push([]);
    for (let i = 0; i <= 40; i++) {
      const x = (i / 20 - 1) * 4.5;
      const z = blend(-5.35, -6.25, t) - 0.075 * x * x;
      const rim = smooth(sin(PI * t) * 1.6) * smooth((4.5 - abs(x)) / 1.2);
      rows[j]!.push([x, faceAt(false, x, z) + blend(-0.05, thick, rim), z]);
      tones[j]!.push(amount * rim);
    }
  }
  c.sheet(rows, tones, 'crop', false);
}

/** The character's skull to its place in the couple's model (the handoff's `buildpair`), in metres. */
function place([x, y, z]: P, woman: boolean, long: number): P {
  const up = z + 9.1;
  const k = woman ? (up < -5 ? blend(0.9, 1.15, smooth((-up - 5) / 17)) : 0.9) : 0.95;
  const back = long * 14.6 * smooth((-up - 1.8) / 14.5);
  return [((woman ? 26.4 : -26.4) + x * k) / 100, ((woman ? 150.76 : 166) + up * (up > 0 ? k : 1.06)) / 100, (1.14 + y * k - back) / 100];
}
/** How far long hair is laid back behind the shoulders. */
const LONG: Partial<Record<string, number>> = { wavy: 0.7, straight: 0.7, curly: 0.42, shoulder: 0.2, ponytail: 0.25, long: 0.15 };

export type Palette = { skin: T.Color; lo: T.Color; hair: T.Color; mid: T.Color };
export type Piece = { ink: Ink; geometry: T.BufferGeometry };
type Bones = { head: number; chest: number };

function finish(c: Carver, pos: Float32Array, index: Uint16Array, weight: Float32Array, paint: (tone: number, ink: Ink) => T.Color): Piece[] {
  const whole = new T.BufferGeometry();
  whole.setAttribute('position', new T.BufferAttribute(pos, 3));
  whole.setIndex([...c.faces.values()].flat());
  whole.computeVertexNormals();
  whole.setAttribute('skinIndex', new T.BufferAttribute(index, 4));
  whole.setAttribute('skinWeight', new T.BufferAttribute(weight, 4));
  return [...c.faces].map(([ink, faces]) => {
    const geometry = new T.BufferGeometry();
    for (const [name, a] of Object.entries(whole.attributes)) geometry.setAttribute(name, a);
    const colour = new Float32Array(pos.length);
    c.tones.forEach((t, i) => paint(t, ink).toArray(colour, i * 3));
    geometry.setAttribute('color', new T.BufferAttribute(colour, 3));
    geometry.setIndex(faces);
    return { ink, geometry };
  });
}

/** The shapes of a style, bound to the head and chest bones (their places in the skeleton). */
export function carve(who: 'man' | 'woman', part: 'hair' | 'beard', style: string, bones: Bones, palette: Palette): Piece[] {
  const woman = who === 'woman';
  const make = (part === 'beard' ? FACIAL : woman ? WOMEN : MEN)[style as never] as ((c: Carver) => void) | undefined;
  const c = new Carver(woman);
  make?.(c);
  const n = c.points.length;
  if (!n) return [];
  const pos = new Float32Array(n * 3);
  const index = new Uint16Array(n * 4);
  const weight = new Float32Array(n * 4);
  c.points.forEach((p, i) => {
    const q = place(p, woman, part === 'hair' ? (LONG[style] ?? 0) : 0);
    pos.set(q, i * 3);
    // What lies on the shoulders goes with the chest, so it stays there when the head turns.
    const w = part === 'beard' ? 0 : (!woman ? 0.84 : style === 'curly' ? 0.5 : 1) * smooth(((woman ? 1.53 : 1.6) - q[1]) / 0.21);
    index.set([bones.head, bones.chest, 0, 0], i * 4);
    weight.set([1 - w, w, 0, 0], i * 4);
  });
  const out = new T.Color();
  const dark = palette.hair.clone().lerp(palette.lo, 0.35);
  const cover = (t: number) => 1 - (1 - clamp(t)) ** 2;
  return finish(c, pos, index, weight, (t, ink) =>
    ink === 'crop' ? out.copy(palette.skin).lerp(dark, cover(t)) : t < 0.5 ? out.copy(palette.lo).lerp(palette.hair, t * 2) : out.copy(palette.hair).lerp(palette.mid, (t - 0.5) * 1.5),
  );
}

/** The body under the hijab, as it stands in the model: its points and triangles. */
export type Body = { at: Float32Array; faces: number[] };

/**
 * The hijab: one cloth from the edge round the face, over the head and neck, to a hem on the shoulders and chest. It is laid
 * on the real shoulders.
 */
export function drape(body: Body, bones: Bones): Piece[] {
  const c = new Carver(true);
  const [cols, turns] = [144, 13];
  // How far the body reaches from a point in the chest, in every direction the cloth lies.
  const C: P = [26.4, 0.4, 133];
  const [m, k] = [72, 16];
  const steep = (j: number) => rad(blend(66, -12, j / (k - 1)));
  let reach = Array.from({ length: k }, () => new Array<number>(m).fill(0));
  const ray = new T.Ray(new T.Vector3(...C));
  const [A, B, D, hit] = [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < m; i++) {
      const [e, a] = [steep(j), (TAU * i) / m];
      ray.direction.set(cos(e) * sin(a), cos(e) * cos(a), sin(e));
      for (let f = 0; f < body.faces.length; f += 3) {
        const [p, q, r] = [body.faces[f]! * 3, body.faces[f + 1]! * 3, body.faces[f + 2]! * 3];
        if (ray.intersectTriangle(A.fromArray(body.at, p), B.fromArray(body.at, q), D.fromArray(body.at, r), false, hit)) reach[j]![i] = max(reach[j]![i]!, hit.distanceTo(ray.origin));
      }
    }
  }
  const get = (j: number, i: number) => reach[clamp(j, 0, k - 1)]![(i + m) % m]!;
  // Cloth can't bend sharply round the sleeves: it falls away from the highest places gently, then is evened out.
  for (let pass = 0; pass < 24; pass++) reach = reach.map((row, j) => row.map((v, i) => max(v, get(j, i - 1) - 0.6, get(j, i + 1) - 0.6, get(j - 1, i) - 1.2, get(j + 1, i) - 1.2)));
  for (let pass = 0; pass < 6; pass++) reach = reach.map((row, j) => row.map((v, i) => (2 * v + get(j, i - 1) + get(j, i + 1) + get(j - 1, i) + get(j + 1, i)) / 6));
  const on = (a: number, j: number, out: number): P => {
    const u = ((((a / TAU) % 1) + 1) % 1) * m;
    const [i, v] = [floor(u), clamp(j, 0, k - 1)];
    const row = (y: number) => blend(get(y, i), get(y, i + 1), u - i);
    const r = blend(row(floor(v)), row(floor(v) + 1), v % 1) + out;
    const e = rad(blend(66, -12, v / (k - 1)));
    return [C[0] + r * cos(e) * sin(a), C[1] + r * cos(e) * cos(a), C[2] + r * sin(e)];
  };
  // The head's places in the same frame as the body: x, forward, up.
  const world = (p: P): P => {
    const q = place(p, true, 0);
    return [q[0] * 100, q[2] * 100, q[1] * 100];
  };
  // The opening round the face: close at the forehead, the cheeks and under the chin.
  const EYES = -1.8;
  const edge = (f: number): P => {
    const [s, g] = [sin(f), cos(f)];
    const z = (g > 0 ? 7 * g ** 0.85 : 8.7 * g) + EYES;
    const x = Math.sign(s) * 6.75 * abs(s) ** (g > 0 ? 0.8 : 0.8 + 0.5 * g * g);
    const chin = 8.3 - 0.08 * x * x;
    return [x, blend(faceAt(true, x * 0.97, max(z, -8)) + 0.4, chin, smooth((-z - 7) / 3)), z];
  };
  const rim = Array.from({ length: 121 }, (_, i) => edge((TAU * i) / 120));
  /** Where a point is against the opening: its place on the edge, and 1 at the edge, more outside it. */
  const opening = (p: P): [P, number] => {
    const angle = Math.atan2(p[0], p[2] - EYES);
    let near = rim[0]!;
    let best = 9;
    for (const e of rim) {
      const d = abs(Math.atan2(sin(Math.atan2(e[0], e[2] - EYES) - angle), cos(Math.atan2(e[0], e[2] - EYES) - angle)));
      if (d < best) [near, best] = [e, d];
    }
    return [near, p[1] < 0 ? 9 : Math.hypot(p[0], p[2] - EYES) / Math.hypot(near[0], near[2] - EYES)];
  };
  const rows = 104;
  const base: P[][] = Array.from({ length: rows + 1 }, () => []);
  const spots: number[][] = Array.from({ length: rows + 1 }, () => []);
  const NECK = 9;
  for (let i = 0; i < cols; i++) {
    const a = (TAU * i) / cols;
    const top = [89, 75, 60, 45, 30, 15, 0].map((e): P => [10 * cos(rad(e)) * sin(a), -0.9 + (cos(a) > 0 ? 11.6 : 12.4) * cos(rad(e)) * cos(a), 1 + 12.7 * sin(rad(e))]);
    // Room for the arms to swing under it.
    const ease = 1.2 * sin(a) ** 4;
    const onHead = [...top, oval(a, 9.8, 9.8, 12, -3.4), oval(a, 9.4, 9, 11.4, -7.4), oval(a, 9.1, 8.5, 10.9, -11), oval(a, 9.4, 8.7, 11, -13)];
    const way = [
      ...onHead.slice(0, NECK + 1).map(world),
      on(a, 2, 1.8), on(a, 4.4, 1.7 + ease * 0.6), on(a, 6.6, 2.1 + ease), on(a, 8.6 + 0.6 * cos(a) ** 2, 2.1 + ease), on(a, 10.4 + 3.4 * max(0, cos(a)) ** 2 + 2.4 * max(0, -cos(a)) ** 2, 1.8 + ease),
    ];
    for (let j = 0; j <= rows; j++) {
      const q = ((way.length - 1) * j) / rows;
      let p = along(way, q);
      let spot = 9;
      if (q < NECK + 0.5) {
        // Back on the head, to lay the cloth down to the face at the opening.
        const h = along(onHead, q);
        const [e, d] = opening(h);
        spot = d;
        if (d < 1.6) {
          const w = smooth((d - 1) / 0.6) ** 0.7;
          p = d < 1 ? world(e) : world([h[0], blend(min(e[1], h[1]), h[1], w), h[2]]);
          if (d < 1.25 && d >= 1) p = mix(world(add(e, [h[0] - e[0], 0, h[2] - e[2]])), p, smooth((d - 1) / 0.25));
        }
      }
      if (q > 8 && cos(a) > 0) {
        // Under the chin the cloth stays behind the opening's edge, then comes forward onto the chest.
        const over = p[1] - (7.4 - 0.05 * (p[0] - C[0]) ** 2 + 2.6 * max(0, q - 9.6) ** 1.4);
        if (over > -1) p = [p[0], p[1] - (over > 1 ? over : (over + 1) ** 2 / 4) * smooth((q - 8) / 0.8) * (1 - smooth((abs(p[0] - C[0]) - 4) / 5)), p[2]];
      }
      base[j]!.push(p);
      spots[j]!.push(spot);
    }
  }
  const at = (j: number, i: number) => base[clamp(j, 0, rows)]![(i + cols) % cols]!;
  const [cloth, tones]: [P[][], number[][]] = [[], []];
  const inside: P[] = [];
  for (let j = 0; j <= rows; j++) {
    const q = (14 * j) / rows;
    cloth.push([]);
    tones.push([]);
    for (let i = 0; i < cols; i++) {
      const a = (TAU * i) / cols;
      let v = unit(cross(add(at(j, i + 1), at(j, i - 1), -1), add(at(j + 1, i), at(j - 1, i), -1)));
      const p = at(j, i);
      if (v[0] * sin(a) + v[1] * cos(a) + v[2] * (q < 6 ? 1 : 0.6) < 0) v = [-v[0], -v[1], -v[2]];
      const front = smooth((cos(a) + 0.25) / 0.8);
      // Soft folds: hanging in curves under the chin, falling down over the shoulders.
      const swag = front * smooth((q - 9) / 0.9) * (1 - smooth((q - 11.2) / 1.6));
      const hang = smooth((q - 10.4) / 2.6);
      const w = q * 4.4 - 3.2 * cos(a) ** 2 + 0.9 * sin(a);
      const h = 0.5 * swag * (sin(w) + 0.25 * sin(2 * w + 1)) + 0.34 * hang * sin(a * turns + 1.4 * sin(a * 3)) + 0.1 * smooth((q - 7) / 2) * sin(a * 9 + q);
      cloth[j]!.push(add(p, v, h * smooth((spots[j]![i]! - 1.1) / 0.7)));
      tones[j]!.push(clamp(0.74 + 0.36 * h));
      if (j === rows) inside.push(add(p, v, h - 0.55));
    }
  }
  cloth.push(inside);
  tones.push(tones[rows]!.map(() => 0.35));
  c.sheet(cloth, tones, 'cloth', true, false);
  // Cut the opening, then turn its edge in a soft roll.
  const all = c.faces.get('cloth')!;
  const kept: number[] = [];
  for (let t = 0; t < all.length; t += 3) {
    const open = [0, 1, 2].every((k) => {
      const n = all[t + k]!;
      return n < (rows + 1) * cols && spots[floor(n / cols)]![n % cols]! < 1;
    });
    if (!open) kept.push(all[t]!, all[t + 1]!, all[t + 2]!);
  }
  c.faces.set('cloth', kept);
  const roll: P[][] = [];
  for (let i = 0; i <= 120; i++) {
    const e = rim[i]!;
    const out = unit([e[0], 0, e[2] - EYES]);
    roll.push(Array.from({ length: 10 }, (_, k) => world(add(add(e, out, 0.12 + 0.5 * cos((TAU * k) / 10)), [0, 1, 0], -0.08 + 0.36 * sin((TAU * k) / 10)))));
  }
  c.sheet(roll, roll.map((x) => x.map(() => 0.8)), 'cloth', true);

  const n = c.points.length;
  const pos = new Float32Array(n * 3);
  const index = new Uint16Array(n * 4);
  const weight = new Float32Array(n * 4);
  c.points.forEach((p, i) => {
    pos.set([p[0] / 100, p[2] / 100, p[1] / 100], i * 3);
    // It turns with the head above the neck and lies still on the shoulders.
    const wide = Math.hypot(p[0] - C[0], p[1] - C[1]);
    const w = smooth((148.4 - p[2]) / 5.4 + (max(0, wide - 9.5) / 4) * smooth((149.5 - p[2]) / 3));
    index.set([bones.head, bones.chest, 0, 0], i * 4);
    weight.set([1 - w, w, 0, 0], i * 4);
  });
  const out = new T.Color();
  return finish(c, pos, index, weight, (t) => out.setScalar(0.45 + 0.55 * t));
}

/** Dresses the couple's heads. `pair`: the couple's model. */
export class Heads {
  private own = new Map<string, T.Object3D[]>();
  private worn = new Map<string, { style: string; meshes: T.SkinnedMesh[] }>();
  private skins = new Map<string, T.SkinnedMesh>();
  private palettes = new Map<string, Palette>();
  /** The hair's own colours, and the brows that go with it. */
  private grown = new Map<string, { to: string | null; brows: T.MeshStandardMaterial; own: readonly [T.Color, T.Color, T.Color] }>();
  private earrings: T.Object3D[] = [];
  /** What takes the colour of the skin: the material, its own colour, and how far it follows the skin. */
  private flesh = new Map<string, [T.MeshStandardMaterial, T.Color, number][]>();
  private torso: T.Mesh[] = [];
  private over: T.Mesh[] = [];
  private inks: Record<Ink, T.MeshStandardMaterial>;

  constructor(pair: T.Object3D) {
    const paints = new Map<string, T.MeshStandardMaterial>();
    // The hands carry their own shading, so the loader makes them a second material of the same name: every one is coloured.
    const named = new Map<string, Set<T.MeshStandardMaterial>>();
    pair.traverse((o) => {
      const m = o as T.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const mat = m.material as T.MeshStandardMaterial;
      paints.set(mat.name, mat);
      named.set(mat.name, (named.get(mat.name) ?? new Set()).add(mat));
      const label = `${m.name} ${m.parent?.name ?? ''}`;
      const who = /Aram/.test(label) ? 'man' : 'woman';
      if (who === 'woman' && /Jewellery/.test(mat.name) && /face/.test(label)) this.earrings.push(m);
      if (who === 'woman' && /neck|bodice|sleeve/.test(label)) this.torso.push(m);
      const slot = /beard/.test(label) ? 'beard' : /hair/.test(label) ? who : null;
      if (!slot) return;
      this.own.set(slot, [...(this.own.get(slot) ?? []), m]);
      if (slot === who) this.skins.set(who, m);
    });
    for (const [who, name] of [['man', 'Aram'], ['woman', 'Noor']] as const) {
      const of = (tint: string) => paints.get(`${name} • ${tint}`)!.color;
      const brows = paints.get(`${name} • cocoa`)!;
      this.flesh.set(
        who,
        ([['skin', 1], ['cinnamon', 1], ['nostril', 1], ['eyelid', 1], ['natural nail', 0.8], ['lower lip', 0.5], ['vermilion', 0.4]] as const).flatMap(([part, k]) => {
          return [...(named.get(`${name} • ${part}`) ?? [])].map((m): [T.MeshStandardMaterial, T.Color, number] => [m, m.color.clone(), k]);
        }),
      );
      this.palettes.set(who, { skin: of('skin'), lo: of('cocoa').clone(), hair: of('dark chestnut'), mid: of('auburn') });
      this.grown.set(who, { to: null, brows, own: [of('cocoa').clone(), of('dark chestnut').clone(), of('auburn').clone()] });
    }
    const ink = (roughness: number) => new T.MeshStandardMaterial({ vertexColors: true, roughness, side: T.DoubleSide });
    this.inks = { hair: ink(0.56), crop: ink(0.86), cloth: ink(0.88) };
  }

  /** The couple's hair and beard, by the choices' own words, and the hijab's colour. `over`: what she wears over her dress. */
  style(looks: Looks, over: T.Mesh[] = []) {
    // Other clothes under the hijab: it is laid again.
    const worn = this.worn.get('woman');
    if (worn?.style === 'scarf' && over.length !== this.over.length) worn.style = '';
    this.over = over;
    this.tone('man', looks.skin.man);
    this.tone('woman', looks.skin.woman);
    this.dye('man', looks.tone.man);
    this.dye('woman', looks.tone.woman);
    this.wear('man', looks.man);
    this.wear('woman', looks.woman);
    this.wear('beard', looks.beard);
    this.inks.cloth.color.set(looks.scarf);
  }

  /** Colours the skin; the lids, nostrils, nails and lips go with it. */
  private tone(who: 'man' | 'woman', to: string | null) {
    const all = this.flesh.get(who)!;
    const own = all[0]![1];
    const goal = to ? new T.Color(to) : own;
    if (all[0]![0].color.equals(goal)) return;
    for (const [m, base, k] of all) m.color.setRGB(base.r * (goal.r / own.r) ** k, base.g * (goal.g / own.g) ** k, base.b * (goal.b / own.b) ** k);
    all[0]![0].color.copy(goal);
    // Hair cut close is mixed with the skin, so it is made again.
    for (const slot of who === 'man' ? ['man', 'beard'] : ['woman']) {
      const now = this.worn.get(slot);
      if (now) now.style = '';
    }
  }

  /** Colours the hair, the beard and the brows. */
  private dye(who: 'man' | 'woman', to: string | null) {
    const now = this.grown.get(who)!;
    if (now.to === to) return;
    now.to = to;
    const p = this.palettes.get(who)!;
    const goal = to ? new T.Color(to) : null;
    const [lo, hair, mid] = goal ? [goal.clone().multiplyScalar(0.42), goal, goal.clone().lerp(new T.Color('#fff0dc'), 0.16)] : now.own;
    p.lo.copy(lo!);
    p.hair = hair!.clone();
    p.mid = mid!.clone();
    // Brows stay a little darker than the hair.
    now.brows.color.copy(goal ? goal.clone().multiplyScalar(0.5) : now.own[0]);
    for (const slot of who === 'man' ? ['man', 'beard'] : ['woman']) {
      const worn = this.worn.get(slot);
      if (worn) worn.style = '';
    }
  }

  /** The woman's shoulders, neck and dress in the model's own pose, in centimetres: x, forward, up. */
  private body(): Body {
    const at: number[] = [];
    const faces: number[] = [];
    for (const { geometry: g } of [...this.torso, ...this.over]) {
      const p = g.getAttribute('position');
      const base = at.length / 3;
      for (let i = 0; i < p.count; i++) {
        at.push(p.getX(i) * 100, p.getZ(i) * 100, p.getY(i) * 100);
      }
      const id = g.index!;
      for (let i = 0; i < id.count; i += 3) {
        const f = [0, 1, 2].map((q) => id.getX(i + q) + base);
        if (f.some((b) => at[b * 3 + 2]! > 122)) faces.push(...f);
      }
    }
    return { at: new Float32Array(at), faces };
  }

  private wear(slot: 'man' | 'woman' | 'beard', style: string) {
    const now = this.worn.get(slot);
    if (now?.style === style) return;
    for (const m of now?.meshes ?? []) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    this.own.get(slot)?.forEach((o) => (o.visible = false));
    const who = slot === 'woman' ? 'woman' : 'man';
    const like = this.skins.get(who)!;
    const bone = (name: string) => like.skeleton.bones.findIndex((b) => b.name.startsWith(name));
    const bones = { head: bone('Head'), chest: bone('Chest') };
    const scarf = style === 'scarf';
    if (slot === 'woman') for (const o of this.earrings) o.visible = !scarf;
    const pieces = scarf ? drape(this.body(), bones) : carve(who, slot === 'beard' ? 'beard' : 'hair', style, bones, this.palettes.get(who)!);
    const meshes = pieces.map(({ ink, geometry }) => {
      const m = new T.SkinnedMesh(geometry, this.inks[ink]);
      m.name = `${slot} ${style} ${ink}`;
      m.frustumCulled = false;
      m.bind(like.skeleton, like.bindMatrix);
      like.parent!.add(m);
      return m;
    });
    this.worn.set(slot, { style, meshes });
  }

  dispose() {
    Object.values(this.inks).forEach((m) => m.dispose());
  }
}
