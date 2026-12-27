/**
 * The owner's Kurdish clothes (2026-12-26): a suit with gathered trousers, a short jacket and a woven sash; a long gown with
 * an embroidered vest, a gold belt and hanging sleeves. Drawn from code on the two characters' own skeletons, in metres as they
 * were made. The cut is the owner's own (`looks.js` of their package); knees, hips and lap bend, and the sleeves hang by
 * their own weight.
 */
import * as T from 'three';
import type { WEAR } from '../texts';
import { COLOURS, type Museum } from './data';

export type Outfit = (typeof WEAR)[number];
type Who = 'man' | 'woman';
/** A bone of the skeleton (its place in it), or two of them and how far into the second (and a third with its share). */
type Hold = number | readonly [number, number, number, number?, number?];
type Point = readonly [x: number, y: number, z: number, hold?: Hold];
type Row = readonly [y: number, w: number, r: number, x?: number, z?: number, hold?: Hold, depth?: number];
type Paint = 'cloth' | 'deep' | 'gold' | 'light' | 'ink' | 'sash' | 'braid' | 'linen' | 'gem';
/** What a piece belongs to: always there, only standing, or a hanging sleeve. */
type Part = 'body' | 'skirt' | 'sleeveL' | 'sleeveR';

const { cos, sin, PI, max, min, abs } = Math;
const TAU = 2 * PI;
const clamp = (t: number) => max(0, min(1, t));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

const PAINTS: Readonly<Record<Exclude<Paint, 'cloth' | 'deep'>, string>> = { gold: '#d39b41', light: '#ffdf91', ink: '#281e2a', sash: '#863b2d', braid: '#e0b775', linen: '#ffedcc', gem: '#137b71' };
const METAL = new Set<Paint>(['gold', 'light', 'braid']);

type Batch = { part: Part; paint: Paint; at: number[]; index: number[]; holds: Hold[] };

/** The shapes: rows of rings, beads and cords, gathered by what they are painted with. */
class Cutter {
  readonly made = new Map<string, Batch>();
  part: Part = 'body';
  hold: Hold = 1;

  constructor(private x0: number) {}

  piece(paint: Paint, points: readonly Point[], index: readonly number[]) {
    const key = `${this.part} ${paint}`;
    const b = this.made.get(key) ?? { part: this.part, paint, at: [], index: [], holds: [] };
    this.made.set(key, b);
    const start = b.at.length / 3;
    for (const [x, y, z, hold] of points) {
      b.at.push(this.x0 + x, y, z);
      b.holds.push(hold ?? this.hold);
    }
    for (const i of index) b.index.push(i + start);
  }
  grid(paint: Paint, rows: number, n: number, point: (j: number, i: number) => Point, wrap = true) {
    const [points, index]: [Point[], number[]] = [[], []];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i < n; i++) {
        points.push(point(j, i));
        if (j < rows && (wrap || i < n - 1)) {
          const a = j * n + i;
          const b = j * n + ((i + 1) % n);
          index.push(a, b, a + n, b, b + n, a + n);
        }
      }
    this.piece(paint, points, index);
  }
  /** Rings from bottom to top. */
  loft(paint: Paint, rows: readonly Row[], fold = 0, n = 48) {
    this.grid(paint, rows.length - 1, n, (j, i) => {
      const [y, w, r, x = 0, z = 0, hold = this.hold, depth = 1] = rows[j]!;
      const a = (TAU * i) / n;
      const f = 1 + fold * depth * cos(a * 12 + 0.21 * y);
      return [x + w * f * sin(a), y, z + r * f * cos(a), hold];
    });
  }
  bead(paint: Paint, x: number, y: number, z: number, w: number, h = w, r = w, hold = this.hold, n = 8) {
    this.grid(paint, 6, n, (j, i) => {
      const [a, b] = [(i * TAU) / n, (j / 6 - 0.5) * PI];
      return [x + w * sin(a) * cos(b), y + h * sin(b), z + r * cos(a) * cos(b), hold];
    });
  }
  cord(paint: Paint, points: readonly (readonly [number, number, number])[], w: number, hold = this.hold, n = 6, steps = 12) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const axes = curve.computeFrenetFrames(steps, false);
    this.grid(paint, steps, n, (j, i) => {
      const a = (i * TAU) / n;
      const p = curve.getPointAt(j / steps).addScaledVector(axes.normals[j]!, cos(a) * w).addScaledVector(axes.binormals[j]!, sin(a) * w);
      return [p.x, p.y, p.z, hold];
    });
  }
  /** Round the waist; it closes behind. */
  ring(paint: Paint, y: number, w: number, r: number, size: number) {
    this.cord(paint, Array.from({ length: 25 }, (_, i) => [-w * sin((i * PI) / 12), y, -r * cos((i * PI) / 12)] as const), size, this.hold, 6, 48);
  }
}

/** A line through numbers by height, smooth between them. */
function along(rows: readonly (readonly number[])[], y: number): number[] {
  const j = max(0, min(rows.length - 2, rows.findIndex((r, i) => i === rows.length - 1 || rows[i + 1]![0]! >= y)));
  const [a, b, c, d] = [rows[max(0, j - 1)]!, rows[j]!, rows[j + 1]!, rows[min(rows.length - 1, j + 2)]!];
  const t = clamp((y - b[0]!) / (c[0]! - b[0]!));
  return b.map((v, i) => {
    if (!i) return y;
    // Slopes by the heights themselves: the rows aren't evenly apart.
    const [m, n] = [((c[i]! - a[i]!) / (c[0]! - a[0]! || 1)) * (c[0]! - b[0]!), ((d[i]! - v) / (d[0]! - b[0]! || 1)) * (c[0]! - b[0]!)];
    return (2 * t ** 3 - 3 * t ** 2 + 1) * v + (t ** 3 - 2 * t ** 2 + t) * m + (3 * t ** 2 - 2 * t ** 3) * c[i]! + (t ** 3 - t ** 2) * n;
  });
}

/** Between the hips and the chest, a waist bends. */
const waist = (y: number): Hold => [0, 1, smooth((y - 1.06) / 0.24)];

const LEG = [[0.095, 0.057, 0.082, 0.085], [0.17, 0.061, 0.084, 0.084], [0.215, 0.082, 0.091, 0.083], [0.35, 0.104, 0.115, 0.084], [0.52, 0.115, 0.137, 0.083], [0.67, 0.124, 0.149, 0.083], [0.86, 0.119, 0.15, 0.082], [1.04, 0.1, 0.119, 0.071], [1.16, 0.072, 0.09, 0.067]] as const;

function suit(c: Cutter) {
  for (const s of [-1, 1]) {
    const thigh = s > 0 ? 11 : 8;
    // As many rings as knee and hip need to bend in a curve.
    const rows = Array.from({ length: 45 }, (_, i): Row => {
      const y = 0.095 + (1.065 * i) / 44;
      const [, w, r, x] = along(LEG, y);
      const hold: Hold = y < 0.8 ? [thigh + 1, thigh, smooth((y - 0.44) / 0.17)] : [thigh, 0, smooth((y - 0.9) / 0.18)];
      return [y, w!, r!, s * x!, 0, hold, clamp((y - 0.1) / 0.12)];
    });
    c.loft('cloth', rows, 0.04);
  }
  // The seat between the two legs goes half with each of them.
  const seat = [[0.86, 0.06, 0.098], [0.94, 0.15, 0.124], [1.05, 0.152, 0.122], [1.17, 0.149, 0.116]] as const;
  c.grid('cloth', 3, 48, (j, i) => {
    const [y, w, r] = seat[j]!;
    const a = (TAU * i) / 48;
    const f = 1 + 0.025 * cos(a * 12);
    return [w * f * sin(a), y, r * f * cos(a), [0, sin(a) >= 0 ? 11 : 8, [0.6, 0.35, 0.1, 0][j]!]];
  });
  c.loft('cloth', [[1.12, 0.158, 0.114], [1.17, 0.168, 0.12], [1.22, 0.176, 0.126], [1.28, 0.195, 0.14], [1.35, 0.201, 0.144], [1.42, 0.204, 0.144], [1.47, 0.208, 0.134], [1.51, 0.211, 0.119], [1.535, 0.185, 0.109], [1.555, 0.144, 0.097], [1.57, 0.071, 0.073]].map(([y, w, r]) => [y!, w!, r!, 0, 0, waist(y!)] as const), 0.012);
  c.loft('linen', [[1.55, 0.084, 0.082], [1.606, 0.073, 0.077]]);
  c.piece('linen', [[0, 1.29, 0.149], [0.076, 1.555, 0.127], [0, 1.581, 0.112], [-0.076, 1.555, 0.127], [0, 1.45, 0.162]], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]);
  for (const s of [-1, 1]) {
    const lap = [[s * 0.01, 1.246, 0.143], [s * 0.012, 1.32, 0.151], [s * 0.045, 1.47, 0.145], [s * 0.086, 1.555, 0.12], [s * 0.071, 1.58, 0.058]] as const;
    c.cord('deep', lap, 0.012);
    c.cord('braid', lap.map(([x, y, z]) => [x, y, z + 0.012] as const), 0.002);
    c.cord('deep', [[s * 0.074, 1.4, 0.14], [s * 0.113, 1.401, 0.123], [s * 0.16, 1.405, 0.092]], 0.006);
    c.bead('gold', s * 0.112, 1.39, 0.128, 0.005);
  }
  [0.155, 0.161, 0.164, 0.148].forEach((z, j) => c.bead('braid', 0, 1.33 + j * 0.049, z, 0.005));
  c.loft('ink', [[1.04, 0.187, 0.154], [1.084, 0.188, 0.148], [1.14, 0.185, 0.146], [1.198, 0.182, 0.142], [1.245, 0.19, 0.149]].map(([y, w, r]) => [y!, w!, r!, 0, 0, waist(y!)] as const), 0.01);
  for (let j = 0; j < 9; j++) {
    c.hold = waist(1.06 + 0.021 * j);
    c.ring(j % 3 ? 'sash' : 'braid', 1.06 + 0.021 * j, 0.188, 0.151, j % 3 ? 0.008 : 0.003);
  }
  c.hold = waist(1.15);
  for (let j = 0; j < 27; j++) {
    const a = (j * TAU) / 27;
    c.bead('sash', 0.19 * sin(a), 1.15, 0.157 * cos(a), 0.009, 0.017, 0.007);
    c.bead('braid', 0.192 * sin(a), 1.15, 0.162 * cos(a), 0.004, 0.009, 0.005);
  }
}

const SKIRT = [[0.128, 0.246, 0.253, -0.026], [0.18, 0.244, 0.251, -0.026], [0.36, 0.22, 0.22, -0.023], [0.74, 0.194, 0.169, 0], [1, 0.155, 0.131, 0], [1.157, 0.102, 0.094, 0]] as const;
/** The skirt's edges by height, and the gown's own trimmings on it, wherever its cloth is: standing, or on her lap. */
function gownSkirt(c: Cutter, place: (x: number, y: number, z: number) => Point) {
  const n = 80;
  const pleated = (paint: Paint, rows: readonly (readonly number[])[]) =>
    c.grid(paint, rows.length - 1, n, (j, i) => {
      const [y, w, r, z] = rows[j] as [number, number, number, number];
      const a = (TAU * i) / n;
      const q = 1 + 0.036 * cos(a * 16 + y * 0.7);
      return place(w * sin(a) * q, y, z + r * cos(a) * q);
    });
  pleated('cloth', Array.from({ length: 41 }, (_, i) => along(SKIRT, 0.128 + (1.029 * i) / 40)));
  for (const h of [0.148, 0.171, 0.228]) pleated(h === 0.171 ? 'deep' : 'gold', [[h, 0.251, 0.26, -0.026], [h + (h === 0.171 ? 0.048 : 0.009), 0.249, 0.258, -0.026]]);
  for (let j = 0; j < 32; j++) {
    const a = (j * TAU) / 32;
    const [x, y, z, hold] = place(0.258 * sin(a), 0.195, 0.267 * cos(a) - 0.026);
    c.bead('light', x, y, z, 0.009, 0.019, 0.01, hold);
  }
}

/** Where a sleeve leaves the arm (its cuff). */
const CUFF = { x: 0.151, y: 0.945, z: -0.004 };
function gown(c: Cutter) {
  c.part = 'skirt';
  gownSkirt(c, (x, y, z) => {
    // The two sides of the skirt go into each other: a step never tears it.
    const [down, left] = [clamp((1.14 - y) * 1.12), smooth(0.5 + x / 0.3)];
    return [x, y, z, [0, 15, down * left, 11, down * (1 - left)]];
  });
  c.part = 'body';
  c.loft('cloth', [[1.122, 0.117, 0.098, 0, 0, waist(1.122)], [1.16, 0.118, 0.1, 0, 0, waist(1.16)], [1.21, 0.12, 0.104, 0, 0, waist(1.21)], [1.265, 0.142, 0.119, 0, 0, waist(1.265)], [1.32, 0.164, 0.133], [1.385, 0.156, 0.12], [1.42, 0.139, 0.083], [1.438, 0.071, 0.071]]);
  for (const s of [-1, 1]) {
    const edge = [[s * 0.026, 1.174, 0.11], [s * 0.053, 1.255, 0.119], [s * 0.062, 1.325, 0.133], [s * 0.083, 1.4, 0.102], [s * 0.074, 1.44, 0.065]] as const;
    c.grid('deep', 4, 11, (j, i) => {
      const [x, y, z] = edge[j]!;
      const t = i / 10;
      return [x + s * [0.092, 0.098, 0.106, 0.064, 0.03][j]! * t, y, z * (1 - t * t * 0.9) + 0.008];
    }, false);
    c.cord('gold', edge.map(([x, y, z]) => [x, y, z + 0.013] as const), 0.005);
    [0.102, 0.108, 0.12, 0.121, 0.116, 0.101].forEach((z, j) => {
      const [x, y] = [s * (0.078 + j * 0.01), 1.21 + j * 0.032];
      c.bead('gold', x, y, z, 0.011, 0.014, 0.008);
      c.bead('gem', x, y, z + 0.008, 0.005);
    });
    const arm = s === 1 ? 6 : 4;
    for (let j = 0; j < 2; j++) c.loft('gold', [[0.932 + j * 0.03, 0.058, 0.067, s * 0.15, 0, arm], [0.947 + j * 0.03, 0.058, 0.067, s * 0.15, 0, arm]]);
    c.part = s === 1 ? 'sleeveL' : 'sleeveR';
    const drop = [[0.49, 0.009, 0.01, 0.218, -0.144], [0.704, 0.05, 0.042, 0.207, -0.11], [0.92, 0.051, 0.063, 0.167, -0.047], [0.99, 0.045, 0.056, 0.156, -0.02], [1.024, 0.034, 0.038, 0.151, -0.006]] as const;
    c.loft('cloth', Array.from({ length: 21 }, (_, i): Row => {
      const [y, w, r, x, z] = along(drop, 0.49 + (0.534 * i) / 20) as [number, number, number, number, number];
      return [y, w, r, s * x, z, arm];
    }), 0.065);
    c.cord('gold', [[s * 0.219, 0.491, -0.13], [s * 0.23, 0.7, -0.068], [s * 0.195, 0.904, 0.01], [s * 0.175, 0.992, 0.043]], 0.004, arm);
    c.bead('gold', s * 0.218, 0.49, -0.133, 0.01, 0.021, 0.01, arm);
    c.part = 'body';
  }
  c.cord('gold', [[-0.065, 1.436, 0.066], [-0.04, 1.39, 0.128], [0, 1.36, 0.143], [0.04, 1.39, 0.128], [0.065, 1.436, 0.066]], 0.004);
  for (let j = -2; j <= 2; j++) c.bead('gold', 0.017 * j, 1.339 + 0.011 * abs(j), 0.149 - 0.005 * abs(j), 0.011, 0.014, 0.005);
  c.loft('deep', [[1.414, 0.106, 0.083], [1.442, 0.074, 0.073], [1.456, 0.066, 0.068]]);
  c.ring('gold', 1.456, 0.066, 0.068, 0.003);
  c.hold = waist(1.158);
  c.loft('deep', [[1.12, 0.131, 0.114], [1.195, 0.129, 0.111]]);
  for (let j = 0; j < 20; j++) c.bead('gold', 0.131 * sin((j * TAU) / 20), 1.158, 0.116 * cos((j * TAU) / 20), 0.022, 0.032, 0.017);
  c.bead('light', 0, 1.158, 0.136, 0.041, 0.046, 0.013);
  c.bead('gem', 0, 1.158, 0.149, 0.021, 0.029, 0.008);
}

/** The same shape, lit smoothly: points in one place share their light. */
function soft(g: T.BufferGeometry) {
  const out = g.clone();
  const p = out.getAttribute('position');
  const plain = new T.BufferGeometry();
  plain.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]).flat(), 3));
  plain.setIndex(out.index);
  plain.computeVertexNormals();
  const n = plain.getAttribute('normal') as T.BufferAttribute;
  const sums = new Map<string, T.Vector3>();
  const key = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 5000)).join();
  for (let i = 0; i < p.count; i++) sums.set(key(i), (sums.get(key(i)) ?? new T.Vector3()).add(new T.Vector3().fromBufferAttribute(n, i)));
  for (let i = 0; i < p.count; i++) {
    const v = sums.get(key(i))!.clone().normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  out.setAttribute('normal', n);
  return out;
}

/** That one's own group, which their skeleton moves in. */
function rigOf(o: T.Object3D) {
  let at = o;
  while (at.parent && !/walking.?rig/i.test(at.name)) at = at.parent;
  return at;
}

type Sleeve = { arm: T.Object3D; node: T.Object3D; at: T.Vector3 };

/** What the two of them wear: their own sweater and evening dress, or the Kurdish suit and gown. */
export class Wardrobe {
  /** Their own clothes, put away under the Kurdish ones. */
  private own: Record<Who, T.Object3D[]> = { man: [], woman: [] };
  private made: Partial<Record<Who, T.Mesh[]>> = {};
  private paints = new Map<string, T.MeshStandardMaterial>();
  private skins: Partial<Record<Who, T.SkinnedMesh>> = {};
  private fabric: Partial<Record<Who, T.MeshStandardMaterial>> = {};
  private arms: { who: Who; mesh: T.SkinnedMesh; was: T.BufferGeometry; soft?: T.BufferGeometry }[] = [];
  private sleeves: Sleeve[] = [];
  private skirt: T.Object3D[] = [];
  private lap: T.Object3D | null = null;
  /** The sweater's and the dress's cloths, in their own colours. */
  private cloth = new Map<T.MeshStandardMaterial, T.Color>();
  private specs: Partial<Record<Who, T.SkinnedMesh[]>> = {};
  private eyes: Partial<Record<Who, T.SkinnedMesh>> = {};
  worn: Record<Who, Outfit> = { man: 'classic', woman: 'classic' };

  constructor(private pair: T.Object3D) {
    pair.traverse((o) => {
      const m = o as T.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const label = `${m.name} ${m.parent?.name ?? ''}`;
      const who = /Aram/.test(label) ? 'man' : 'woman';
      if (/face_and_ears_1/.test(m.name)) this.skins[who] = m;
      const mat = m.material as T.MeshStandardMaterial;
      const { name } = mat;
      if (/Malachite|Cashmere/.test(name) && !this.cloth.has(mat)) this.cloth.set(mat, mat.color.clone());
      if (/gaze_3$/.test(m.name)) this.eyes[who] = m;
      if (name === (who === 'man' ? 'Cashmere • ivory' : 'Malachite • silk')) this.fabric[who] = m.material as T.MeshStandardMaterial;
      if (/sleeve[LR]/.test(label) && /Cashmere|Malachite/.test(name)) this.arms.push({ who, mesh: m, was: m.geometry });
      if (/folded_cashmere|neckline|trousers|belt|tailoring|bodice|clasp|pleats/.test(label)) this.own[who].push(m);
    });
  }
  private paint(who: Who, paint: Paint) {
    const key = paint === 'cloth' || paint === 'deep' ? `${who} ${paint}` : paint;
    let m = this.paints.get(key);
    if (!m) {
      const metal = METAL.has(paint);
      m = new T.MeshStandardMaterial({ color: PAINTS[paint as 'gold'] ?? '#ffffff', side: T.DoubleSide, roughness: metal ? 0.29 : 0.71, metalness: metal ? 0.47 : 0 });
      m.name = `Kurdish • ${paint === 'light' ? 'sunlight' : paint}`;
      this.paints.set(key, m);
    }
    return m;
  }
  /** The couple's clothes as the customer chose them: what they wear, its colour, and their glasses. */
  dress(m: Pick<Museum, 'coat' | 'dress' | 'outfits' | 'looks'>) {
    for (const [mat, base] of this.cloth) {
      const dress = mat.name.startsWith('Malachite');
      const v = dress ? m.dress : m.coat;
      if (v === (dress ? 'emerald' : 'ivory')) mat.color.copy(base);
      else mat.color.set(COLOURS[v]).multiplyScalar(/fold|ribbing|piping/.test(mat.name) ? 0.69 : 1);
    }
    this.wear(m.outfits.man, m.outfits.woman);
    for (const who of ['man', 'woman'] as const) {
      const on = m.looks.glasses[who];
      if (on) this.specs[who] ??= this.glasses(who);
      // Under a hijab only the front of them is seen.
      this.specs[who]?.forEach((o, i) => (o.visible = on && (!i || who === 'man' || m.looks.woman !== 'scarf')));
    }
  }
  /** What lies over the woman's shoulders, for the hijab to be laid on. */
  over() {
    return this.worn.woman === 'kurdish' ? (this.made.woman ?? []).filter((m) => /^Kurdish body/.test(m.name)) : [];
  }
  /** Round gold glasses, before their own eyes. */
  private glasses(who: Who) {
    const like = this.eyes[who]!;
    const at = like.geometry.getAttribute('position');
    const x0 = who === 'woman' ? 0.264 : -0.264;
    // The left eye's middle; the right one is its mirror.
    const box = new T.Box3();
    const p = new T.Vector3();
    for (let i = 0; i < at.count; i++) {
      p.fromBufferAttribute(at, i);
      if (p.x > x0) box.expandByPoint(p);
    }
    const eye = box.getCenter(new T.Vector3());
    const [x, y, z] = [eye.x - x0, eye.y, box.max.z + 0.014];
    const c = new Cutter(x0);
    c.hold = 2;
    const [w, h] = [min(0.027, x - 0.007), 0.0245];
    for (const s of [-1, 1]) {
      const rim = Array.from({ length: 25 }, (_, i) => [s * (x + w * cos((i * PI) / 12)), y - 0.002 + h * sin((i * PI) / 12), z - 0.004 * (1 + cos((i * PI) / 12))] as const);
      c.cord('gold', rim, 0.0014, 2, 6, 40);
      c.cord('braid', [[s * (x + w), y + 0.004, z - 0.008], [s * 0.071, y + 0.006, z - 0.03], [s * 0.078, y + 0.005, z - 0.075], [s * 0.078, y - 0.002, z - 0.105]], 0.0013, 2);
    }
    c.cord('gold', [[-(x - w), y + 0.003, z - 0.001], [0, y + 0.008, z + 0.004], [x - w, y + 0.003, z - 0.001]], 0.0013, 2);
    return [...c.made.values()].map((b) => this.skinned(b, like, who, 'glasses'));
  }
  private wear(man: Outfit, woman: Outfit) {
    this.worn = { man, woman };
    for (const who of ['man', 'woman'] as const) {
      const on = this.worn[who] === 'kurdish';
      if (on && !this.made[who]) this.made[who] = this.cut(who);
      for (const m of this.made[who] ?? []) m.visible = on;
      for (const m of this.own[who]) m.visible = !on;
      // The sweater's folds are cut in facets; woven cloth falls softly.
      for (const a of this.arms) if (a.who === who) a.mesh.geometry = on ? (a.soft ??= soft(a.was)) : a.was;
      if (on) {
        const { color } = this.fabric[who]!;
        this.paint(who, 'cloth').color.copy(color);
        this.paint(who, 'deep').color.copy(color).multiplyScalar(0.29);
      }
    }
  }
  private geometry(b: Batch) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.at, 3));
    g.setIndex(b.index);
    g.computeVertexNormals();
    return g;
  }
  /** On that one's skeleton. */
  private skinned(b: Batch, like: T.SkinnedMesh, who: Who, name: string) {
    const g = this.geometry(b);
    const two = b.holds.map((h) => (typeof h === 'number' ? ([h, 0, 0, 0, 0] as const) : h));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(two.flatMap((h) => [h[0], h[1], h[3] ?? 0, 0]), 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(two.flatMap((h) => [1 - h[2] - (h[4] ?? 0), h[2], h[4] ?? 0, 0]), 4));
    const m = new T.SkinnedMesh(g, this.paint(who, b.paint));
    m.name = `Kurdish ${name} ${b.paint}`;
    m.frustumCulled = false;
    m.bind(like.skeleton, like.bindMatrix);
    rigOf(like).add(m);
    return m;
  }
  private cut(who: Who): T.Mesh[] {
    const like = this.skins[who]!;
    const x0 = who === 'woman' ? 0.264 : -0.264;
    const c = new Cutter(x0);
    if (who === 'man') suit(c);
    else gown(c);
    const out: T.Mesh[] = [];
    for (const b of c.made.values()) {
      if (b.part === 'sleeveL' || b.part === 'sleeveR') {
        const s = b.part === 'sleeveL' ? 1 : -1;
        let sleeve = this.sleeves.find((q) => q.node.name === b.part);
        if (!sleeve) {
          const bone = like.skeleton.bones[s === 1 ? 6 : 4]!;
          const node = new T.Group();
          node.name = b.part;
          const cuff = new T.Vector3(x0 + s * CUFF.x, CUFF.y, CUFF.z);
          sleeve = { arm: bone, node, at: cuff.clone().applyMatrix4(like.skeleton.boneInverses[s === 1 ? 6 : 4]!) };
          node.userData.cuff = cuff;
          node.position.copy(sleeve.at);
          bone.add(node);
          this.sleeves.push(sleeve);
        }
        const cuff = sleeve.node.userData.cuff as T.Vector3;
        const g = this.geometry(b);
        g.translate(-cuff.x, -cuff.y, -cuff.z);
        const m = new T.Mesh(g, this.paint(who, b.paint));
        m.frustumCulled = false;
        m.name = `Kurdish ${b.part} ${b.paint}`;
        sleeve.node.add(m);
        out.push(m);
        continue;
      }
      const m = this.skinned(b, like, who, b.part);
      out.push(m);
      if (b.part === 'skirt') this.skirt.push(m);
    }
    if (who === 'woman') {
      this.lap = this.seat(x0);
      rigOf(like).add(this.lap);
    }
    return out;
  }
  /** The skirt of the gown on her lap: along the thighs, over the knees and down to the floor. */
  private seat(x0: number) {
    const c = new Cutter(0);
    const lap = lapOf(x0);
    gownSkirt(c, lap);
    const all = new T.Group();
    all.name = 'Kurdish lap';
    for (const b of c.made.values()) {
      const m = new T.Mesh(this.geometry(b), this.paint('woman', b.paint));
      m.frustumCulled = false;
      m.name = `Kurdish lap ${b.paint}`;
      all.add(m);
    }
    return all;
  }
  /** After every pose: the sleeves hang down whatever the arm does; seated, the skirt lies on her lap. `seat`: 0 standing, 1 seated. */
  settle(seat: number) {
    const low = seat > 0.55;
    const on = this.worn.woman === 'kurdish';
    for (const m of this.skirt) m.visible = on && !low;
    if (this.lap) this.lap.visible = on && low;
    if (!on || !this.sleeves.length) return;
    const rig = rigOf(this.skins.woman!);
    rig.updateWorldMatrix(true, true);
    const upright = rig.getWorldQuaternion(new T.Quaternion());
    for (const { arm, node } of this.sleeves) {
      // On the lap they are gathered up.
      node.scale.setScalar(1).setY(1 - 0.55 * smooth(seat));
      node.quaternion.copy(arm.getWorldQuaternion(new T.Quaternion()).invert().multiply(upright));
    }
  }
  dispose() {
    for (const list of Object.values(this.made)) for (const m of list) m.geometry.dispose();
    for (const m of Object.values(this.specs).flat()) m.geometry.dispose();
    for (const a of this.arms) a.soft?.dispose();
    this.lap?.traverse((o) => (o as T.Mesh).geometry?.dispose());
    for (const m of this.paints.values()) m.dispose();
  }
}

/** The middle of the skirt on her lap: how far down its length, how high, how far forward, half its width and half its depth. */
const LAP = [[0, 0.765, 0.004, 0.102, 0.094], [0.12, 0.66, 0.008, 0.148, 0.118], [0.22, 0.6, 0.075, 0.172, 0.104], [0.42, 0.588, 0.25, 0.182, 0.1], [0.6, 0.566, 0.425, 0.19, 0.102], [0.73, 0.475, 0.515, 0.2, 0.115], [0.87, 0.31, 0.528, 0.218, 0.168], [1, 0.128, 0.53, 0.235, 0.19]] as const;
/** A place of the standing skirt, on her lap: down its length along the thighs, round the knees, down the shins. */
function lapOf(x0: number) {
  return (x: number, y: number, z: number): Point => {
    const s = clamp((1.157 - y) / 1.029);
    const [, up, on, w, r] = along(LAP, s) as [number, number, number, number, number];
    const [a, b] = [along(LAP, max(0, s - 0.02)), along(LAP, min(1, s + 0.02))];
    const way = new T.Vector2(b[2]! - a[2]!, b[1]! - a[1]!).normalize();
    const [, w0, r0, z0] = along(SKIRT, y) as [number, number, number, number];
    // Behind the knees there is no room for all of it.
    const across = ((z - z0) / r0) * r * (z < z0 ? 1 - 0.45 * smooth(1 - abs(s - 0.68) / 0.2) : 1);
    return [x0 + (x / w0) * w, up + across * way.x, on - across * way.y];
  };
}
