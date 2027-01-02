/**
 * The three dances of room 12, from the owner's Blender files (`pair.py`): where the hips, the head, the linked hands and each
 * foot are at a moment of the music, in the designer's own measures. A foot that carries is planted: it stays where it was put
 * until its next step. Written as there: x to the side, -y towards the guest, z up (metres).
 */
import * as T from 'three';
import type { DanceKey } from './data';

/** Where a joint is, and how it is turned from how the figure was made. */
export type Spot = { p: T.Vector3; q: T.Quaternion };
export type Side = 'L' | 'R';
/** A figure by what leads it; the limbs follow (knees and elbows bend towards their `pole`). */
export type Figure = {
  spots: Record<string, Spot>;
  feet: Record<Side, Spot>;
  knees: Record<Side, T.Vector3>;
  elbows: Record<Side, T.Vector3>;
  /** Both hands free: how each is turned on its own forearm (each dances alone). */
  loose?: Record<Side, T.Quaternion>;
};
/** What is known of a body: its joints as it was made; its held hand, and what that hangs from, as it walks. */
export type Body = { heads: Map<string, T.Vector3>; inner: Side; held: Record<string, Spot> };
/** `t`: how far through the dance (0 to 1); `arms`: how far the arms are up; `look`: how far they have turned to each other. */
export type Moment = { t: number; arms: number; look: number; rounds?: number };

const { sin, cos, sqrt, floor, min, max, PI } = Math;
const TAU = 2 * PI;
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const about = (x: number, y: number, z: number) => (a: number) => new T.Quaternion().setFromAxisAngle(v3(x, y, z), a);
const [rx, ry, rz] = [about(1, 0, 0), about(0, 1, 0), about(0, 0, 1)];
const ease = (t: number) => ((t = min(1, max(0, t))), t * t * (3 - 2 * t));
const SIDES = [['L', 1], ['R', -1]] as const;

/**
 * The designer's measures: swings and steps in one phrase; how far they sway to the side and forwards; how much they sink; how far
 * apart they stand; the linked hands (before them, close enough that no arm is stretched; in the waltz on their far side); how high, wide and far a step goes.
 */
const STYLES: Record<Exclude<DanceKey, 'freestyle'>, { swings: number; steps: number; sway: number; sink: number; apart: number; ahead: number; up: number; beat: number; step: readonly [number, number, number] }> = {
  govend: { swings: 2, steps: 8, sway: 0.245, sink: 0.038, apart: 0.395, ahead: 0.35, up: 0.235, beat: 0.095, step: [0.102, 0.057, 0.076] },
  chobi: { swings: 3, steps: 12, sway: 0.104, sink: 0.078, apart: 0.395, ahead: 0.22, up: 0.12, beat: 0.052, step: [0.026, 0.155, 0.113] },
  waltz: { swings: 1, steps: 6, sway: 0.226, sink: 0.033, apart: 0.323, ahead: -0.3, up: 0.316, beat: 0.052, step: [0.026, 0.057, 0.047] },
};
/** The film's phrase is danced twice over; seconds of one. */
export const ROUNDS = 2;
export const PHRASE = 104 / 24;

const forth = (key: DanceKey, a: number) => (key === 'chobi' ? 0.121 * sin(a) : key === 'govend' ? 0.053 * cos(a) : 0.155 * cos(2 * a));

/**
 * Two friends, each on their own spot and no hand held: a step to every beat, the hips over the standing foot, and the arms first
 * swinging, then pumping the roof up, then one hand for the stars, then all of it again, each other's mirror.
 */
const FREE = { steps: 9, apart: 0.58, sway: 0.075, drift: 0.13, sink: 0.05, lift: 0.085, turn: 0.2 };
function freestyle(body: Body, s: 1 | -1, { t, arms, look, rounds = ROUNDS }: Moment): Figure {
  const head = (name: string) => body.heads.get(name)!.clone();
  const steps = FREE.steps * rounds;
  const beat = t * steps;
  const hips = head('Hips');
  const turned = (v: number) => -s * (FREE.turn + 0.32 * look + 0.16 * sin(v * TAU * rounds));
  /** Where the middle of that one is, `b` beats in (`v` of the whole): a little way out and back, twice over. */
  const place = (v: number) => v3(s * (FREE.apart + FREE.drift * sin(PI * v * rounds) ** 2), 0.05 * sin(v * TAU * rounds), 0);
  const quiet = ease((1 - t) * steps) * ease(beat);
  const r = rz(turned(t));
  const centre = place(t);
  // Over the standing foot: an odd beat lifts the left one.
  centre.add(v3(-FREE.sway * sin(PI * beat) * (floor(beat) % 2 ? -1 : 1) * (sin(PI * beat) < 0 ? -1 : 1) * quiet, 0, 0).applyQuaternion(r));
  centre.z = hips.z + 0.012 - FREE.sink * (0.35 + 0.65 * cos(PI * beat) ** 2) * (0.3 + 0.7 * quiet);
  const planted = (j: number, foot: string) => {
    const v = min(1, max(0, j / steps));
    return { p: head(foot).sub(hips).applyQuaternion(rz(turned(v))).add(place(v)), yaw: turned(v) };
  };
  const feet = {} as Figure['feet'];
  for (const [k, side] of SIDES) {
    const foot = `Foot${k}`;
    const odd = side === 1 ? 1 : 0;
    const j = 2 * floor((beat - odd) / 2) + odd;
    const u = min(1, max(0, beat - j));
    const phase = j < 0 ? 0 : sin(PI * u) ** 2 * (j >= steps ? 0 : 1);
    const [was, next] = [planted(j - 0.5, foot), planted(j + 1.5, foot)];
    const w = ease(u);
    const p = was.p.lerp(next.p, w);
    const yaw = was.yaw + (next.yaw - was.yaw) * w;
    p.z = head(foot).z + 0.027 + phase * FREE.lift;
    p.add(v3(side * 0.045, -0.05 * phase, 0).applyQuaternion(r));
    feet[k] = { p, q: rz(yaw).multiply(rx(0.24 * phase)) };
    const hip = head(`Thigh${k}`).sub(hips).applyQuaternion(r).add(centre);
    const leg = 0.992 * head(`Thigh${k}`).distanceTo(head(foot));
    const flat = min(leg * 0.9, Math.hypot(hip.x - p.x, hip.y - p.y));
    centre.z -= max(0, hip.z - p.z - sqrt(leg * leg - flat * flat));
  }
  const from = (joint: T.Vector3, now: T.Vector3, q: T.Quaternion, name: string) => head(name).sub(joint).applyQuaternion(q).add(now);
  const roll = sin(PI * beat) * quiet;
  const chest = r.clone().multiply(rz(0.13 * roll)).multiply(ry(0.05 * roll)).multiply(rx(0.05));
  const spots: Record<string, Spot> = { Hips: { p: centre, q: r.clone().multiply(ry(-0.045 * roll)) }, Chest: { p: from(hips, centre, chest, 'Chest'), q: chest } };
  spots.Head = { p: from(hips, centre, chest, 'Head'), q: r.clone().multiply(rz(-s * (0.12 + 0.42 * look + 0.2 * sin(PI * t * rounds) ** 2))).multiply(rx(0.05 * cos(TAU * beat) * quiet - 0.03)) };
  // Which of the movements the arms are in: four to a phrase's nine beats, going over into each other.
  const at = (beat % FREE.steps) / FREE.steps;
  const during = (a: number, b: number) => ease((at - a + 0.05) / 0.1) * (1 - ease((at - b + 0.05) / 0.1));
  const roof = during(0.28, 0.58) * quiet;
  const stars = during(0.58, 0.9) * quiet;
  const swing = max(0, 1 - roof - stars);
  const pump = 0.5 - 0.5 * cos(TAU * beat);
  const knees = {} as Figure['knees'];
  const elbows = {} as Figure['elbows'];
  const loose = {} as Record<Side, T.Quaternion>;
  for (const [k, side] of SIDES) {
    knees[k] = v3(side * 0.25, -1, 0).applyQuaternion(r);
    // Measured from the shoulder: to that side, towards the guest, up.
    const hang = v3(side * 0.13, -0.06, -0.5);
    const beside = v3(side * (0.16 - 0.05 * side * roll), -0.24 - 0.1 * side * roll, -0.2 + 0.1 * side * roll);
    const raised = v3(side * 0.2, -0.17, 0.25 + 0.13 * pump);
    const outer = k !== body.inner;
    const point = outer ? v3(side * (0.34 + 0.06 * pump), -0.1, 0.26 + 0.1 * pump) : v3(side * 0.15, -0.1, -0.33);
    const all = beside.multiplyScalar(swing).addScaledVector(raised, roof).addScaledVector(point, stars);
    const reach = head(`Sleeve${k}`).distanceTo(head(`Forearm${k}`)) + head(`Forearm${k}`).distanceTo(head(`Hand${k}`));
    all.multiplyScalar(reach / 0.56).lerp(hang.multiplyScalar(reach / 0.56), 1 - arms);
    if (all.length() > reach * 0.97) all.setLength(reach * 0.97);
    spots[`Hand${k}`] = { p: from(hips, centre, chest, `Sleeve${k}`).add(all.applyQuaternion(chest)), q: r.clone() };
    elbows[k] = v3(side * (0.55 + 0.6 * (roof + stars)), 0.55 - 0.5 * (roof + stars), -0.8).applyQuaternion(chest);
    loose[k] = rx(-0.18 * swing + 0.12 * (roof + stars));
  }
  return { spots, feet, knees, elbows, loose };
}

export function figure(key: DanceKey, body: Body, s: 1 | -1, moment: Moment): Figure {
  if (key === 'freestyle') return freestyle(body, s, moment);
  const { t, arms, look, rounds = ROUNDS } = moment;
  const d = STYLES[key];
  const waltz = key === 'waltz';
  const head = (name: string) => body.heads.get(name)!.clone();
  const pulse = sqrt(max(0, sin(PI * t)));
  const a = t * TAU * d.swings * rounds;
  const twist = waltz ? 0.44 * sin(a) * pulse : 0.072 * sin(a);
  const turn = waltz ? 1.34 : 0.18 + 0.69 * look;
  const middle = v3(d.sway * sin(a), forth(key, a) * pulse, 0);
  const round = rz(twist);
  const r = rz(twist - s * turn);
  const hips = head('Hips');
  const centre = v3(s * d.apart, 0, 0).applyQuaternion(round).add(middle);
  centre.z = hips.z + 0.026 - d.sink * sin(a * (waltz ? 2 : 1)) ** 2;
  const steps = d.steps * rounds;
  /** Where that foot stands after `j` steps, and how far it is turned; with the look, the last ones turn to the other. */
  const planted = (j: number, foot: string) => {
    const v = min(1, max(0, j / steps));
    const angle = v * TAU * d.swings * rounds;
    const much = sqrt(max(0, sin(PI * v)));
    const twisted = waltz ? 0.44 * sin(angle) * much : 0.072 * sin(angle);
    const p = head(foot).sub(hips).applyQuaternion(rz(-s * turn)).add(v3(s * d.apart, 0, 0)).applyQuaternion(rz(twisted));
    return { p: p.add(v3(d.sway * sin(angle), forth(key, angle) * much, 0)), yaw: twisted - s * turn };
  };
  const feet = {} as Figure['feet'];
  for (const [k, side] of SIDES) {
    const foot = `Foot${k}`;
    const beat = t * steps;
    const odd = side === 1 ? 1 : 0;
    const j = 2 * floor((beat - odd) / 2) + odd;
    const phase = sin(PI * min(1, max(0, beat - j))) ** 2;
    const [was, next] = [planted(j - 0.5, foot), planted(j + 1.5, foot)];
    const w = ease(beat - j);
    const p = was.p.lerp(next.p, w);
    let yaw = was.yaw + (next.yaw - was.yaw) * w;
    const last = ease((t * rounds - rounds + 0.07) / 0.07);
    if (last) {
      const end = planted(steps, foot);
      p.lerp(end.p, last);
      yaw += (end.yaw - yaw) * last;
    }
    p.z = head(foot).z + 0.027 + phase * d.step[2];
    p.add(v3(side * phase * d.step[0], -phase * d.step[1], 0).applyQuaternion(r));
    feet[k] = { p, q: rz(yaw).multiply(rx(0.12 * phase)) };
    // The hips sink as far as the longest step needs: a planted foot is always reached.
    const hip = head(`Thigh${k}`).sub(hips).applyQuaternion(r).add(centre);
    const leg = 0.996 * head(`Thigh${k}`).distanceTo(head(foot));
    const flat = min(leg * 0.9, Math.hypot(hip.x - p.x, hip.y - p.y));
    centre.z -= max(0, hip.z - p.z - sqrt(leg * leg - flat * flat));
  }

  /** Turned about a joint that is elsewhere now. */
  const from = (joint: T.Vector3, now: T.Vector3, q: T.Quaternion, name: string): Spot => ({ p: head(name).sub(joint).applyQuaternion(q).add(now), q });

  const spots: Record<string, Spot> = { Hips: { p: centre, q: r } };
  const chest = r.clone().multiply(ry(-0.064 * sin(a)));
  spots.Chest = from(hips, centre, chest, 'Chest');
  spots.Head = { p: from(hips, centre, chest, 'Head').p, q: r.clone().multiply(rz(-s * (waltz ? 0.16 : 0.19 + 0.394 * look))).multiply(rx(-s * 0.153 * look)) };

  // The linked hands: one place for the two of them.
  const lift = 1.016 + arms * d.up + d.beat * sin(a * 2) * pulse + 0.112 * look;
  // The waltz is held with both hands, each pair on its own side of the two, palm to palm (nobody's arms cross).
  const join = v3(0, -d.ahead, 0).applyQuaternion(round).add(v3(middle.x, middle.y, lift));
  const linked = round.clone().multiply(rx(waltz ? -2.7 : -0.45 - 1.58 * arms));
  const middle0 = body.held.at!.p;
  for (const name of ['Hold', `Hand${body.inner}`]) {
    const { p, q } = body.held[name]!;
    spots[name] = { p: p.clone().sub(middle0).applyQuaternion(linked).add(join), q: linked.clone().multiply(q) };
  }

  const knees = {} as Figure['knees'];
  const elbows = {} as Figure['elbows'];
  for (const [k, side] of SIDES) {
    knees[k] = v3(0, -1, 0).applyQuaternion(r);
    elbows[k] = v3(side * 0.49, 0.42, -1).applyQuaternion(r);
    if (k === body.inner) continue;
    // The free arm: out to the side; in the waltz it takes the other's free hand.
    const shoulder = from(hips, centre, chest, `Sleeve${k}`).p;
    const wrist = waltz
      ? v3(s * 0.04, -0.3, 0).applyQuaternion(round).add(v3(middle.x, middle.y, lift - 0.06))
      : shoulder.clone().add(v3(side * (0.328 + 0.076 * sin(a)), -0.224, (key === 'govend' ? -0.224 : -0.353) + 0.069 * cos(a)).applyQuaternion(r));
    spots[`Hand${k}`] = { p: wrist, q: waltz ? linked.clone() : r.clone().multiply(rx(-0.76)) };
  }
  return { spots, feet, knees, elbows };
}

/** On the way from one figure to another (`w` 0 to 1), with a step of each foot: first the one on the side they go to. */
export function between(a: Figure, b: Figure, w: number): Figure {
  const e = ease(w);
  const mix = (x: Spot, y: Spot, u: number): Spot => ({ p: x.p.clone().lerp(y.p, u), q: x.q.clone().slerp(y.q, u) });
  const first: Side = b.spots.Hips!.p.x > a.spots.Hips!.p.x ? 'L' : 'R';
  const each = <V>(fn: (k: Side) => V) => ({ L: fn('L'), R: fn('R') });
  return {
    spots: Object.fromEntries(Object.entries(b.spots).map(([k, to]) => [k, a.spots[k] ? mix(a.spots[k]!, to, e) : to])),
    feet: each((k) => {
      const u = min(1, max(0, (w - (k === first ? 0.04 : 0.48)) / 0.48));
      const spot = mix(a.feet[k], b.feet[k], ease(u));
      const far = a.feet[k].p.distanceTo(b.feet[k].p) + 0.15 * a.feet[k].q.angleTo(b.feet[k].q);
      spot.p.z += 0.055 * sin(PI * u) * min(1, far / 0.08);
      return spot;
    }),
    knees: each((k) => a.knees[k].clone().lerp(b.knees[k], e)),
    elbows: each((k) => a.elbows[k].clone().normalize().lerp(b.elbows[k].clone().normalize(), e)),
    loose: b.loose && each((k) => (a.loose ? a.loose[k].clone().slerp(b.loose![k], e) : b.loose![k])),
  };
}

/** How that side of a skirt hangs: it goes with the leg under it, so that no step comes through it (`hip`: where the leg begins). */
export function skirt(hips: T.Quaternion, hip: T.Vector3, foot: T.Vector3) {
  const way = foot.clone().sub(hip).applyQuaternion(hips.clone().invert());
  return hips.clone().multiply(ry(-0.7 * Math.atan2(way.x, -way.z))).multiply(rx(0.85 * Math.atan2(way.y, -way.z)));
}

/** Where a limb bends: from `p` to `q`, its two parts `l` and `h` long. A limb never stretches: what is too far is only reached for. */
export function bend(p: T.Vector3, q: T.Vector3, l: number, h: number, pole: T.Vector3): [T.Vector3, T.Vector3] {
  const way = q.clone().sub(p);
  const d = min(way.length(), (l + h) * 0.9995);
  way.normalize();
  const u = (l * l - h * h + d * d) / (2 * d);
  const out = pole.clone().addScaledVector(way, -pole.dot(way)).normalize();
  return [p.clone().addScaledVector(way, u).addScaledVector(out, sqrt(max(0, l * l - u * u))), p.clone().addScaledVector(way, d)];
}

/** The govend's handkerchief, red with gold stripes, in the free hand of the one who leads: it hangs from the hand and trails after it. */
export class Kerchief {
  readonly mesh: T.Mesh;
  /** How much of it is out of the hand: 0 none, 1 all. */
  out = 0;
  private bob: T.Vector3 | null = null;
  private speed = v3();

  constructor() {
    const g = new T.BufferGeometry();
    const [across, down] = [11, 21];
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(across * down * 3), 3));
    const order: number[][] = [[], []];
    for (let j = 0; j < down - 1; j++)
      for (let i = 0; i < across - 1; i++) {
        const n = j * across + i;
        order[j === 16 || j === 19 || i === 0 || i === 9 ? 1 : 0]!.push(n, n + 1, n + across + 1, n, n + across + 1, n + across);
      }
    g.setIndex(order.flat());
    g.addGroup(0, order[0]!.length, 0);
    g.addGroup(order[0]!.length, order[1]!.length, 1);
    const cloth = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide });
    this.mesh = new T.Mesh(g, [cloth('#8a1130'), cloth('#dfaf55')]);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.userData.air = true;
  }

  /** `hand`: where the fingers hold it, in the world. */
  play(hand: T.Vector3, dt: number) {
    this.mesh.visible = this.out > 0.01;
    if (!this.mesh.visible) return void (this.bob = null);
    // A weight on a thread: the cloth leans to where its end swings.
    const long = 0.42;
    this.bob ??= hand.clone().add(v3(0, -long, 0));
    for (let left = min(dt, 0.1); left > 0; left -= 0.008) {
      const step = min(left, 0.008);
      const was = this.bob.clone();
      this.speed.y -= 9.8 * step;
      this.speed.multiplyScalar(Math.exp(-2.6 * step));
      this.bob.addScaledVector(this.speed, step);
      this.bob.sub(hand).setLength(long).add(hand);
      if (step > 0.001) this.speed.copy(this.bob).sub(was).divideScalar(step).clampLength(0, 3);
    }
    const lean = this.bob.clone().sub(hand).divideScalar(long);
    const at = this.mesh.geometry.getAttribute('position') as T.BufferAttribute;
    for (let j = 0; j < 21; j++) {
      const s = (j / 20) * this.out;
      // Straight down where it is held, more and more after its end.
      const [x, y, z] = [lean.x * s * s * long * 1.15, -0.024 * j * this.out * (1 + 0.4 * (lean.y + 1) * -s), lean.z * s * s * long * 1.15];
      for (let i = -5; i <= 5; i++) {
        const wide = 0.2 + 0.8 * this.out;
        at.setXYZ(j * 11 + i + 5, x + (0.05 * sin(j * 0.21) * s + i * j * 0.0016) * wide, y + 0.012 * cos(i * 0.7) * s, z + 0.03 * sin(i * 1.63 + j * 0.19) * (0.3 + 0.7 * s));
      }
    }
    at.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
    this.mesh.position.copy(hand);
  }

  dispose() {
    this.mesh.geometry.dispose();
    for (const m of this.mesh.material as T.Material[]) m.dispose();
  }
}
