/**
 * A café tour's waiter (owner, 2026-11-23; rebuilt 2026-11-24 with the character and NPC interaction skills): a person
 * of the model named `CLEANER` (skeleton as in character.ts) who goes round the place wiping the tables: his round is
 * the points `CLEANER_stop_<n>` (in order, looping; each faces the way he faces there, its extras' `wipe` the seconds he
 * wipes the table there, 0 to walk on). Wiping, his hand (the cloth under it) is on the table's top, found by looking
 * down at it, and goes round in circles; the other hand rests on the edge. He waits for a visitor in his way.
 *
 * A seated visitor can call him: he walks to them along the café's walkways (`NAV_<n>`, extras `links`), takes the
 * order, goes to the counter (`NAV_0`, then up to it), takes the order from the barista hand to hand, carries it back
 * upright, steps up to the visitor and holds it out until their hand has it; then back to his round.
 */
import * as THREE from 'three';
import { Character } from './character';
import { Actor, CONTACT, HOLD, type Kind, type Pay, type Step } from './interaction';

/** Where the waiter stands by a seat, and the walkway point he comes from. */
export type SeatSpot = { stand: THREE.Vector3; seat: THREE.Vector3; nav: number };
type Stop = { at: THREE.Vector3; yaw: number; wipe: number };
/** The height of what is under a point (a table's top), looking down from `from`; null if nothing. */
export type SurfaceAt = (x: number, z: number, from: number) => number | null;

/** His pace (m/s): going round, and serving (a brisk walk, as waiters do). */
const WALK = 1.1;
const HURRY = 1.3;

export class Cleaner {
  private a: Actor;
  private stops: Stop[];
  private next = 1;
  private nav: { at: THREE.Vector3; links: number[] }[];
  private serving = false;
  private surface: SurfaceAt;
  private viewer = new THREE.Vector3();
  private wiping = false;

  static find(scene: THREE.Object3D, surface: SurfaceAt): Cleaner | null {
    const ch = Character.find(scene, 'CLEANER');
    if (!ch) return null;
    const stops: { n: number; s: Stop }[] = [];
    const nav: { n: number; at: THREE.Vector3; links: number[] }[] = [];
    scene.traverse((o) => {
      let m = /^CLEANER_stop_(\d+)/.exec(o.name);
      if (m) {
        const at = o.getWorldPosition(new THREE.Vector3());
        const f = new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld);
        stops.push({ n: Number(m[1]), s: { at, yaw: Math.atan2(f.x, f.z), wipe: Number((o.userData as { wipe?: number }).wipe) || 0 } });
      }
      m = /^NAV_(\d+)/.exec(o.name);
      if (m) {
        const links = (o.userData as { links?: unknown }).links;
        nav.push({ n: Number(m[1]), at: o.getWorldPosition(new THREE.Vector3()), links: Array.isArray(links) ? links.map(Number) : [] });
      }
    });
    if (stops.length < 2) return null;
    const list: { at: THREE.Vector3; links: number[] }[] = [];
    for (const p of nav) list[p.n] = { at: p.at, links: p.links };
    return new Cleaner(
      ch,
      stops.sort((x, y) => x.n - y.n).map((x) => x.s),
      list,
      surface,
    );
  }

  private constructor(ch: Character, stops: Stop[], nav: { at: THREE.Vector3; links: number[] }[], surface: SurfaceAt) {
    this.a = new Actor(ch);
    this.stops = stops;
    this.nav = nav;
    this.surface = surface;
    // he begins at his first stop, wiping
    this.a.then(...this.wipe(stops[0]!));
  }

  /** His person (for the debug view). */
  get character() {
    return this.a.ch;
  }
  /** What he does and holds (for the debug view's measurements). */
  get actor() {
    return this.a;
  }

  canServe(spot: SeatSpot | null) {
    return !!spot && this.nav.length > 1 && !!this.nav[0] && !!this.nav[spot.nav];
  }
  get busy() {
    return this.serving;
  }

  // ---------- the round ----------

  /** Someone in his way: a visitor just ahead of him, close (he waits). */
  private blocked = () => {
    const p = this.a.position;
    const f = new THREE.Vector3(Math.sin(this.a.yaw), 0, Math.cos(this.a.yaw));
    const to = this.viewer.clone().sub(p).setY(0);
    return !this.serving && to.length() < 0.9 && to.dot(f) > 0;
  };

  private wipe(stop: Stop) {
    const a = this.a;
    const f = () => new THREE.Vector3(Math.sin(stop.yaw), 0, Math.cos(stop.yaw));
    let top: number | null = null;
    return [
      a.face(() => stop.yaw),
      {
        limit: stop.wipe,
        start: () => {
          // the table's top in front of him
          const p = stop.at.clone().addScaledVector(f(), 0.5);
          const t = this.surface(p.x, p.z, stop.at.y + 1.3);
          top = t !== null && t > stop.at.y + 0.25 && t < stop.at.y + 1.15 ? t : null;
          this.wiping = top !== null;
          if (top === null) return;
          // lower tables: he bends more, and bends his knees
          const h = top - stop.at.y;
          a.ch.lean = THREE.MathUtils.clamp((0.95 - h) * 1.1, 0.15, 0.75);
          a.ch.crouch = h < 0.55 ? 0.35 : 0;
          a.ch.look(stop.at.clone().addScaledVector(f(), 0.5).setY(top));
        },
        run: (_dt: number, t: number) => {
          if (top === null) return t > 1;
          const fwd = f();
          const side = new THREE.Vector3(fwd.z, 0, -fwd.x); // his left
          // the cloth goes round in circles on the top (the hand palm down, the socket under the palm)
          const c = stop.at.clone().addScaledVector(fwd, 0.45).addScaledVector(side, -0.08);
          c.addScaledVector(fwd, Math.sin(t * 5) * 0.07).addScaledVector(side, Math.cos(t * 5) * 0.09);
          c.y = top + 0.026 - 0.058; // the palm (with the cloth) on the top: the socket is 5.8 cm under the wrist
          a.ch.reach.R = { at: c, quat: palmDown('R', stop.yaw), weight: 1 };
          a.ch.hand.R = 'flat';
          // the other hand flat on the table near its edge
          const l = stop.at.clone().addScaledVector(fwd, 0.36).addScaledVector(side, 0.22);
          l.y = top + 0.014 - 0.058;
          a.ch.reach.L = { at: l, quat: palmDown('L', stop.yaw), weight: 0.9 };
          a.ch.hand.L = 'flat';
          return false;
        },
        end: () => {
          this.wiping = false;
          a.ch.reach.L = a.ch.reach.R = null;
          a.ch.hand.L = a.ch.hand.R = 'relaxed';
          a.ch.lean = 0;
          a.ch.crouch = 0;
          a.ch.look(null);
        },
      },
      { run: (_d: number, t: number) => t > 0.35 },
    ];
  }

  private roundOn() {
    if (this.serving || this.a.busy) return;
    // on through the stops he only passes (no stop at each), to the next table he wipes
    const path: THREE.Vector3[] = [];
    let stop: Stop;
    do {
      stop = this.stops[this.next]!;
      this.next = (this.next + 1) % this.stops.length;
      path.push(stop.at);
    } while (!stop.wipe && path.length < this.stops.length);
    this.a.then(...this.a.walkPath(() => path, WALK, this.blocked));
    if (stop.wipe) this.a.then(...this.wipe(stop));
  }

  // ---------- serving ----------

  /** The walkway points from the one nearest him to point `to` (the shortest way). */
  private route(to: number): THREE.Vector3[] {
    return shortestWay(this.nav, this.a.position, to);
  }

  /** Along the walkways to point `nav`, then on to `last`, in one walk (no stop at each point). */
  private goVia(nav: number, last: THREE.Vector3) {
    this.a.then(...this.a.walkPath(() => [...this.route(nav), last], HURRY));
  }

  /** A seated visitor calls him: he comes to stand by their seat, facing them (`arrived`). */
  summon(spot: SeatSpot, arrived: () => void) {
    this.serving = true;
    this.a.clear();
    this.a.ch.reach.L = this.a.ch.reach.R = null;
    this.a.ch.lean = this.a.ch.crouch = 0;
    this.goVia(spot.nav, spot.stand);
    this.a.then(this.a.face(() => yawTo(spot.stand, spot.seat)), { run: () => (arrived(), true) });
  }

  /** He takes the order: a nod (the head down and up), then `then()`. */
  nod(then: () => void) {
    const head = this.a.ch;
    this.a.then({
      limit: 1.1,
      run: (_d, t) => {
        head.look(this.viewer.clone().add(new THREE.Vector3(0, -0.35 * Math.sin(Math.min(1, t / 0.9) * Math.PI), 0)));
        head.smile = 1;
        return t > 1;
      },
      end: then,
    });
  }

  /** Off to the counter for the order: up to the counter's front, facing the barista; then `there()`. */
  fetch(there: () => void) {
    const n0 = this.nav[0]!.at;
    // up to the counter's front edge (from the walkway point, toward the barista's side)
    const up = n0.clone().add(new THREE.Vector3(-0.06, 0, 0.42));
    this.goVia(0, up);
    this.a.then(this.a.face(() => 0), { run: () => (there(), true) });
  }

  /** Where his hand meets an order handed to him over the counter: half way between him and the giver, chest-high. */
  meetAtCounter(giver?: THREE.Vector3) {
    const p = this.a.position;
    if (!giver) return p.clone().add(new THREE.Vector3(0.04, 1.16, 0.5));
    return p.clone().lerp(giver, 0.5).setY(p.y + 1.16);
  }

  /** Takes an order waiting on the counter in front of him (his hand reaches it, then it is held). */
  pick(prop: THREE.Object3D, kind: Kind) {
    this.a.then(...this.a.take('R', prop, kind, 0.25));
  }

  /** His hand taking an order held out to him at `at` (called each frame): true once it is in his hand. */
  receive(prop: THREE.Object3D, kind: Kind, at: THREE.Vector3) {
    this.a.ch.reach.R = { at, quat: this.a.holdQuat('R', kind), socket: HOLD[kind].socket, weight: 1 };
    this.a.ch.lean = this.a.leanFor('R', at);
    this.a.ch.hand.R = 'relaxed';
    // (the fitted grips: his hand shaped for it as it comes, and turned all the way before it closes)
    this.a.aim.R = { prop, kind };
    if (!this.a.ch.touches('R', at, CONTACT * 1.6, HOLD[kind].socket)) return false;
    if (this.a.ch.fit.R && this.a.ch.reachWeight('R') < 0.97) return false;
    this.a.aim.R = null;
    this.a.held.R = this.a.heldAs('R', prop, kind);
    this.a.ch.reach.R = null;
    this.a.ch.lean = 0;
    return true;
  }

  /**
   * Brings the order to the seat: he steps up close to the visitor and holds it out to where their hand will meet it
   * (`meet()`); `taken(prop, at)` is their hand taking it. Not taken (they left), it goes on their table (`spot`).
   */
  bring(spot: SeatSpot, meet: () => THREE.Vector3 | null, taken: (prop: THREE.Object3D, at: THREE.Vector3) => boolean, table: () => THREE.Vector3, done: (prop: THREE.Object3D | null) => void, pay?: Pay) {
    // closer than where he took the order: about 0.65 m from the seat, on the same side
    const dir = spot.stand.clone().sub(spot.seat).setY(0).normalize();
    const close = spot.seat.clone().setY(spot.stand.y).addScaledVector(dir, 0.65);
    this.goVia(spot.nav, spot.stand);
    this.a.then(...this.a.walkTo(() => close, 0.7), this.a.face(() => yawTo(close, spot.seat)));
    let given: THREE.Object3D | null = null;
    this.a.then(
      ...this.a.handOver(
        'R',
        meet,
        (prop, at) => {
          const ok = taken(prop, at);
          if (ok) given = prop;
          return ok;
        },
        table,
        (prop) => {
          given = null;
          done(prop);
        },
        8,
        pay,
      ),
      // the money in his pocket (the hand to the front pocket of his trousers; there it is gone)
      ...Actor.onlyIf(() => this.a.held.L?.kind === 'cash', this.a.putAway('L', () => this.pocket(), (cash) => cash.removeFromParent())),
      ...this.a.walkTo(() => spot.stand, 0.8),
      {
        run: () => {
          if (given) done(null);
          this.resume();
          return true;
        },
      },
    );
  }

  /** Back to his round (along the walkways to the next table). */
  resume() {
    this.serving = false;
    this.a.clear();
    this.a.ch.reach.L = this.a.ch.reach.R = null;
    const stop = this.stops[this.next]!;
    let near = 0;
    this.nav.forEach((p, i) => {
      if (p && p.at.distanceTo(stop.at) < this.nav[near]!.at.distanceTo(stop.at)) near = i;
    });
    this.a.then(...this.a.walkPath(() => this.route(near), WALK));
  }

  /** His left front trouser pocket (world). */
  private pocket() {
    return this.a.ch.root.localToWorld(new THREE.Vector3(0.17, 0.93, 0.1));
  }

  /** The world position of his face (a seated visitor looks up at him). */
  facePosition() {
    return this.a.ch.bone('head').getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.1, 0));
  }

  // ---------- talking, and the boss's visit (owner, 2026-12-15) ----------

  /** In a scene: nobody else moves him, and he looks where it says. */
  private inScene = false;
  /** Where he looks in a scene (null: at the visitor). */
  private sceneLook: THREE.Vector3 | null = null;

  /** Where he stands and the way he faces. */
  get standing() {
    return { at: this.a.position, yaw: this.a.yaw };
  }
  /** The point on his jaw a fist meets (world). */
  jaw() {
    const head = this.a.ch.bone('head').getWorldPosition(new THREE.Vector3());
    return head.add(new THREE.Vector3(Math.sin(this.a.yaw) * 0.09, 0.03, Math.cos(this.a.yaw) * 0.09));
  }
  /** Whether he is free to be talked to (not serving anyone). */
  get free() {
    return !this.serving && !this.a.held.L && !this.a.held.R;
  }

  /** A visitor talks to him: he comes to `stand` (along the walkways when it is far) and faces `face`; then `arrived()`. */
  comeTo(stand: THREE.Vector3, face: THREE.Vector3, arrived: () => void) {
    this.serving = true;
    this.a.clear();
    this.a.ch.reach.L = this.a.ch.reach.R = null;
    this.a.ch.lean = this.a.ch.crouch = 0;
    const here = this.a.position;
    if (Math.hypot(here.x - stand.x, here.z - stand.z) > 2.5) {
      let near = 0;
      this.nav.forEach((p, i) => {
        if (p && p.at.distanceTo(stand) < (this.nav[near]?.at.distanceTo(stand) ?? Infinity)) near = i;
      });
      this.goVia(near, stand);
    } else this.a.then(...this.a.walkTo(() => stand, WALK));
    this.a.then(this.a.face(() => yawTo(stand, face)), { run: () => (arrived(), true) });
  }

  /** Walks `way` (to a clear spot for the scene, round the visitor if need be), then faces `toward`; then `there()`. */
  stepTo(way: THREE.Vector3[], toward: () => THREE.Vector3, there: () => void) {
    this.inScene = true;
    this.a.clear();
    this.a.then(...this.a.walkPath(() => way, 0.9), this.a.face(() => yawTo(this.a.position, toward())), { run: () => (there(), true) });
  }

  /** He turns to face a point (the boss coming), looking at it. */
  watch(at: () => THREE.Vector3) {
    this.inScene = true;
    this.a.clear();
    this.sceneLook = at();
    this.a.then({
      limit: 30,
      run: (dt) => {
        const p = at();
        this.sceneLook = p.clone().setY(p.y + 1.5);
        const want = yawTo(this.a.position, p);
        let d = (want - this.a.yaw) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        const turn = THREE.MathUtils.clamp(d, -2.5 * dt, 2.5 * dt);
        this.a.yaw += turn;
        this.a.ch.turnSteps(turn);
        return false;
      },
    });
  }

  /**
   * Knocked down by the boss (`blow`): a punch throws him on his back, a kick sweeps him off his feet; he gets up,
   * cries a little (`up()`: then he says his line), and goes back to work (`done()`). Where the fall carried his body,
   * he is moved to before getting up there (the clips move the body; the tour moves the person).
   */
  knockDown(blow: 'punch' | 'kick', events: { up: () => void; done: () => void }) {
    const ch = this.a.ch;
    const fall = blow === 'punch' ? 'fall' : 'sweep';
    this.inScene = true;
    this.a.clear();
    this.sceneLook = null;
    ch.reach.L = ch.reach.R = null;
    ch.look(null);
    /** Where a movement leaves the hips at its end, from where it found them (his own space, across the floor). */
    const carried = (name: string) => {
      const at = (t: number) => ch.sample(name, t, ['hips'])?.hips ?? new THREE.Vector3();
      return at(ch.duration(name)).sub(at(0)).setY(0);
    };
    /** Moves him by what the last movement carried his body, then plays the next from there. */
    const onTo = (last: string, next: string, fade: number, opts: { loop?: boolean } = {}) => {
      const d = carried(last);
      const world = d.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.a.yaw);
      this.a.setPos(this.a.position.add(world));
      ch.play(next, { fade, prevOffset: d.negate(), ...opts });
    };
    const until = (name: string): Step => ({ limit: ch.duration(name) + 1, run: () => !!ch.playing?.done || ch.playing?.name !== name });
    this.a.then(
      { run: () => (ch.play(fall, { fade: 0.08 }), true) },
      until(fall),
      // on the floor a moment
      { limit: 0.7, run: () => false },
      // on the floor he shifts into the start of getting up (both lie on the back, feet ahead), then gets up once
      { run: () => (onTo(fall, 'getup', 0.6), true) },
      until('getup'),
      { run: () => (onTo('getup', 'cry', 0.5, { loop: true }), true) },
      { limit: 3.6, run: () => false },
      { run: () => (ch.stop(0.6), (this.sceneLook = null), true) },
      // he turns to the visitor and says his line (the page shows it)
      this.a.face(() => yawTo(this.a.position, this.viewer)),
      { run: () => (events.up(), true) },
      { limit: 4.5, run: () => false },
      {
        run: () => {
          this.inScene = false;
          events.done();
          this.resume();
          return true;
        },
      },
    );
  }

  update(dt: number, viewer: THREE.Vector3, seen: (at: THREE.Vector3) => boolean = () => true): boolean {
    this.viewer.copy(viewer);
    if (this.inScene) {
      const a = this.a;
      if (a.ch.playingWeight < 0.5) a.ch.look(this.sceneLook ?? viewer);
      a.update(dt);
      return true;
    }
    if (!this.a.busy && !this.serving) this.roundOn();
    const a = this.a;
    if (a.held.R) a.carry('R');
    const here = a.position;
    const far = Math.hypot(viewer.x - here.x, viewer.z - here.z);
    if (!this.wiping) a.ch.look(far < 4 ? viewer : null);
    a.ch.smile = far < 3 ? 0.8 : 0.5;
    a.update(dt);
    if (far > 12 || !seen(here)) return this.serving;
    return true;
  }
}

/** A café's walkways (`NAV_<n>`, extras `links`), by number. */
export type Walkways = ({ at: THREE.Vector3; links: number[] } | undefined)[];

/** The walkways of the model. */
export function readWalkways(scene: THREE.Object3D): Walkways {
  const list: Walkways = [];
  scene.traverse((o) => {
    const m = /^NAV_(\d+)/.exec(o.name);
    if (!m) return;
    const links = (o.userData as { links?: unknown }).links;
    list[Number(m[1])] = { at: o.getWorldPosition(new THREE.Vector3()), links: Array.isArray(links) ? links.map(Number) : [] };
  });
  return list;
}

/**
 * The walkway points from the one nearest `here` to point `to` (the shortest way; empty: none). `blocked(a, b)`: a stretch
 * not to take (e.g. through the visitor).
 */
export function shortestWay(nav: Walkways, here: THREE.Vector3, to: number, blocked?: (a: THREE.Vector3, b: THREE.Vector3) => boolean): THREE.Vector3[] {
  let from = -1,
    best = Infinity;
  nav.forEach((p, i) => {
    if (!p || (blocked && blocked(here, p.at))) return;
    const d = p.at.distanceTo(here);
    if (d < best) {
      best = d;
      from = i;
    }
  });
  if (from < 0 || !nav[to]) return [];
  const dist = nav.map(() => Infinity);
  const prev: number[] = nav.map(() => -1);
  const open = new Set<number>([from]);
  dist[from] = 0;
  while (open.size) {
    let u = -1;
    for (const i of open) if (u < 0 || dist[i]! < dist[u]!) u = i;
    open.delete(u);
    if (u === to) break;
    for (const w of nav[u]?.links ?? []) {
      if (!nav[w] || (blocked && blocked(nav[u]!.at, nav[w]!.at))) continue;
      const d = dist[u]! + nav[u]!.at.distanceTo(nav[w]!.at);
      if (d < dist[w]!) {
        dist[w] = d;
        prev[w] = u;
        open.add(w);
      }
    }
  }
  if (to !== from && prev[to] === -1) return [];
  const path: THREE.Vector3[] = [];
  for (let i = to; i !== -1; i = prev[i]!) path.unshift(nav[i]!.at.clone());
  return path;
}

function yawTo(from: THREE.Vector3, to: THREE.Vector3) {
  return Math.atan2(to.x - from.x, to.z - from.z);
}

/** A hand flat, palm down, the fingers ahead (for wiping, or resting on a table), for the way he faces. */
function palmDown(side: 'L' | 'R', yaw: number) {
  const sx = side === 'L' ? 1 : -1;
  // body frame: fingers (−Y) ahead, palm face (−sx·X) down: X = sx·up, Y = −ahead, Z = X × Y
  const x = new THREE.Vector3(0, sx, 0);
  const y = new THREE.Vector3(0, 0, -1);
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(q);
}
