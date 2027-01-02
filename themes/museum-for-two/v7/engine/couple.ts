/**
 * How the two of them move: walking hand in hand (the owner's own clip), one of them alone until the other takes their
 * hand, and sitting down together (the owner's seated pose, `seated.json`). Every joint is blended from the owner's poses;
 * feet on the floor stay where they are.
 */
import * as T from 'three';
import moves from './moves.json';
import posed from './posed.json';
import seated from './seated.json';
import { bend, between, figure, skirt, type Body, type Figure, type Moment, type Side, type Spot } from './dance';
import { SHAKES, type DanceKey, type PoseKey, type POSES, type ShakeKey } from './data';
import { turnsAt, type GestureKey, type Gestures } from './gestures';
import { shakeAt, slipAt, type Shakes } from './shakes';
import { mirrorLap, mirrorPose } from './twin';
import { Face, type Plea } from './plead';
import type { Wardrobe } from './wardrobe';

export type Who = 'man' | 'woman';
type Joints = [T.Object3D, T.Vector3, T.Quaternion, T.Vector3][];
/** Two friends: who stands on each side (left is `man`'s side, right `woman`'s, whoever they are), and the walk made for that side. */
export type Cast = Record<Who, { root: T.Object3D; is: Who; twin: boolean; clip: T.AnimationClip; wardrobe: Wardrobe }>;
type Rig = {
  /** Which character it is, on whichever side. */
  is: Who;
  /** The skirt on her lap while she sits, and the pleats it takes the place of. */
  lap: T.Mesh | null;
  pleats: T.Object3D | null;
  root: T.Object3D;
  /** Their joints by the owner's names, without dots ("SleeveL"). */
  joints: Map<string, T.Object3D>;
  mixer: T.AnimationMixer;
  poses: [T.AnimationAction, T.AnimationAction, T.AnimationAction];
  /** The side that holds the other's hand, and the free one. */
  inner: 'L' | 'R';
  outer: 'L' | 'R';
  /** Where they stand beside the middle of the two. */
  beside: number;
  sit: { at: T.Vector3; joints: Joints };
  /** Their upper body leaning back under the dome (room 10), and in the hug (room 11): arms half way round, then closed. */
  recline: Joints;
  hug: [Joints, Joints];
  /** How the head's joint is turned while they look straight ahead. */
  rest: T.Quaternion;
  /** The marble couple's three poses. */
  carved: Record<(typeof POSES)[number], Joints>;
  /** For the dances: every joint as the figure was made, and how the held hand is held as they walk. */
  made: Map<string, T.Matrix4>;
  body: Body;
};
type Pose = [T.Vector3, T.Quaternion, T.Vector3];

const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const mirrored = (q: T.Quaternion) => new T.Quaternion(q.x, -q.y, -q.z, q.w);
const smooth = (t: number) => t * t * (3 - 2 * t);

export class Couple {
  /** The two are apart: one walks (the guest), the other waits at a place of the floor. */
  apart: { guest: Who; at: T.Vector3; heading: number } | null = null;
  /** How far each has given their hand: 0 by their side, 1 in the other's. */
  hand = { man: 1, woman: 1 };
  /** How much the one who waits looks towards the guest. */
  glance = 0;
  /** Both turn their heads: to each other (`other`, 0 to 1), then to a place in the world (`w`), hand in hand. */
  gaze: { other: number; at: T.Vector3; w: number } | null = null;
  /** Two friends on the bench share a laugh: `t` seconds into it, and how much of it there is (0 to 1). */
  laugh: { t: number; w: number } | null = null;
  /** 0 standing, 1 seated. */
  seat = 0;
  /** Seated, they lean back and look up (room 10's recliner). */
  recline = false;
  /** One points up with their free arm: 0 by their side, 1 half way, 2 pointing (`side`: 1, his right arm; -1, her left one). */
  point: { who: Who; u: number } | null = null;
  /** How far their arms are round each other, 0 to 1: they stand face to face then (`two`). */
  hug = 0;
  /** They stand as their statue does. */
  carved: PoseKey | null = null;
  /** Someone's free hand on something in the room: where (in the world), and how far the hand is there (0 to 1). */
  grip: { who: Who; at: T.Vector3; w: number } | null = null;
  /** Both free hands flat on something before them, at once: where each palm is (in the world), and how far (0 to 1). */
  press: { man: T.Vector3; woman: T.Vector3; w: number } | null = null;
  /** Each on their own way: where their feet are, which way they face, how far into the walk they are and how much of it is walking. */
  two: Record<Who, { at: T.Vector3; heading: number; time: number; gait: number }> | null = null;
  /** The hands that held each other, each with its fingertips on something: where (in the world), and how far (0 to 1). */
  tips: { man: T.Vector3; woman: T.Vector3; w: number } | null = null;
  /**
   * The gift on its tray (room 13): where the tray is by itself (`at`, `turn`), how far it is in the guest's own carry (`carried`,
   * 0 to 1), whose hands are on it (0 to 1, the hand that held the other's and the free one), and how far each leans over it.
   */
  serve: { tray: T.Object3D; who: Who; at: T.Vector3; turn: number; carried: number; hands: Record<Who, { inner: number; outer: number }>; lean: Record<Who, number> } | null = null;
  /** The farthest a hand on the tray was from its place on it (metres): nobody's arm is stretched to reach it. */
  readonly missed: Record<string, number> = {};
  /**
   * Side by side, an arm round each other's back (room 14): how far their arms are round (`t`, 0 to 1), and how far they have
   * turned to each other (`hug`), the one without the gift with a hand on the other's arm. They stand as `two` says.
   */
  close: { t: number; hug: number; giver: Who } | null = null;
  /** They dance (room 12): a moment of it, and how far they have come into it from how they stand (or `from` another moment). */
  dance: { key: DanceKey; at: Moment; w: number; from: Record<Who, Figure> | null } | null = null;
  /** At the museum's doors (the entrance): one of them alone, asking the other to come. */
  plea: { who: Who; at: Plea } | null = null;
  /** Friends: what each of them is doing (`t` seconds into it), and how far they have come into it from how they stand (0 to 1). */
  gesture: Partial<Record<Who, { key: GestureKey | ShakeKey; t: number; w: number }>> = {};
  gestures: Gestures | null = null;
  shakes: Shakes | null = null;
  /** What they wear follows every pose. */
  wardrobe: Wardrobe | null = null;
  private faces: Partial<Record<Who, Face>> = {};
  /** How they were last drawn, dancing. */
  danced: Record<Who, Figure> | null = null;
  private rigs: Record<Who, Rig>;
  private open: Record<Who, { closed: T.SkinnedMesh[]; open: T.Mesh[]; tip: T.Vector3 }>;
  /** What was changed on top of the clip in the last pose: the clip only writes what moved in it. */
  private changed = new Map<T.Object3D, Pose>();

  constructor(
    private pair: T.Object3D,
    clip: T.AnimationClip,
    /** Two friends: side by side, their hands their own. */
    private friends: Cast | null = null,
  ) {
    const rig = (who: Who): Rig => {
      const one = friends?.[who];
      const is = one?.is ?? who;
      const twin = one?.twin ?? false;
      let top = one?.root ?? pair.getObjectByName(who === 'man' ? 'HandL' : 'HandL_1')!;
      while (top.parent && !/walking.?rig/i.test(top.name)) top = top.parent;
      const joints = new Map<string, T.Object3D>();
      top.traverse((o) => {
        if ((o as T.Bone).isBone) joints.set(o.name.replace(/_\d+$/, ''), o);
      });
      const rest = new T.Quaternion();
      const made = new Map<string, T.Matrix4>();
      top.traverse((o) => {
        (o as T.SkinnedMesh).skeleton?.bones.forEach((b, j) => made.set(b.name.replace(/_\d+$/, ''), (o as T.SkinnedMesh).skeleton.boneInverses[j]!.clone().invert()));
      });
      top.traverse((o) => {
        const { skeleton } = o as T.SkinnedMesh;
        const i = skeleton?.bones.indexOf(joints.get('Head') as T.Bone) ?? -1;
        if (i >= 0) rest.setFromRotationMatrix(skeleton.boneInverses[i]!.clone().invert());
      });
      const names = new Set([...joints.values()].map((o) => o.name));
      const own = new T.AnimationClip(who, clip.duration, (one?.clip ?? clip).tracks.filter((t) => names.has(T.PropertyBinding.parseTrackName(t.name).nodeName)));
      const mixer = new T.AnimationMixer(top);
      const poses = [own, own.clone(), own.clone()].map((c) => mixer.clipAction(c).play()) as Rig['poses'];
      const pose = seated[is];
      const read = (bones: Record<string, number[]>): Joints =>
        Object.entries(twin ? mirrorPose(bones) : bones).flatMap(([name, m]) => {
          const o = joints.get(name.replace('.', ''));
          return o ? [[o, v3(m[0], m[1], m[2]), new T.Quaternion(m[3], m[4], m[5], m[6]), v3(m[7], m[8], m[9])] as Joints[number]] : [];
        });
      return {
        is, root: top, joints, lap: is === 'woman' ? this.skirted(top, twin) : null, pleats: null, mixer, poses, rest, made,
        body: { heads: new Map(), inner: who === 'man' ? 'L' : 'R', held: {} },
        inner: who === 'man' ? 'L' : 'R',
        outer: who === 'man' ? 'R' : 'L',
        beside: who === 'man' ? -0.264 : 0.264,
        sit: {
          at: v3(...(pose.at as [number, number, number])).multiply(v3(twin ? -1 : 1, 1, 1)),
          joints: read(pose.bones),
        },
        recline: read(Object.fromEntries(Object.entries(moves.recline[is]).filter(([name]) => name !== 'Hold'))),
        hug: [read(moves.near[is]), read(moves.hug[is])],
        carved: { hands: read(posed.hands[is]), foreheads: read(posed.foreheads[is]), hug: read(posed.hug[is]) },
      };
    };
    this.rigs = { man: rig('man'), woman: rig('woman') };
    // Two friends walk in with a smile.
    if (friends) for (const who of ['man', 'woman'] as const) (this.faces[who] = new Face(this.rigs[who].root)).cheer();
    this.open = { man: this.opened(this.rigs.man), woman: this.opened(this.rigs.woman) };
    for (const rig of Object.values(this.rigs)) {
      rig.root.traverse((o) => {
        if (rig.is === 'woman' && /walking.?pleats/i.test(o.name) && !(o as T.Mesh).isMesh) rig.pleats = o;
      });
      if (rig.lap) rig.root.add(rig.lap);
    }
    // (How a hand is held is known of friends too: for the dances.)
    this.linking = true;
    this.pose(0, 1);
    this.linking = false;
    for (const rig of Object.values(this.rigs)) {
      for (const [name, m] of rig.made) rig.body.heads.set(name, upright(v3().setFromMatrixPosition(m)));
      rig.root.updateWorldMatrix(true, true);
      const hold = rig.joints.get('Hand' + rig.inner)!.parent!;
      const name = hold.name.replace(/_\d+$/, '');
      rig.body.held = { Hold: this.spot(rig, name), at: this.spot(rig, name), ['Hand' + rig.inner]: this.spot(rig, 'Hand' + rig.inner) };
    }
  }

  /** Where that one's head is, in the world. */
  headOf(who: Who) {
    return this.rigs[who].joints.get('Head')!.getWorldPosition(v3());
  }
  /** Only that one is seen (null: both again). */
  alone(who: Who | null) {
    for (const k of ['man', 'woman'] as const) this.rigs[k].root.visible = !who || k === who;
  }
  private linking = false;
  /** Friends walk shoulder to shoulder, their arms free: a little farther from each other than a couple hand in hand. */
  private apartBy = (who: Who) => (this.friends ? (who === 'man' ? -FRIENDS_ASIDE : FRIENDS_ASIDE) : 0);

  /** The dress's skirt on her lap, in the cloth of the dress. */
  private skirted(root: T.Object3D, twin: boolean) {
    const cloth = new Map<string, T.Material>();
    root.traverse((o) => {
      const mesh = o as T.Mesh;
      if (mesh.isMesh) for (const m of [mesh.material].flat()) cloth.set(m.name, m);
    });
    const g = new T.BufferGeometry();
    const { position, parts } = twin ? mirrorLap(seated.lap) : seated.lap;
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
    const order: number[] = [];
    const materials = Object.entries(parts).map(([name, tris], i) => {
      g.addGroup(order.length, tris.length, i);
      order.push(...tris);
      const m = cloth.get(name)!;
      m.side = T.DoubleSide;
      return m;
    });
    g.setIndex(order);
    g.computeVertexNormals();
    const lap = new T.Mesh(g, materials);
    lap.visible = false;
    return lap;
  }

  /** Where that one's own feet are when the middle of the two is at `x, z` and they face `heading`. */
  beside(who: Who, x: number, z: number, heading: number): [number, number] {
    const b = this.rigs[who].beside + this.apartBy(who);
    return [x + b * Math.cos(heading), z - b * Math.sin(heading)];
  }

  /** `gait`: 1 walking, 0 standing (its two opposite steps, half and half); `time`: seconds into the walk. */
  pose(time: number, gait: number) {
    for (const [o, [p, q, k]] of this.changed) {
      o.position.copy(p);
      o.quaternion.copy(q);
      o.scale.copy(k);
    }
    this.changed.clear();
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const waits = this.apart && this.apart.guest !== who;
      const own = this.two?.[who];
      const steps = own ? own.gait : waits ? 0 : gait;
      // Two of the same are each other's mirror: half a step on, so that the hands between them never swing out together.
      const at = (own ? own.time : time) + (who === 'woman' && this.rigs.man.is === rig.is ? rig.poses[0].getClip().duration / 2 : 0);
      const given = this.friends && !this.linking ? 0 : this.hand[who];
      const free = given < 1 ? this.arm(rig, at, steps) : null;
      this.play(rig, at, steps);
      if (free) this.offer(rig, free, given);
      if (waits && this.glance) this.look(rig);
    }
    this.stand();
    if (this.carved && (this.carved === 'back' || this.carved === 'heroes')) this.friendly(this.carved);
    else if (this.carved)
      for (const who of ['man', 'woman'] as const)
        for (const [o, p, q, k] of this.rigs[who].carved[this.carved as (typeof POSES)[number]]) {
          this.keep(o);
          o.position.copy(p);
          o.quaternion.copy(q);
          o.scale.copy(k);
        }
    if (this.dance) this.step(this.dance);
    if (this.plea) this.plead(this.plea);
    for (const who of ['man', 'woman'] as const) {
      for (const mesh of this.open[who].open) if (mesh.morphTargetInfluences?.length) mesh.morphTargetInfluences[0] = 0;
      const doing = this.gesture[who];
      if (!doing?.w) continue;
      this.act(this.rigs[who], doing);
      if (this.apart && this.apart.guest !== who && this.glance) this.look(this.rigs[who]);
    }
    if (this.hug > 0) for (const who of ['man', 'woman'] as const) this.embrace(this.rigs[who], this.hug);
    if (this.grip?.w) this.grasp(this.grip);
    for (const who of ['man', 'woman'] as const) {
      const [free, { closed, open }] = [(Boolean(this.friends) && !(this.dance && this.dance.key !== 'freestyle' && this.dance.w > 0.6)) || this.plea?.who === who || (Boolean(this.two) && this.hand[who] < 0.5), this.open[who]];
      for (const o of closed) o.visible = !free;
      for (const o of open) {
        o.visible = free;
        o.material = (o.userData.of as T.Mesh).material;
      }
    }
    if (this.tips?.w) for (const who of ['man', 'woman'] as const) this.finger(who, this.tips[who], this.tips.w);
    if (this.press?.w) for (const who of ['man', 'woman'] as const) this.touch(who, this.press[who], this.press.w);
    if (this.close) this.nestle(this.close);
    if (this.serve) this.tend(this.serve);
    if (this.seat > 0) this.sit();
    if (this.gaze && this.gaze.other + this.gaze.w > 0) this.regard(this.gaze);
    if (this.point?.u) this.raise(this.point.who, this.point.u);
    const low = this.seat > 0.55;
    for (const who of ['man', 'woman'] as const) {
      const { lap, pleats } = this.rigs[who];
      const own = (this.friends?.[who].wardrobe ?? this.wardrobe)?.worn.woman !== 'kurdish';
      if (lap) lap.visible = low && own;
      if (pleats) pleats.visible = !low && own;
      this.friends?.[who].wardrobe.settle(this.seat);
    }
    this.wardrobe?.settle(this.seat);
  }
  /** Their own movement: standing straight on both feet, every joint of the upper body as it has it, the inner hand on its own arm. */
  private act(rig: Rig, { key, t, w }: { key: GestureKey | ShakeKey; t: number; w: number }) {
    const who = rig.inner === 'L' ? 'man' : 'woman';
    const twin = this.friends?.[who].twin ?? false;
    const shake = this.shakes && isShake(key) ? shakeAt(this.shakes, key, rig.is, twin, t) : null;
    const turns = shake?.turns ?? (this.gestures && !isShake(key) ? turnsAt(this.gestures, key, rig.is, twin, t) : null);
    if (!turns) return;
    const from = w < 1 ? this.standing(rig) : null;
    this.keep(...rig.joints.values());
    const hand = rig.joints.get('Hand' + rig.inner)!;
    const hold = hand.parent!;
    for (const [name, o] of rig.joints) {
      if (o === hold || o === hand || !rig.made.has(name)) continue;
      const up = rig.made.get(o.parent!.name.replace(/_\d+$/, ''));
      (up ? up.clone().invert().multiply(rig.made.get(name)!) : rig.made.get(name)!).decompose(o.position, o.quaternion, o.scale);
      const q = turns.get(name);
      if (q) o.quaternion.copy(q);
    }
    rig.root.updateWorldMatrix(true, true);
    const forearm = rig.joints.get('Forearm' + rig.inner)!;
    const wrist = new T.Matrix4().compose(v3(0, rig.joints.get('Hand' + rig.outer)!.position.y, 0), turns.get('Hand' + rig.inner) ?? new T.Quaternion(), v3(1, 1, 1)).premultiply(forearm.matrixWorld);
    wrist.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert()).premultiply(hold.parent!.matrixWorld.clone().invert());
    wrist.decompose(hold.position, hold.quaternion, hold.scale);
    // Into it and out of it: one foot after the other, never slid.
    if (from) this.settle(rig, between(from, this.standing(rig), w), w);
    if (!shake) return;
    rig.root.position.y += shake.up * w;
    this.curl(who, shake.curl * w);
    const slip = this.rigs.man.is === this.rigs.woman.is && isShake(key) ? slipAt(key, t) * w : 0;
    if (!slip) return;
    const aside = v3(0, 0, who === 'man' ? slip / 2 : -slip / 2).applyQuaternion(this.pair.getWorldQuaternion(new T.Quaternion()));
    rig.root.updateWorldMatrix(true, true);
    this.reach(rig, rig.inner, hand.getWorldPosition(v3()).add(aside));
  }
  /** The free hand between them, its fingers closing as the designer closes them. */
  private curl(who: Who, w: number) {
    for (const mesh of this.open[who].open) {
      const g = mesh.geometry;
      if (!g.morphAttributes.position) {
        const { is, twin } = this.friends![who];
        const moves = this.shakes!.curls[is][/nails/.test((mesh.userData.of as T.Mesh).name) ? 'nails' : 'hand'];
        if (moves.length !== g.attributes.position!.count * 3) continue;
        g.morphAttributes.position = [new T.BufferAttribute(twin ? moves.map((v, i) => (i % 3 ? v : -v)) : moves, 3)];
        g.morphTargetsRelative = true;
        mesh.updateMorphTargets();
      }
      mesh.morphTargetInfluences![0] = w;
    }
  }
  /** Where a joint is now, and how it is turned from how it was made: in the designer's own measures. */
  private spot(rig: Rig, name: string): Spot {
    const m = rig.root.matrixWorld.clone().invert().multiply(rig.joints.get(name)!.matrixWorld);
    const [p, q, k] = [v3(), new T.Quaternion(), v3()];
    m.decompose(p, q, k);
    return { p: upright(p), q: uprightTurn(q.multiply(new T.Quaternion().setFromRotationMatrix(rig.made.get(name)!).invert())) };
  }
  /** How that one stands now. */
  private standing(rig: Rig): Figure {
    rig.root.updateWorldMatrix(true, true);
    const names = ['Hips', 'Chest', 'Head', 'Hold', 'HandL', 'HandR', 'PleatL', 'PleatR'].filter((k) => rig.joints.has(k));
    const spots = Object.fromEntries(names.map((k) => [k, this.spot(rig, k)]));
    const ahead = v3(0, -1, 0).applyQuaternion(spots.Hips!.q);
    const bent = (k: Side) => {
      const [a, e, b] = [this.spot(rig, 'Sleeve' + k).p, this.spot(rig, 'Forearm' + k).p, spots['Hand' + k]!.p];
      const way = b.clone().sub(a).normalize();
      const pole = e.clone().sub(a);
      pole.addScaledVector(way, -pole.dot(way));
      return pole.length() > 0.004 ? pole.normalize() : ahead.clone().negate();
    };
    return { spots, feet: { L: this.spot(rig, 'FootL'), R: this.spot(rig, 'FootR') }, knees: { L: ahead, R: ahead.clone() }, elbows: { L: bent('L'), R: bent('R') } };
  }
  /** A moment of their dance: the body where the dance has it, feet planted, knees and elbows between. */
  private step({ key, at, w, from }: NonNullable<Couple['dance']>) {
    const now = {} as Record<Who, Figure>;
    // The dance counts from the floor itself.
    const up = this.pair.position.y;
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const to = figure(key, rig.body, who === 'man' ? -1 : 1, at);
      for (const { p } of [...Object.values(to.spots), to.feet.L, to.feet.R]) {
        p.z -= up;
        // (And from the middle of the two, wherever each of them walks.)
        p.x -= this.apartBy(who);
      }
      const pose = w < 1 ? between(from?.[who] ?? this.standing(rig), to, w) : to;
      now[who] = pose;
      this.settle(rig, pose, w);
    }
    this.danced = now;
  }
  /** One body as a figure has it: the limbs between, never stretched. */
  private settle(rig: Rig, pose: Figure, w = 1) {
    this.keep(...rig.joints.values());
    const world = new Map<T.Object3D, T.Matrix4>();
    const set = (name: string, p: T.Vector3, q: T.Quaternion) => {
      const o = rig.joints.get(name)!;
      const m = new T.Matrix4().compose(level(p), levelTurn(q).multiply(new T.Quaternion().setFromRotationMatrix(rig.made.get(name)!)), v3(1, 1, 1));
      world.set(o, m);
      const over = world.get(o.parent!);
      (over ? over.clone().invert().multiply(m) : m.clone()).decompose(o.position, o.quaternion, o.scale);
    };
    const { spots } = pose;
    const heads = rig.body.heads;
    const hung = (name: string, by: string) => heads.get(name)!.clone().sub(heads.get(by)!).applyQuaternion(spots[by]!.q).add(spots[by]!.p);
    const long = (a: string, b: string) => heads.get(a)!.distanceTo(heads.get(b)!);
    /** The two parts of a limb, turned with the body they hang from. */
    const limb = (parts: [string, string], by: string, p: T.Vector3, q: T.Vector3, l: number, h: number, pole: T.Vector3, loose = false) => {
      const [mid, end] = bend(p, q, l, h, pole);
      const own = spots[by]!.q;
      const upper = new T.Quaternion();
      const along = (a: T.Vector3, b: T.Vector3) => own.clone().multiply(new T.Quaternion().setFromUnitVectors(v3(0, 0, -1), b.clone().sub(a).normalize().applyQuaternion(own.clone().invert())));
      upper.copy(along(p, mid));
      set(parts[0], p, upper);
      // An arm over their heads: the forearm goes on from the upper arm, so that it never turns round itself.
      const on = () => new T.Quaternion().setFromUnitVectors(mid.clone().sub(p).normalize(), end.clone().sub(mid).normalize()).multiply(upper);
      set(parts[1], mid, loose ? on() : along(mid, end));
      return end;
    };
    for (const k of ['L', 'R'] as const) {
      const name = 'Pleat' + k;
      if (!heads.has(name)) continue;
      const own = spots[name]?.q ?? spots.Hips!.q;
      spots[name] = { p: hung(name, 'Hips'), q: own.clone().slerp(skirt(spots.Hips!.q, hung('Thigh' + k, 'Hips'), pose.feet[k].p), Math.min(1, w * 6)) };
    }
    for (const name of ['Hips', 'Chest', 'Head', 'PleatL', 'PleatR', ...(pose.loose ? [] : ['Hold', 'Hand' + rig.inner])]) if (spots[name]) set(name, name === 'Chest' ? hung('Chest', 'Hips') : name === 'Head' ? hung('Head', 'Chest') : spots[name]!.p, spots[name]!.q);
    for (const k of ['L', 'R'] as const) {
      const foot = limb(['Thigh' + k, 'Calf' + k], 'Hips', hung('Thigh' + k, 'Hips'), pose.feet[k].p, long('Thigh' + k, 'Calf' + k), long('Calf' + k, 'Foot' + k), pose.knees[k]);
      set('Foot' + k, foot, pose.feet[k].q);
      const hand = spots['Hand' + k]!;
      const wrist = limb(['Sleeve' + k, 'Forearm' + k], 'Chest', hung('Sleeve' + k, 'Chest'), hand.p, long('Sleeve' + k, 'Forearm' + k), long('Forearm' + k, 'Hand' + k), pose.elbows[k], Boolean(pose.loose));
      if (pose.loose) {
        this.follow(rig, k, pose.loose[k], world.get(rig.joints.get('Forearm' + k)!)!);
        continue;
      }
      if (k !== rig.inner) set('Hand' + k, wrist, hand.q);
    }
  }

  /** A free hand on its own forearm (which is at `forearm`, in the figure's own measures). */
  private follow(rig: Rig, k: Side, turn: T.Quaternion, forearm: T.Matrix4) {
    const hand = rig.joints.get('Hand' + k)!;
    const own = rig.joints.get('Hand' + rig.outer)!;
    const on = new T.Matrix4().compose(v3(0, own.position.y, 0), turn, v3(1, 1, 1));
    if (k === rig.outer) return on.decompose(hand.position, hand.quaternion, hand.scale);
    const hold = hand.parent!;
    this.keep(hold, hand);
    rig.root.updateWorldMatrix(true, false);
    hold.parent!.updateWorldMatrix(true, false);
    const at = on.premultiply(forearm).premultiply(rig.root.matrixWorld);
    at.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert()).premultiply(hold.parent!.matrixWorld.clone().invert());
    at.decompose(hold.position, hold.quaternion, hold.scale);
  }

  /** Who asks, as `at` has it: feet on the floor, the arms by their own lengths, the free hand of the held pose the other's mirror. */
  private plead({ who, at }: NonNullable<Couple['plea']>) {
    const rig = this.rigs[who];
    const { heads } = rig.body;
    const y = v3(0, 0, 1);
    const round = (axis: T.Vector3, a: number) => new T.Quaternion().setFromAxisAngle(axis, a);
    // In the designer's measures: up is z, and they look along -y.
    const [side, ahead] = [v3(1, 0, 0), v3(0, -1, 0)];
    const body = round(ahead, at.lean).multiply(round(side, at.bow));
    const hips = new T.Quaternion().slerp(body, 0.4);
    const down = Math.min(rig.is === 'man' ? 0.22 : 0.13, 0.95 * (1 - Math.cos(at.knees)));
    const from = heads.get('Hips')!;
    const spots: Figure['spots'] = {
      Hips: { p: v3(from.x, from.y + 0.16 * Math.sin(at.bow), from.z - down + at.jump), q: hips },
      Chest: { p: v3(), q: body },
      // Bowed, they still look at whoever is asked.
      Head: { p: v3(), q: body.clone().multiply(round(side, at.head.pitch - 0.42 * at.bow)).multiply(round(y, at.head.yaw)).multiply(round(ahead, at.head.roll)) },
      Hold: { p: heads.get('Hold') ?? v3(), q: new T.Quaternion() },
    };
    const chest = heads.get('Chest')!.clone().sub(from).applyQuaternion(hips).add(spots.Hips!.p);
    spots.Chest!.p.copy(chest);
    const far = (a: string, b: string) => heads.get(a)!.distanceTo(heads.get(b)!);
    const { inner, outer } = rig;
    const long = [far('Sleeve' + outer, 'Forearm' + outer), far('Forearm' + outer, 'Hand' + outer)] as const;
    const elbows = {} as Figure['elbows'];
    const feet = {} as Figure['feet'];
    for (const [k, s] of [['L', 1], ['R', -1]] as const) {
      const [raised, bent] = at.arms[k];
      const total = raised + bent;
      const upper = v3(s * Math.sin(raised), -0.1, -Math.cos(raised)).normalize();
      // A hand before the hip or at the head stays clear of the body.
      const lower = v3(s * Math.sin(total), -0.14 - 0.3 * Math.max(0, -Math.sin(total)) * (Math.cos(total) > 0 ? 1 : 0.4), -Math.cos(total)).normalize();
      const elbow = upper.multiplyScalar(long[0]);
      const hand = elbow.clone().addScaledVector(lower, long[1]);
      const shoulder = heads.get('Sleeve' + k)!.clone().sub(heads.get('Chest')!).applyQuaternion(body).add(chest);
      const turned = body.clone().multiply(new T.Quaternion().setFromUnitVectors(v3(0, 0, -1), lower));
      spots['Hand' + k] = { p: shoulder.add(hand.applyQuaternion(body)), q: turned };
      // Nearly straight, an arm bends backwards.
      elbows[k] = elbow.clone().addScaledVector(v3(0, 1, 0), 0.03).applyQuaternion(body);
      const foot = heads.get('Foot' + k)!;
      const lift = at.feet[k];
      feet[k] = { p: v3(foot.x + s * 0.035, foot.y - 0.1 * lift, foot.z + 0.17 * lift + at.jump), q: round(side, -0.25 * lift) };
    }
    // Alone, in the middle.
    rig.root.position.set(-rig.beside, 0, 0);
    this.settle(rig, { spots, feet, knees: { L: ahead.clone(), R: ahead.clone() }, elbows });
    // The hand that holds the other's in the rest of the museum is free here: the outer one's mirror.
    rig.root.updateWorldMatrix(true, true);
    const [free, forearm, hand] = [rig.joints.get('Hand' + outer)!, rig.joints.get('Forearm' + inner)!, rig.joints.get('Hand' + inner)!];
    const hold = hand.parent!;
    const wrist = new T.Matrix4().compose(v3(-free.position.x, free.position.y, free.position.z), mirrored(free.quaternion), v3(1, 1, 1)).premultiply(forearm.matrixWorld);
    wrist.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert()).premultiply(hold.parent!.matrixWorld.clone().invert());
    wrist.decompose(hold.position, hold.quaternion, v3());
    (this.faces[who] ??= new Face(rig.root)).show(at.face);
  }
  /** Only one of them is seen (at the doors); nobody: both again, their faces as they were made. */
  only(who: Who | null) {
    for (const k of ['man', 'woman'] as const) this.rigs[k].root.visible = !who || k === who;
    if (!who) for (const face of Object.values(this.faces)) if (this.friends) face.cheer(); else face.rest();
  }
  /** Where the fingers of that one's free hand are, in the world. */
  fingers(who: Who, out = v3()) {
    const hand = this.rigs[who].joints.get('Hand' + this.rigs[who].outer)!;
    hand.updateWorldMatrix(true, false);
    return out.set(0, 0.105, 0).applyMatrix4(hand.matrixWorld);
  }

  /** Kept as the clip left it, before it is changed. */
  private keep(...joints: T.Object3D[]) {
    for (const o of joints) if (!this.changed.has(o)) this.changed.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
  }

  private play(rig: Rig, time: number, gait: number) {
    const [walk, left, right] = rig.poses;
    const { duration } = walk.getClip();
    walk.time = ((time % duration) + duration) % duration;
    left.time = 0;
    right.time = duration / 2;
    walk.setEffectiveWeight(gait);
    left.setEffectiveWeight((1 - gait) / 2);
    right.setEffectiveWeight((1 - gait) / 2);
    rig.mixer.update(0);
  }

  /** The free arm half a step later, mirrored: what the other arm does when nobody holds its hand. */
  private arm(rig: Rig, time: number, gait: number) {
    this.play(rig, time + rig.poses[0].getClip().duration / 2, gait);
    return ['Sleeve', 'Forearm', 'Hand'].map((k) => mirrored(rig.joints.get(k + rig.outer)!.quaternion));
  }

  /** The inner arm between hanging free (0) and the held hand (1); the hand always stays on its wrist. */
  private offer(rig: Rig, [upper, lower, palm]: T.Quaternion[], w: number) {
    const s = smooth(w);
    const sleeve = rig.joints.get('Sleeve' + rig.inner)!;
    const forearm = rig.joints.get('Forearm' + rig.inner)!;
    const hand = rig.joints.get('Hand' + rig.inner)!;
    const hold = hand.parent!;
    this.keep(sleeve, forearm, hold);
    sleeve.quaternion.copy(upper!.clone().slerp(sleeve.quaternion, s));
    forearm.quaternion.copy(lower!.clone().slerp(forearm.quaternion, s));
    rig.root.updateWorldMatrix(true, true);
    const into = rig.root.matrixWorld.clone().invert();
    const held = hand.matrixWorld.clone().premultiply(into);
    const free = new T.Matrix4().compose(rig.joints.get('Hand' + rig.outer)!.position, palm!, v3(1, 1, 1)).premultiply(forearm.matrixWorld).premultiply(into);
    const [p, q, k] = [v3(), new T.Quaternion(), v3()];
    const [p1, q1] = [v3(), new T.Quaternion()];
    held.decompose(p1, q1, k);
    free.decompose(p, q, k);
    const at = new T.Matrix4().compose(p.lerp(p1, s), q.slerp(q1, s), v3(1, 1, 1));
    at.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert());
    at.decompose(hold.position, hold.quaternion, k);
  }

  /** The one who waits turns their head to the guest, as far as a neck goes. */
  private look(rig: Rig) {
    const { at, heading } = this.apart!;
    const [x, z] = [this.pair.position.x - at.x, this.pair.position.z - at.z];
    const off = Math.atan2(x, z) - heading;
    const turn = Math.max(-0.95, Math.min(0.95, Math.atan2(Math.sin(off), Math.cos(off)))) * this.glance;
    const y = v3(0, 1, 0);
    for (const [name, share] of [['Chest', 0.3], ['Head', 0.7]] as const) {
      const o = rig.joints.get(name)!;
      this.keep(o);
      const parent = o.parent!.getWorldQuaternion(new T.Quaternion());
      o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(y.clone().applyQuaternion(parent.invert()), turn * share));
    }
  }

  /** From their necks, as far as a neck goes: each from their own height, the held hands left as they are. */
  private regard({ other, at, w }: NonNullable<Couple['gaze']>) {
    const heads = { man: this.rigs.man.joints.get('Head')!, woman: this.rigs.woman.joints.get('Head')! };
    this.pair.updateWorldMatrix(true, true);
    const eyes = { man: heads.man.getWorldPosition(v3()), woman: heads.woman.getWorldPosition(v3()) };
    // The owner's walk already turns their heads a little: where they look is set, not added.
    const to = (from: T.Vector3, goal: T.Vector3, heading: number) => {
      const upright = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), heading);
      const d = goal.clone().sub(from);
      const off = Math.atan2(d.x, d.z) - heading;
      const yaw = Math.atan2(Math.sin(off), Math.cos(off));
      // Leaning back, the neck goes farther up.
      const pitch = Math.max(-0.42, Math.min(this.recline && this.seat === 1 ? 0.78 : 0.56, Math.atan2(d.y, Math.hypot(d.x, d.z))));
      return upright.multiply(new T.Quaternion().setFromEuler(new T.Euler(-pitch, Math.max(-0.92, Math.min(0.92, yaw)), 0, 'YXZ')));
    };
    for (const who of ['man', 'woman'] as const) {
      const o = heads[who];
      const { rest } = this.rigs[who];
      const heading = this.two?.[who].heading ?? this.pair.rotation.y;
      const q = o
        .getWorldQuaternion(new T.Quaternion())
        .slerp(to(eyes[who], eyes[who === 'man' ? 'woman' : 'man'], heading).multiply(rest), other)
        .slerp(to(eyes[who], at, heading).multiply(rest), w);
      this.keep(o);
      o.quaternion.copy(o.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
      o.updateWorldMatrix(false, true);
      // Their heads lean together.
      if (this.close) spin(o, v3(Math.sin(heading), 0, Math.cos(heading)), (who === 'man' ? -1 : 1) * (this.friends ? 0.03 : 1) * (0.194 * this.close.t + 0.035 * this.close.hug) * Math.min(1, other + w));
    }
  }

  /** Each where they stand: together, or one waiting and the guest alone in the middle of the way. */
  private stand() {
    for (const who of ['man', 'woman'] as const) {
      const { root, beside } = this.rigs[who];
      root.position.set(this.apartBy(who), 0, 0);
      root.rotation.set(0, 0, 0);
      const own = this.two?.[who];
      if (own) {
        const turn = own.heading - this.pair.rotation.y;
        const y = v3(0, 1, 0);
        root.position.copy(own.at).sub(this.pair.position).applyAxisAngle(y, -this.pair.rotation.y).sub(v3(beside, 0, 0).applyAxisAngle(y, turn));
        root.rotation.y = turn;
      }
      if (!this.apart) continue;
      if (who === this.apart.guest) {
        root.position.x = -beside;
        continue;
      }
      const { at, heading } = this.apart;
      const turn = heading - this.pair.rotation.y;
      const p = at.clone().sub(this.pair.position).applyAxisAngle(v3(0, 1, 0), -this.pair.rotation.y);
      root.position.copy(p);
      root.rotation.y = turn;
    }
  }

  private sit() {
    const s = smooth(this.seat);
    const lean = Math.sin(this.seat * Math.PI) * 0.42;
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const feet = ['FootL', 'FootR'].map((k) => rig.joints.get(k)!);
      const inRig = (o: T.Object3D) => rig.root.worldToLocal(o.getWorldPosition(v3())).add(rig.root.position);
      const middle = () => {
        rig.root.updateWorldMatrix(true, true);
        return inRig(feet[0]!).add(inRig(feet[1]!)).multiplyScalar(0.5);
      };
      const from = middle();
      const was = new Map<T.Object3D, Pose>();
      for (const [o, p, q, k] of rig.sit.joints) {
        this.keep(o);
        was.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
        o.position.copy(p);
        o.quaternion.copy(q);
        o.scale.copy(k);
      }
      if (this.recline)
        for (const [o, p, q, k] of rig.recline) {
          o.position.copy(p);
          o.quaternion.copy(q);
          o.scale.copy(k);
        }
      // The pair faces the picture (half round), the owner's pose with them.
      // Two friends sit beside each other, not against each other.
      rig.root.position.set(this.friends ? (who === 'man' ? -FRIENDS_SEAT : FRIENDS_SEAT) : -rig.sit.at.x, 0, -SEAT_BACK);
      const to = middle();
      for (const [o, [p, q, k]] of was) {
        o.position.lerpVectors(p, o.position, s);
        o.quaternion.copy(q.slerp(o.quaternion, s));
        o.scale.lerpVectors(k, o.scale, s);
      }
      rig.root.position.multiplyScalar(s);
      rig.joints.get('Chest')!.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(v3(1, 0, 0), lean));
      rig.joints.get('Head')!.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(v3(1, 0, 0), -lean * 0.5));
      // Their feet stay on the floor while they sit down.
      rig.joints.get('Hips')!.position.add(from.lerp(to, s).sub(middle()));
      if (this.friends) this.rested(rig, s);
      else if (s < 1) this.reach(rig, rig.inner, rig.joints.get('Hand' + rig.inner)!.getWorldPosition(v3()));
    }
  }

  /** Two friends as their statue stands: back to back, arms folded; or the owner's superheroes, an arm up and a hand on the hip. */
  private friendly(pose: 'back' | 'heroes') {
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const s = who === 'man' ? -1 : 1;
      const turn = pose === 'back' ? s * BACK.turn : 0;
      rig.root.rotation.y = turn;
      rig.root.position.set(s * (pose === 'back' ? BACK.apart : HEROES), 0, 0).sub(v3(rig.beside, 0, 0).applyAxisAngle(v3(0, 1, 0), turn));
      this.act(rig, { key: 'Superheroes', t: pose === 'back' ? 0 : 1.4, w: 1 });
      if (pose === 'heroes') continue;
      spin(rig.joints.get('Head')!, v3(0, 1, 0), -turn * 0.45);
      rig.root.updateWorldMatrix(true, true);
      const facing = rig.root.getWorldQuaternion(new T.Quaternion());
      const chest = rig.joints.get('Chest')!.getWorldPosition(v3());
      const big = rig.is === 'man' ? 1 : 0.86;
      // One forearm over the other, each hand by the other arm.
      for (const [k, up, out] of [[rig.inner, 0.045, 0.19], [rig.outer, 0.085, 0.235]] as const) {
        const c = k === 'L' ? -1 : 1;
        const at = v3(c * 0.1 * big, up * big, out).applyQuaternion(facing).add(chest);
        this.lay(rig, k, at, v3(c, 0.12, -0.25).applyQuaternion(facing).normalize(), v3(0, 0, -1).applyQuaternion(facing), 1, v3(0, 0, 0));
      }
    }
  }

  /** A friend on the bench: each hand on their own lap, and their laugh, the whole back in it, the hands still there. */
  private rested(rig: Rig, s: number) {
    const who: Who = rig.inner === 'L' ? 'man' : 'woman';
    const { t, w } = this.laugh ?? { t: 0, w: 0 };
    if (w && this.gestures) {
      const turns = turnsAt(this.gestures, 'Laugh', rig.is, this.friends![who].twin, t);
      for (const name of ['Chest', 'Head']) rig.joints.get(name)!.quaternion.multiply(new T.Quaternion().slerp(turns.get(name)!, w * s));
    }
    this.faces[who]?.show({ fed: -0.3 - 0.45 * w, blink: 0.22 * w, happy: 1 + 1.6 * w, start: 0.1 + 0.5 * w });
    rig.root.updateWorldMatrix(true, true);
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    for (const k of ['L', 'R'] as const) {
      const [hip, knee] = [`Thigh${k}`, `Calf${k}`].map((n) => rig.joints.get(n)!.getWorldPosition(v3())) as [T.Vector3, T.Vector3];
      const along = knee.clone().sub(hip).normalize();
      // Before the thigh as it is still upright, over it once it is level.
      const up = v3(0, 1, 0.6).applyQuaternion(facing);
      up.addScaledVector(along, -up.dot(along)).normalize();
      const wrist = hip.lerp(knee, LAP.along).addScaledVector(up, LAP.over[rig.is]);
      const inwards = v3(k === 'L' ? -LAP.in : LAP.in, 0, 0).applyQuaternion(facing);
      this.lay(rig, k, wrist, along.clone().add(inwards).addScaledVector(up, -0.12).normalize(), up.clone().negate(), Math.max(0, (s - 0.3) / 0.7), v3(0, 0, 0));
    }
  }

  /** The free arm goes up and points, the hand along it (the owner's own directions for a pair that faces -z). */
  private raise(who: Who, u: number) {
    const rig = this.rigs[who];
    const s = rig.outer === 'R' ? 1 : -1;
    rig.root.updateWorldMatrix(true, true);
    POINT.forEach(([name, half, up]) => {
      const o = rig.joints.get(name + rig.outer)!;
      this.keep(o);
      const q = o.getWorldQuaternion(new T.Quaternion());
      const now = v3(0, 1, 0).applyQuaternion(q);
      const [a, b] = [half, up].map(([x, y, z]) => v3(x! * s, y, z).normalize()) as [T.Vector3, T.Vector3];
      const way = now.clone().lerp(a, smooth(Math.min(1, u))).normalize();
      way.lerp(b, smooth(Math.max(0, u - 1))).normalize();
      o.quaternion.copy(o.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromUnitVectors(now, way).multiply(q)));
      o.updateWorldMatrix(false, true);
    });
  }

  /** Arms round each other: from where they are, half way round, then closed. The legs stay as they stand. */
  private embrace(rig: Rig, w: number) {
    const forearm = rig.joints.get('Forearm' + rig.inner)!;
    const hold = rig.joints.get('Hand' + rig.inner)!.parent!;
    rig.root.updateWorldMatrix(true, true);
    // The hand that held the other's hangs from a joint of its own: led by its forearm.
    const on = forearm.matrixWorld.clone().invert().multiply(hold.matrixWorld);
    // Hanging, the palms face the body.
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    const palms = (['L', 'R'] as const).map((k) => v3(k === 'R' ? 1 : -1, 0, 0).applyQuaternion(facing.clone().premultiply(rig.joints.get('Hand' + k)!.getWorldQuaternion(new T.Quaternion()).invert())));
    const [near, closed] = rig.hug;
    // Her head leans a little less far than in the film: her neck stays under the hijab.
    const head = rig.is === 'woman' ? rig.joints.get('Head')! : null;
    const neck = head?.position.clone();
    const [a, b] = [smooth(Math.min(1, w * 2)), smooth(Math.max(0, w * 2 - 1))];
    near.forEach(([o, p, q, k], i) => {
      const [, p1, q1, k1] = closed[i]!;
      const own: Pose = [v3(), new T.Quaternion(), v3()];
      if (o === hold) on.decompose(...own);
      else {
        own[0].copy(o.position);
        own[1].copy(o.quaternion);
        own[2].copy(o.scale);
      }
      own[0].lerp(p, a).lerp(p1, b);
      own[1].slerp(q, a).slerp(q1, b);
      own[2].lerp(k, a).lerp(k1, b);
      this.keep(o);
      if (o === hold) on.compose(...own);
      else {
        o.position.copy(own[0]);
        o.quaternion.copy(own[1]);
        o.scale.copy(own[2]);
      }
    });
    if (neck) head!.position.lerp(neck, HUG_NECK);
    rig.root.updateWorldMatrix(true, true);
    hold.parent!.matrixWorld.clone().invert().multiply(forearm.matrixWorld).multiply(on).decompose(hold.position, hold.quaternion, hold.scale);
    rig.root.updateWorldMatrix(true, true);
    (['L', 'R'] as const).forEach((k, i) => this.rest(rig, k, palms[i]!, b));
  }
  /** In the hug: the palm turned to the other's back and laid on it, the forearm with it. */
  private rest(rig: Rig, side: 'L' | 'R', palm: T.Vector3, w: number) {
    if (!w) return;
    const other = this.rigs[rig === this.rigs.man ? 'woman' : 'man'];
    const [lower, hand] = ['Forearm', 'Hand'].map((k) => rig.joints.get(k + side)!) as [T.Object3D, T.Object3D];
    const [p, q] = [hand.getWorldPosition(v3()), hand.getWorldQuaternion(new T.Quaternion())];
    const f = v3(0, 1, 0).applyQuaternion(q);
    const spine = other.joints.get('Chest')!.getWorldPosition(v3());
    const goal = v3(spine.x - p.x, 0, spine.z - p.z);
    const flat = goal.clone().normalize();
    goal.addScaledVector(f, -goal.dot(f)).normalize();
    const now = palm.clone().applyQuaternion(q);
    const angle = Math.atan2(now.clone().cross(goal).dot(f), now.dot(goal)) * w;
    const wrist = p.addScaledVector(flat, HUG_IN[rig.is] * w);
    this.reach(rig, side, wrist);
    const along = v3(0, 1, 0).applyQuaternion(lower.getWorldQuaternion(new T.Quaternion()));
    spin(lower, along, angle * 0.6);
    lower.updateWorldMatrix(false, true);
    const world = new T.Matrix4().compose(wrist, q.premultiply(new T.Quaternion().setFromAxisAngle(f, angle)), hand.getWorldScale(v3()));
    // The inner hand hangs from a joint of its own.
    const top = side === rig.inner ? hand.parent! : hand;
    if (top !== hand) world.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert());
    world.premultiply(top.parent!.matrixWorld.clone().invert()).decompose(top.position, top.quaternion, v3());
    top.updateWorldMatrix(false, true);
  }

  /** The free hand reaches forward and closes on something hanging: the palm beside it, the fingers past it. */
  private grasp({ who, at, w }: NonNullable<Couple['grip']>) {
    const rig = this.rigs[who];
    const s = smooth(w);
    const hand = rig.joints.get('Hand' + rig.outer)!;
    this.keep(rig.joints.get('Sleeve' + rig.outer)!, rig.joints.get('Forearm' + rig.outer)!, hand);
    rig.root.updateWorldMatrix(true, true);
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    const [p, q] = [hand.getWorldPosition(v3()), hand.getWorldQuaternion(new T.Quaternion())];
    const inward = rig.outer === 'R' ? 1 : -1;
    const wrist = at.clone().add(v3(-inward * GRIP.beside, GRIP.up, -GRIP.reach).applyQuaternion(facing));
    this.reach(rig, rig.outer, p.lerp(wrist, s));
    const fingers = v3(0, 1, 0).applyQuaternion(q);
    const goal = new T.Quaternion().setFromUnitVectors(fingers, v3(inward * 0.12, 0.1, 1).normalize().applyQuaternion(facing)).multiply(q);
    hand.quaternion.copy(hand.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.slerp(goal, s)));
    hand.updateWorldMatrix(false, true);
  }

  /** The free hand flat against something in front: the palm on it, the fingers up. */
  private touch(who: Who, at: T.Vector3, w: number) {
    const rig = this.rigs[who];
    const s = smooth(w);
    const hand = rig.joints.get('Hand' + rig.outer)!;
    this.keep(rig.joints.get('Sleeve' + rig.outer)!, rig.joints.get('Forearm' + rig.outer)!, hand);
    rig.root.updateWorldMatrix(true, true);
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    const inward = rig.outer === 'R' ? 1 : -1;
    const [p, q] = [hand.getWorldPosition(v3()), hand.getWorldQuaternion(new T.Quaternion())];
    // Hanging, the palm faces the body.
    const palm = v3(inward, 0, 0).applyQuaternion(facing).applyQuaternion(q.clone().invert());
    const goal = basis(v3(inward * PALM.lean, 1, 0.16).applyQuaternion(facing), v3(0, 0, 1).applyQuaternion(facing)).multiply(basis(v3(0, 1, 0), palm).invert());
    const wrist = at.clone().add(v3(0, PALM.below, -PALM.off).applyQuaternion(facing));
    // Up in front of them, then onto it.
    this.reach(rig, rig.outer, p.lerp(wrist, s).add(v3(0, 0, 0.05 * Math.sin(s * Math.PI)).applyQuaternion(facing)));
    hand.quaternion.copy(hand.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.slerp(goal, s)));
    hand.updateWorldMatrix(false, true);
  }

  /** Arms round each other's back, side by side: the owner's portrait (package 14, pair.py). */
  private nestle({ t, hug, giver }: NonNullable<Couple['close']>) {
    const side = { man: -1, woman: 1 } as const;
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const chest = rig.joints.get('Chest')!;
      this.keep(chest);
      rig.root.updateWorldMatrix(true, true);
      const heading = this.two?.[who].heading ?? this.pair.rotation.y;
      spin(chest, v3(Math.sin(heading), 0, Math.cos(heading)), side[who] * (0.116 * t + 0.035 * hug));
      rig.root.updateWorldMatrix(true, true);
    }
    for (const who of ['man', 'woman'] as const) {
      const rig = this.rigs[who];
      const s = side[who];
      const other = this.rigs[who === 'man' ? 'woman' : 'man'].joints.get('Chest')!.getWorldPosition(v3());
      const [x, y, z] = ROUND[rig.is];
      const wrist = v3(other.x - s * x, y, other.z + z);
      // Behind their back on its way there, never through it.
      this.lay(rig, rig.inner, wrist, v3(-s * 0.31, -0.2, 1), other.clone().sub(wrist).setY(0), t, v3(0, 0, -0.26));
      if (who !== giver || !hug) continue;
      const [a, b, c] = ON_ARM[rig.is];
      const palm = v3(other.x - s * a, b, other.z + c);
      this.lay(rig, rig.outer, palm, v3(-s, -0.15, 0.2), v3(0, 0, -1), hug, v3(0, 0, 0.1));
    }
  }

  /** The tray where it is now, and the hands on it: the giver's on its two sides, the guest's under it. */
  private tend({ tray, who, at, turn, carried, hands, lean }: NonNullable<Couple['serve']>) {
    for (const w of ['man', 'woman'] as const) {
      if (!lean[w]) continue;
      const [chest, head] = [this.rigs[w].joints.get('Chest')!, this.rigs[w].joints.get('Head')!];
      this.keep(chest, head);
      this.rigs[w].root.updateWorldMatrix(true, true);
      const across = v3(1, 0, 0).applyQuaternion(this.rigs[w].root.getWorldQuaternion(new T.Quaternion()));
      spin(chest, across, lean[w]);
      chest.updateWorldMatrix(false, true);
      spin(head, across, -lean[w] * 0.5);
    }
    const y = v3(0, 1, 0);
    const guest = this.rigs[who];
    guest.root.updateWorldMatrix(true, true);
    const heading = this.two?.[who].heading ?? this.pair.rotation.y;
    // Carried, it goes with their body, step by step.
    const chest = guest.joints.get('Chest')!.getWorldPosition(v3());
    const [aside, up, before] = CARRY[guest.is];
    const mine = v3(who === 'man' ? -Math.abs(aside) : Math.abs(aside), up, before).applyAxisAngle(y, heading).add(chest);
    const way = turn + Math.atan2(Math.sin(heading - turn), Math.cos(heading - turn)) * carried;
    const p = at.clone().lerp(mine, carried);
    tray.quaternion.setFromAxisAngle(y, way);
    tray.position.copy(p);
    if (tray.parent) {
      tray.parent.updateWorldMatrix(true, false);
      tray.parent.worldToLocal(tray.position);
      tray.quaternion.premultiply(tray.parent.getWorldQuaternion(new T.Quaternion()).invert());
    }
    for (const w of ['man', 'woman'] as const) {
      const { inner, outer } = hands[w];
      const rig = this.rigs[w];
      if (inner) this.support(rig, rig.inner, p, way, inner, w !== who);
      if (outer) this.support(rig, rig.outer, p, way, outer, w !== who);
    }
  }
  /** A hand on the tray: its palm on the rim beside it (`side`), or under it with the fingers to its middle. */
  private support(rig: Rig, k: 'L' | 'R', tray: T.Vector3, turn: number, w: number, side: boolean) {
    const inward = k === 'R' ? 1 : -1;
    const round = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), turn);
    let [wrist, fingers, face]: T.Vector3[] = [];
    if (side) {
      wrist = v3(-inward * RIM.beside, RIM.up, -RIM.back);
      fingers = v3(inward * 0.2, -0.04, 1);
      face = v3(inward, 0.1, 0);
    } else if (k === rig.inner) {
      // From behind it, where the giver's hands aren't.
      wrist = v3(inward * -0.045, UNDER.down, -UNDER.out);
      fingers = v3(inward * 0.25, 0.04, 1);
      face = v3(0, 1, 0);
    } else {
      wrist = v3(-inward * 0.1, UNDER.down, -0.125);
      fingers = v3(inward * 0.6, 0.04, 1);
      face = v3(0, 1, 0);
    }
    wrist!.applyQuaternion(round).add(tray);
    // Up and over the stand's edge on its way.
    const far = this.lay(rig, k, wrist!, fingers!.applyQuaternion(round), face!.applyQuaternion(round), w, v3(0, side ? 0.1 : -0.09, 0));
    if (w === 1) this.missed[(side ? 'giver ' : 'guest ') + (k === rig.inner ? 'inner' : 'outer')] = far;
  }
  /**
   * A hand brought to a place (its wrist, which way its fingers point and its palm faces, all in the world), `over`: by which
   * way round. Returns how far the wrist still is from it.
   */
  private lay(rig: Rig, k: 'L' | 'R', wrist: T.Vector3, fingers: T.Vector3, face: T.Vector3, w: number, over: T.Vector3) {
    const s = smooth(w);
    const hand = rig.joints.get('Hand' + k)!;
    // The hand that held the other's hangs from a joint of its own.
    const top = k === rig.inner ? hand.parent! : hand;
    this.keep(rig.joints.get('Sleeve' + k)!, rig.joints.get('Forearm' + k)!, top);
    rig.root.updateWorldMatrix(true, true);
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    const [p, q] = [hand.getWorldPosition(v3()), hand.getWorldQuaternion(new T.Quaternion())];
    // Hanging, the palm faces the body.
    const palm = v3(k === 'R' ? 1 : -1, 0, 0).applyQuaternion(facing).applyQuaternion(q.clone().invert());
    const goal = basis(fingers, face).multiply(basis(v3(0, 1, 0), palm).invert());
    this.reach(rig, k, p.lerp(wrist, s).addScaledVector(over, Math.sin(s * Math.PI)));
    // On the wrist, wherever the arm could take it.
    const end = rig.joints.get('Forearm' + k)!.localToWorld(v3().copy(rig.joints.get('Hand' + rig.outer)!.position));
    const world = new T.Matrix4().compose(end, q.slerp(goal, s), v3().setFromMatrixScale(hand.matrixWorld));
    if (top !== hand) world.multiply(new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert());
    world.premultiply(top.parent!.matrixWorld.clone().invert()).decompose(top.position, top.quaternion, v3());
    top.updateWorldMatrix(false, true);
    return end.distanceTo(wrist);
  }

  /** The hand that held the other's reaches out, and the tip of its longest finger rests on a point, the palm down. */
  private finger(who: Who, at: T.Vector3, w: number) {
    const rig = this.rigs[who];
    const s = smooth(w);
    const hand = rig.joints.get('Hand' + rig.inner)!;
    const hold = hand.parent!;
    this.keep(rig.joints.get('Sleeve' + rig.inner)!, rig.joints.get('Forearm' + rig.inner)!, hold);
    rig.root.updateWorldMatrix(true, true);
    const facing = rig.root.getWorldQuaternion(new T.Quaternion());
    const [p, q] = [hand.getWorldPosition(v3()), hand.getWorldQuaternion(new T.Quaternion())];
    // Hanging, the palm faces the body.
    const palm = v3(rig.inner === 'R' ? 1 : -1, 0, 0).applyQuaternion(facing).applyQuaternion(q.clone().invert());
    const goal = basis(v3(0, FINGER_UP, 1).applyQuaternion(facing), v3(0, -1, 0)).multiply(basis(v3(0, 1, 0), palm).invert());
    const wrist = at.clone().sub(this.open[who].tip.clone().applyQuaternion(goal));
    const now = p.lerp(wrist, s).add(v3(0, 0.03 * Math.sin(s * Math.PI), 0));
    // The hand hangs from its own joint, not from the arm: moved with the wrist.
    const local = new T.Matrix4().compose(hand.position, hand.quaternion, hand.scale).invert();
    const world = new T.Matrix4().compose(now, q.slerp(goal, s), v3().setFromMatrixScale(hand.matrixWorld)).multiply(local);
    world.premultiply(hold.parent!.matrixWorld.clone().invert()).decompose(hold.position, hold.quaternion, v3());
    this.reach(rig, rig.inner, now);
    hold.updateWorldMatrix(false, true);
  }

  /** The hand that holds the other's is made closed: this is the outer one, open, as its mirror, for when it is free. */
  private opened(rig: Rig) {
    const bone = rig.joints.get('Hand' + rig.outer) as T.Bone;
    const [closed, open]: [T.SkinnedMesh[], T.Mesh[]] = [[], []];
    const tip = v3();
    rig.root.traverse((o) => {
      const mesh = o as T.SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      if (new RegExp(`(hand|nails)${rig.inner}$`).test(mesh.name.replace(/_\d+$/, ''))) closed.push(mesh);
      if (new RegExp(`(hand|nails)${rig.outer}$`).test(mesh.name.replace(/_\d+$/, ''))) {
        const g = mesh.geometry.clone();
        const index = g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position!.count }, (_, i) => i);
        // A mirror turns every face inside out: wound the other way.
        for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1]!, index[i]!];
        g.setIndex(index);
        // Every joint of the outer arm for the inner one's, seen in a mirror (his bare forearm goes with the hand, bent at the wrist).
        const mirror = new T.Matrix4().makeScale(-1, 1, 1);
        const { bones, boneInverses } = mesh.skeleton;
        const mine = new T.SkinnedMesh(g, mesh.material);
        const swap = (o: T.Object3D) => ['Sleeve', 'Forearm', 'Hand'].map((k) => (rig.joints.get(k + rig.outer) === o ? rig.joints.get(k + rig.inner)! : null)).find(Boolean) as T.Bone | null;
        mine.bind(new T.Skeleton(bones.map((o) => swap(o) ?? o), boneInverses.map((m, i) => (swap(bones[i]!) ? m.clone().premultiply(mirror) : m.clone()))), mesh.bindMatrix);
        const m = boneInverses[bones.indexOf(bone)]!.clone().multiply(mesh.bindMatrix).premultiply(mirror);
        const at = v3();
        for (let i = 0; i < g.attributes.position!.count; i++) if (at.fromBufferAttribute(g.attributes.position as T.BufferAttribute, i).applyMatrix4(m).y > tip.y) tip.copy(at);
        mine.userData.of = mesh;
        mine.visible = false;
        mine.frustumCulled = false;
        open.push(mine);
      }
    });
    if (open.length) rig.root.add(...open);
    return { closed, open, tip };
  }

  /** Bends an arm so that its wrist ends at `w` (in the world), wherever the body leans. */
  private reach(rig: Rig, side: 'L' | 'R', w: T.Vector3) {
    const [upper, lower] = ['Sleeve', 'Forearm'].map((k) => rig.joints.get(k + side)!) as [T.Object3D, T.Object3D];
    rig.root.updateWorldMatrix(true, true);
    const [s, e] = [upper.getWorldPosition(v3()), lower.getWorldPosition(v3())];
    const tip = lower.localToWorld(v3().copy(rig.joints.get('Hand' + rig.outer)!.position));
    const [a, b] = [s.distanceTo(e), e.distanceTo(tip)];
    const way = w.clone().sub(s);
    const d = Math.min(way.length(), (a + b) * 0.999);
    way.normalize();
    const pole = e.clone().sub(s);
    pole.addScaledVector(way, -pole.dot(way)).normalize();
    const along = (a * a - b * b + d * d) / (2 * d);
    const elbow = s.clone().addScaledVector(way, along).addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along)));
    const aim = (o: T.Object3D, now: T.Vector3, goal: T.Vector3) => {
      const q = o.getWorldQuaternion(new T.Quaternion());
      const parent = o.parent!.getWorldQuaternion(new T.Quaternion()).invert();
      o.quaternion.copy(parent.multiply(new T.Quaternion().setFromUnitVectors(now.normalize(), goal.normalize())).multiply(q));
      o.updateWorldMatrix(false, true);
    };
    aim(upper, e.clone().sub(s), elbow.clone().sub(s));
    const [e2, t2] = [lower.getWorldPosition(v3()), lower.localToWorld(v3().copy(rig.joints.get('Hand' + rig.outer)!.position))];
    aim(lower, t2.sub(e2), w.clone().sub(e2));
  }

  dispose() {
    for (const { lap } of Object.values(this.rigs)) lap?.geometry.dispose();
    for (const { open } of Object.values(this.open)) for (const o of open) o.geometry.dispose();
  }
}

const isShake = (key: string): key is ShakeKey => (SHAKES as readonly string[]).includes(key);

/** How much farther from the middle each of two friends walks (metres). */
const FRIENDS_ASIDE = 0.1;
/** Back to back: how far each is from the middle, and how far round they are turned; the superheroes, a hand on the hip between them. */
const BACK = { apart: 0.185, turn: 0.8 };
const HEROES = 0.42;
/** And each sits on the bench. */
const FRIENDS_SEAT = 0.07;
/** The wrist on a friend's own lap: how far along the thigh, how high over its middle (metres), the fingers a little inwards. */
const LAP = { along: 0.5, over: { man: 0.115, woman: 0.115 }, in: 0.3 };
/** The wrist from what the hand holds: to the outside, up, and back towards them. */
const GRIP = { beside: 0.068, up: -0.01, reach: 0.092 };
/** The tray from the guest's chest as they carry it (metres: aside, up, in front). */
const CARRY: Record<Who, [number, number, number]> = { man: [-0.17, -0.09, 0.33], woman: [0.165, -0.035, 0.32] };
/** The wrist from the tray's middle: at its side, and under it. */
const RIM = { beside: 0.218, up: -0.012, back: 0.075 };
const UNDER = { out: 0.17, down: -0.062 };
/** The wrist from what the palm lies on: below it, and off it; how far the fingers lean inwards. */
const PALM = { below: -0.085, off: 0.045, lean: 0.12 };
/** Where an arm round the other's back ends: the wrist past their middle, how high (m), and how far behind them. */
const ROUND: Record<Who, readonly [number, number, number]> = { man: [-0.137, 1.378, -0.169], woman: [-0.103, 1.122, -0.101] };
/** The giver's other hand, on the arm before them. */
const ON_ARM: Record<Who, readonly [number, number, number]> = { man: [0.113, 1.248, 0.17], woman: [-0.035, 1.27, 0.185] };
/** How far in their hands go in the hug, to lie on the other's back (metres). */
const HUG_IN = { man: 0, woman: 0.02 };
const HUG_NECK = 0.75;
/** From the browser's measures (y up) to the designer's (z up), and back. */
const upright = (p: T.Vector3) => v3(p.x, -p.z, p.y);
const level = (p: T.Vector3) => v3(p.x, p.z, -p.y);
const uprightTurn = (q: T.Quaternion) => new T.Quaternion(q.x, -q.z, q.y, q.w);
const levelTurn = (q: T.Quaternion) => new T.Quaternion(q.x, q.z, -q.y, q.w);
/** Turns a joint round an axis of the world. */
const spin = (o: T.Object3D, axis: T.Vector3, angle: number) => {
  const q = o.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromAxisAngle(axis, angle));
  o.quaternion.copy(o.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
};
/** The arm that points at a star: its three joints half way up, and up (for his right arm; her left one is its mirror). */
const POINT = [
  ['Sleeve', [0.38, 0.02, -0.94], [0.28, 0.42, -0.95]],
  ['Forearm', [0.01, 0.43, -1], [-0.16, 1.33, -1]],
  ['Hand', [-0.05, 0.6, -1], [-0.23, 1.18, -1]],
] as const;
/** How much the fingers that reach out point up. */
const FINGER_UP = 0.3;
/** The turn that brings +y along `fingers` and +z towards `face`. */
const basis = (fingers: T.Vector3, face: T.Vector3) => {
  const y = fingers.clone().normalize();
  const z = face.clone().addScaledVector(y, -face.dot(y)).normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z));
};
/** How far behind their feet's middle the seat's own middle is. */
export const SEAT_BACK = 0.507;
