/**
 * Free walking in a room: the guest leads the couple with the joystick, the arrow keys or a finger on the view. The floor
 * they can stand on is read from the room's own model, so nothing is walked through; their feet move with the distance
 * they really walk; the visit's button (keyboard, screen readers) takes them to the next place by itself.
 */
import * as T from 'three';
import type { DanceKey } from './data';

type Point = readonly [number, number];
type Shot = { from: readonly [number, number, number]; to: readonly [number, number, number]; fov: number; width: number;
  /** On a tall screen, whose words are above: how much higher to look, and how far towards the couple (0 to 1). */
  tall?: readonly [number, number];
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
  /** A raised round floor. */
  ground?: { at: Point; r: number; y: number };
  /** Small things of the model put aside, so that two can walk by. */
  aside?: { part: string; where: (x: number, y: number, z: number) => boolean; to: (p: T.Vector3) => void }[];
  /** Parts of the model that stand elsewhere: turned round a point of the floor, then moved. */
  stand?: { parts: string[]; from: Point; at: Point; turn: number }[];
};

const door: Spot = { at: [0, -4.2], face: [0, -9], mark: 'ring', near: 0.5 };
const enter = (height: number, width = 3.99): Shot => ({ from: [0.017, 1.919, 4.49], to: [-0.13, height - 0.24, -0.971], fov: 44, width });
const ring = (x: number, z: number, faceX: number, faceZ: number, near = 0.45): Spot => ({ at: [x, z], face: [faceX, faceZ], mark: 'ring', near });
const stampAt = (x: number, z: number): Spot => ({ at: [x, z], mark: 'stamp', near: 0.6 });
/** The two vases by the gate, a little nearer to the walls. */
const vases = (by: number) => ({
  part: 'Shell',
  where: (x: number, y: number, z: number) => Math.abs(x) > 2.48 && Math.abs(x) < 3.14 && y > -0.001 && y < 1.32 && z > -2.6 && z < -1.96,
  to: (p: T.Vector3) => void (p.x += Math.sign(p.x) * by),
});

/** How each room is walked. */
export const WALKS: Record<number, WalkPlan> = {
  1: {
    start: [-0.4, 1.5],
    opening: enter(1.6),
    spots: { exhibit: ring(0, 0.35, 0.3, 9), stamp: stampAt(1.4, -2.85), door },
    views: { exhibit: { from: [0.75, 1.3, 3.1], to: [0, 1.05, 0.2], fov: 35, width: 1.9 } },
    aside: [
      // The planters by the walls, and the fountain a size smaller.
      { part: 'Exhibit', where: (x, _, z) => Math.hypot(x, z + 1.73) > 1.5, to: (p) => void ((p.x += Math.sign(p.x) * 1), (p.z -= 1)) },
      { part: 'Exhibit', where: (x, _, z) => Math.hypot(x, z + 1.73) <= 1.5, to: (p) => void p.set(p.x * 0.8, p.y * 0.8, -1.73 + (p.z + 1.73) * 0.8) },
      vases(0.3),
    ],
  },
  2: {
    start: [-0.4, 1.5],
    opening: enter(1.91),
    spots: { exhibit: ring(0.35, 0.85, 0.1, -2), stamp: stampAt(1.1, -3.1), door },
    views: { exhibit: { from: [-0.75, 1.75, 3.1], to: [0, 1.75, -2], fov: 40, width: 3.7 } },
    aside: [vases(0.3), { part: 'Exhibit', where: (x, y) => Math.abs(x) > 1.45 && y > 1.7, to: (p) => void (p.y += 0.12) }],
  },
  3: {
    start: [-0.4, 1.5],
    opening: enter(1.699),
    spots: { exhibit: ring(0.45, 0.95, 0, -1), stamp: stampAt(2.1, -1.5), door },
    views: { exhibit: { from: [-1.15, 1.7, 3.3], to: [0.1, 1.45, -0.7], fov: 42, width: 3.6 } },
  },
  4: {
    start: [-0.55, 0.95],
    opening: { from: [0.017, 1.919, 4.49], to: [-0.13, 1.453, -0.971], fov: 44, width: 5.55 },
    spots: { exhibit: ring(0.95, 0.75, 0.1, -0.6), stamp: stampAt(1.75, -3.15), door },
    views: { exhibit: { from: [-0.7, 1.55, 3.2], to: [0.35, 1, -0.1], fov: 40, width: 3.1 } },
  },
  5: {
    start: [-0.4, 1.5],
    opening: enter(1.62),
    spots: { exhibit: ring(0.1, 0.65, 0, -1), stamp: stampAt(0.9, -2.9), door },
    views: { exhibit: { from: [-1.1, 1.75, 3.6], to: [0.05, 1.5, -1], fov: 44, width: 4.7 } },
  },
  6: {
    start: [-0.4, 1.5],
    opening: enter(1.64),
    spots: { exhibit: ring(0.55, 0.45, 0, -1), stamp: stampAt(-1.7, -2.4), door },
    views: { exhibit: { from: [-0.9, 1.6, 2.6], to: [0.1, 1.45, -0.8], fov: 40, width: 3.2 } },
  },
  7: {
    start: [-0.4, 1.5],
    opening: enter(1.87),
    spots: { exhibit: ring(0, -1, 0.3, 9), stamp: stampAt(1.8, -2.8), door },
    views: { exhibit: { from: [0.7, 1.6, 2.7], to: [0, 1.55, -1], fov: 42, width: 2.9 } },
  },
  8: {
    start: [-0.4, 1.5],
    opening: enter(1.152 + 0.3),
    spots: { exhibit: ring(0.35, 0.45, 0, -1), stamp: stampAt(1.7, -2.3), door },
    views: { exhibit: { from: [-0.95, 1.9, 2.3], to: [0, 1.25, -0.9], fov: 40, width: 3 } },
  },
  9: {
    start: [-0.4, 1.7],
    opening: enter(1.62, 4.68),
    spots: {
      dream1: ring(-1.75, 0.5, -3.2, 0.45),
      dream2: ring(0, -0.05, 0, -1.4),
      dream3: ring(1.75, 0.5, 3.2, 0.45),
      stamp: stampAt(1.2, -2.7),
      door,
    },
    views: {
      dream1: { from: [-0.35, 1.8, 2.5], to: [-2.75, 1.5, 0.3], fov: 40, width: 2.8 },
      dream2: { from: [-1.05, 1.75, 2], to: [0, 1.6, -1.1], fov: 40, width: 1.9 },
      dream3: { from: [0.35, 1.8, 2.5], to: [2.75, 1.5, 0.3], fov: 40, width: 2.2 },
    },
    // A dream on each side wall, one ahead: each is a place to walk to.
    stand: [
      { parts: ['Dream1', 'Cover1'], from: [-1.365, -1.4], at: [-3.1, 0.45], turn: Math.PI / 2 },
      { parts: ['Dream3', 'Cover3'], from: [1.365, -1.4], at: [3.1, 0.45], turn: -Math.PI / 2 },
    ],
  },
  10: {
    start: [-0.4, 1.5],
    opening: enter(2.13),
    spots: { exhibit: ring(0.3, 0.7, 0, -3), star: ring(-1.3, 0.3, 0, -2), stamp: stampAt(1.6, -2.7), door },
    views: {
      exhibit: { from: [-0.8, 1.5, 3.1], to: [0, 1.95, -1.5], fov: 44, width: 3.8 },
      star: { from: [-1.7, 1.7, 3.6], to: [-0.2, 2, -1.5], fov: 46, width: 3.8, tall: [0.2, 0] },
    },
    // The lowest ring hung over their heads.
    aside: [{ part: 'Exhibit', where: (x, y, z) => y > 1.7 && y < 1.9 && Math.hypot(x, z + 1) > 2.6, to: (p) => void (p.y += 0.27) }],
  },
  11: {
    start: [-0.4, 1.95],
    opening: enter(1.63),
    spots: { exhibit: ring(0.3, 1, 0, -1), hug: ring(0, -1.2, 0.3, 9), stamp: stampAt(0.2, -2.9), door },
    views: {
      exhibit: { from: [-0.6, 1.7, 4.3], to: [0, 1.75, -1], fov: 42, width: 3.8 },
      hug: { from: [0.5, 1.45, 2.3], to: [0, 1.5, -1.2], fov: 38, width: 2.75, tall: [0.4, 0] },
    },
  },
  12: {
    start: [-0.4, 1.7],
    opening: enter(1.6),
    spots: { exhibit: ring(0, -0.6, 0.2, 9, 0.35), stamp: stampAt(1.3, -2.9), door },
    views: { exhibit: { from: [0.3, 2.1, 3.9], to: [0, 1, -0.9], fov: 40, width: 3.4 } },
    ground: { at: [0, -1], r: 2.36, y: 0.062 },
  },
  13: {
    start: [-0.4, 1.5],
    opening: enter(1.334 + 0.2),
    spots: { exhibit: ring(0.5, 0.4, 0, -1), stamp: stampAt(1.2, -2.8), door },
    views: { exhibit: { from: [-0.75, 1.65, 1.9], to: [0.05, 1.15, -0.9], fov: 40, width: 3, tall: [0.75, 0.3] } },
    aside: [vases(0.35), { part: 'Exhibit', where: () => true, to: (p) => void (p.x *= 0.9) }],
  },
  14: {
    start: [0, 1.3],
    opening: { from: [0.3, 1.8, 4.65], to: [0, 1.3, -1], fov: 44, width: 2.6 },
    spots: { exhibit: ring(0, -0.35, 0, 9) },
    views: { exhibit: { from: [0.35, 1.4, 3.2], to: [0, 1.15, -0.35], fov: 34, width: 1.95 } },
  },
};

/** The turn and speed of each dance's steps: once round (or round and back) in a little over five seconds. */
const DANCES: Record<DanceKey, { pace: number; turn: number; back: boolean }> = {
  govend: { pace: 0.8, turn: 1.2, back: false },
  chobi: { pace: 0.7, turn: 2.4, back: true },
  waltz: { pace: 0.42, turn: 1.2, back: false },
};
export const DANCE_SECONDS = 5.24;

/** Readies a room's model for walking (`aside`, `stand`). */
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
  for (const { parts, from, at, turn } of plan.stand ?? [])
    for (const tag of parts) {
      const o = part(tag);
      if (!o) continue;
      o.rotation.y = turn;
      p.set(from[0], 0, from[1]).applyAxisAngle(new T.Vector3(0, 1, 0), turn);
      o.position.set(at[0] - p.x, 0, at[1] - p.z);
    }
}

const CELL = 0.1;
const HALF_X = 3.8;
const HALF_Z = 5.4;
const COLS = Math.round((2 * HALF_X) / CELL);
const ROWS = Math.round((2 * HALF_Z) / CELL);
/** Half of the couple's width, hand in hand. */
const GIRTH = 0.47;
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

/** The cells any shape of the room reaches into between two heights. */
function footprint(root: T.Object3D, low: number, high: number) {
  const grid = new Uint8Array(COLS * ROWS);
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()] as const;
  root.updateWorldMatrix(true, true);
  const read = (o: T.Object3D) => {
    // Light, signs and the marks on the way are walked through; what is hidden isn't there.
    if (!o.visible || o.userData.air || /_Door[LR]$/.test(o.name)) return;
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
  private goal: { spot: Spot; arrive: () => boolean; armed: boolean; there: boolean } | null = null;
  private yaw = 0;
  private height = 1.95;
  private shot: Shot | null;
  private eye = new T.Vector3();
  private aimAt = new T.Vector3();
  private lens = { fov: 44, width: 4 };
  private settled = false;
  private mark = new T.Group();
  private ring: T.Mesh;
  private gem: T.Mesh;
  private stamp: T.Mesh;
  /** On the floor by them, pointing the way to the next place. */
  private arrow: T.Mesh;
  private wayOn = { at: -1, turn: 0 };
  private left: { x: number; z: number; tell: (here: boolean) => void; away: boolean; since: number } | null = null;
  private dancing: { pace: number; turn: number; back: boolean; left: number } | null = null;

  constructor(
    private room: T.Object3D,
    private pair: T.Object3D,
    private plan: WalkPlan,
    stamp: HTMLCanvasElement,
  ) {
    this.reread();
    [this.x, this.z] = plan.start;
    this.shot = plan.opening;
    this.eye.set(...plan.opening.from);
    this.aimAt.set(...plan.opening.to);
    this.lens = { fov: plan.opening.fov, width: plan.opening.width };
    const gold = (opacity: number) => new T.MeshBasicMaterial({ color: '#ffd277', transparent: true, opacity, side: T.DoubleSide, toneMapped: false, depthWrite: false });
    this.ring = new T.Mesh(new T.RingGeometry(0.33, 0.4, 48), gold(0.9));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.05;
    this.gem = new T.Mesh(new T.OctahedronGeometry(0.075), gold(1));
    const map = new T.CanvasTexture(stamp);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.NearestFilter;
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
    this.closed = widen(footprint(this.room, 0.12, 1.85), GIRTH);
    this.high = widen(footprint(this.room, 1, 2.7), 0.2);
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
  view(name: string) {
    this.shot = this.plan.views[name] ?? this.shot;
    this.settled = false;
  }

  /** The next place to go; `arrive` answers whether the visit could take it (else it is asked again). */
  aim(name: string | null, arrive: () => boolean = () => true) {
    const spot = name ? this.plan.spots[name] : undefined;
    this.route = [];
    this.goal = spot ? { spot, arrive, armed: !this.near(spot), there: false } : null;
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

  /** Tells when they walk on from where they are now, and when they come back. */
  stay(tell: ((here: boolean) => void) | null) {
    this.left = tell && { x: this.x, z: this.z, tell, away: false, since: 0 };
  }
  /** They dance where they are: every step a real one, round and back to where they began. */
  dance(key: DanceKey) {
    this.dancing = { ...DANCES[key], left: DANCE_SECONDS };
    this.route = [];
    this.face = null;
    this.settled = false;
  }
  private floorAt(x: number, z: number) {
    const g = this.plan.ground;
    return g ? g.y * Math.max(0, Math.min(1, (g.r + 0.1 - Math.hypot(x - g.at[0], z - g.at[1])) / 0.2)) : 0;
  }

  private near(spot: Spot) {
    return Math.hypot(spot.at[0] - this.x, spot.at[1] - this.z) < (spot.near ?? 0.5);
  }
  private shut(x: number, z: number) {
    const k = cell(x, z);
    return k < 0 || Math.abs(x) > 3.2 || this.closed[k] === 1 || (!this.open && z < GATE);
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
    let bend = 0;
    if (this.stick.x || this.stick.y) {
      this.dancing = null;
      this.route = [];
      this.shot = null;
      this.face = null;
      const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)];
      dx = s * this.stick.y + c * this.stick.x;
      dz = c * this.stick.y - s * this.stick.x;
      push = Math.min(1, Math.hypot(dx, dz));
    } else if (this.dancing) {
      const d = this.dancing;
      bend = (d.back && d.left < DANCE_SECONDS / 2 ? -d.turn : d.turn) * dt;
      push = d.pace;
      if ((d.left -= dt) <= 0) {
        this.dancing = null;
        // And a look back at the guest.
        this.face = [this.x + 0.3, 9];
      }
    } else if (this.route.length) {
      const next = this.route[0]!;
      dx = next[0] - this.x;
      dz = next[1] - this.z;
      const left = Math.hypot(dx, dz);
      push = this.route.length > 1 ? 1 : Math.min(1, 0.3 + left * 1.6);
      if (left < (this.route.length > 1 ? 0.18 : 0.06)) this.route.shift();
    }
    const going = push > 0;
    const facing = bend ? this.heading : going ? Math.atan2(dx, dz) : this.face ? Math.atan2(this.face[0] - this.x, this.face[1] - this.z) : this.heading;
    const off = wrap(facing - this.heading);
    const turn = bend || towards(0, off, dt * Math.min(4.2, 0.6 + Math.abs(off) * 5));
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
    if (going && !bend && !this.shot) {
      const behind = wrap(this.heading + Math.PI - this.yaw);
      this.yaw = wrap(this.yaw + Math.sin(behind) * dt * (this.stick.x || this.stick.y ? 0.85 : 1.5));
    }

    const goal = this.goal;
    if (goal) {
      const near = this.near(goal.spot);
      if (!near) goal.armed = true;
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
      if (!left.away && far > 0.6 && left.since > 2.5 && !this.dancing) left.tell(!(left.away = true));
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
    const s = this.shot;
    const from = new T.Vector3();
    const to = new T.Vector3();
    if (s) {
      from.set(...s.from);
      to.set(...s.to);
      if (tall && s !== this.plan.opening) {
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
        const k = cell(x, z);
        if (k < 0 || this.high[k] || Math.abs(x) > 3.35 || z > 4.7 || z < -4.5) break;
      }
      from.set(this.x + a * far, this.height, this.z + b * far);
      to.set(this.x - a * 0.5, 1.22, this.z - b * 0.5);
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * (s ? 3.2 : 5));
    const rest = this.eye.distanceTo(from) + this.aimAt.distanceTo(to);
    this.eye.lerp(from, k);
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
    // Where they already are (its words are on the screen): nothing to find.
    this.mark.visible = Boolean(at) && (!goal || goal.armed || !this.near(goal.spot));
    if (!at) return;
    this.stamp.visible = goal?.spot.mark === 'stamp';
    this.gem.visible = !this.stamp.visible;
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
    this.arrow.position.set(x, 0.06 + this.floorAt(x, z), z);
    this.arrow.rotation.set(-Math.PI / 2, turn + Math.PI, 0);
  }
}
