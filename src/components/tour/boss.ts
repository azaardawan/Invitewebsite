/**
 * The boss's visit (owner, 2026-12-15): a visitor who typed one of the owner's codes (and showed the waiter no mercy)
 * sees the boss (the model's `BOSS`, tours/koupup/boss.js) come out of the men's toilet, punch or kick the waiter, and go
 * back in. Written with the character-anatomy-animation and npc-interaction-animation skills:
 *
 * - The door (`DOOR_wc_m`, build.js) turns on its hinge only by a hand on its handle (he pulls it open from inside and
 *   pushes it open coming back); its closer shuts it once nobody is in its way.
 * - The blow lands: when the fist (or foot) is furthest out, and where, is measured from the recorded movement itself,
 *   and he stands where that point meets the waiter's jaw; the arm's IK takes the fist the last bit (`?debug=1` logs
 *   the contact's error, `window.tourContacts`).
 * - The fight needs room: the waiter falls about 1.5 m back, the boss needs a metre in front of him. `planFight` looks
 *   round the waiter for a way with nothing in it (the café's solid things, not the visitor); none there, the waiter
 *   first steps to the nearest walkway point where there is.
 */
import * as THREE from 'three';
import { Character } from './character';
import { Actor, logContact, type Step } from './interaction';
import { approach } from './ik';
import { readWalkways, shortestWay, type Walkways } from './staff';

export type Blow = 'punch' | 'kick';
/** Whether a straight way on the floor from `a` to `b`, `half` metres to each side, has nothing in it. */
/** Whether one can walk straight from `a` to `b` (on the floor, `half` wide each side); `sight`: whether the visitor at `a` sees a person at `b`. */
export type ClearWay = (a: THREE.Vector3, b: THREE.Vector3, half: number, sight?: boolean) => boolean;

const UP = new THREE.Vector3(0, 1, 0);
const flat = (a: THREE.Vector3, b: THREE.Vector3) => Math.hypot(b.x - a.x, b.z - a.z);
const yawTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);

/**
 * A door on its hinge (the toilets'): 0 shut … 1 open (`open` radians, inward). Held, it goes where the hand takes it;
 * let go, its closer shuts it slowly, but only while `clear()` (nobody in its way).
 */
export class Door {
  readonly node: THREE.Object3D;
  private baseQ: THREE.Quaternion;
  private frame: THREE.Matrix4;
  private openAngle: number;
  private handleAt: [number, number];
  amount = 0;
  private held: number | null = null;
  clear: () => boolean = () => true;

  static find(scene: THREE.Object3D, name: string): Door | null {
    const n = scene.getObjectByName(name);
    return n ? new Door(n) : null;
  }

  private constructor(node: THREE.Object3D) {
    this.node = node;
    this.baseQ = node.quaternion.clone();
    node.updateMatrixWorld(true);
    this.frame = node.matrixWorld.clone();
    const u = node.userData as { open?: number; handle?: [number, number] };
    this.openAngle = Number(u.open) || -Math.PI / 2;
    this.handleAt = Array.isArray(u.handle) ? u.handle : [0.64, 1.0];
  }

  /** A point in the shut door's space (the hinge at 0, +x along the door, +z into the room, y up from the floor). */
  at(x: number, z: number, y = 0) {
    return new THREE.Vector3(x, y, z).applyMatrix4(this.frame);
  }
  /** The way into the room (world yaw). */
  get inward() {
    const a = this.at(0, 0),
      b = this.at(0, 1);
    return yawTo(a, b);
  }
  /** Its handle on the room's side (`1`) or the café's (`-1`), where the door is now (world). */
  handle(side: 1 | -1) {
    const [x, y] = this.handleAt;
    const p = new THREE.Vector3(x - 0.04, y, side * 0.05).applyAxisAngle(UP, this.amount * this.openAngle);
    return this.at(p.x, p.z, p.y);
  }
  hold(amount: number) {
    this.held = THREE.MathUtils.clamp(amount, 0, 1);
  }
  release() {
    this.held = null;
  }
  get isHeld() {
    return this.held !== null;
  }
  /** How far it opens (radians, either way). */
  get openAngleRad() {
    return Math.abs(this.openAngle);
  }
  update(dt: number) {
    if (this.held !== null) this.amount = approach(this.amount, this.held, dt, 0.06);
    // the closer: slower as it comes to (and a soft last bit)
    else if (this.amount > 0 && this.clear()) this.amount = Math.max(0, this.amount - dt * (0.12 + 0.45 * this.amount));
    this.node.quaternion.copy(this.baseQ).multiply(new THREE.Quaternion().setFromAxisAngle(UP, this.amount * this.openAngle));
  }
}

/** When a blow lands and where the fist or foot is then (the boss's own space: at his feet, facing +Z). */
type Hit = { t: number; at: THREE.Vector3; joint: string; side: 'L' | 'R' | null };

export class Boss {
  readonly a: Actor;
  readonly door: Door;
  private home: { at: THREE.Vector3; yaw: number };
  private nav: Walkways;
  private outsideNav: number;
  private hits: Partial<Record<Blow, Hit>> = {};
  private viewer = new THREE.Vector3();
  /** Out of his toilet (the scene under way). */
  out = false;

  static find(scene: THREE.Object3D): Boss | null {
    const ch = Character.find(scene, 'BOSS');
    const wait = scene.getObjectByName('BOSS_wait');
    const door = Door.find(scene, String((ch?.root.userData as { door?: string } | undefined)?.door ?? 'DOOR_wc_m'));
    if (!ch || !wait || !door || !ch.has('punch') || !ch.has('kick')) return null;
    return new Boss(ch, door, wait, readWalkways(scene));
  }

  private constructor(ch: Character, door: Door, wait: THREE.Object3D, nav: Walkways) {
    this.a = new Actor(ch);
    this.door = door;
    const f = new THREE.Vector3(0, 0, 1).transformDirection(wait.matrixWorld);
    this.home = { at: wait.getWorldPosition(new THREE.Vector3()), yaw: Math.atan2(f.x, f.z) };
    this.nav = nav;
    this.outsideNav = Number((wait.userData as { nav?: number }).nav) || 0;
    ch.root.visible = false;
    // the closer waits while he is in the door's way (within its swing, on the room's side)
    door.clear = () => {
      const p = this.a.position;
      const hinge = door.at(0, 0);
      const inRoom = new THREE.Vector3(p.x - hinge.x, 0, p.z - hinge.z).dot(new THREE.Vector3(Math.sin(door.inward), 0, Math.cos(door.inward)));
      return !this.out || flat(p, hinge) > 0.98 || inRoom < -0.08;
    };
    for (const blow of ['punch', 'kick'] as Blow[]) this.hits[blow] = this.measure(blow);
  }

  /** The moment a blow is furthest out (the hand for a punch, the foot for a kick), and where. */
  private measure(blow: Blow): Hit {
    const ch = this.a.ch;
    const joints = blow === 'punch' ? ['wristL', 'wristR'] : ['footL', 'footR'];
    const dur = ch.duration(blow);
    let best: Hit = { t: dur / 2, at: new THREE.Vector3(0, 1.3, 0.7), joint: joints[0]!, side: null };
    let far = -Infinity;
    for (let t = 0; t <= dur; t += 1 / 30) {
      const s = ch.sample(blow, t, joints);
      if (!s) break;
      for (const j of joints) {
        const p = s[j]!;
        // (a kick: the foot well off the floor)
        if (blow === 'kick' && p.y < 0.6) continue;
        if (p.z > far) {
          far = p.z;
          best = { t, at: p.clone(), joint: j, side: blow === 'punch' ? (j.endsWith('L') ? 'L' : 'R') : null };
        }
      }
    }
    return best;
  }

  /** How far in front of him a blow lands (metres, across the floor): the room the fight needs. */
  reachOf(blow: Blow) {
    return this.hits[blow]!.at.z;
  }

  get position() {
    return this.a.position;
  }

  /** Where he stands to land `blow` on `jaw` facing along `yaw` (its point furthest out 4 cm into the jaw). */
  private standFor(blow: Blow, jaw: THREE.Vector3, yaw: number) {
    const h = this.hits[blow]!;
    const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const into = jaw.clone().addScaledVector(f, 0.04);
    const off = new THREE.Vector3(h.at.x, 0, h.at.z).applyAxisAngle(UP, yaw);
    return new THREE.Vector3(into.x - off.x, this.home.at.y, into.z - off.z);
  }

  /**
   * His way from outside his door to `stand` (coming in along the fight's line `side`, from beyond: never through the
   * waiter), along the walkways, no stretch within 0.8 m of the visitor at `viewer`. Null: none (the visitor is in it).
   */
  routeTo(stand: THREE.Vector3, side: THREE.Vector3, viewer: THREE.Vector3): THREE.Vector3[] | null {
    const out = this.door.at(0.435, -0.45);
    const lead = stand.clone().addScaledVector(side, 0.55);
    const far = (a: THREE.Vector3, b: THREE.Vector3) => segmentFlat(a, b, viewer) >= 0.8;
    let near = -1;
    this.nav.forEach((p, i) => {
      if (p && far(p.at, lead) && (near < 0 || p.at.distanceTo(lead) < this.nav[near]!.at.distanceTo(lead))) near = i;
    });
    if (near < 0) return null;
    const way = shortestWay(this.nav, out, near, (a, b) => !far(a, b));
    if (!way.length || !far(out, way[0]!) || !far(lead, stand)) return null;
    return [out, ...way, lead, stand];
  }

  /** His way from `at` back to outside his door, along the walkways, no stretch within 0.8 m of the visitor if he can. */
  private routeBack(at: THREE.Vector3): THREE.Vector3[] {
    return this.routeHome(at, this.viewer) ?? shortestWay(this.nav, at, this.outsideNav);
  }

  /** His way home from `at` keeping 0.8 m from the visitor at `viewer` (null: none). */
  routeHome(at: THREE.Vector3, viewer: THREE.Vector3): THREE.Vector3[] | null {
    const far = (a: THREE.Vector3, b: THREE.Vector3) => segmentFlat(a, b, viewer) >= 0.8;
    const way = shortestWay(this.nav, at, this.outsideNav, (a, b) => !far(a, b));
    return way.length ? way : null;
  }

  /** Where he'd stand to hit a waiter standing at `w` from `side` (before the waiter turns to him). */
  standNear(w: THREE.Vector3, side: THREE.Vector3, blow: Blow) {
    return w.clone().addScaledVector(side, Math.max(0.3, this.reachOf(blow) - 0.05));
  }

  private blocked = () => {
    const p = this.a.position;
    const f = new THREE.Vector3(Math.sin(this.a.yaw), 0, Math.cos(this.a.yaw));
    const to = this.viewer.clone().sub(p).setY(0);
    return to.length() < 0.6 && to.dot(f) > to.length() * 0.5;
  };

  /**
   * His visit: out of his door, along the walkways to the waiter (`victim()`: where the waiter stands; `jaw()`: the
   * point the blow lands on; `side`: the way from the waiter to where he stands to hit him), the blow (`hit()` the
   * moment it lands), a look at what he did, and back in, the door shut behind him (`home()`).
   */
  visit(blow: Blow, jaw: () => THREE.Vector3, side: THREE.Vector3, events: { near: () => void; hit: () => void; home: () => void }) {
    const a = this.a,
      ch = a.ch,
      d = this.door;
    const inside = (x: number, z: number) => d.at(x, z);
    a.clear();
    this.out = true;
    a.setPos(this.home.at.clone());
    a.yaw = this.home.yaw;
    ch.root.visible = true;
    // which hand opens the door: the one on the handle's side (`face`: the room's side 1, the café's -1)
    const handFor = (face: 1 | -1): 'L' | 'R' => {
      const p = a.position,
        h = d.handle(face);
      const left = new THREE.Vector3(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); // +x of his own space: his left
      return h.clone().sub(p).dot(left) > 0 ? 'L' : 'R';
    };
    let hand: 'L' | 'R' = 'L';
    const stand = () => {
      const j = jaw();
      const yaw = Math.atan2(-side.x, -side.z);
      return { at: this.standFor(blow, j, yaw), yaw };
    };
    let landed = false;
    const hit = this.hits[blow]!;
    // where it lands on the waiter: the kick at his jaw's place (the foot comes up from below), the punch at the height
    // the boss's own fist travels (he's short and stout: a punch to the stomach), in front of the waiter's body
    const aim = () => {
      const j = jaw();
      return blow === 'punch' ? j.setY(this.home.at.y + hit.at.y) : j;
    };
    const steps: Step[] = [
      // to the door's handle, from inside (clear of its swing)
      ...a.walkTo(() => inside(0.725, 0.365), 0.7),
      a.face(() => yawTo(a.position, d.handle(1))),
      {
        start: () => (hand = handFor(1)),
        limit: 2,
        run: () => {
          ch.reach[hand] = { at: d.handle(1), weight: 1 };
          ch.hand[hand] = 'grip';
          return ch.touches(hand, d.handle(1), 0.06);
        },
      },
      // he pulls it open, his hand on its handle all the way
      {
        limit: 1.3,
        run: (_dt, t) => {
          d.hold(Math.min(0.66, (t / 1.1) * 0.66));
          ch.reach[hand] = { at: d.handle(1), weight: 1 };
          ch.lean = 0.12;
          return t > 1.15;
        },
        end: () => {
          ch.reach[hand] = null;
          ch.hand[hand] = 'relaxed';
          ch.lean = 0;
          d.release();
        },
      },
      // out through the doorway, along the walkways to the waiter
      ...a.walkPath(() => {
        const s = stand();
        return [inside(0.435, 0.1), ...(this.routeTo(s.at, side, this.viewer) ?? [inside(0.435, -0.45), s.at])];
      }, 1.05, this.blocked),
      { run: () => (events.near(), true) },
      a.face(() => stand().yaw),
      // the waiter has turned to him meanwhile: a last small step onto the spot worked out again now
      ...a.walkTo(() => stand().at, 0.5),
      a.face(() => stand().yaw),
      // the blow: the recorded movement, the arm's IK taking the fist the last bit to the jaw around the moment it lands
      {
        start: () => {
          ch.look(null);
          ch.play(blow, { fade: 0.15 });
        },
        limit: ch.duration(blow) + 0.5,
        run: () => {
          const now = ch.playing;
          const t = now?.name === blow ? now.t : ch.duration(blow);
          if (hit.side) {
            const k = 1 - Math.min(1, Math.abs(t - hit.t) / 0.22);
            ch.reach[hit.side] = k > 0 ? { at: aim(), weight: k * 0.85 } : null;
          }
          if (!landed && t >= hit.t) {
            landed = true;
            const at = ch.bone(hit.joint).getWorldPosition(new THREE.Vector3());
            logContact(`boss ${blow}`, 'BOSS', blow === 'punch' ? at.distanceTo(aim()) : flat(at, aim()));
            events.hit();
          }
          return !now || now.name !== blow || now.done;
        },
        end: () => {
          if (hit.side) ch.reach[hit.side] = null;
          ch.stop(0.35);
        },
      },
      // he looks at what he did, a moment
      {
        limit: 1.6,
        run: () => {
          ch.look(jaw().setY(this.home.at.y + 0.3));
          return false;
        },
      },
      { run: () => (ch.look(null), true) },
      // back to his door, along the walkways
      ...a.walkPath(() => {
        // the way he came, backwards (clear of the visitor), else the shortest
        const back = this.routeBack(a.position);
        return [...back, inside(0.435, -0.385)];
      }, 1.05, this.blocked),
      a.face(() => d.inward),
      {
        start: () => (hand = handFor(-1)),
        limit: 2,
        run: () => {
          ch.reach[hand] = { at: d.handle(-1), weight: 1 };
          ch.hand[hand] = 'grip';
          return ch.touches(hand, d.handle(-1), 0.06);
        },
      },
      // in, pushing the door open ahead of him (his hand on it while it is in reach)
      this.pushIn(() => hand),
      ...a.walkTo(() => this.home.at.clone(), 0.7),
      a.face(() => this.home.yaw),
      // the door shuts behind him (its closer), and he is gone from sight
      { limit: 6, run: () => d.amount < 0.005 },
      {
        run: () => {
          ch.root.visible = false;
          this.out = false;
          events.home();
          return true;
        },
      },
    ];
    a.then(...steps);
  }

  /** Walks in through the door, pushing it open ahead of him: it opens as far as keeps it clear of him. */
  private pushIn(hand: () => 'L' | 'R'): Step {
    const a = this.a,
      ch = a.ch,
      d = this.door;
    const from = d.at(0.435, -0.385),
      to = d.at(0.435, 0.265);
    let k = 0;
    let holding = true;
    return {
      limit: 5,
      run: (dt) => {
        k = Math.min(1, k + (dt * 0.55) / from.distanceTo(to));
        const p = from.clone().lerp(to, k);
        a.setPos(p);
        ch.walk(0.55, dt);
        // how far in he is (the door's space), and the door kept just ahead of his body
        const inv = d.at(0, 0);
        const local = new THREE.Vector3(p.x - inv.x, 0, p.z - inv.z).applyAxisAngle(UP, -d.inward);
        const ang = THREE.MathUtils.clamp(Math.atan2(local.z + 0.3, 0.435) + 0.2, 0, 1.22);
        d.hold(ang / d.openAngleRad);
        const h = d.handle(-1);
        // (let go once the handle is out of his reach: the door stays open on its own a moment, then its closer)
        if (holding && h.distanceTo(p.clone().setY(p.y + 1.3)) > 0.62) holding = false;
        ch.reach[hand()] = holding ? { at: h, weight: 1 } : null;
        if (!holding) ch.hand[hand()] = 'relaxed';
        return k >= 1;
      },
      end: () => {
        ch.reach[hand()] = null;
        ch.hand[hand()] = 'relaxed';
        d.release();
      },
    };
  }

  update(dt: number, viewer: THREE.Vector3) {
    this.viewer.copy(viewer);
    this.door.update(dt);
    if (!this.out) return this.door.amount > 0;
    this.a.update(dt);
    return true;
  }
}

/**
 * Where the fight goes (around the waiter standing at `w`): the way from him to where the boss stands (`side`, unit),
 * such that the floor behind him (where he falls, 1.6 m) and in front (the boss and his blow) has nothing in it, nor the
 * visitor (`viewer`); the side the visitor sees best first. Null: no room here.
 */
/** How near the straight way from `a` to `b` comes to `p` (on the floor). */
function segmentFlat(a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const l = dx * dx + dz * dz;
  const t = l ? THREE.MathUtils.clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / l, 0, 1) : 0;
  return Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z);
}

export function planFight(w: THREE.Vector3, viewer: THREE.Vector3, reach: number, clear: ClearWay, from?: THREE.Vector3): THREE.Vector3 | null {
  const ok: THREE.Vector3[] = [];
  const toViewer = Math.atan2(viewer.x - w.x, viewer.z - w.z);
  // the visitor sees it from the side best: the fight across their view
  const tries = [Math.PI / 2, -Math.PI / 2, Math.PI / 3, -Math.PI / 3, (2 * Math.PI) / 3, (-2 * Math.PI) / 3, Math.PI / 6, -Math.PI / 6, (5 * Math.PI) / 6, (-5 * Math.PI) / 6, Math.PI, 0];
  for (const off of tries) {
    const yaw = toViewer + off;
    const side = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const behind = w.clone().addScaledVector(side, -1.65);
    // (where he starts, with his back foot 0.15–0.45 m behind: the 0.3 m round the line covers it)
    const front = w.clone().addScaledVector(side, reach + 0.15);
    // the visitor not in the fall's way or the boss's
    const nearLine = (a: THREE.Vector3, b: THREE.Vector3) => {
      const ab = b.clone().sub(a).setY(0);
      const t = THREE.MathUtils.clamp(viewer.clone().sub(a).setY(0).dot(ab) / ab.lengthSq(), 0, 1);
      return flat(a.clone().addScaledVector(ab, t), viewer) < 0.55;
    };
    if (nearLine(w, behind) || nearLine(w, front)) continue;
    if (clear(w, behind, 0.38) && clear(w, front, 0.3)) ok.push(side);
  }
  // never with the boss between the visitor and the waiter (his back hiding the blow, his way in past the visitor)
  const toV = new THREE.Vector3(Math.sin(toViewer), 0, Math.cos(toViewer));
  const seen = ok.filter((v) => v.dot(toV) < 0.3);
  ok.splice(0, ok.length, ...seen);
  if (!from || ok.length < 2) return ok[0] ?? null;
  // of the two best, the side he comes from (his way in doesn't go round the waiter)
  const a = ok[0]!,
    b = ok[1]!;
  return flat(w.clone().add(a), from) <= flat(w.clone().add(b), from) ? a : b;
}
