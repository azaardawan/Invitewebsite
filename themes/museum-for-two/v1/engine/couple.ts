/**
 * How the two of them move: walking hand in hand (the owner's own clip), one of them alone until the other takes their
 * hand, and sitting down together (the owner's seated pose, `seated.json`). Every joint is blended from the owner's poses;
 * feet on the floor stay where they are.
 */
import * as T from 'three';
import posed from './posed.json';
import seated from './seated.json';
import type { PoseKey } from './data';

export type Who = 'man' | 'woman';
type Joints = [T.Object3D, T.Vector3, T.Quaternion, T.Vector3][];
type Rig = {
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
  /** How the head's joint is turned while they look straight ahead. */
  rest: T.Quaternion;
  /** The marble couple's three poses. */
  carved: Record<PoseKey, Joints>;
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
  /** 0 standing, 1 seated. */
  seat = 0;
  /** They stand as their statue does. */
  carved: PoseKey | null = null;
  /** Someone's free hand on something in the room: where (in the world), and how far the hand is there (0 to 1). */
  grip: { who: Who; at: T.Vector3; w: number } | null = null;
  /** Both free hands flat on something before them, at once: where each palm is (in the world), and how far (0 to 1). */
  press: { man: T.Vector3; woman: T.Vector3; w: number } | null = null;
  private rigs: Record<Who, Rig>;
  private pleats: T.Object3D | null = null;
  private lap: T.Mesh;
  /** What was changed on top of the clip in the last pose: the clip only writes what moved in it. */
  private changed = new Map<T.Object3D, Pose>();

  constructor(
    private pair: T.Object3D,
    clip: T.AnimationClip,
  ) {
    const rig = (who: Who): Rig => {
      const root = pair.getObjectByName(who === 'man' ? 'HandL' : 'HandL_1')!;
      let top = root;
      while (top.parent && !/walking.?rig/i.test(top.name)) top = top.parent;
      const joints = new Map<string, T.Object3D>();
      top.traverse((o) => {
        if ((o as T.Bone).isBone) joints.set(o.name.replace(/_\d+$/, ''), o);
      });
      const rest = new T.Quaternion();
      top.traverse((o) => {
        const { skeleton } = o as T.SkinnedMesh;
        const i = skeleton?.bones.indexOf(joints.get('Head') as T.Bone) ?? -1;
        if (i >= 0) rest.setFromRotationMatrix(skeleton.boneInverses[i]!.clone().invert());
      });
      const names = new Set([...joints.values()].map((o) => o.name));
      const own = new T.AnimationClip(who, clip.duration, clip.tracks.filter((t) => names.has(T.PropertyBinding.parseTrackName(t.name).nodeName)));
      const mixer = new T.AnimationMixer(top);
      const poses = [own, own.clone(), own.clone()].map((c) => mixer.clipAction(c).play()) as Rig['poses'];
      const pose = seated[who];
      const read = (bones: Record<string, number[]>): Joints =>
        Object.entries(bones).flatMap(([name, m]) => {
          const o = joints.get(name.replace('.', ''));
          return o ? [[o, v3(m[0], m[1], m[2]), new T.Quaternion(m[3], m[4], m[5], m[6]), v3(m[7], m[8], m[9])] as Joints[number]] : [];
        });
      return {
        root: top, joints, mixer, poses, rest,
        inner: who === 'man' ? 'L' : 'R',
        outer: who === 'man' ? 'R' : 'L',
        beside: who === 'man' ? -0.264 : 0.264,
        sit: {
          at: v3(...(pose.at as [number, number, number])),
          joints: read(pose.bones),
        },
        carved: { hands: read(posed.hands[who]), foreheads: read(posed.foreheads[who]), hug: read(posed.hug[who]) },
      };
    };
    this.rigs = { man: rig('man'), woman: rig('woman') };
    // The dress's skirt on her lap, in the cloth of the dress.
    const cloth = new Map<string, T.Material>();
    pair.traverse((o) => {
      const mesh = o as T.Mesh;
      if (/walking.?pleats/i.test(o.name)) this.pleats = o;
      if (mesh.isMesh) for (const m of [mesh.material].flat()) cloth.set(m.name, m);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(seated.lap.position, 3));
    const order: number[] = [];
    const materials = Object.entries(seated.lap.parts).map(([name, tris], i) => {
      g.addGroup(order.length, tris.length, i);
      order.push(...tris);
      const m = cloth.get(name)!;
      m.side = T.DoubleSide;
      return m;
    });
    g.setIndex(order);
    g.computeVertexNormals();
    this.lap = new T.Mesh(g, materials);
    this.lap.visible = false;
    this.rigs.woman.root.add(this.lap);
  }

  /** Where that one's own feet are when the middle of the two is at `x, z` and they face `heading`. */
  beside(who: Who, x: number, z: number, heading: number): [number, number] {
    const b = this.rigs[who].beside;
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
      const steps = waits ? 0 : gait;
      const free = this.hand[who] < 1 ? this.arm(rig, time, steps) : null;
      this.play(rig, time, steps);
      if (free) this.offer(rig, free, this.hand[who]);
      if (waits && this.glance) this.look(rig);
    }
    this.stand();
    if (this.carved)
      for (const who of ['man', 'woman'] as const)
        for (const [o, p, q, k] of this.rigs[who].carved[this.carved]) {
          this.keep(o);
          o.position.copy(p);
          o.quaternion.copy(q);
          o.scale.copy(k);
        }
    if (this.grip?.w) this.grasp(this.grip);
    if (this.press?.w) for (const who of ['man', 'woman'] as const) this.touch(who, this.press[who], this.press.w);
    if (this.gaze && this.gaze.other + this.gaze.w > 0) this.regard(this.gaze);
    if (this.seat > 0) this.sit();
    const low = this.seat > 0.55;
    this.lap.visible = low;
    if (this.pleats) this.pleats.visible = !low;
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
    const heading = this.pair.rotation.y;
    // The owner's walk already turns their heads a little: where they look is set, not added.
    const upright = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), heading);
    const to = (from: T.Vector3, goal: T.Vector3) => {
      const d = goal.clone().sub(from);
      const off = Math.atan2(d.x, d.z) - heading;
      const yaw = Math.atan2(Math.sin(off), Math.cos(off));
      const pitch = Math.max(-0.42, Math.min(0.56, Math.atan2(d.y, Math.hypot(d.x, d.z))));
      return upright.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-pitch, Math.max(-0.92, Math.min(0.92, yaw)), 0, 'YXZ')));
    };
    for (const who of ['man', 'woman'] as const) {
      const o = heads[who];
      const { rest } = this.rigs[who];
      const q = o
        .getWorldQuaternion(new T.Quaternion())
        .slerp(to(eyes[who], eyes[who === 'man' ? 'woman' : 'man']).multiply(rest), other)
        .slerp(to(eyes[who], at).multiply(rest), w);
      this.keep(o);
      o.quaternion.copy(o.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
      o.updateWorldMatrix(false, true);
    }
  }

  /** Each where they stand: together, or one waiting and the guest alone in the middle of the way. */
  private stand() {
    for (const who of ['man', 'woman'] as const) {
      const { root, beside } = this.rigs[who];
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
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
      // The pair faces the picture (half round), the owner's pose with them.
      rig.root.position.set(-rig.sit.at.x, 0, -SEAT_BACK);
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
      if (s < 1) this.reach(rig, rig.inner, rig.joints.get('Hand' + rig.inner)!.getWorldPosition(v3()));
    }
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
    palm.y = 0;
    palm.normalize();
    const turned = (fingers: T.Vector3, face: T.Vector3) => {
      const [y, z] = [fingers.normalize(), face.addScaledVector(fingers, -face.dot(fingers)).normalize()];
      return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z));
    };
    const goal = turned(v3(inward * PALM.lean, 1, 0.16).applyQuaternion(facing), v3(0, 0, 1).applyQuaternion(facing)).multiply(turned(v3(0, 1, 0), palm).invert());
    const wrist = at.clone().add(v3(0, PALM.below, -PALM.off).applyQuaternion(facing));
    // Up in front of them, then onto it.
    this.reach(rig, rig.outer, p.lerp(wrist, s).add(v3(0, 0, 0.05 * Math.sin(s * Math.PI)).applyQuaternion(facing)));
    hand.quaternion.copy(hand.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.slerp(goal, s)));
    hand.updateWorldMatrix(false, true);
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
    this.lap.geometry.dispose();
  }
}

/** The wrist from what the hand holds: to the outside, up, and back towards them. */
const GRIP = { beside: 0.068, up: -0.01, reach: 0.092 };
/** The wrist from what the palm lies on: below it, and off it; how far the fingers lean inwards. */
const PALM = { below: -0.085, off: 0.045, lean: 0.12 };
/** How far behind their feet's middle the seat's own middle is. */
export const SEAT_BACK = 0.507;
