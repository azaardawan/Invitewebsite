// The café's guests at work (owner, 2026-12-14): two young doctors in scrubs at the olive lounge chairs round the
// north-west coffee table, each with her laptop on the table and her notebook on her lap, typing and taking notes in
// turn; and a young architect at the far end of the long walnut table, moving his mouse round a rendered room on his
// laptop and sketching on his pad.
//
// The people are MakeHuman bodies (built in Blender from MakeHuman's own data: tours/koupup/models/guests/README.md),
// on the tour's skeleton as the staff (real.js: its bones, sockets and weights). Their things are modelled in Blender
// (models/guests/props.glb). Each sits in one recorded loop (`<P>:loop`, baked here: the tour only plays it): the
// character-anatomy-animation and npc-interaction-animation skills: the hips on the seat, the feet on the floor (two-bone
// leg IK), the hands where the work is (two-bone arm IK, the forearm taking most of the hand's turn), the fingers typing
// or holding, the head and eyes on what they do, blinking. The pen is in a hand only between the moment the fingers
// close on it and the moment they let it go (it follows the pinch socket then, lies still otherwise: never a jump);
// the mouse moves only under the palm on it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { root } from './lib.js';
import { frame, skeleton, sockets, geometry } from './real.js';

const FI = -1.24;
const FPS = 15;
const loader = new GLTFLoader();
const cache = new Map();
const load = (url) => {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return cache.get(url);
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// ---------------- the body ----------------
/** A GLB character (Y up, metres, facing +Z, standing on y 0): its parts as real.js reads them, and its joints. */
async function source(url) {
  const gltf = await load(url);
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const parts = [];
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    // each corner of each triangle in turn (as real.js reads the FBX): posed where the file has it, and its weights
    const src = o.geometry;
    const pos = src.attributes.position,
      si = src.attributes.skinIndex,
      sw = src.attributes.skinWeight,
      uvs = src.attributes.uv;
    const order = src.index ? Array.from(src.index.array) : [...Array(pos.count).keys()];
    const out = new Float32Array(order.length * 3);
    const uv = uvs ? new Float32Array(order.length * 2) : undefined;
    const v = V();
    const weights = [];
    order.forEach((i, k) => {
      o.applyBoneTransform(i, v.fromBufferAttribute(pos, i));
      v.applyMatrix4(o.matrixWorld).toArray(out, k * 3);
      if (uv) {
        uv[k * 2] = uvs.getX(i);
        uv[k * 2 + 1] = uvs.getY(i);
      }
      const w = [];
      for (let c = 0; c < 4; c++) if (sw.getComponent(i, c) > 0) w.push([o.skeleton.bones[si.getComponent(i, c)].name, sw.getComponent(i, c)]);
      weights.push(w);
    });
    const name = (o.name || o.parent?.name || '').toLowerCase();
    parts.push({ name, pos: out, uv, weights, material: o.material });
  });
  const joints = {};
  scene.traverse((b) => {
    if (b.isBone && !joints[b.name]) joints[b.name] = b.getWorldPosition(V());
  });
  return { parts, joints };
}

/**
 * Which of the body's corners lie right under the clothes (left out: they would show through when the cloth moves):
 * behind a cloth triangle and within a centimetre of it sideways. Skin by an opening (the scrubs' V-neck, a collar)
 * is kept, even near the cloth's edge.
 */
function under(bodyPart, clothes) {
  const cell = 0.03;
  const grid = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  const pts = [];
  const a = V(),
    b = V(),
    d = V();
  for (const c of clothes)
    for (let i = 0; i < c.pos.length; i += 9) {
      a.fromArray(c.pos, i);
      b.fromArray(c.pos, i + 3);
      d.fromArray(c.pos, i + 6);
      const mid = a.clone().add(b).add(d).divideScalar(3);
      const n = b.clone().sub(a).cross(d.clone().sub(a));
      if (n.lengthSq() < 1e-14) continue;
      n.normalize();
      const k = key(Math.floor(mid.x / cell), Math.floor(mid.y / cell), Math.floor(mid.z / cell));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(pts.length);
      pts.push([mid, n]);
    }
  const out = new Uint8Array(bodyPart.pos.length / 3);
  const v = V(),
    rel = V();
  for (let i = 0; i < out.length; i++) {
    v.fromArray(bodyPart.pos, i * 3);
    const cx = Math.floor(v.x / cell),
      cy = Math.floor(v.y / cell),
      cz = Math.floor(v.z / cell);
    let best = null,
      bd = Infinity;
    for (let x = cx - 1; x <= cx + 1; x++)
      for (let y = cy - 1; y <= cy + 1; y++)
        for (let z = cz - 1; z <= cz + 1; z++)
          for (const j of grid.get(key(x, y, z)) ?? []) {
            const dd = pts[j][0].distanceToSquared(v);
            if (dd < bd) {
              bd = dd;
              best = pts[j];
            }
          }
    if (!best) continue;
    rel.copy(v).sub(best[0]);
    const depth = rel.dot(best[1]);
    const side = Math.sqrt(Math.max(0, rel.lengthSq() - depth * depth));
    if (depth < 0.002 && depth > -0.03 && side < 0.01) out[i] = 1;
  }
  return out;
}

/** A material's picture, its pixels in linear terms (null without one). */
function pixels(m) {
  const img = m?.map?.image;
  if (!img) return null;
  const cv = document.createElement('canvas');
  cv.width = img.width;
  cv.height = img.height;
  const x = cv.getContext('2d');
  x.drawImage(img, 0, 0);
  return { cv, x, data: x.getImageData(0, 0, cv.width, cv.height) };
}
const lin = (v) => Math.pow(v / 255, 2.2);
/** A material's average colour (its picture's, times its colour), in linear terms. */
function meanColour(m, px = pixels(m)) {
  const c = m.color.clone();
  if (!px) return c;
  const d = px.data.data;
  const s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 16) for (let k = 0; k < 3; k++) s[k] += lin(d[i + k]);
  const n = d.length / 16;
  return new THREE.Color(c.r * (s[0] / n), c.g * (s[1] / n), c.b * (s[2] / n));
}
/**
 * Gives `m` the average colour of `like`, keeping its picture's detail: the picture is brightened (or darkened) into a
 * new one, its colour set to white (a glTF colour can't go above 1).
 */
function matchColour(m, like) {
  const px = pixels(m);
  if (!px) return;
  const a = meanColour(m, px),
    b = meanColour(like);
  const f = [b.r / Math.max(a.r, 1e-4), b.g / Math.max(a.g, 1e-4), b.b / Math.max(a.b, 1e-4)].map((v, k) => v * [m.color.r, m.color.g, m.color.b][k]);
  const d = px.data.data;
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = Math.round(255 * Math.pow(Math.min(1, lin(d[i + k]) * f[k]), 1 / 2.2));
  px.x.putImageData(px.data, 0, 0);
  const t = new THREE.CanvasTexture(px.cv);
  t.colorSpace = m.map.colorSpace;
  t.flipY = m.map.flipY;
  t.wrapS = m.map.wrapS;
  t.wrapT = m.map.wrapT;
  m.map = t;
  m.color.set('#ffffff');
}

/** The person built standing at the origin (facing +Z), skinned on the tour's skeleton, with their own materials. */
async function body(P, url) {
  const { parts, joints: J } = await source(url);
  const holder = new THREE.Group();
  holder.name = `${P}_body`;
  const { bones, world } = skeleton(P, J, holder);
  sockets(P, bones, J);
  const list = Object.values(bones);
  const index = (n) => list.indexOf(bones[n]);
  const ident = new THREE.Matrix4();
  const cloth = parts.filter((p) => /scrubs|shirt|trousers|shoes/.test(p.name));
  const bodyPart = parts.find((p) => /_body|body$/.test(p.name));
  const covered = under(bodyPart, cloth);
  const meshes = [];
  // the scrub trousers the same colour as the top (owner, 2026-12-15: "up and down, not just upper scrubs"): their
  // fabric picture is much darker, so its colour is scaled until its average matches the top's
  const top = parts.find((p) => p.name === 'scrubs_top');
  for (const part of parts) {
    const m = part.material.clone();
    if (part.name === 'scrubs_trousers' && top) matchColour(m, top.material);
    m.name = `${P}_${part.name}`;
    const alpha = /hair|brow|lash|eye/.test(part.name);
    if (alpha) {
      m.alphaTest = 0.45;
      m.transparent = false;
      m.side = THREE.DoubleSide;
    }
    m.roughness = /glasses/.test(part.name) ? 0.25 : /eye/.test(part.name) ? 0.1 : /hair/.test(part.name) ? 0.7 : /body/.test(part.name) ? 0.62 : 0.85;
    m.metalness = 0;
    const keep = part === bodyPart ? (a, b, c) => !(covered[a] && covered[b] && covered[c]) : undefined;
    const g = geometry(part, ident, index, keep);
    const mesh = new THREE.SkinnedMesh(g, m);
    mesh.name = `${P}_${part.name}`;
    mesh.frustumCulled = false;
    holder.add(mesh);
    meshes.push(mesh);
  }
  const skel = new THREE.Skeleton(list);
  holder.updateMatrixWorld(true);
  for (const m of meshes) m.bind(skel, m.matrixWorld);
  return { holder, bones, world, J };
}

// ---------------- posing ----------------
/** Turns a bone so it has the world turn `q` (its parent's turn taken out). */
function setWorld(b, q) {
  const pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.copy(pq.invert().multiply(q));
  b.updateMatrixWorld(true);
}
const at = (b) => b.getWorldPosition(V());
/** The turn taking local vectors a, b (b only for its part across a) to world vectors A, B. */
function turnFrom(a, b, A, B) {
  const basis = (x, y) => {
    const u = x.clone().normalize();
    const v = y.clone().addScaledVector(u, -y.dot(u)).normalize();
    return new THREE.Matrix4().makeBasis(u, v, u.clone().cross(v));
  };
  const m = basis(A, B).multiply(basis(a, b).transpose());
  return new THREE.Quaternion().setFromRotationMatrix(m);
}
/** Where the elbow (or knee) goes: two-bone IK from `s` to `t` with bone lengths `a`, `b`, bending toward `pole`. */
function joint(s, t, a, b, pole) {
  const d = t.clone().sub(s);
  const len = Math.min(d.length(), (a + b) * 0.999);
  const along = d.normalize();
  const x = (a * a - b * b + len * len) / (2 * len);
  const r = Math.sqrt(Math.max(0, a * a - x * x));
  const p = pole.clone().addScaledVector(along, -pole.dot(along)).normalize();
  return { mid: s.clone().addScaledVector(along, x).addScaledVector(p, r), end: s.clone().addScaledVector(along, len) };
}

class Poser {
  constructor(P, bones, J) {
    this.P = P;
    this.b = bones;
    this.J = J;
    this.rest = new Map(Object.values(bones).map((b) => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));
    this.len = {};
    for (const s of ['L', 'R']) {
      this.len[`arm${s}`] = bones[`fore${s}`].position.length();
      this.len[`fore${s}`] = bones[`wrist${s}`].position.length();
      this.len[`leg${s}`] = bones[`shin${s}`].position.length();
      this.len[`shin${s}`] = bones[`foot${s}`].position.length();
      this.pinch = this.pinch ?? {};
      this.pinch[s] = bones[`wrist${s}`].getObjectByName(`${P}_pinch${s}`);
      this.palm = this.palm ?? {};
      this.palm[s] = bones[`wrist${s}`].getObjectByName(`${P}_hand${s}`);
    }
  }
  reset() {
    for (const [b, r] of this.rest) {
      b.quaternion.copy(r.q);
      b.position.copy(r.p);
    }
    this.b.hips.updateMatrixWorld(true);
  }
  /** A bone turned by small angles in its own axes (after its rest turn). */
  turn(name, x, y, z) {
    const b = this.b[name];
    b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
    b.updateMatrixWorld(true);
  }
  /** The hips at `p` (the person's space), the pelvis turned back by `tilt` (radians) and round by `yaw`. */
  hips(p, tilt, yaw = 0) {
    const h = this.b.hips;
    h.position.copy(p);
    h.quaternion.setFromEuler(new THREE.Euler(-tilt, yaw, 0, 'YXZ'));
    h.updateMatrixWorld(true);
  }
  /** A leg's foot flat at `foot` (the ankle's place), the knee bending forward and up toward `pole`. */
  leg(s, ankle, pole = V(0, 0.4, 1)) {
    const hip = at(this.b[`leg${s}`]);
    const { mid: knee, end } = joint(hip, ankle, this.len[`leg${s}`], this.len[`shin${s}`], pole);
    const thigh = knee.clone().sub(hip),
      shin = end.clone().sub(knee);
    // (the thigh's +Z away from where the shin folds: up when the thigh lies forward)
    setWorld(this.b[`leg${s}`], frame(thigh, shin.clone().addScaledVector(thigh.clone().normalize(), -shin.dot(thigh.clone().normalize())).negate()));
    setWorld(this.b[`shin${s}`], frame(shin, thigh.clone().normalize()));
    setWorld(this.b[`foot${s}`], new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s === 'L' ? 0.12 : -0.12));
  }
  /**
   * An arm reaching: the wrist turned to `hand` (world), its socket `sock` ('pinch' | 'palm' | null: the wrist) at
   * `target`, the elbow toward `pole`; the forearm takes `roll` of the hand's turn about it (the rest is the wrist's).
   */
  arm(s, target, hand, sock, pole, roll = 0.6) {
    const off = sock ? (sock === 'pinch' ? this.pinch[s] : this.palm[s]).position.clone().applyQuaternion(hand) : V();
    const wristAt = target.clone().sub(off);
    const sh = at(this.b[`arm${s}`]);
    const { mid: elbow, end } = joint(sh, wristAt, this.len[`arm${s}`], this.len[`fore${s}`], pole);
    const up = elbow.clone().sub(sh),
      fo = end.clone().sub(elbow);
    const across = fo.clone().addScaledVector(up.clone().normalize(), -fo.dot(up.clone().normalize()));
    setWorld(this.b[`arm${s}`], frame(up, across.lengthSq() > 1e-8 ? across : V(0, 0, 1)));
    // the forearm, turned about itself toward the hand's turn (pronation: palm down without twisting the wrist's skin)
    const neutral = frame(fo, sh.clone().sub(elbow).normalize());
    const handZ = V(0, 0, 1).applyQuaternion(hand);
    const nz = V(0, 0, 1).applyQuaternion(neutral),
      ax = fo.clone().normalize();
    const hz = handZ.clone().addScaledVector(ax, -handZ.dot(ax)).normalize();
    const ang = Math.atan2(nz.clone().cross(hz).dot(ax), nz.dot(hz));
    setWorld(this.b[`fore${s}`], new THREE.Quaternion().setFromAxisAngle(ax, ang * roll).multiply(neutral));
    setWorld(this.b[`wrist${s}`], hand);
    // how far the socket ended from where it was sent (metres): a target out of reach shows here
    const got = sock ? this.socket(s, sock).p : at(this.b[`wrist${s}`]);
    const err = got.distanceTo(target);
    this.worst = this.worst ?? {};
    if (!(err <= (this.worst[s]?.[0] ?? 0))) this.worst[s] = [err, this.now];
    return err;
  }
  /** The fingers' bends (radians, [first, second] each, index…little) and the thumb's [base, tip, across]. */
  fingers(s, f, t) {
    const sx = s === 'L' ? 1 : -1;
    f.forEach(([a, b], i) => {
      this.turn(`f${i + 1}a${s}`, 0, 0, -sx * a);
      this.turn(`f${i + 1}b${s}`, 0, 0, -sx * b);
    });
    this.turn(`thumba${s}`, t[2] ?? 0, 0, -sx * t[0]);
    this.turn(`thumbb${s}`, -t[1] * 0.4, 0, -sx * t[1]);
  }
  /** The head (with the neck) and the eyes on `p`; the lids closed by `shut` (0…1). */
  look(p, shut = 0, blink = 0.55) {
    for (const [name, share] of [
      ['neck', 0.4],
      ['head', 1],
    ]) {
      const b = this.b[name];
      const from = at(this.b.head).add(V(0, 0.06, 0));
      const dir = p.clone().sub(from).normalize();
      const now = V(0, 0, 1).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()));
      const want = new THREE.Quaternion().setFromUnitVectors(now, dir);
      const q = new THREE.Quaternion().slerp(want, share === 1 ? 0.75 : share);
      setWorld(b, q.multiply(b.getWorldQuaternion(new THREE.Quaternion())));
    }
    for (const s of ['L', 'R']) {
      const e = this.b[`eye${s}`];
      const dir = p.clone().sub(at(e)).normalize();
      const head = this.b.head.getWorldQuaternion(new THREE.Quaternion());
      const fwd = V(0, 0, 1).applyQuaternion(head);
      // the eyes turn at most 0.45 rad from the head's front
      const lim = fwd.angleTo(dir) > 0.45 ? fwd.clone().lerp(dir, 0.45 / fwd.angleTo(dir)).normalize() : dir;
      setWorld(e, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), lim));
      const lid = this.b[`lid${s}`];
      // the upper lid follows the eye's look down a little, and closes over it
      const down = Math.max(0, -lim.clone().applyQuaternion(head.clone().invert()).y);
      lid.quaternion.copy(this.rest.get(lid).q);
      lid.updateMatrixWorld(true);
      this.turn(`lid${s}`, (shut * 0.95 + down * 0.6) * blink / 0.55, 0, 0);
    }
  }
  /**
   * The pen grip fitted to this hand: the thumb's bends (base, tip, across) that bring its tip to the index finger's
   * last joint, the pen between them; the pinch socket is moved to where they meet (in the hand's own axes).
   */
  fitPenGrip(s) {
    const keepQ = new Map(Object.values(this.b).map((b) => [b, b.quaternion.clone()]));
    const wrist = this.b[`wrist${s}`];
    const reset = () => {
      for (const n of ['thumba', 'thumbb', 'f1a', 'f1b', 'f2a', 'f2b', 'f3a', 'f3b', 'f4a', 'f4b']) {
        const b = this.b[n + s];
        b.quaternion.copy(this.rest.get(b).q);
      }
    };
    let best = null;
    for (let a = -1; a <= 1.4; a += 0.1)
      for (let b = -0.6; b <= 1.2; b += 0.1)
        for (let c = -1.2; c <= 1.2; c += 0.1) {
          reset();
          this.fingers(s, PEN_GRIP.f, [a, b, c]);
          wrist.updateMatrixWorld(true);
          const th = this.tip(s, 'thumb'),
            ix = this.b[`f1b${s}`].getWorldPosition(V()).lerp(this.tip(s, 'f1'), 0.75);
          // the pen (about a centimetre thick) between the thumb's tip and the index finger's last part
          const cost = (th.distanceTo(ix) - 0.012) ** 2 + 0.002 * (a * a + b * b + c * c) * 0.01;
          if (!best || cost < best.cost) best = { cost, t: [a, b, c], at: wrist.worldToLocal(th.clone().lerp(ix, 0.5)), gap: th.distanceTo(ix) };
        }
    for (const [b, q] of keepQ) b.quaternion.copy(q);
    this.b.hips.updateMatrixWorld(true);
    this.pinch[s].position.copy(best.at);
    return { f: PEN_GRIP.f, t: best.t, gap: best.gap };
  }
  /** A fingertip's place now (`thumb` or `f1`…`f4`): the end of its last bone, past its last joint by a third. */
  tip(s, which) {
    const [b, j1, j2] = which === 'thumb' ? ['thumbb', 'finger1-2', 'finger1-3'] : [`${which}b`, `finger${+which[1] + 1}-2`, `finger${+which[1] + 1}-3`];
    const L = this.J[j1 + s].distanceTo(this.J[j2 + s]) * 1.3;
    return this.b[b + s].localToWorld(V(0, -L, 0));
  }
  /** The world place and turn of a hand's socket now. */
  socket(s, which = 'pinch') {
    const o = which === 'pinch' ? this.pinch[s] : this.palm[s];
    o.updateMatrixWorld(true);
    return { p: o.getWorldPosition(V()), q: o.getWorldQuaternion(new THREE.Quaternion()) };
  }
}

// ---------------- baking ----------------
/** Samples `pose(t, poser)` over `dur` seconds into a looping clip of every bone (and the moved things' tracks). */
function bake(P, poser, dur, pose, things = []) {
  const n = Math.round(dur * FPS);
  const times = Float32Array.from({ length: n + 1 }, (_, i) => (i / n) * dur);
  const bones = Object.values(poser.b);
  const q = bones.map(() => new Float32Array((n + 1) * 4));
  const hp = new Float32Array((n + 1) * 3);
  const tq = things.map(() => new Float32Array((n + 1) * 4)),
    tp = things.map(() => new Float32Array((n + 1) * 3));
  for (let i = 0; i <= n; i++) {
    const t = i === n ? 0 : times[i]; // the last key is the first (a seamless loop)
    poser.reset();
    poser.now = t;
    pose(t, poser);
    bones.forEach((b, k) => b.quaternion.toArray(q[k], i * 4));
    poser.b.hips.position.toArray(hp, i * 3);
    things.forEach((th, k) => {
      th.node.position.toArray(tp[k], i * 3);
      th.node.quaternion.toArray(tq[k], i * 4);
    });
  }
  // a turn's sign kept from key to key (no spin round the long way)
  const fix = (arr) => {
    for (let i = 4; i < arr.length; i += 4) {
      const d = arr[i] * arr[i - 4] + arr[i + 1] * arr[i - 3] + arr[i + 2] * arr[i - 2] + arr[i + 3] * arr[i - 1];
      if (d < 0) for (let k = 0; k < 4; k++) arr[i + k] = -arr[i + k];
    }
    return arr;
  };
  const tracks = [new THREE.VectorKeyframeTrack(`${P}_hips.position`, times, hp)];
  bones.forEach((b, k) => tracks.push(new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, fix(q[k]))));
  things.forEach((th, k) => {
    tracks.push(new THREE.VectorKeyframeTrack(`${th.node.name}.position`, times, tp[k]));
    tracks.push(new THREE.QuaternionKeyframeTrack(`${th.node.name}.quaternion`, times, fix(tq[k])));
  });
  poser.reset();
  pose(0, poser);
  console.log('guest reach', P, JSON.stringify(Object.fromEntries(Object.entries(poser.worst ?? {}).map(([k, [v, t]]) => [k, `${v.toFixed(3)} m at ${t?.toFixed(1)} s`]))));
  return new THREE.AnimationClip(`${P}:loop`, dur, tracks);
}

/**
 * A timeline of states, `keys` [[time, state], …] (the last time is the loop's length; it returns to the first
 * state): which two states the moment is between and how far (eased).
 */
function phase(keys, t) {
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i],
      [t1, b] = keys[i + 1];
    if (t >= t0 && t < t1) return { a, b, u: a === b ? 0 : smooth(clamp01((t - t0) / (t1 - t0))), t0, t1 };
  }
  const [, a] = keys[keys.length - 1];
  return { a, b: a, u: 0 };
}
/**
 * When the fingers close on the pen and when they let it go: the middle of the 'pen' hold before 'write' (the hand is
 * at the pen lying there) and of the one after it (the hand has brought it back there).
 */
function penMoments(keys) {
  let grab = null,
    release = null;
  keys.forEach(([t, s], i) => {
    const next = keys[i + 1];
    if (s !== 'pen' || !next || next[1] !== 'pen') return;
    const mid = (t + next[0]) / 2;
    if (keys[i + 2]?.[1] === 'write') grab = mid;
    if (keys[i - 1]?.[1] === 'write') release = mid;
  });
  if (grab === null || release === null) throw new Error('the pen is never picked up and put down');
  return { grab, release };
}

/** Two hand poses mixed (place on an arc over things in the way, turn, finger bends). */
function mixHand(A, B, u, lift = 0.05) {
  const p = A.p.clone().lerp(B.p, u);
  p.y += Math.sin(Math.PI * u) * lift;
  return {
    p,
    q: A.q.clone().slerp(B.q, u),
    sock: u < 0.5 ? A.sock : B.sock,
    pole: A.pole.clone().lerp(B.pole, u),
    f: A.f.map(([a, b], i) => [a + (B.f[i][0] - a) * u, b + (B.f[i][1] - b) * u]),
    t: A.t.map((x, i) => x + ((B.t[i] ?? 0) - x) * u),
  };
}
const lerpN = (a, b, u) => a + (b - a) * u;

// a hand's turns (person's space: +Z forward, +Y up, the person's left +X)
/** A hand flat, along `dir`, its thumb toward `thumb` (the palm then faces where the two leave it: down for typing). */
const handQ = (dir, thumb) => frame(dir, thumb);
const RELAX = { f: [[0.3, 0.4], [0.34, 0.45], [0.38, 0.5], [0.44, 0.55]], t: [0.2, 0.2, 0] };
const PEN_GRIP = { f: [[0.55, 0.45], [0.62, 0.5], [1.25, 1.2], [1.35, 1.25]], t: [0.55, 0.3, 0.35] };
const MOUSE = { f: [[0.18, 0.22], [0.2, 0.24], [0.42, 0.5], [0.5, 0.55]], t: [0.25, 0.15, 0.2] };
const HOLD = { f: [[0.15, 0.2], [0.18, 0.22], [0.22, 0.25], [0.28, 0.3]], t: [0.1, 0.1, 0] };

/** Typing fingers: each finger lifting and striking now and then (irregular, as in real typing). */
function typingFingers(t, seed) {
  const f = [0, 1, 2, 3].map((i) => {
    const w = 7.3 + i * 1.7 + seed;
    const hit = Math.max(0, Math.sin(t * w + i * 2.1 + seed * 3)) ** 6;
    return [0.42 + 0.06 * i - 0.25 * hit, 0.5 + 0.05 * i - 0.2 * hit];
  });
  return { f, t: [0.3, 0.25, 0.1] };
}

// ---------------- the pen in a hand ----------------
/** The pen's place in the pinch (its own +Y runs from tip to top; its grip point 3 cm above the tip). */
function penInPinch(s) {
  const sx = s === 'L' ? 1 : -1;
  // the tip toward the fingers and the palm, a little away from the thumb; its top over the web of the thumb
  const tip = V(-sx * 0.55, -0.78, -0.22).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), tip);
  return { q, p: tip.clone().multiplyScalar(-0.012) };
}
const PEN_TIP = 0.077; // the tip, below the pen's middle (its model)

/** The hand's turn that puts the pen held in it along `penDir` (tip direction, world), its palm toward `palmHint`. */
function handForPen(s, penDir, palmHint) {
  const sx = s === 'L' ? 1 : -1;
  const { q } = penInPinch(s);
  const tipLocal = V(0, -1, 0).applyQuaternion(q);
  return turnFrom(tipLocal, V(-sx, 0, 0), penDir, palmHint);
}

// ---------------- the things ----------------
/** A prop from the Blender file, a copy with its own materials (a screen keeps its glow). */
async function prop(name) {
  const gltf = await load('models/guests/props.glb');
  const src = gltf.scene.getObjectByName(name);
  const o = src.clone(true);
  o.traverse((m) => {
    if (!m.isMesh) return;
    m.material = m.material.clone();
    if (m.material.emissiveMap) m.material.emissiveIntensity = 0.9;
  });
  o.position.set(0, 0, 0);
  o.quaternion.identity();
  return o;
}

/** A chair of the café (its group, by kind and place). */
function chairAt(kind, x, z) {
  return root.children.find((g) => g.name === kind && Math.abs(g.position.x - x) < 0.02 && Math.abs(g.position.z - z) < 0.02);
}

/** The cushion's height under a point of the chair (the chair's space; its frame's tubes over it don't count). */
function seatHeight(chair, x, z, fallback) {
  chair.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(chair.localToWorld(V(x, 2, z)), V(0, -1, 0), 0, 3);
  const cushion = chair.children.filter((m) => m.isMesh).at(-1);
  const hits = ray.intersectObject(cushion, false);
  return hits.length ? chair.worldToLocal(hits[0].point.clone()).y : fallback;
}

// ---------------- the doctors ----------------
/**
 * A doctor on a lounge chair: the laptop on the coffee table before her (`laptop` in the chair's space, turned
 * `laptopRy`), the notebook on her lap. She leans forward to type, sits back to write: `keys` her day.
 */
async function doctor(P, file, chairPos, o) {
  const chair = chairAt('lounge_chair', chairPos[0], chairPos[1]);
  const g = new THREE.Group();
  g.name = `GUEST_${P}`;
  // posed and recorded at the origin (the person's space is the world's then), put in the chair afterwards
  root.add(g);
  const { holder, bones, J } = await body(P, file);
  g.add(holder);
  const poser = new Poser(P, bones, J);
  const penGrip = poser.fitPenGrip('R');
  console.log('guest grip', P, penGrip.t.map((x) => +x.toFixed(1)).join(' '), `gap ${penGrip.gap.toFixed(3)} m`);
  // where she sits: the hips forward on the cushion (its height under them), the feet on the floor before the chair
  const hipZ = o.hipZ ?? 0.2;
  const seatY = seatHeight(chair, 0, hipZ, 0.4);
  const hipY = seatY + 0.085;
  const hipsSeat = V(0, hipY, hipZ);
  const spread = Math.abs(J.upperleg01L.x - J.upperleg01R.x) / 2;
  const footAt = (s) => V((s === 'L' ? 1 : -1) * (spread + 0.04), Math.max(J.footL.y, 0.07), hipZ + 0.5);
  // the laptop on the table, its keyboard's middle and the screen's middle (person's space)
  const laptop = await prop(o.laptop);
  laptop.position.copy(o.laptopAt);
  laptop.rotation.y = o.laptopRy;
  g.add(laptop);
  laptop.updateMatrixWorld(true);
  const kb = laptop.localToWorld(V(0, 0.013, 0.035)),
    screen = laptop.localToWorld(V(0, 0.12, -0.12));
  const kbRight = V(1, 0, 0).transformDirection(laptop.matrixWorld); // the keyboard's left→right as she sees it
  const toLaptop = Math.atan2(kb.x, kb.z) * 0.85;
  // the notebook on her lap: on the thighs, opened toward her; the pen on its right page
  const notebook = await prop(o.notebook);
  const pen = await prop(o.pen);
  pen.name = `${P}_pen`;
  g.add(notebook, pen);
  // their medical books, stacked on the table (each lying on the one under it: B 4.5 cm, A 3.8 cm, C 3 cm thick)
  let y = 0.38;
  for (const [name, h, ry, dx, dz] of o.books ?? []) {
    const book = await prop(name);
    book.position.copy(o.booksAt).add(V(dx, 0, dz)).setY(y);
    book.rotation.y = ry;
    g.add(book);
    y += h;
  }
  // the posed lap is known after a first pose: the notebook rests on the thighs' tops
  let lap = null;
  // `turn`: the waist and chest turned toward the laptop (radians round the vertical, shared between them)
  const sitBase = (p, lean, turn = 0) => {
    poser.hips(hipsSeat, 0.12 - lean * 0.25, turn * 0.2);
    poser.turn('torso', lean * 0.55, turn * 0.45, 0);
    poser.turn('chest', lean * 0.45, turn * 0.35, 0);
    poser.leg('L', footAt('L'));
    poser.leg('R', footAt('R'));
  };
  poser.reset();
  sitBase(poser, 0);
  {
    const kl = at(bones.shinL),
      kr = at(bones.shinR),
      hl = at(bones.legL);
    const mid = kl.clone().add(kr).multiplyScalar(0.5).lerp(V(0, hl.y, hl.z), 0.42);
    lap = { at: mid.clone().add(V(0, o.lap ?? 0.11, 0)), slope: Math.atan2(kl.y - hl.y, kl.z - hl.z) };
  }
  notebook.position.copy(lap.at);
  notebook.rotation.set(lap.slope, Math.PI, 0, 'YXZ');
  notebook.updateMatrixWorld(true);
  // the page she writes on (the right page, as she sees it) and where the pen lies
  const page = (u, v) => notebook.localToWorld(V(-0.04 - u * 0.09, 0.009, 0.075 - v * 0.15)); // u across, v down the page
  const penRest = { p: notebook.localToWorld(V(-0.075, 0.0145, 0.02)), q: new THREE.Quaternion() };
  {
    // lying on the page, its tip toward her right and forward a little
    const dir = V(-0.85, 0, 0.35).normalize().transformDirection(notebook.matrixWorld);
    const flatUp = V(0, 1, 0).transformDirection(notebook.matrixWorld);
    penRest.q = turnFrom(V(0, -1, 0), V(0, 0, 1), dir, flatUp);
  }
  const pinchPen = penInPinch('R');
  // the hand's turn and place to hold the pen where it lies (the fingers close on it there: no jump)
  const restHand = (() => {
    const hq = penRest.q.clone().multiply(pinchPen.q.clone().invert());
    return { p: penRest.p.clone().add(V(0, -PEN_TIP + 0.03, 0).applyQuaternion(penRest.q)), q: hq };
  })();
  const writeQ = handForPen('R', V(0.22, -0.8, 0.55).normalize(), V(0.55, -0.8, 0.1).normalize());

  // the states
  const thumbIn = (s) => V(s === 'L' ? -1 : 1, 0, 0);
  const typeHand = (s, t) => {
    const side = s === 'L' ? -1 : 1; // her left hand on the keyboard's left (as she sees it)
    const p = kb.clone().addScaledVector(kbRight, side * 0.06).add(V(0, 0.035 + 0.004 * Math.sin(t * 9 + side), -0.035));
    // the hands drift along the rows now and then
    p.addScaledVector(kbRight, 0.015 * Math.sin(t * 0.7 + side * 1.3));
    const toward = kb.clone().sub(at(bones.chest)).setY(0).normalize();
    const dir = toward.clone().add(V(0, -0.35, 0)).normalize().applyAxisAngle(V(0, 1, 0), -side * 0.25);
    return { p, q: handQ(dir, thumbIn(s)), sock: 'palm', pole: V(-side * 0.6, -1, -0.4), ...typingFingers(t, s === 'L' ? 0 : 1.3) };
  };
  const holdNotebook = () => {
    const p = notebook.localToWorld(V(0.11, 0.034, 0.02)); // the palm a little above the page: the thumb on it, not in it
    const dir = V(-0.3, -0.25, 1).normalize();
    return { p, q: handQ(dir, V(-0.9, 0.15, 0.3).normalize()), sock: 'palm', pole: V(0.7, -1, -0.3), ...HOLD }; // palm down on the page
  };
  const writing = (t, t0) => {
    // lines of writing: left to right in small loops, a new line every 2.6 s, back up the page after six
    const k = (t - t0) / 2.6;
    const line = Math.floor(k) % 6,
      u = k - Math.floor(k);
    const tip = page(0.1 + 0.75 * u, 0.2 + 0.11 * line);
    tip.addScaledVector(V(0, 1, 0).transformDirection(notebook.matrixWorld), 0.0015 + 0.003 * Math.max(0, Math.sin(u * 30)) * (u > 0.95 ? 3 : 0));
    // the loops of the letters
    const loop = notebook.localToWorld(V(0, 0, 0)).sub(notebook.localToWorld(V(0.006 * Math.cos(t * 26), 0, 0.006 * Math.sin(t * 26))));
    tip.add(loop);
    const penDir = V(0.22, -0.8, 0.55).normalize();
    const grip = tip.clone().addScaledVector(penDir, -(PEN_TIP - 0.03) - 0.0);
    // the pinch holds the pen's grip point: pen offset in the pinch
    return { p: grip, q: writeQ, sock: 'pinch', pole: V(-0.8, -1, -0.5), ...penGrip };
  };
  const toPen = () => ({ p: restHand.p, q: restHand.q, sock: 'pinch', pole: V(-0.8, -1, -0.4), ...penGrip });
  const keys = o.keys; // [[time, 'type' | 'pen' | 'write'], …]
  const dur = keys[keys.length - 1][0];
  // the moments the fingers close on the pen and open from it
  const { grab, release } = penMoments(keys);
  const blinks = Array.from({ length: Math.floor(dur / 3.3) }, (_, i) => 1.2 + i * 3.3 + ((i * 7) % 5) * 0.35);
  const shutAt = (t) => {
    for (const b of blinks) {
      const d = t - b;
      if (d >= 0 && d < 0.16) return d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.1;
    }
    return 0;
  };
  const leanOf = { type: o.lean ?? 0.7, pen: 0.25, write: 0.12 };
  const lookOf = (s, t) => (s === 'type' ? screen : s === 'pen' ? penRest.p : page(0.5, 0.5).add(V(0, 0, 0.02 * Math.sin(t))));
  const pose = (t, p) => {
    const ph = phase(keys, t);
    const lean = lerpN(leanOf[ph.a], leanOf[ph.b], ph.u) + 0.015 * Math.sin((t / dur) * Math.PI * 2 * Math.round(dur / 4.2));
    const turnOf = (s) => (s === 'type' ? toLaptop : 0);
    sitBase(p, lean, lerpN(turnOf(ph.a), turnOf(ph.b), ph.u));
    const handOf = (s, side, tt) => (s === 'type' ? typeHand(side, tt) : side === 'L' ? holdNotebook() : s === 'pen' ? toPen() : writing(tt, ph.t0 ?? 0));
    for (const side of ['L', 'R']) {
      const h = ph.u ? mixHand(handOf(ph.a, side, t), handOf(ph.b, side, t), ph.u, 0.06) : handOf(ph.a, side, t);
      p.arm(side, h.p, h.q, h.sock, h.pole);
      p.fingers(side, h.f, h.t);
    }
    const look = lookOf(ph.a, t).lerp(lookOf(ph.b, t), ph.u);
    p.look(look, shutAt(t));
    // the pen: in her fingers from the grab to the release, lying on the page otherwise
    const held = grab < release ? t >= grab && t < release : t >= grab || t < release;
    if (held) {
      const s = p.socket('R', 'pinch');
      pen.quaternion.copy(s.q).multiply(pinchPen.q);
      pen.position.copy(s.p).sub(V(0, -PEN_TIP + 0.03, 0).applyQuaternion(pen.quaternion));
    } else {
      pen.position.copy(penRest.p);
      pen.quaternion.copy(penRest.q);
    }
  };
  const clip = bake(P, poser, dur, pose, [{ node: pen }]);
  g.position.copy(chair.position);
  g.rotation.y = chair.rotation.y;
  g.animations = [clip];
  return { node: g, chair };
}

// ---------------- the architect ----------------
async function architect(P, file, chairPos, o) {
  const chair = chairAt('round_chair', chairPos[0], chairPos[1]);
  const g = new THREE.Group();
  g.name = `GUEST_${P}`;
  // posed and recorded at the origin (the person's space is the world's then), put in the chair afterwards
  root.add(g);
  const { holder, bones, J } = await body(P, file);
  g.add(holder);
  const poser = new Poser(P, bones, J);
  const penGrip = poser.fitPenGrip('R');
  console.log('guest grip', P, penGrip.t.map((x) => +x.toFixed(1)).join(' '), `gap ${penGrip.gap.toFixed(3)} m`);
  const seatY = 0.49;
  const hipsSeat = V(0, seatY + 0.09, 0.0);
  const spread = Math.abs(J.upperleg01L.x - J.upperleg01R.x) / 2;
  const footAt = (s) => V((s === 'L' ? 1 : -1) * (spread + 0.05), Math.max(J.footL.y, 0.07), 0.38 + (s === 'L' ? 0.03 : -0.02));
  const top = o.tableTop; // the table top's height above his floor
  const laptop = await prop('laptopM');
  laptop.position.set(0.0, top, o.edge + 0.2);
  laptop.rotation.y = Math.PI;
  const mouse = await prop('mouseM');
  mouse.name = `${P}_mousepad`;
  mouse.position.set(-0.5, top, o.edge + 0.12);
  const notepad = await prop('notepadM');
  notepad.position.set(-0.27, top, o.edge + 0.14); // on his right, by the mouse (he writes with his right hand)
  notepad.rotation.y = Math.PI + 0.12;
  const pen = await prop('penM');
  pen.name = `${P}_pen`;
  g.add(laptop, mouse, notepad, pen);
  // the mouse itself moves (its body, not the pad)
  const mouseParts = mouse.children.filter((c) => !/pad/.test(c.name));
  const mouseNode = new THREE.Group();
  mouseNode.name = `${P}_mouse`;
  mouse.add(mouseNode);
  for (const c of mouseParts) mouseNode.attach(c);
  g.updateMatrixWorld(true);
  const screen = laptop.localToWorld(V(0, 0.12, -0.12));
  const mouseRest = mouseNode.position.clone();
  const page = (u, v) => notepad.localToWorld(V(0.06 - u * 0.12, 0.0105, 0.07 - v * 0.15));
  const penRest = {
    p: notepad.localToWorld(V(-0.085, 0.0145, -0.01)),
    q: turnFrom(V(0, -1, 0), V(0, 0, 1), V(0.15, 0, 1).normalize().transformDirection(notepad.matrixWorld), V(0, 1, 0)),
  };
  const pinchPen = penInPinch('R');
  const restHand = { p: penRest.p.clone().add(V(0, -PEN_TIP + 0.03, 0).applyQuaternion(penRest.q)), q: penRest.q.clone().multiply(pinchPen.q.clone().invert()) };
  const writeQ = handForPen('R', V(0.3, -0.78, 0.5).normalize(), V(0.55, -0.8, 0.05).normalize());
  const sit = (p, lean) => {
    p.hips(hipsSeat, -0.02 - lean * 0.2);
    p.turn('torso', lean * 0.5, 0, 0);
    p.turn('chest', lean * 0.5, 0, 0);
    p.leg('L', footAt('L'));
    p.leg('R', footAt('R'));
  };
  // the mouse's wander under his hand (in the pad's space, metres): slow sweeps, small corrections, still at the ends
  const wander = (t, t0, t1) => {
    const env = smooth(clamp01((t - t0) / 0.6)) * smooth(clamp01((t1 - t) / 0.6));
    return V(0.028 * Math.sin(t * 0.9) + 0.008 * Math.sin(t * 3.1), 0, 0.018 * Math.sin(t * 0.63 + 1) + 0.005 * Math.sin(t * 4.3)).multiplyScalar(env);
  };
  const keys = o.keys;
  const dur = keys[keys.length - 1][0];
  const mouseSpan = [keys[0][0], keys.find((k) => k[1] !== 'mouse')[0]];
  const { grab, release } = penMoments(keys);
  const back = keys.findLast((k) => k[1] === 'mouse');
  const mouseHand = (t) => {
    const inSpan = t < mouseSpan[1] ? [mouseSpan[0], mouseSpan[1]] : [back[0] - 0.01, dur + mouseSpan[1]];
    const off = wander(t < mouseSpan[1] ? t : t, inSpan[0], inSpan[1]);
    const m = mouse.localToWorld(mouseRest.clone().add(off));
    const click = Math.max(0, Math.sin(t * 1.7)) ** 30;
    const f = MOUSE.f.map(([a, b], i) => (i === 0 ? [a + 0.12 * click, b + 0.08 * click] : [a, b]));
    return { p: m.add(V(0, 0.034, -0.012)), q: handQ(V(0.08, -0.28, 1).normalize(), V(1, 0.25, 0).normalize()), sock: 'palm', pole: V(-1, -1, -0.5), f, t: MOUSE.t, off };
  };
  const leftRest = () => ({
    p: laptop.localToWorld(V(-0.12, 0.03, 0.08)),
    q: handQ(V(-0.15, -0.3, 1).normalize(), V(-1, 0.2, 0).normalize()),
    sock: 'palm',
    pole: V(1, -1, -0.5),
    ...RELAX,
  });
  const writing = (t, t0) => {
    const k = (t - t0) / 2.2;
    const line = Math.floor(k) % 4,
      u = k - Math.floor(k);
    const tip = page(0.15 + 0.6 * u, 0.6 + 0.07 * line);
    tip.add(V(0.005 * Math.cos(t * 24), 0.0015, 0.005 * Math.sin(t * 24)));
    const penDir = V(0.3, -0.78, 0.5).normalize();
    return { p: tip.addScaledVector(penDir, -(PEN_TIP - 0.03)), q: writeQ, sock: 'pinch', pole: V(-1, -1, -0.4), ...penGrip };
  };
  const toPen = () => ({ p: restHand.p, q: restHand.q, sock: 'pinch', pole: V(-1, -1, -0.4), ...penGrip });
  const blinks = Array.from({ length: Math.floor(dur / 3.6) }, (_, i) => 0.8 + i * 3.6 + ((i * 5) % 4) * 0.4);
  const shutAt = (t) => {
    for (const b of blinks) {
      const d = t - b;
      if (d >= 0 && d < 0.16) return d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.1;
    }
    return 0;
  };
  const leanOf = { mouse: 0.18, pen: 0.3, write: 0.35 };
  const pose = (t, p) => {
    const ph = phase(keys, t);
    sit(p, lerpN(leanOf[ph.a], leanOf[ph.b], ph.u) + 0.012 * Math.sin((t / dur) * Math.PI * 2 * Math.round(dur / 4)));
    const R = (s) => (s === 'mouse' ? mouseHand(t) : s === 'pen' ? toPen() : writing(t, ph.t0 ?? 0));
    const L = () => leftRest();
    const hr = ph.u ? mixHand(R(ph.a), R(ph.b), ph.u, 0.07) : R(ph.a);
    const hl = L();
    p.arm('R', hr.p, hr.q, hr.sock, hr.pole);
    p.fingers('R', hr.f, hr.t);
    p.arm('L', hl.p, hl.q, hl.sock, hl.pole);
    p.fingers('L', hl.f, hl.t);
    const lk = (s) => (s === 'mouse' ? screen.clone().add(V(0.03 * Math.sin(t * 0.9), 0.02 * Math.sin(t * 0.63), 0)) : s === 'pen' ? penRest.p : page(0.45, 0.65));
    p.look(lk(ph.a).lerp(lk(ph.b), ph.u), shutAt(t));
    // the mouse moves only while his palm is on it (its wander is zero when he takes his hand off and puts it back)
    const off = ph.a === 'mouse' && ph.b === 'mouse' ? mouseHand(t).off : V();
    mouseNode.position.copy(mouseRest).add(off);
    const held = grab < release ? t >= grab && t < release : t >= grab || t < release;
    if (held) {
      const s = p.socket('R', 'pinch');
      pen.quaternion.copy(s.q).multiply(pinchPen.q);
      pen.position.copy(s.p).sub(V(0, -PEN_TIP + 0.03, 0).applyQuaternion(pen.quaternion));
    } else {
      pen.position.copy(penRest.p);
      pen.quaternion.copy(penRest.q);
    }
  };
  const clip = bake(P, poser, dur, pose, [{ node: pen }, { node: mouseNode }]);
  g.position.copy(chair.position);
  g.rotation.y = chair.rotation.y;
  g.animations = [clip];
  return { node: g, chair };
}

/** The guests, after the furniture (their chairs) is built: each `{ node: GUEST_<P>, chair }`. */
export async function guests() {
  const out = [];
  // Doctor A: green eyes, dark wavy hair, dark-blue scrubs; the olive lounge chair east of the table (facing west)
  out.push(
    await doctor('DOCA', 'models/guests/doctorA.glb', [-1.4, -9.55], {
      laptop: 'laptopA',
      notebook: 'notebookA',
      pen: 'penA',
      laptopAt: V(0.2, 0.38, 0.93),
      laptopRy: -3.0,
      // the books on the table between the two laptops
      booksAt: V(0.15, 0, 1.42),
      books: [
        ['bookB', 0.045, 1.45, 0, 0],
        ['bookA', 0.038, 1.62, 0.01, -0.005],
        ['bookC', 0.03, 1.35, -0.008, 0.006],
      ],
      hipZ: 0.4,
      lean: 0.75,
      keys: [
        [0, 'type'],
        [8.5, 'type'],
        [9.7, 'pen'],
        [10.1, 'pen'],
        [11.1, 'write'],
        [18.6, 'write'],
        [19.6, 'pen'],
        [20.0, 'pen'],
        [21.3, 'type'],
      ],
    }),
  );
  // Doctor B: blue eyes, long honey-brown hair, green scrubs; the olive lounge chair north of the table (facing south)
  out.push(
    await doctor('DOCB', 'models/guests/doctorB.glb', [-2.95, -7.95], {
      laptop: 'laptopB',
      notebook: 'notebookB',
      pen: 'penB',
      laptopAt: V(0.25, 0.38, 1.08), // square to the table's corner edge before her
      laptopRy: -2.6,
      hipZ: 0.41, // her chair is farther from the table: she sits forward on it
      lean: 0.95,
      keys: [
        [0, 'write'],
        [6.5, 'write'],
        [7.5, 'pen'],
        [7.9, 'pen'],
        [9.2, 'type'],
        [17.5, 'type'],
        [18.7, 'pen'],
        [19.1, 'pen'],
        [20.1, 'write'],
        [24.0, 'write'],
      ],
    }),
  );
  // The architect: black hair, glasses, a light-blue shirt; the westmost chair of the long walnut table (facing south)
  out.push(
    await architect('ARCH', 'models/guests/architect.glb', [-3.3, -2.15], {
      tableTop: 0.76,
      edge: 0.35,
      keys: [
        [0, 'mouse'],
        [11, 'mouse'],
        [12.1, 'pen'],
        [12.5, 'pen'],
        [13.5, 'write'],
        [20.5, 'write'],
        [21.5, 'pen'],
        [21.9, 'pen'],
        [23.2, 'mouse'],
      ],
    }),
  );
  return out;
}
