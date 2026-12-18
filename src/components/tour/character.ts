/**
 * A tour's person, posed by layers each frame (owner, 2026-11-24, the character-anatomy-animation and
 * npc-interaction-animation skills): reusable for every member of staff of every café (the barista, the waiter…).
 *
 * The model's skeleton (tours/koupup/people.js): `<P>_hips`, `<P>_torso` (the waist), `<P>_chest`, `<P>_neck`,
 * `<P>_head`; `<P>_armL|R`, `<P>_foreL|R`, `<P>_wristL|R` with fingers `<P>_f<n>a|bL|R` and thumb `<P>_thumba|bL|R`;
 * `<P>_legL|R`, `<P>_shinL|R`, `<P>_footL|R`; sockets `<P>_handL|R` (a cup in the palm) and `<P>_pinchL|R` (a cookie
 * between thumb and fingers); the face's `<P>_eyeL|R`, `<P>_lidL|R`, `<P>_browL|R`, `<P>_mouth`.
 *
 * The order of the layers, so none overwrites another: the rest pose → the walk (driven by the distance walked: the
 * feet keep pace with the floor) → bending and crouching → looking (head, then the eyes) → reaching (each arm's
 * two-bone IK, its weight eased in and out) → the fingers' grip → blinking and the face. Then the matrices, and only
 * then whatever is held (it follows its socket).
 *
 * Recorded movements (owner, 2026-12-08: Parts 3 and 4, the owner's Mixamo clips on the owner's MakeHuman bodies,
 * tours/koupup/real.js): a model may carry animations named `<P>:idle`, `<P>:walk:<metres a loop walks>`, `<P>:work`
 * and `<P>:take`. Then the first layers are recorded, not made up: standing (`idle`) blended into walking (`walk`,
 * played by the distance walked, so the feet still keep pace), working at the bar while nobody is near (`work`,
 * `activity`), and bending down to something low (`take`'s lowest moment, by `crouch`). Looking, reaching, the fingers
 * and blinking go on top as before. A model without them moves as before.
 */
import * as THREE from 'three';
import { advanceGait, ampFor, approach, elbowFor, gaitPose } from './ik';
import { CARTOON_HAND, preShape, type GripFit, type HandShape } from './grip';

export type Side = 'L' | 'R';
export type HandPose = 'relaxed' | 'grip' | 'pinch' | 'flat';
/** Finger bends (radians) per pose: [proximal, distal] for the index…little finger, and the thumb [base, tip]. */
const POSES: Record<HandPose, { f: [number, number][]; t: [number, number] }> = {
  relaxed: { f: [[0.28, 0.42], [0.32, 0.46], [0.36, 0.5], [0.42, 0.55]], t: [0.15, 0.2] },
  // round a cup: the fingers wrap its side, the thumb across the front
  grip: { f: [[1.0, 1.05], [1.02, 1.08], [1.05, 1.1], [1.1, 1.15]], t: [0.55, 0.45] },
  // a cookie's edge between the thumb and the first two fingers; the others tucked
  pinch: { f: [[0.75, 0.55], [0.7, 0.5], [1.35, 1.3], [1.45, 1.35]], t: [0.75, 0.35] },
  flat: { f: [[0.06, 0.06], [0.05, 0.05], [0.06, 0.06], [0.08, 0.06]], t: [0.05, 0.05] },
};
const SIDES: Side[] = ['L', 'R'];
const UP = new THREE.Vector3(0, 1, 0);
const DOWN = new THREE.Vector3(0, -1, 0);

type Arm = {
  sx: number;
  arm: THREE.Object3D;
  fore: THREE.Object3D;
  wrist: THREE.Object3D;
  fingers: [THREE.Object3D, THREE.Object3D][];
  thumb: [THREE.Object3D, THREE.Object3D];
  grip: THREE.Object3D;
  pinch: THREE.Object3D;
  upper: number;
  lower: number;
};
type Leg = { thigh: THREE.Object3D; shin: THREE.Object3D; foot: THREE.Object3D };
/** A recorded movement, ready to be read at any moment: each bone's turn (and the hips' place) by time. */
type Clip = { dur: number; stride: number; read: { bone: THREE.Object3D; turn: boolean; at: THREE.Interpolant }[] };
type ClipName = 'idle' | 'walk' | 'work' | 'take';
/**
 * A recorded movement played whole over the rest (owner, 2026-12-15, the boss's visit: falling, getting up, crying,
 * laughing, a punch): where in it (`t`), how much of it shows (`w`, eased to `to`), and the hips moved by `offset` (in
 * the person's space: the place the body had moved to before the person was moved there).
 */
type Show = { name: string; clip: Clip; t: number; loop: boolean; w: number; to: number; fade: number; offset: THREE.Vector3 | null };
/** `take`'s moment bent lowest (seconds into the clip): what crouching looks like. */
const TAKE_LOW = 2.4;
/** A reach: where the hand's socket must be (world), how the hand turns there (world, optional), how much (0…1). */
export type Reach = { at: THREE.Vector3; quat?: THREE.Quaternion; socket?: 'grip' | 'pinch'; weight: number };

export class Character {
  readonly root: THREE.Object3D;
  private P: string;
  private b = {} as Record<'hips' | 'torso' | 'chest' | 'neck' | 'head', THREE.Object3D>;
  private arms = {} as Record<Side, Arm>;
  private legs = {} as Record<Side, Leg>;
  private rest = new Map<THREE.Object3D, { q: THREE.Quaternion; p: THREE.Vector3; s: THREE.Vector3 }>();
  private face: { eyes: THREE.Object3D[]; lids: THREE.Object3D[]; brows: THREE.Object3D[]; mouth?: THREE.Object3D } = { eyes: [], lids: [], brows: [] };
  // the layers' state
  private phase = 0;
  /** How far the legs swing (longer steps walking faster: `ampFor`). */
  private amp = 1;
  private walkW = 0;
  private walkTarget = 0;
  private time = Math.random() * 10;
  private nextBlink = 1 + Math.random() * 3;
  private blinkT = -1;
  private lookAt: THREE.Vector3 | null = null;
  private lookW = 0;
  private headYaw = 0;
  private headPitch = 0;
  /** Bending forward at the waist (radians), and crouching (0…1: knees bent, hips lowered), eased. */
  lean = 0;
  crouch = 0;
  private leanNow = 0;
  private crouchNow = 0;
  /** Each hand's reach (null: the arm hangs or swings), and its fingers' pose. */
  reach: Record<Side, Reach | null> = { L: null, R: null };
  private reachW: Record<Side, number> = { L: 0, R: 0 };
  private lastReach: Record<Side, Reach | null> = { L: null, R: null };
  hand: Record<Side, HandPose> = { L: 'relaxed', R: 'relaxed' };
  /**
   * The grip fitted to what each hand holds or reaches for (grip.ts; null: the fixed poses): where the thing sits in
   * the hand, and how far each finger closes on it.
   */
  fit: Record<Side, GripFit | null> = { L: null, R: null };
  /** The hands' measurements (a real model's own, `userData.hand`; else the cartoon hand's), for fitting grips. */
  handShape: HandShape = CARTOON_HAND;
  /** Each hand's fingers now (`ts`: the thumb swung sideways, fitted grips only). */
  private handNow: Record<Side, { f: [number, number][]; t: [number, number]; ts?: number }>;
  /** A smile (0…1) and the brows lifted (0…1), eased. */
  smile = 0.4;
  brows = 0;
  private smileNow = 0.4;
  private browsNow = 0;
  /** The recorded movements (none: the walk and the rest are made up, as before). */
  private clips: Partial<Record<ClipName, Clip>> = {};
  /** The other recorded movements (a scene's), by name, and those playing now (the last one the current). */
  private extra = new Map<string, Clip>();
  private shows: Show[] = [];
  private walked = 0;
  private workW = 0;
  /** What he does while standing (recorded movements only): `work`, busy at the bar; null, standing easy. */
  activity: 'work' | null = null;
  /** How far the eyelids turn to close (a model's own, `blink` in its extras: 1 = the cartoon people's lids). */
  private blinkTurn = 1;
  private v1 = new THREE.Vector3();
  private v2 = new THREE.Vector3();
  private q1 = new THREE.Quaternion();
  private q2 = new THREE.Quaternion();
  private e1 = new THREE.Euler();

  /** The person `P` of the model (null when the model hasn't the bones this needs). */
  static find(scene: THREE.Object3D, P: string): Character | null {
    const root = scene.getObjectByName(P);
    if (!root || !root.getObjectByName(`${P}_hips`) || !root.getObjectByName(`${P}_wristR`)) return null;
    const ch = new Character(root, P);
    // the model's recorded movements for this person (the loader keeps them on the model's scene)
    const all: THREE.AnimationClip[] = [];
    scene.traverse((o) => all.push(...o.animations));
    ch.useClips(all.filter((c) => c.name.startsWith(`${P}:`)));
    return ch;
  }

  private useClips(clips: THREE.AnimationClip[]) {
    for (const c of clips) {
      const [, name, stride] = c.name.split(':');
      if (!name) continue;
      const read: Clip['read'] = [];
      for (const t of c.tracks) {
        const dot = t.name.lastIndexOf('.');
        const bone = this.root.getObjectByName(t.name.slice(0, dot));
        const prop = t.name.slice(dot + 1);
        if (!bone || (prop !== 'quaternion' && prop !== 'position')) continue;
        read.push({ bone, turn: prop === 'quaternion', at: t.createInterpolant() });
      }
      const clip = { dur: c.duration, stride: Number(stride) || 0, read };
      if (name === 'idle' || name === 'walk' || name === 'work' || name === 'take') this.clips[name] = clip;
      else this.extra.set(name, clip);
    }
    // recorded standing and walking are both needed to replace the made-up walk
    if (!this.clips.idle || !this.clips.walk) this.clips = {};
    const blink = Number((this.root.userData as { blink?: number }).blink);
    if (blink > 0) this.blinkTurn = blink;
  }

  /** Whether this person moves by recorded movements. */
  get recorded() {
    return !!this.clips.idle;
  }

  /** Blends `w` of a clip's pose at time `t` into the bones (w = 1: the clip's pose as it is); `offset` moves the hips. */
  private blendClip(c: Clip | undefined, t: number, w: number, offset: THREE.Vector3 | null = null) {
    if (!c || w <= 0.001) return;
    for (const r of c.read) {
      const v = r.at.evaluate(t) as unknown as number[];
      if (r.turn) {
        this.q1.set(v[0]!, v[1]!, v[2]!, v[3]!);
        if (w >= 0.999) r.bone.quaternion.copy(this.q1);
        else r.bone.quaternion.slerp(this.q1, w);
      } else {
        this.v1.set(v[0]!, v[1]!, v[2]!);
        if (offset) this.v1.add(offset);
        if (w >= 0.999) r.bone.position.copy(this.v1);
        else r.bone.position.lerp(this.v1, w);
      }
    }
  }

  private constructor(root: THREE.Object3D, P: string) {
    this.root = root;
    this.P = P;
    const need = (n: string) => {
      const o = root.getObjectByName(`${P}_${n}`);
      if (!o) throw new Error(`${P}_${n} missing`);
      return o;
    };
    for (const n of ['hips', 'torso', 'chest', 'neck', 'head'] as const) this.b[n] = need(n);
    for (const s of SIDES) {
      const arm = need(`arm${s}`),
        fore = need(`fore${s}`),
        wrist = need(`wrist${s}`);
      const fingers = [1, 2, 3, 4].map((n) => [need(`f${n}a${s}`), need(`f${n}b${s}`)] as [THREE.Object3D, THREE.Object3D]);
      this.arms[s] = {
        sx: s === 'L' ? 1 : -1,
        arm,
        fore,
        wrist,
        fingers,
        thumb: [need(`thumba${s}`), need(`thumbb${s}`)],
        grip: need(`hand${s}`),
        pinch: need(`pinch${s}`),
        upper: fore.position.length(),
        lower: wrist.position.length(),
      };
      this.legs[s] = { thigh: need(`leg${s}`), shin: need(`shin${s}`), foot: need(`foot${s}`) };
    }
    for (const s of SIDES) {
      const e = root.getObjectByName(`${P}_eye${s}`);
      if (e) this.face.eyes.push(e);
      const l = root.getObjectByName(`${P}_lid${s}`);
      if (l) this.face.lids.push(l);
      const br = root.getObjectByName(`${P}_brow${s}`);
      if (br) this.face.brows.push(br);
    }
    this.face.mouth = root.getObjectByName(`${P}_mouth`) ?? undefined;
    root.traverse((o) => {
      if (o === root) return;
      this.rest.set(o, { q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() });
    });
    this.handNow = { L: structuredClone(POSES.relaxed), R: structuredClone(POSES.relaxed) };
    const hand = (root.userData as { hand?: HandShape }).hand;
    if (hand?.fingers?.length === 4) this.handShape = { ...hand, id: hand.id || P };
  }

  /** A joint by its name (without the person's prefix). */
  bone(name: string) {
    return this.root.getObjectByName(`${this.P}_${name}`)!;
  }
  /** A hand's socket (`grip`: a cup in the palm; `pinch`: between thumb and fingers). */
  socket(side: Side, which: 'grip' | 'pinch' = 'grip') {
    return which === 'grip' ? this.arms[side].grip : this.arms[side].pinch;
  }

  // ---------- whole recorded movements (a scene's) ----------

  /** Whether the model has the recorded movement `name` (`<P>:<name>`). */
  has(name: string) {
    return this.extra.has(name);
  }
  /** How long a recorded movement lasts (seconds; 0 if there is none). */
  duration(name: string) {
    return this.extra.get(name)?.dur ?? 0;
  }
  /**
   * Plays a recorded movement whole, over standing (blended in over `fade` seconds; the one before fades out). `loop`:
   * again and again until `stop()`. `prevOffset`: the hips of the one before moved by it (the person was just moved by
   * as much the other way: where the last movement had carried the body). Returns false without it.
   */
  play(name: string, opts: { loop?: boolean; fade?: number; prevOffset?: THREE.Vector3 } = {}) {
    const clip = this.extra.get(name);
    if (!clip) return false;
    const fade = opts.fade ?? 0.3;
    for (const s of this.shows) {
      s.to = 0;
      s.fade = fade;
      if (opts.prevOffset) s.offset = (s.offset ?? new THREE.Vector3()).add(opts.prevOffset);
    }
    this.shows.push({ name, clip, t: 0, loop: !!opts.loop, w: 0, to: 1, fade, offset: null });
    return true;
  }
  /** Stops the recorded movement playing (it fades out over `fade` seconds, back to standing). */
  stop(fade = 0.4) {
    for (const s of this.shows) {
      s.to = 0;
      s.fade = fade;
    }
  }
  /** The recorded movement playing now: its name, where in it, how long it is (null: none). */
  get playing() {
    const s = this.shows[this.shows.length - 1];
    return s && s.to > 0 ? { name: s.name, t: s.t, dur: s.clip.dur, done: !s.loop && s.t >= s.clip.dur } : null;
  }
  /** How much of the body a recorded movement holds now (0…1). */
  get playingWeight() {
    return this.shows.reduce((m, s) => Math.max(m, s.w), 0);
  }
  /**
   * Where joints are at moment `t` of a recorded movement, in the person's own space (at their feet, facing +Z): the
   * person is posed that way for a moment and put back (for timing a scene: when a fist is furthest out, and where).
   */
  sample(name: string, t: number, joints: string[]): Record<string, THREE.Vector3> | null {
    const clip = this.extra.get(name);
    if (!clip) return null;
    const saved = [...this.rest.keys()].map((o) => [o, o.quaternion.clone(), o.position.clone()] as const);
    for (const [o, r] of this.rest) {
      o.quaternion.copy(r.q);
      o.position.copy(r.p);
    }
    this.blendClip(clip, Math.min(t, clip.dur), 1);
    this.root.updateMatrixWorld(true);
    const inv = this.root.matrixWorld.clone().invert();
    const out: Record<string, THREE.Vector3> = {};
    for (const j of joints) out[j] = this.bone(j).getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
    for (const [o, q, p] of saved) {
      o.quaternion.copy(q);
      o.position.copy(p);
    }
    this.root.updateMatrixWorld(true);
    return out;
  }
  /** The hips' resting place (the person's space): what `sample` is measured from. */
  get hipsRest() {
    return this.rest.get(this.b.hips)!.p.clone();
  }

  private playShows(dt: number) {
    for (const s of this.shows) {
      s.t += dt;
      if (s.loop) s.t %= s.clip.dur;
      s.w = approach(s.w, s.to, dt, s.fade / 3);
    }
    this.shows = this.shows.filter((s) => s.to > 0 || s.w > 0.01);
    for (const s of this.shows) this.blendClip(s.clip, Math.min(s.t, s.clip.dur), s.w, s.offset);
  }

  /** Walking at `speed` m/s for `dt` s (0 = standing): the legs keep pace with the ground (no sliding feet). */
  walk(speed: number, dt: number) {
    this.walkTarget = speed > 0.02 ? 1 : 0;
    this.walked += speed * dt;
    if (speed > 0.02) this.amp = approach(this.amp, ampFor(speed), dt, 0.25);
    this.phase = advanceGait(this.phase, speed * dt, this.amp);
  }
  /** A few steps on the spot while turning (`radians` turned this frame). */
  turnSteps(radians: number) {
    if (Math.abs(radians) < 1e-4) return;
    this.walkTarget = Math.max(this.walkTarget, 0.55);
    this.walked += Math.abs(radians) * 0.22;
    this.phase = advanceGait(this.phase, Math.abs(radians) * 0.22, this.amp);
  }
  look(target: THREE.Vector3 | null) {
    this.lookAt = target;
  }

  /** Poses the person for this moment (all layers, in order). */
  update(dt: number) {
    this.time += dt;
    for (const [o, r] of this.rest) {
      o.quaternion.copy(r.q);
      o.position.copy(r.p);
      o.scale.copy(r.s);
    }
    const b = this.b;
    // the sockets where the fitted grips put what is held (before the reach, which places the socket)
    for (const s of SIDES) {
      const f = this.fit[s];
      if (f) (f.socketKind === 'grip' ? this.arms[s].grip : this.arms[s].pinch).position.copy(f.socket);
    }
    // ---- the walk ----
    this.walkW = approach(this.walkW, this.walkTarget, dt, 0.12);
    if (this.walkTarget === 0 && this.walkW < 0.02) this.walkW = 0;
    this.walkTarget = 0;
    this.leanNow = approach(this.leanNow, this.lean, dt, 0.18);
    this.crouchNow = approach(this.crouchNow, this.crouch, dt, 0.2);
    if (this.recorded) {
      // ---- recorded: standing (looping), walking (by the distance walked), working, bending down ----
      const c = this.clips;
      this.blendClip(c.idle, this.time % c.idle!.dur, 1);
      const walk = c.walk!;
      const loop = walk.stride > 0.05 ? (this.walked / walk.stride) % 1 : (this.time / walk.dur) % 1;
      this.blendClip(walk, loop * walk.dur, this.walkW);
      this.workW = approach(this.workW, this.activity === 'work' ? 1 : 0, dt, 0.35);
      // (softened: his hands stay above the counter, his head clear of the shelves)
      this.blendClip(c.work, this.time % (c.work?.dur ?? 1), this.workW * (1 - this.walkW) * 0.55);
      this.blendClip(c.take, TAKE_LOW, this.crouchNow);
      this.playShows(dt);
      this.turn(b.chest, Math.sin(this.time * 1.7) * 0.008, 0, 0);
      this.turn(b.torso, this.leanNow * 0.7, 0, 0);
      this.turn(b.chest, this.leanNow * 0.3, 0, 0);
    } else this.madeUp();
    this.afterBody(dt);
  }

  /** The walk, bending and crouching as worked out (for models without recorded movements). */
  private madeUp() {
    const b = this.b;
    const g = gaitPose(this.phase, this.walkW, this.amp);
    for (const s of SIDES) {
      const leg = this.legs[s];
      const p = s === 'L' ? g.L : g.R;
      this.turn(leg.thigh, p.thigh, 0, 0);
      this.turn(leg.shin, p.shin, 0, 0);
      this.turn(leg.foot, p.foot, 0, 0);
    }
    b.hips.position.y += g.bob;
    this.turn(b.chest, 0, g.twist, 0);
    // ---- breathing ----
    this.turn(b.chest, Math.sin(this.time * 1.7) * 0.012, 0, 0);
    // ---- bending at the waist, crouching (the hips lower, the knees bend, the feet stay put) ----
    if (this.crouchNow > 0.001) {
      const k = this.crouchNow;
      const thighLen = this.legs.L.shin.position.length();
      const shinLen = this.legs.L.foot.position.length();
      // knee bend and hip flex that keep the ankle under the hip, the hips lowered by what the legs shortened
      const knee = 0.9 * k;
      const hipFlex = knee / 2;
      for (const s of SIDES) {
        this.turn(this.legs[s].thigh, -hipFlex, 0, 0);
        this.turn(this.legs[s].shin, knee, 0, 0);
        this.turn(this.legs[s].foot, -hipFlex, 0, 0);
      }
      b.hips.position.y -= thighLen + shinLen - (thighLen * Math.cos(hipFlex) + shinLen * Math.cos(knee - hipFlex));
    }
    this.turn(b.torso, this.leanNow * 0.7, 0, 0);
    this.turn(b.chest, this.leanNow * 0.3, 0, 0);
    // the arms swing with the walk (opposite leg), the elbows a little bent
    for (const s of SIDES) {
      const a = this.arms[s];
      this.turn(a.arm, -(s === 'L' ? g.armL : g.armR), 0, 0);
      this.turn(a.fore, -0.15 * this.walkW, 0, 0);
    }
  }

  /** The layers over the body's movement: looking, reaching, the fingers, the face. */
  private afterBody(dt: number) {
    const b = this.b;
    // ---- looking: the head turns (the neck a little, the head the rest), the eyes the last bit ----
    this.root.updateMatrixWorld(true);
    let yaw = 0,
      pitch = 0;
    if (this.lookAt) {
      b.head.getWorldPosition(this.v1);
      const to = this.v2.copy(this.lookAt).sub(this.v1);
      // in the chest's frame
      b.chest.getWorldQuaternion(this.q1).invert();
      to.applyQuaternion(this.q1);
      yaw = Math.atan2(to.x, to.z);
      pitch = Math.atan2(-to.y, Math.hypot(to.x, to.z));
      if (Math.abs(yaw) > 1.7) yaw = pitch = 0; // behind him: he doesn't turn his head round
    }
    this.lookW = approach(this.lookW, this.lookAt ? 1 : 0, dt, 0.15);
    this.headYaw = approach(this.headYaw, THREE.MathUtils.clamp(yaw, -1.0, 1.0), dt, 0.1);
    this.headPitch = approach(this.headPitch, THREE.MathUtils.clamp(pitch, -0.45, 0.5), dt, 0.1);
    this.turn(b.neck, this.headPitch * 0.4 * this.lookW, this.headYaw * 0.35 * this.lookW, 0);
    this.turn(b.head, this.headPitch * 0.6 * this.lookW, this.headYaw * 0.65 * this.lookW, 0);
    const eyeYaw = THREE.MathUtils.clamp(yaw - this.headYaw, -0.35, 0.35) * this.lookW;
    const eyePitch = THREE.MathUtils.clamp(pitch - this.headPitch, -0.25, 0.25) * this.lookW;
    for (const e of this.face.eyes) this.turn(e, eyePitch, eyeYaw, 0);
    // ---- reaching: each arm's IK, eased in and out ----
    this.root.updateMatrixWorld(true);
    for (const s of SIDES) {
      const r = this.reach[s];
      if (r) this.lastReach[s] = r;
      this.reachW[s] = approach(this.reachW[s], r ? r.weight : 0, dt, 0.09);
      const last = this.lastReach[s];
      if (last && this.reachW[s] > 0.002) this.solveArm(s, last, this.reachW[s]);
    }
    // ---- the fingers ----
    for (const s of SIDES) {
      const a = this.arms[s];
      const fit = this.fit[s];
      // a fitted grip: closed on the thing, or opened round it while reaching for it
      const want = fit && (this.hand[s] === 'grip' || this.hand[s] === 'pinch') ? fit : fit && this.hand[s] === 'relaxed' ? preShape(fit) : POSES[this.hand[s]];
      const now = this.handNow[s];
      now.f.forEach((f, i) => {
        f[0] = approach(f[0], want.f[i]![0], dt, 0.06);
        f[1] = approach(f[1], want.f[i]![1], dt, 0.06);
        // toward the palm (the palm faces the body: −x for the left hand, +x for the right)
        this.turn(a.fingers[i]![0], 0, 0, -a.sx * f[0]);
        this.turn(a.fingers[i]![1], 0, 0, -a.sx * f[1]);
      });
      now.t[0] = approach(now.t[0], want.t[0], dt, 0.06);
      now.t[1] = approach(now.t[1], want.t[1], dt, 0.06);
      now.ts = approach(now.ts ?? 0, (want as { ts?: number }).ts ?? 0, dt, 0.06);
      this.turn(a.thumb[0], now.ts, 0, -a.sx * now.t[0]);
      this.turn(a.thumb[1], -now.t[1] * 0.4, 0, -a.sx * now.t[1]);
    }
    // ---- the face: blinking now and then (both eyes), the smile and the brows ----
    if (this.blinkT < 0 && this.time > this.nextBlink) this.blinkT = 0;
    let shut = 0;
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      // closing fast, opening a little slower (about a sixth of a second)
      shut = this.blinkT < 0.06 ? this.blinkT / 0.06 : Math.max(0, 1 - (this.blinkT - 0.06) / 0.1);
      if (this.blinkT > 0.16) {
        this.blinkT = -1;
        this.nextBlink = this.time + 2.2 + Math.random() * 3.5;
      }
    }
    for (const l of this.face.lids) this.turn(l, (shut * 0.95 + this.headPitch * 0.15) * this.blinkTurn, 0, 0);
    this.smileNow = approach(this.smileNow, this.smile, dt, 0.25);
    this.browsNow = approach(this.browsNow, this.brows, dt, 0.15);
    if (this.face.mouth) this.face.mouth.scale.multiply(this.v1.set(1 + 0.12 * this.smileNow, 1 + 0.35 * (this.smileNow - 0.4), 1));
    for (const br of this.face.brows) br.position.y += 0.004 * this.browsNow;
    this.root.updateMatrixWorld(true);
  }

  /** Turns a bone by (x, y, z) radians from where it is (in its own axes). */
  private turn(o: THREE.Object3D, x: number, y: number, z: number) {
    if (!x && !y && !z) return;
    o.quaternion.multiply(this.q2.setFromEuler(this.e1.set(x, y, z)));
  }

  /**
   * Places the hand's socket at the reach's point (two-bone IK: the elbow bending down and out, behind), the hand turned
   * as asked, blended with the arm's own pose by `w`.
   */
  private solveArm(s: Side, r: Reach, w: number) {
    const a = this.arms[s];
    const sock = r.socket === 'pinch' ? a.pinch : a.grip;
    // where the wrist must be for the socket to be at the point: the socket's offset, turned as the hand will be
    const handQ = r.quat ?? a.wrist.getWorldQuaternion(new THREE.Quaternion());
    const wristTarget = this.v2.copy(sock.position).applyQuaternion(handQ).negate().add(r.at);
    const S = a.arm.getWorldPosition(new THREE.Vector3());
    // the elbow points down, out and back (as people's do)
    const rootQ = this.root.getWorldQuaternion(this.q1);
    const pole = new THREE.Vector3(a.sx * 0.55, -1, -0.45).applyQuaternion(rootQ).normalize();
    const { elbow, wrist } = elbowFor(S, wristTarget, a.upper, a.lower, pole);
    // the upper arm: its bone's −Y toward the elbow
    const parentQ = a.arm.parent!.getWorldQuaternion(new THREE.Quaternion());
    const dirUp = elbow.clone().sub(S).normalize().applyQuaternion(parentQ.clone().invert());
    const qUp = new THREE.Quaternion().setFromUnitVectors(DOWN, dirUp);
    a.arm.quaternion.slerp(qUp, w);
    a.arm.updateMatrixWorld(true);
    // the forearm: toward the wrist, from where the elbow now is
    const E = a.fore.getWorldPosition(new THREE.Vector3());
    const armQ = a.arm.getWorldQuaternion(new THREE.Quaternion());
    const dirLo = wrist.clone().sub(E).normalize().applyQuaternion(armQ.clone().invert());
    const qLo = new THREE.Quaternion().setFromUnitVectors(DOWN, dirLo);
    a.fore.quaternion.slerp(qLo, w);
    a.fore.updateMatrixWorld(true);
    // the hand, turned as asked
    if (r.quat) {
      const foreQ = a.fore.getWorldQuaternion(new THREE.Quaternion());
      const qHand = foreQ.invert().multiply(r.quat);
      a.wrist.quaternion.slerp(qHand, w);
    }
    a.wrist.updateMatrixWorld(true);
  }

  /** How a hand is turned to hold something in front of him (see `holdingQuat`), for the way he faces (`yaw`). */
  handFacing(s: Side, kind: 'cup' | 'cookie', yaw = this.yaw()) {
    return new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(holdingQuat(s === 'L' ? 1 : -1, kind));
  }

  /** The way he faces (radians round the vertical, +Z = 0). */
  yaw() {
    const f = new THREE.Vector3(0, 0, 1).transformDirection(this.root.matrixWorld);
    return Math.atan2(f.x, f.z);
  }

  /** A shoulder's joint (world): where a reach is measured from. */
  shoulder(side: Side) {
    return this.arms[side].arm.getWorldPosition(new THREE.Vector3());
  }

  /** Puts a hand's fingers in a pose at once (a flat thing just taken: open round it as it actually lies). */
  snapHand(s: Side, pose: { f: [number, number][]; t: [number, number]; ts?: number }) {
    this.handNow[s] = structuredClone(pose);
  }

  /** How far a hand's reach has come in (0…1: the arm and the wrist turned all the way). */
  reachWeight(s: Side) {
    return this.reachW[s];
  }

  /** A hand's finger and thumb bones (to measure how near they are to what it holds). */
  handBones(s: Side) {
    return { f: this.arms[s].fingers, t: this.arms[s].thumb };
  }

  /** For the debug view: each hand's socket and where it reaches (world). */
  debugPoints() {
    const out: { socket: THREE.Vector3; target: THREE.Vector3 | null }[] = [];
    for (const s of SIDES) {
      const r = this.reach[s];
      out.push({ socket: this.socket(s, r?.socket ?? 'grip').getWorldPosition(new THREE.Vector3()), target: r ? r.at.clone() : null });
    }
    return out;
  }

  /** Whether a hand's socket is at a point (within `tolerance` metres): the moment of contact. */
  touches(s: Side, at: THREE.Vector3, tolerance = 0.03, which: 'grip' | 'pinch' = 'grip') {
    return this.socket(s, which).getWorldPosition(this.v1).distanceTo(at) <= tolerance;
  }
}

/**
 * How a hand is turned to hold a cup (upright, as one holds a glass in front of the chest) or a cookie (by its edge),
 * in the body's own frame (+Z ahead, +Y up): the fingers across the front of the body, a little ahead, the thumb up,
 * the palm toward what it holds. `sx`: +1 the left hand, −1 the right. (The hand's axes: −Y the fingers, +Z the
 * thumb side, the palm's face toward −sx·X.)
 */
export function holdingQuat(sx: number, kind: 'cup' | 'cookie') {
  const fingers = new THREE.Vector3(-sx, kind === 'cookie' ? 0.25 : 0, 0.35).normalize();
  const yAxis = fingers.clone().negate();
  const zAxis = UP.clone().addScaledVector(yAxis, -UP.dot(yAxis)).normalize();
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis));
}

/** The fingers' bends (radians) of each hand pose, for the tours' people and the visitor's own hands alike. */
export const HAND_POSES = POSES;
