/**
 * Free walking in a room: the guest leads the couple with the joystick, the arrow keys or a finger on the view. The floor
 * they can stand on is read from the room's own model, so nothing is walked through; their feet move with the distance
 * they really walk; the button by the museum takes them to the next place by itself.
 */
import * as T from 'three';

type Point = readonly [number, number];
type Shot = { from: readonly [number, number, number]; to: readonly [number, number, number]; fov: number; width: number };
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
  spots: Record<string, Spot>;
  views: Record<string, Shot>;
};

/** The rooms that are walked freely; the others are walked for the guest, a tap at a time. */
export const WALKS: Partial<Record<number, WalkPlan>> = {
  4: {
    start: [-0.55, 0.95],
    opening: { from: [0.017, 1.919, 4.49], to: [-0.13, 1.453, -0.971], fov: 44, width: 5.55 },
    spots: {
      footprints: { at: [0.95, 0.75], face: [0.1, -0.6], mark: 'ring', near: 0.45 },
      stamp: { at: [1.75, -3.15], mark: 'stamp', near: 0.6 },
      door: { at: [0, -4.2], face: [0, -9], mark: 'ring', near: 0.5 },
    },
    views: { plate: { from: [-0.7, 1.55, 3.2], to: [0.35, 1, -0.1], fov: 40, width: 3.1 } },
  },
};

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
  root.traverse((o) => {
    const mesh = o as T.Mesh;
    if (!mesh.isMesh || /_Door[LR]/.test(`${o.name}${o.parent?.name ?? ''}`)) return;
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
  });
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
  private closed: Uint8Array;
  private high: Uint8Array;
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
  private left: { x: number; z: number; gone: () => void } | null = null;

  constructor(
    room: T.Object3D,
    private pair: T.Object3D,
    private plan: WalkPlan,
    stamp: HTMLCanvasElement,
  ) {
    this.closed = widen(footprint(room, 0.12, 1.85), GIRTH);
    this.high = widen(footprint(room, 1, 2.7), 0.2);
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
    room.add(this.arrow);
    this.mark.add(this.ring, this.gem, this.stamp);
    this.mark.visible = false;
    // Part of the room: it leaves with it.
    room.add(this.mark);
  }

  get lively() {
    return !this.settled || this.mark.visible;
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
    this.shot = this.plan.views[name] ?? null;
    this.settled = false;
  }

  /** The next place to go; `arrive` answers whether the visit could take it (else it is asked again). */
  aim(name: string | null, arrive: () => boolean = () => true) {
    const spot = name ? this.plan.spots[name] : undefined;
    this.route = [];
    this.goal = spot ? { spot, arrive, armed: !this.near(spot), there: false } : null;
    this.mark.visible = Boolean(spot);
    this.settled = false;
    if (!spot) return;
    this.mark.position.set(spot.at[0], 0, spot.at[1]);
    this.stamp.visible = spot.mark === 'stamp';
    this.gem.visible = !this.stamp.visible;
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

  /** Tells once that they walked on from where they are now. */
  stay(gone: () => void) {
    this.left = { x: this.x, z: this.z, gone };
  }

  private near(spot: Spot) {
    return Math.hypot(spot.at[0] - this.x, spot.at[1] - this.z) < (spot.near ?? 0.5);
  }
  private shut(x: number, z: number) {
    const k = cell(x, z);
    return k < 0 || this.closed[k] === 1 || (!this.open && z < GATE);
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
    if (left && Math.hypot(left.x - this.x, left.z - this.z) > 0.45) {
      this.left = null;
      left.gone();
    }
    if (reduced) {
      this.gait = 0;
      if (this.face) this.heading = Math.atan2(this.face[0] - this.x, this.face[1] - this.z);
    }
    this.pair.position.set(this.x, 0.024 + (1 - this.gait) * STAND_LIFT, this.z);
    this.pair.rotation.set(0, this.heading, 0);
    this.settled = !going && this.speed === 0 && this.gait === 0 && Math.abs(off) < 0.01;
    return { time: this.walked / STRIDE, gait: this.gait };
  }

  /** The camera behind them (or a set view), eased. */
  frame(dt: number, reduced: boolean, t: number, look: (x: number, y: number, z: number, lx: number, ly: number, lz: number, f: number, width: number) => void) {
    const s = this.shot;
    const from = new T.Vector3();
    const to = new T.Vector3();
    if (s) {
      from.set(...s.from);
      to.set(...s.to);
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

  private point(t: number, beat: number) {
    const spot = this.goal?.spot;
    const far = spot ? Math.hypot(spot.at[0] - this.x, spot.at[1] - this.z) : 0;
    this.arrow.visible = Boolean(spot) && far > 1.2;
    // Where they already are (its words are on the screen): nothing to find.
    this.mark.visible = Boolean(spot) && (this.goal!.armed || !this.near(spot!));
    if (!spot || !this.arrow.visible) return;
    if (Math.abs(t - this.wayOn.at) > 0.3) {
      const next = this.way(spot.at)[0] ?? spot.at;
      this.wayOn = { at: t, turn: Math.atan2(next[0] - this.x, next[1] - this.z) };
    }
    const now = this.arrow.rotation.y - Math.PI;
    const turn = now + wrap(this.wayOn.turn - now) * 0.15;
    const reach = 0.92 + beat * 0.04;
    this.arrow.position.set(this.x + Math.sin(turn) * reach, 0.06, this.z + Math.cos(turn) * reach);
    this.arrow.rotation.set(-Math.PI / 2, turn + Math.PI, 0);
  }
}
