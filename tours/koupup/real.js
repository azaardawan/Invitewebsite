// The café's people as real people (owner, 2026-12-08: Parts 3 and 4, "approved"): the owner's MakeHuman body
// (`models/barista1.fbx`) on the tour's own skeleton (people.js's names and axes, so src/components/tour/character.ts
// poses it as before: reaching, holding, looking, blinking), and the owner's Mixamo clips (`models/clips/*.fbx`:
// standing, walking, working at the bar, taking something) moved onto that skeleton and kept in the model as
// animations `<P>:<clip>` (the walk's name also says how far one loop of it walks: `<P>:walk:<metres>`).
//
// The character-anatomy-animation and npc-interaction-animation skills: the body keeps its own shape and weights (each
// of MakeHuman's 160-odd bones is given to the tour bone that moves that part: the twist bones of the forearm shared
// with the wrist, the face's bones with the head); the clips are moved by each bone's turn from the clip's T-pose,
// after the body was put in that T-pose too (so the A-posed arms aren't off by the difference); the walk loses its
// forward drift (the tour moves the person, and plays the walk by the distance walked: the feet don't slide).
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { group } from './lib.js';

const FI = -1.24;
const loader = new FBXLoader();
const cache = new Map();
const load = (url) => {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return cache.get(url);
};

// ---- MakeHuman's bones → the tour's (by name; a number: shared, the rest to the next) ----
function tourBone(mh) {
  const s = /[LR]$/.test(mh) ? mh.slice(-1) : '';
  const n = s ? mh.slice(0, -1) : mh;
  if (n === 'root' || n === 'pelvis') return 'hips';
  if (n === 'spine05' || n === 'spine04') return 'torso';
  if (/^spine0[123]$/.test(n) || n === 'breast' || n === 'clavicle') return 'chest';
  if (/^neck0/.test(n)) return 'neck';
  if (n === 'eye') return `eye${s}`;
  if (n === 'orbicularis03') return `lid${s}`;
  if (n === 'shoulder01' || /^upperarm0/.test(n)) return `arm${s}`;
  if (n === 'lowerarm01') return `fore${s}`;
  if (n === 'lowerarm02') return [[`fore${s}`, 0.65], [`wrist${s}`, 0.35]];
  if (n === 'wrist' || /^metacarpal/.test(n)) return `wrist${s}`;
  const f = /^finger(\d)-(\d)$/.exec(n);
  if (f) {
    const k = Number(f[1]);
    if (k === 1) return f[2] === '1' ? `thumba${s}` : `thumbb${s}`;
    return `f${k - 1}${f[2] === '1' ? 'a' : 'b'}${s}`;
  }
  if (/^upperleg0/.test(n)) return `leg${s}`;
  if (/^lowerleg0/.test(n)) return `shin${s}`;
  if (n === 'foot' || /^toe/.test(n)) return `foot${s}`;
  return 'head'; // the head and the face's many small bones
}

// ---- Mixamo's bones → the tour's, and the child that gives each one's direction (for the T-pose) ----
const MIX = { hips: 'Hips', torso: 'Spine', chest: 'Spine2', neck: 'Neck', head: 'Head' };
for (const [s, side] of [
  ['L', 'Left'],
  ['R', 'Right'],
]) {
  Object.assign(MIX, { [`arm${s}`]: `${side}Arm`, [`fore${s}`]: `${side}ForeArm`, [`wrist${s}`]: `${side}Hand`, [`leg${s}`]: `${side}UpLeg`, [`shin${s}`]: `${side}Leg`, [`foot${s}`]: `${side}Foot` });
}
const AIM = {}; // tour bone → [its child (tour), Mixamo's child]
for (const [s, side] of [
  ['L', 'Left'],
  ['R', 'Right'],
]) {
  AIM[`arm${s}`] = [`fore${s}`, `${side}ForeArm`];
  AIM[`fore${s}`] = [`wrist${s}`, `${side}Hand`];
  AIM[`wrist${s}`] = [`f2a${s}`, `${side}HandMiddle1`];
  AIM[`leg${s}`] = [`shin${s}`, `${side}Leg`];
  AIM[`shin${s}`] = [`foot${s}`, `${side}Foot`];
}
const ORDER = ['hips', 'torso', 'chest', 'neck', 'head', 'armL', 'foreL', 'wristL', 'armR', 'foreR', 'wristR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];

/** The body as the owner made it, in metres, standing on y 0, facing +Z (MakeHuman exports Z up, in centimetres). */
async function source(url) {
  // (the file as loaded, not a copy: a copied skinned part would still follow the first one's bones)
  const fbx = await load(url);
  fbx.rotation.x = Math.PI / 2;
  fbx.scale.setScalar(0.01);
  fbx.updateMatrixWorld(true);
  const meshes = [];
  fbx.traverse((o) => o.isSkinnedMesh && meshes.push(o));
  // each part's vertices where they are drawn standing (bind pose), its weights by MakeHuman bone name
  const parts = meshes.map((m) => {
    const g = m.geometry;
    const pos = g.attributes.position;
    const si = g.attributes.skinIndex,
      sw = g.attributes.skinWeight;
    const out = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      m.applyBoneTransform(i, v.fromBufferAttribute(pos, i));
      v.applyMatrix4(m.matrixWorld);
      out.set([v.x, v.y, v.z], i * 3);
    }
    const weights = [];
    for (let i = 0; i < pos.count; i++) {
      const w = [];
      for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0) w.push([m.skeleton.bones[si.getComponent(i, k)].name, sw.getComponent(i, k)]);
      weights.push(w);
    }
    return { name: m.name, pos: out, uv: g.attributes.uv?.array, weights };
  });
  // the joints, by MakeHuman name. The file's bones are kept in its own axes (Z up): they are brought into the
  // skin's (the axis turn that puts the head on top and the eyes in front; a sanity check that the feet are below)
  const raw = {};
  fbx.traverse((b) => {
    if (b.isBone && !raw[b.name]) raw[b.name] = b.getWorldPosition(new THREE.Vector3());
  });
  const turns = [new THREE.Euler(0, 0, 0), new THREE.Euler(-Math.PI / 2, 0, 0), new THREE.Euler(Math.PI / 2, 0, 0), new THREE.Euler(Math.PI, 0, 0)].map((e) => new THREE.Matrix4().makeRotationFromEuler(e));
  const score = (m) => {
    const h = raw.head.clone().applyMatrix4(m),
      e = raw.eyeL.clone().applyMatrix4(m),
      f = raw.footL.clone().applyMatrix4(m);
    return h.y - f.y + (e.z > h.z ? 1 : -1);
  };
  const best = turns.reduce((a, b) => (score(b) > score(a) ? b : a));
  const joints = {};
  for (const [n, p] of Object.entries(raw)) joints[n] = p.clone().applyMatrix4(best);
  return { parts, joints };
}

/** A frame (quaternion) whose −Y runs along `along` and whose +Z is as near `z` as can be. */
export function frame(along, z) {
  const y = along.clone().normalize().negate();
  const zz = z.clone().addScaledVector(y, -z.dot(y)).normalize();
  const x = new THREE.Vector3().crossVectors(y, zz);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, zz));
}

/**
 * The tour's skeleton at MakeHuman's joints: hips, waist, chest, neck and head in the body's own axes; each arm, leg,
 * finger and thumb bone along its length (−Y), its +Z toward the thumb side (people.js's conventions).
 */
export function skeleton(P, J, root) {
  const bones = {};
  const world = {}; // each bone's world position and turn as built
  const make = (name, parentName, at, q = new THREE.Quaternion()) => {
    const b = new THREE.Bone();
    b.name = `${P}_${name}`;
    const parent = parentName ? bones[parentName] : root;
    parent.add(b);
    parent.updateMatrixWorld(true);
    const pq = parent.getWorldQuaternion(new THREE.Quaternion());
    b.position.copy(parent.worldToLocal(at.clone()));
    b.quaternion.copy(pq.invert().multiply(q));
    b.updateMatrixWorld(true);
    bones[name] = b;
    world[name] = { at: at.clone(), q: q.clone() };
    return b;
  };
  const mid = (a, b) => J[a].clone().add(J[b]).multiplyScalar(0.5);
  const hipsAt = mid('upperleg01L', 'upperleg01R');
  make('hips', null, hipsAt);
  make('torso', 'hips', J.spine04.clone().setX(0));
  make('chest', 'torso', J.spine02.clone().setX(0));
  make('neck', 'chest', J.neck01.clone().setX(0));
  make('head', 'neck', J.head.clone().setX(0));
  const fwd = new THREE.Vector3(0, 0, 1);
  for (const s of ['L', 'R']) {
    const arm = J[`upperarm01${s}`],
      elbow = J[`lowerarm01${s}`],
      wrist = J[`wrist${s}`];
    make(`arm${s}`, 'chest', arm, frame(elbow.clone().sub(arm), fwd));
    make(`fore${s}`, `arm${s}`, elbow, frame(wrist.clone().sub(elbow), fwd));
    // the hand: along to the middle finger's knuckle, its +Z toward the index side (the thumb's)
    const knuckle = J[`finger3-1${s}`];
    const across = J[`finger2-1${s}`].clone().sub(J[`finger5-1${s}`]);
    const handQ = frame(knuckle.clone().sub(wrist), across);
    make(`wrist${s}`, `fore${s}`, wrist, handQ);
    const handZ = new THREE.Vector3(0, 0, 1).applyQuaternion(handQ);
    for (let n = 1; n <= 4; n++) {
      const a = J[`finger${n + 1}-1${s}`],
        b = J[`finger${n + 1}-2${s}`],
        tip = J[`finger${n + 1}-3${s}`];
      make(`f${n}a${s}`, `wrist${s}`, a, frame(b.clone().sub(a), handZ));
      make(`f${n}b${s}`, `f${n}a${s}`, b, frame(tip.clone().sub(b), handZ));
    }
    const ta = J[`finger1-1${s}`],
      tb = J[`finger1-2${s}`],
      tt = J[`finger1-3${s}`];
    make(`thumba${s}`, `wrist${s}`, ta, frame(tb.clone().sub(ta), handZ));
    make(`thumbb${s}`, `thumba${s}`, tb, frame(tt.clone().sub(tb), handZ));
    const hip = J[`upperleg01${s}`],
      knee = J[`lowerleg01${s}`],
      ankle = J[`foot${s}`];
    make(`leg${s}`, 'hips', hip, frame(knee.clone().sub(hip), fwd));
    make(`shin${s}`, `leg${s}`, knee, frame(ankle.clone().sub(knee), fwd));
    make(`foot${s}`, `shin${s}`, ankle);
    // the eyes turn about their middles; the upper lids about the eyes' middles too
    make(`eye${s}`, 'head', J[`eye${s}`]);
    make(`lid${s}`, 'head', J[`eye${s}`]);
  }
  return { bones, world };
}

/**
 * The hand's grip sockets (people.js: `<P>_handL|R` a cup in the palm, `<P>_pinchL|R` between thumb and fingertips),
 * in the hand's own axes, from this hand's size (the palm's face is −sx·X).
 */
export function sockets(P, bones, J) {
  for (const [s, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const w = bones[`wrist${s}`];
    const palm = J[`finger3-1${s}`].distanceTo(J[`wrist${s}`]);
    const k = palm / 0.095;
    const grip = new THREE.Object3D();
    grip.name = `${P}_hand${s}`;
    grip.position.set(-sx * 0.05 * k, -0.062 * k, 0.0);
    w.add(grip);
    const pinch = new THREE.Object3D();
    pinch.name = `${P}_pinch${s}`;
    pinch.position.set(-sx * 0.02 * k, -0.115 * k, 0.03 * k);
    w.add(pinch);
  }
}

/** A part's weights given to the tour's bones (up to four, summed by bone, the largest kept). */
function tourWeights(weights, index, map = tourBone) {
  const idx = new Uint16Array(weights.length * 4);
  const wts = new Float32Array(weights.length * 4);
  weights.forEach((w, i) => {
    const sum = new Map();
    for (const [mh, v] of w) {
      const t = map(mh);
      for (const [name, part] of Array.isArray(t) ? t : [[t, 1]]) sum.set(name, (sum.get(name) ?? 0) + v * part);
    }
    const top = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = top.reduce((s, [, v]) => s + v, 0) || 1;
    top.forEach(([name, v], k) => {
      idx[i * 4 + k] = index(name);
      wts[i * 4 + k] = v / total;
    });
    if (!top.length) {
      idx[i * 4] = index('hips');
      wts[i * 4] = 1;
    }
  });
  return { idx, wts };
}

/** A part as a geometry in the person's space (indexed, smooth normals), with the tour's weights. */
export function geometry(part, toLocal, index, keep = () => true, map = tourBone) {
  const g = new THREE.BufferGeometry();
  const n = part.pos.length / 3;
  const pos = new Float32Array(part.pos);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromArray(pos, i * 3).applyMatrix4(toLocal);
    v.toArray(pos, i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (part.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(part.uv), 2));
  const { idx, wts } = tourWeights(part.weights, index, map);
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wts, 4));
  // triangles to keep (a part of the body may be left out where clothes cover it)
  const tris = [];
  for (let i = 0; i < n; i += 3) if (keep(i, i + 1, i + 2)) tris.push(i, i + 1, i + 2);
  g.setIndex(tris);
  const merged = mergeVertices(g, 1e-5);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Which of the body's corners are under the clothes: within 4 cm of a piece of cloth and behind it (on the inside of
 * its surface). The clothes' corners are put in a grid of 4 cm cells to look them up quickly.
 */
export function coveredBy(body, clothes) {
  const out = new Uint8Array(body.pos.length / 3);
  const cell = 0.04;
  const grid = new Map();
  const key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  const pts = [];
  for (const c of clothes) {
    // each cloth triangle's middle and its outward side
    const p = c.pos;
    const a = new THREE.Vector3(),
      b = new THREE.Vector3(),
      d = new THREE.Vector3();
    for (let i = 0; i < p.length; i += 9) {
      a.fromArray(p, i);
      b.fromArray(p, i + 3);
      d.fromArray(p, i + 6);
      const mid = a.clone().add(b).add(d).divideScalar(3);
      const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
      const k = key(mid.x, mid.y, mid.z);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(pts.length);
      pts.push([mid, n]);
    }
  }
  const v = new THREE.Vector3();
  for (let i = 0; i < out.length; i++) {
    v.fromArray(body.pos, i * 3);
    let best = null,
      bd = cell * cell;
    const cx = Math.floor(v.x / cell),
      cy = Math.floor(v.y / cell),
      cz = Math.floor(v.z / cell);
    for (let x = cx - 1; x <= cx + 1; x++)
      for (let y = cy - 1; y <= cy + 1; y++)
        for (let z = cz - 1; z <= cz + 1; z++)
          for (const j of grid.get(`${x},${y},${z}`) ?? []) {
            const d = pts[j][0].distanceToSquared(v);
            if (d < bd) {
              bd = d;
              best = pts[j];
            }
          }
    // under the cloth: on the inside of the nearest cloth triangle
    if (best && v.clone().sub(best[0]).dot(best[1]) < 0.002) out[i] = 1;
  }
  return out;
}

/** Which separate piece (connected triangles) each corner of an indexed geometry belongs to. */
function pieces(g) {
  const n = g.attributes.position.count;
  const up = new Int32Array(n).map((_, i) => i);
  const find = (i) => {
    while (up[i] !== i) i = up[i] = up[up[i]];
    return i;
  };
  // corners at the same place belong together (a seam's two sides)
  const at = new Map();
  const p = g.attributes.position;
  for (let i = 0; i < n; i++) {
    const key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    if (at.has(key)) up[find(i)] = find(at.get(key));
    else at.set(key, i);
  }
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i += 3) {
    up[find(ix[i + 1])] = find(ix[i]);
    up[find(ix[i + 2])] = find(ix[i]);
  }
  return Int32Array.from({ length: n }, (_, i) => find(i));
}

/** A shoe: an upper rounded at the heel and narrowing to the toe, on a pale sole; its sole on y 0, its middle at x z 0. */
function shoeMesh(w, h, len, upper, sole) {
  const g = new RoundedBoxGeometry(w, h, len, 4, Math.min(w, h) * 0.45);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i) / (len / 2); // −1 heel … 1 toe
    const y = p.getY(i) / (h / 2); // −1 sole … 1 top
    // narrower and lower toward the toe; the top slopes down from the ankle
    const toe = THREE.MathUtils.smoothstep(z, -0.1, 1);
    p.setX(i, p.getX(i) * (1 - 0.18 * toe));
    if (y > -0.6) p.setY(i, p.getY(i) * (1 - 0.45 * toe));
  }
  g.translate(0, h / 2, 0);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, upper);
  // the sole: the shoe's own outline, a little wider, flattened
  const sg = g.clone();
  sg.scale(1.04, 1, 1.02);
  const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, Math.min(sp.getY(i), 0.012));
  sg.computeVertexNormals();
  const s = new THREE.Mesh(sg, sole);
  m.add(s);
  return m;
}

/** A soft noise picture (hair, stubble): `dots` short dark strokes on `base`. */
function strands(base, stroke, dots, size = 256, strength = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.strokeStyle = stroke;
  g.lineWidth = 1;
  for (let i = 0; i < dots; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      a = Math.PI / 2 + (rnd() - 0.5) * 0.8,
      l = 3 + rnd() * 6;
    g.globalAlpha = (0.12 + rnd() * 0.3) * strength;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * A shell over part of the skin (beard, a close-cut head of hair): the body's triangles whose corners all pass
 * `inside(p)`, pushed out along their normals by `thick(p)` metres, with the body's weights. With `fade` (corners), it
 * thins out to nothing at its edge and its colour goes from `from` (the skin's) to `to` there, so it grows out of the
 * skin instead of ending in a step. `lift(p)`: a further move (a quiff's sweep up, a fringe falling forward); `tone(p)`
 * (0–1): how far its colour goes from `from` to `to` there (a skin fade: the skin showing through low on the sides).
 */
function shell(bodyGeo, inside, thick, fade = 0, from = null, to = null, { lift = null, tone = null } = {}) {
  const pos = bodyGeo.attributes.position,
    nor = bodyGeo.attributes.normal;
  const p = new THREE.Vector3(),
    n = new THREE.Vector3();
  const count = pos.count;
  const ok = new Uint8Array(count);
  for (let i = 0; i < count; i++) ok[i] = inside(p.fromBufferAttribute(pos, i)) ? 1 : 0;
  const index = bodyGeo.index.array;
  const tris = [];
  for (let i = 0; i < index.length; i += 3) if (ok[index[i]] && ok[index[i + 1]] && ok[index[i + 2]]) tris.push(index[i], index[i + 1], index[i + 2]);
  // how many steps each corner is from the edge (corners at one place, a seam's two sides, count as one)
  const depth = new Float32Array(count).fill(fade);
  if (fade) {
    const key = (i) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    const id = new Map(),
      of = new Int32Array(count);
    for (let i = 0; i < count; i++) {
      const k = key(i);
      if (!id.has(k)) id.set(k, id.size);
      of[i] = id.get(k);
    }
    const nbr = Array.from({ length: id.size }, () => new Set());
    const sel = new Uint8Array(id.size).fill(1);
    for (let i = 0; i < count; i++) if (!ok[i]) sel[of[i]] = 0;
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const u = of[index[i + k]],
          v = of[index[i + ((k + 1) % 3)]];
        nbr[u].add(v);
        nbr[v].add(u);
      }
    const d = new Int32Array(id.size).fill(-1);
    let front = [];
    for (let u = 0; u < id.size; u++) if (!sel[u]) (d[u] = 0), front.push(u);
    while (front.length) {
      const next = [];
      for (const u of front) for (const v of nbr[u]) if (d[v] < 0) (d[v] = d[u] + 1), next.push(v);
      front = next;
    }
    for (let i = 0; i < count; i++) depth[i] = Math.min(fade, Math.max(0, d[of[i]] - 1));
  }
  // one normal per place (a seam's two sides pushed the same way: no crack along it)
  const along = new Map();
  for (let i = 0; i < count; i++) {
    if (!ok[i]) continue;
    const k = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    (along.get(k) ?? along.set(k, new THREE.Vector3()).get(k)).add(n.fromBufferAttribute(nor, i));
  }
  const g = bodyGeo.clone();
  g.setIndex(tris);
  const gp = g.attributes.position;
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const t = fade ? THREE.MathUtils.smoothstep(depth[i] / fade, 0, 1) : 1;
    p.fromBufferAttribute(gp, i);
    if (from) c.copy(from).lerp(to, Math.min(1, t * 2) * (tone ? tone(p) : 1)).toArray(col, i * 3);
    if (!ok[i]) continue;
    n.copy(along.get(`${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`)).normalize();
    const up = lift ? lift(p) : null;
    p.addScaledVector(n, thick(p) * t + 0.0004);
    if (up) p.addScaledVector(up, t);
    gp.setXYZ(i, p.x, p.y, p.z);
  }
  if (from) g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  // a planar map for the strands (front view)
  const uv = new Float32Array(gp.count * 2);
  for (let i = 0; i < gp.count; i++) uv.set([gp.getX(i) * 14, gp.getY(i) * 14], i * 2);
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** The face's landmarks (person's space): the nose's tip, the mouth, the chin, the eyes. */
function face(bodyGeo, J, toLocal) {
  const eye = J.eyeL.clone().applyMatrix4(toLocal),
    eyeR = J.eyeR.clone().applyMatrix4(toLocal);
  const pos = bodyGeo.attributes.position;
  const p = new THREE.Vector3();
  let nose = null,
    chin = null;
  const eyeY = (eye.y + eyeR.y) / 2;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (Math.abs(p.x) > 0.02) continue;
    if (p.y < eyeY && p.y > eyeY - 0.07 && (!nose || p.z > nose.z)) nose = p.clone();
  }
  // the chin: its front-most point below the mouth, then the lowest point just behind that front (not the neck)
  let front = null;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (Math.abs(p.x) > 0.015 || p.y > nose.y - 0.045 || p.y < eyeY - 0.17) continue;
    if (!front || p.z > front.z) front = p.clone();
  }
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (Math.abs(p.x) > 0.015 || p.y > front.y || p.z < front.z - 0.022) continue;
    if (!chin || p.y < chin.y) chin = p.clone();
  }
  return { eyeY, eyeX: Math.abs(eye.x), eyeZ: eye.z, nose, chin, mouthY: nose.y - (nose.y - chin.y) * 0.42 };
}

/**
 * Moves a Mixamo clip onto the tour's skeleton: each bone's world turn from the clip's T-pose, applied to the body put
 * in the same T-pose. Returns a clip on `<P>_…` bones (local turns; the hips also move up and down, and sideways or
 * forward unless `drift` is false), and how far one loop walks forward (metres).
 */
function retarget(P, src, bones, world, name, { drift = true } = {}) {
  const clip = src.animations[0];
  const rig = src.clone(true);
  rig.scale.setScalar(0.01);
  const byName = {};
  rig.traverse((o) => {
    if (o.isBone) byName[o.name.replace(/^mixamorig\d*:?/, '')] = o;
  });
  rig.updateMatrixWorld(true);
  const restQ = {},
    srcAt = (n) => byName[n].getWorldPosition(new THREE.Vector3());
  for (const t of ORDER) restQ[t] = byName[MIX[t]].getWorldQuaternion(new THREE.Quaternion());
  const hipsRest = srcAt('Hips');
  // the body in the clip's T-pose (world turns), bone by bone from the hips out
  const T = {};
  const q = (t) => world[t].q.clone();
  for (const t of ORDER) T[t] = q(t);
  for (const t of ORDER) {
    const aim = AIM[t];
    if (!aim) continue;
    // where this bone's child is, the body turned as far as here
    const from = world[t].at;
    const to = world[aim[0]].at;
    // the direction as built, turned by what turned this bone (its parent's change)
    const built = to.clone().sub(from).normalize().applyQuaternion(world[t].q.clone().invert()).applyQuaternion(T[t]);
    const want = srcAt(aim[1]).sub(srcAt(MIX[t])).normalize();
    const r = new THREE.Quaternion().setFromUnitVectors(built, want);
    // this bone and everything below it turn by r
    for (const u of ORDER) if (u === t || isBelow(u, t)) T[u] = r.clone().multiply(T[u]);
  }
  // the frames
  // played once and held at its end: repeating, the clip's last frame would be its first (a fall ending standing up)
  const mixer = new THREE.AnimationMixer(rig);
  const act = mixer.clipAction(clip);
  act.setLoop(THREE.LoopOnce, 1);
  act.clampWhenFinished = true;
  act.play();
  const fps = 30;
  const n = Math.max(2, Math.round(clip.duration * fps) + 1);
  const times = new Float32Array(n);
  const tracks = Object.fromEntries(ORDER.map((t) => [t, new Float32Array(n * 4)]));
  const hipsPos = new Float32Array(n * 3);
  const hipsBuilt = bones.hips.position.clone();
  const scale = world.hips.at.y / hipsRest.y;
  const first = new THREE.Vector3();
  const wq = {};
  for (let i = 0; i < n; i++) {
    const time = Math.min(clip.duration, i / fps);
    times[i] = time;
    act.reset();
    mixer.setTime(time);
    rig.updateMatrixWorld(true);
    for (const t of ORDER) {
      const qs = byName[MIX[t]].getWorldQuaternion(new THREE.Quaternion());
      wq[t] = qs.multiply(restQ[t].clone().invert()).multiply(T[t]);
      const parent = bones[t].parent;
      const pq = parent === bones.hips.parent ? parent.getWorldQuaternion(new THREE.Quaternion()) : wq[parent.name.slice(P.length + 1)].clone();
      const local = pq.invert().multiply(wq[t]);
      const prev = i ? new THREE.Quaternion().fromArray(tracks[t], (i - 1) * 4) : null;
      if (prev && prev.dot(local) < 0) local.set(-local.x, -local.y, -local.z, -local.w);
      local.toArray(tracks[t], i * 4);
    }
    const h = srcAt('Hips');
    if (!i) first.copy(h);
    const d = h.sub(first).multiplyScalar(scale);
    hipsPos.set([hipsBuilt.x + (drift ? d.x : 0), hipsBuilt.y + (srcAt('Hips').y - hipsRest.y) * scale, hipsBuilt.z + (drift ? d.z : 0)], i * 3);
  }
  // how far a loop walks forward (the clip's own drift: its hips from the first key to the last, in centimetres)
  const ht = clip.tracks.find((t) => /Hips\.position$/.test(t.name));
  const stride = ht ? ((ht.values[ht.values.length - 1] - ht.values[2]) / 100) * scale : 0;
  const out = [new THREE.VectorKeyframeTrack(`${P}_hips.position`, times, hipsPos)];
  for (const t of ORDER) out.push(new THREE.QuaternionKeyframeTrack(`${P}_${t}.quaternion`, times, tracks[t]));
  return { clip: new THREE.AnimationClip(`${P}:${name}${name === 'walk' ? `:${stride.toFixed(3)}` : ''}`, clip.duration, out), stride };
}
// what hangs from what, for the T-pose (an arm's forearm and hand turn with it; a leg's shin and foot)
const BELOW = { armL: ['foreL', 'wristL'], foreL: ['wristL'], armR: ['foreR', 'wristR'], foreR: ['wristR'], legL: ['shinL', 'footL'], shinL: ['footL'], legR: ['shinR', 'footR'], shinR: ['footR'] };
const isBelow = (name, t) => (BELOW[t] ?? []).includes(name);

/** Draws a print (the KOUP shirt's) onto the shirt where `at` looks from `dir`, `w` × `h` metres, skinned like it. */
function print(shirt, tex, at, w, h, back) {
  const tmp = new THREE.Mesh(shirt.geometry, new THREE.MeshBasicMaterial());
  tmp.updateMatrixWorld(true);
  const rot = new THREE.Euler(0, back ? Math.PI : 0, 0);
  const g = new DecalGeometry(tmp, at, rot, new THREE.Vector3(w, h, 0.25));
  // each corner skinned as the shirt's nearest point
  const sp = shirt.geometry.attributes.position;
  const si = shirt.geometry.attributes.skinIndex,
    sw = shirt.geometry.attributes.skinWeight;
  const gp = g.attributes.position;
  const idx = new Uint16Array(gp.count * 4),
    wts = new Float32Array(gp.count * 4);
  const v = new THREE.Vector3(),
    u = new THREE.Vector3(),
    nor = g.attributes.normal;
  for (let i = 0; i < gp.count; i++) {
    v.fromBufferAttribute(gp, i);
    let best = 0,
      bd = Infinity;
    for (let j = 0; j < sp.count; j++) {
      const d = u.fromBufferAttribute(sp, j).distanceToSquared(v);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    for (let k = 0; k < 4; k++) {
      idx[i * 4 + k] = si.getComponent(best, k);
      wts[i * 4 + k] = sw.getComponent(best, k);
    }
    // a hair off the cloth
    v.addScaledVector(u.fromBufferAttribute(nor, i), 0.0015);
    gp.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wts, 4));
  const m = new THREE.SkinnedMesh(g, std('#ffffff', 0.9, tex));
  m.material.polygonOffset = true;
  m.material.polygonOffsetFactor = -2;
  return m;
}

/** A material of this person's own (never shared with the café's, so changing it changes only them). */
/**
 * The left hand's measurements for fitting grips (src/components/tour/grip.ts `HandShape`; the right hand is its
 * mirror), in the wrist bone's space, from the bones as built and the skin on them: each finger's and the thumb's
 * knuckle, turns at rest, lengths (the second to the fingertip's flesh) and thickness; the palm and the ball of the
 * thumb as the skin on them; the pinch point and a cup's height in the palm in proportion to the palm's length.
 */
function measureHand(P, bones, J, body, skel) {
  const g = body.geometry;
  const pos = g.attributes.position,
    si = g.attributes.skinIndex.array,
    sw = g.attributes.skinWeight.array;
  const idx = (n) => skel.bones.indexOf(bones[n]);
  const v = new THREE.Vector3();
  const q = (o) => o.quaternion.toArray().map((x) => +x.toFixed(5));
  const r5 = (x) => +x.toFixed(5);
  // the skin mostly on bone `n`, in the space of bone `space`
  const on = (n, space = n, min = 0.5) => {
    const i = idx(n);
    const M = skel.boneInverses[idx(space)].clone().multiply(body.bindMatrix);
    const out = [];
    for (let j = 0; j < pos.count; j++)
      for (let c = 0; c < 4; c++)
        if (si[j * 4 + c] === i && sw[j * 4 + c] >= min) {
          out.push(v.fromBufferAttribute(pos, j).applyMatrix4(M).clone());
          break;
        }
    return out;
  };
  const pct = (xs, p) => {
    const a = [...xs].sort((x, y) => x - y);
    return a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * p)))];
  };
  // a bone's thickness (the median distance of its skin from its line, along its middle) and how far its flesh reaches
  const chain = (n, len) => {
    const pts = on(n);
    const mid = pts.filter((p) => -p.y > 0.15 * len && -p.y < 0.85 * len);
    // (the line can lie off the finger's middle: the distances' spread across it, halved, is its thickness)
    const ms = mid.length ? mid : pts;
    const across = (ax) => (pct(ms.map((p) => p[ax]), 0.95) - pct(ms.map((p) => p[ax]), 0.05)) / 2;
    return { r: THREE.MathUtils.clamp((across('x') + across('z')) / 2, 0.0065, 0.0125), reach: pct(pts.map((p) => -p.y), 0.98) };
  };
  const fingers = [1, 2, 3, 4].map((n) => {
    const a = bones[`f${n}aL`],
      b = bones[`f${n}bL`];
    const la = b.position.length();
    const ca = chain(`f${n}aL`, la);
    const cb = chain(`f${n}bL`, la);
    const r = (ca.r + cb.r) / 2;
    return { at: a.position.toArray().map(r5), rest: q(a), restB: q(b), len: [r5(la), r5(cb.reach - r * 0.92 * 0.4)], r: r5(r) };
  });
  const ta = bones.thumbaL,
    tb = bones.thumbbL;
  const tla = tb.position.length();
  const t0 = chain('thumbaL', tla),
    t1 = chain('thumbbL', tla);
  const thumb = { at: ta.position.toArray().map(r5), rest: q(ta), restB: q(tb), len: [r5(tla), r5(t1.reach - t1.r * 0.4)], r: [r5(t0.r), r5(t1.r)] };
  // an ellipsoid round some skin: its middle and half sizes (the outermost few left out)
  const ellipsoid = (pts) => {
    const at = [],
      half = [];
    for (const ax of ['x', 'y', 'z']) {
      const lo = pct(pts.map((p) => p[ax]), 0.05),
        hi = pct(pts.map((p) => p[ax]), 0.95);
      at.push(r5((lo + hi) / 2));
      half.push(r5((hi - lo) / 2));
    }
    return { at, half };
  };
  const palmLen = J['finger3-1L'].distanceTo(J.wristL);
  const knuckleY = Math.max(...fingers.map((f) => f.at[1]));
  const zLo = fingers[3].at[2] - fingers[3].r,
    zHi = fingers[0].at[2] + fingers[0].r;
  const palm = ellipsoid(on('wristL').filter((p) => p.y < -0.25 * palmLen && p.y > knuckleY && p.z > zLo && p.z < zHi));
  const thenar = ellipsoid(on('thumbaL', 'wristL'));
  const kk = palmLen / 0.095;
  return {
    id: `${P}-hand`,
    fingers,
    thumb,
    palm,
    thenar,
    pinch: [r5(-0.022 * kk), r5(-0.115 * kk), r5(0.03 * kk)],
    holdY: r5(palm.at[1] - 0.27 * palm.half[1]),
  };
}

export function std(color, rough, map = null) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, map });
}

async function loadTex(url) {
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.mimeType = 'image/jpeg';
  return t;
}

/**
 * A member of staff, a real person: the owner's body at (x, z) facing `ry`, dressed and made up as `look` says, with
 * the clips. `look`: { skin, shirt, jeans, shoes, hair: 'model' | 'buzz' | 'crop' | 'quiff', hairColour, eyes (iris
 * colour), beard (colour, or null), beardStyle ('boxed' | 'full'), prints [front, back], height (1 = as made), build (1 = as made: wider shoulders and waist above) }.
 */
export async function realPerson(P, x, z, ry, look) {
  const { parts, joints } = await source('models/barista1.fbx');
  const root = group(x, FI, z, ry, P);
  root.userData = { real: true, blink: 0.55 };
  // the body in the person's space (standing at its feet)
  const k = look.height ?? 1;
  const J = {};
  for (const [n, p] of Object.entries(joints)) J[n] = p.clone().multiplyScalar(k);
  // the person is built at the origin, facing +Z, then put in place
  const holder = new THREE.Group();
  const { bones, world } = skeleton(P, J, holder);
  sockets(P, bones, J);
  const list = Object.values(bones);
  const index = (n) => list.indexOf(bones[n]);
  const toLocal = new THREE.Matrix4().makeScale(k, k, k);
  const build = look.build ?? 1;
  if (build !== 1) {
    // a broader build: the torso and arms out from the middle, more above the waist
    for (const part of parts)
      for (let i = 0; i < part.pos.length; i += 3) {
        const y = part.pos[i + 1];
        const t = THREE.MathUtils.smoothstep(y, 0.85, 1.25) * (1 - THREE.MathUtils.smoothstep(y, 1.45, 1.6));
        part.pos[i] *= 1 + (build - 1) * t;
        part.pos[i + 2] *= 1 + (build - 1) * 0.6 * t;
      }
  }
  const skinM = std(look.skin, 0.55);
  const geos = {};
  const meshes = [];
  const add = (geo, material, name) => {
    const m = new THREE.SkinnedMesh(geo, material);
    m.name = `${P}_${name}`;
    m.frustumCulled = false;
    holder.add(m);
    meshes.push(m);
    return m;
  };
  // the skin the clothes cover is left out (it would show through them as he bends)
  const covered = coveredBy(
    parts.find((p) => /male|female|body|muscle/i.test(p.name) && !/suit|cloth|shirt/i.test(p.name)),
    parts.filter((p) => /suit|cloth|shirt/i.test(p.name)),
  );
  const ankleY = Math.max(J.footL.y, J.footR.y) + 0.035;
  let bodyPart = null;
  for (const part of parts) {
    const n = part.name.toLowerCase();
    if (n.includes('teeth') || n.includes('tongue')) {
      // the mouth stays closed: the teeth never show (7,000 triangles saved per person)
      continue;
    } else if (n.includes('high-poly') || n.includes('eye')) {
      // the eyes: white, the iris and pupil painted on the front of each ball
      const g = geometry(part, toLocal, index);
      const p = g.attributes.position;
      const col = new Float32Array(p.count * 3);
      const iris = new THREE.Color(look.eyes),
        white = new THREE.Color('#f4f1ea'),
        pupil = new THREE.Color('#0d0b0a'),
        c = new THREE.Color();
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const centre = (v.x > 0 ? J.eyeL : J.eyeR).clone();
        const d = v.clone().sub(centre).normalize();
        const a = Math.acos(THREE.MathUtils.clamp(d.z, -1, 1));
        c.copy(a < 0.17 ? pupil : a < 0.42 ? iris : a < 0.47 ? iris.clone().lerp(white, 0.6) : white);
        c.toArray(col, i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const em = std('#ffffff', 0.15);
      em.vertexColors = true;
      add(g, em, 'eyes');
    } else if (n.includes('short') || n.includes('hair')) {
      if (look.hair === 'model') add(geometry(part, toLocal, index), std(look.hairColour, 0.75, strands('#ffffff', '#5a5a5a', 6000, 256, 1)), 'hair');
    } else if (n.includes('suit') || n.includes('cloth') || n.includes('shirt')) {
      // the clothes: the shirt above the waist, jeans below
      const g = geometry(part, toLocal, index);
      const p = g.attributes.position;
      // each separate piece of cloth (the T-shirt, the trousers) by where its middle is
      const piece = pieces(g);
      const sumY = new Map();
      for (let i = 0; i < p.count; i++) {
        const e = sumY.get(piece[i]) ?? [0, 0];
        e[0] += p.getY(i);
        e[1]++;
        sumY.set(piece[i], e);
      }
      const waist = J.spine05.y;
      const tris = g.index.array;
      const top = [],
        bottom = [];
      for (let i = 0; i < tris.length; i += 3) {
        const [sy, n] = sumY.get(piece[tris[i]]);
        (sy / n > waist ? top : bottom).push(tris[i], tris[i + 1], tris[i + 2]);
      }
      const shirt = g.clone();
      shirt.setIndex(top);
      const jeans = g.clone();
      jeans.setIndex(bottom);
      geos.shirt = add(shirt, std(look.shirt, 0.92), 'shirt');
      add(jeans, std(look.jeans, 0.95, strands('#f2f2f2', '#9a9a9a', 2500, 256, 0.6)), 'jeans');
    } else {
      const hid = (i) => covered[i] || part.pos[i * 3 + 1] * k < ankleY - 0.01;
      bodyPart = part;
      geos.body = geometry(part, toLocal, index, (a, b, c) => !(hid(a) && hid(b) && hid(c)));
      add(geos.body, skinM, 'body');
    }
  }
  const body = geos.body;
  const f = face(body, J, new THREE.Matrix4());
  // shoes: dark leather, a pale sole; rigid on each foot bone, the size of the foot (whose skin they hide)
  for (const s of ['L', 'R']) {
    const sx = s === 'L' ? 1 : -1;
    const box = new THREE.Box3();
    const fp = parts.find((p) => p === bodyPart).pos;
    const v = new THREE.Vector3();
    for (let i = 0; i < fp.length; i += 3) {
      v.fromArray(fp, i).multiplyScalar(k);
      if (v.y < ankleY && Math.sign(v.x) === sx) box.expandByPoint(v);
    }
    const size = box.getSize(new THREE.Vector3()),
      mid = box.getCenter(new THREE.Vector3());
    const foot = bones[`foot${s}`];
    const at = mid.clone().sub(J[`foot${s}`]);
    const shoe = shoeMesh(size.x + 0.016, Math.max(0.075, ankleY + 0.01), size.z + 0.02, std(look.shoes ?? '#2a2522', 0.45), std('#e9e4da', 0.7));
    shoe.position.set(at.x, -J[`foot${s}`].y, at.z);
    shoe.name = `${P}_shoe${s}`;
    foot.add(shoe);
  }
  // hair cut close (the second server): the scalp above the brows and ears, a thin dark shell
  if (look.hair === 'buzz') {
    const top = f.eyeY + 0.04,
      back = f.eyeY - 0.035;
    // the top above the forehead, the back of the head down to the ears' level (behind them: the ears stay bare)
    const scalp = (p) => p.y > J.head.y - 0.02 && (p.y > top || (p.z < f.eyeZ - 0.115 && p.y > back));
    const hm = std('#ffffff', 0.95, strands('#d0d0d0', '#303030', 16000, 256, 1));
    hm.vertexColors = true;
    hm.polygonOffset = true;
    hm.polygonOffsetFactor = -1;
    add(shell(body, scalp, () => 0.0035, 3, new THREE.Color(look.skin), new THREE.Color(look.hairColour)), hm, 'hair');
  }
  // modern cuts (owner, 2026-12-15: "modern hairstyles"): a skin fade with a textured crop (the barista), a textured
  // quiff with short tapered sides (the waiter). The scalp from the forehead's hairline up, the sides and back down to
  // the ears (the ears bare); short and see-through low on the sides, longer on top in clumps (the texture)
  if (look.hair === 'crop' || look.hair === 'quiff') {
    const quiff = look.hair === 'quiff';
    const hairline = f.eyeY + 0.058,
      low = f.eyeY - 0.05, // the fade's bottom (the nape's, behind the ears)
      ears = f.eyeY + 0.028; // above the ears
    // the hairline, front to back: the forehead and temples, down to above the ears, down behind them to the nape
    const S = THREE.MathUtils.smoothstep;
    const lineY = (z) => hairline - (hairline - ears) * S(-z, 0.03 - f.eyeZ, 0.065 - f.eyeZ) - (ears - low) * S(-z, 0.105 - f.eyeZ, 0.13 - f.eyeZ);
    const scalp = (p) => p.y > J.head.y - 0.03 && p.y > lineY(p.z);
    // how far up the head (0 at the fade's bottom, 1 on top): the sides' length and darkness
    const rise = (p) => THREE.MathUtils.smoothstep(p.y, low, f.eyeY + 0.07);
    const topness = (p) => THREE.MathUtils.smoothstep(p.y, f.eyeY + 0.05, f.eyeY + 0.09);
    // the front of the top (1 at the hairline, 0 at the crown)
    const front = (p) => THREE.MathUtils.smoothstep(p.z, f.eyeZ - 0.1, f.eyeZ - 0.005);
    // clumps: a few centimetres across, a little longer or shorter
    const clump = (p) => 0.5 + 0.5 * Math.sin(p.x * 170 + Math.sin(p.z * 90) * 2.2) * Math.sin(p.z * 150 + p.y * 60 + Math.sin(p.x * 80));
    const thick = (p) => {
      const side = quiff ? 0.006 * rise(p) + 0.0015 : 0.004 * rise(p) ** 2;
      const top = quiff ? 0.012 + 0.009 * front(p) : 0.016 + 0.006 * front(p);
      return side + (top - side) * topness(p) + 0.006 * clump(p) * topness(p);
    };
    const lift = (p) => {
      const tp = topness(p),
        fr = front(p);
      // the quiff sweeps up and back from the hairline; the crop's fringe falls forward a little
      return quiff ? new THREE.Vector3(0, 0.011 * fr * tp, -0.008 * fr * tp) : new THREE.Vector3(0, -0.002 * fr * tp, 0.012 * fr * tp * (0.6 + 0.4 * clump(p)));
    };
    const tone = (p) => (quiff ? 0.85 + 0.15 * rise(p) : 0.25 + 0.75 * rise(p) ** 1.5);
    const hm = std('#ffffff', 0.9, strands('#d8d8d8', '#2c2c2c', 16000, 256, 1));
    hm.vertexColors = true;
    hm.polygonOffset = true;
    hm.polygonOffsetFactor = -1;
    add(shell(body, scalp, thick, 4, new THREE.Color(look.skin), new THREE.Color(look.hairColour), { lift, tone }), hm, 'hair');
  }
  // the beard: jaw, chin, cheeks below the cheekbones and the moustache (the lips left bare), thicker on the chin
  if (look.beard) {
    // the beard (owner, 2026-12-08: "add a beard"): full and short, along the jaw, the chin and the cheeks below the
    // cheekbones, the moustache over the lip, short sideburns up to the ears; the lips bare
    const lipTop = f.mouthY + 0.009,
      lipLow = f.mouthY - 0.01;
    const inBeard = (p) => {
      const ax = Math.abs(p.x);
      if (p.z < f.eyeZ - 0.075) return false; // in front of the ears
      const lips = ax < 0.027 - Math.abs(p.y - f.mouthY) * 0.35 && p.y < lipTop && p.y > lipLow && p.z > f.nose.z - 0.045;
      if (lips) return false;
      const cheekLine = f.nose.y - 0.01 - Math.max(0, ax - 0.03) * 0.2; // the beard's top edge across the cheek
      // the jaw's line, from the chin (front, lowest) up to below the ear: the beard stays above it at the sides
      const jawY = f.chin.y + 0.028 * THREE.MathUtils.clamp((f.chin.z - p.z) / (f.chin.z - (f.eyeZ - 0.07)), 0, 1);
      if (p.y <= cheekLine && p.y >= jawY - 0.006) return true; // jaw, chin, cheeks, moustache
      if (p.y > cheekLine && p.y < f.eyeY - 0.012 && ax > f.eyeX + 0.03 && p.z < f.eyeZ - 0.02) return true; // sideburns
      if (p.y < f.chin.y - 0.006 && p.y > f.chin.y - 0.03 && ax < 0.05 && p.z > f.chin.z - 0.065) return true; // under the chin
      return false;
    };
    // `beardStyle`: 'boxed' (short, its edges crisp), 'full' (longer, thicker on the chin, neatly trimmed), else as made
    const style = look.beardStyle;
    const depthOf =
      style === 'boxed'
        ? (p) => 0.0024 + 0.0022 * THREE.MathUtils.smoothstep(f.mouthY - p.y, 0.0, 0.05)
        : style === 'full'
          ? (p) => 0.0045 + 0.0085 * THREE.MathUtils.smoothstep(f.mouthY - p.y, 0.0, 0.055)
          : (p) => 0.0028 + 0.0045 * THREE.MathUtils.smoothstep(f.mouthY - p.y, 0.0, 0.05);
    const beard = shell(body, inBeard, depthOf, style === 'boxed' ? 1 : 2, new THREE.Color(look.skin), new THREE.Color(look.beard));
    const bm = std('#ffffff', 0.97, strands('#dcdcdc', '#3a3a3a', 14000, 256, 1));
    bm.vertexColors = true;
    bm.polygonOffset = true;
    bm.polygonOffsetFactor = -1;
    add(beard, bm, 'beard');
  }
  // the barista's small mole on his right cheek (the owner's photo)
  if (look.mole) {
    const pos = body.attributes.position;
    const want = new THREE.Vector2(-0.045, f.nose.y - 0.012);
    let best = null;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        zz = pos.getZ(i);
      if (Math.hypot(x - want.x, y - want.y) < 0.006 && (!best || zz > best.z)) best = new THREE.Vector3(x, y, zz);
    }
    if (best) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 10, 8), std('#3a2a22', 0.6));
      m.scale.z = 0.5;
      m.position.copy(bones.head.worldToLocal(best.clone()));
      m.name = `${P}_mole`;
      bones.head.add(m);
    }
  }
  // one skeleton for all the parts, bound standing
  const skel = new THREE.Skeleton(list);
  holder.updateMatrixWorld(true);
  for (const m of meshes) m.bind(skel, m.matrixWorld);
  // the hands' measurements, for grips fitted to what they hold (grip.ts)
  root.userData.hand = measureHand(P, bones, J, meshes.find((m) => m.name === `${P}_body`), skel);
  // the KOUP shirt's prints
  if (look.prints && geos.shirt) {
    const [front, backTex] = await Promise.all(look.prints.map(loadTex));
    const chestAt = J.spine01.clone();
    const fz = new THREE.Vector3(0, chestAt.y + 0.06, 0.4),
      bz = new THREE.Vector3(0, chestAt.y - 0.03, -0.4);
    // where the shirt's front and back are, at those heights
    const ray = new THREE.Raycaster();
    const shirtMesh = new THREE.Mesh(geos.shirt.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    shirtMesh.updateMatrixWorld(true);
    ray.set(fz, new THREE.Vector3(0, 0, -1));
    const fh = ray.intersectObject(shirtMesh)[0]?.point;
    ray.set(bz, new THREE.Vector3(0, 0, 1));
    const bh = ray.intersectObject(shirtMesh)[0]?.point;
    for (const [tex, at, w, h, isBack] of [
      [front, fh, 0.12, 0.082, false],
      [backTex, bh, 0.3, 0.288, true],
    ]) {
      if (!at) continue;
      const pm = print(geos.shirt, tex, at, w, h, isBack);
      pm.name = `${P}_print`;
      pm.frustumCulled = false;
      holder.add(pm);
      pm.bind(skel, pm.matrixWorld);
    }
  }
  // the clips, moved onto this skeleton
  const clipSrc = {};
  for (const [name, file] of Object.entries({ idle: 'Standing_Idle', walk: 'Walking', work: 'Bartending', take: 'Taking_Item' })) clipSrc[name] = await load(`models/clips/${file}.fbx`);
  const animations = [];
  for (const [name, src] of Object.entries(clipSrc)) animations.push(retarget(P, src, bones, world, name, { drift: false }).clip);
  // the scenes' movements (owner, 2026-12-15: the boss's visit): `look.clips` = { name: [file, moves the body] }
  for (const [name, [file, drift]] of Object.entries(look.clips ?? {})) animations.push(retarget(P, await load(`models/clips/${file}.fbx`), bones, world, name, { drift }).clip);
  // into place
  holder.name = `${P}_body`;
  root.add(holder);
  root.animations = animations;
  const head = bones.head;
  return { root, head, skin: skinM, bones, animations };
}

// ---- a Mixamo character (the owner's, with its own clothes and textures) on the tour's skeleton ----
/** Mixamo's bones → the tour's (a list: shared). */
function mixTour(name) {
  const n = name.replace(/^mixamorig\d*:?/, '');
  const m = /^(Left|Right)(.*)$/.exec(n);
  if (!m) {
    if (n === 'Hips') return 'hips';
    if (n === 'Spine') return 'torso';
    if (n === 'Spine1') return [['torso', 0.4], ['chest', 0.6]];
    if (n === 'Spine2') return 'chest';
    if (n === 'Neck') return 'neck';
    return 'head'; // the head, its top, the eyes' bones
  }
  const s = m[1] === 'Left' ? 'L' : 'R';
  const r = m[2];
  if (r === 'Shoulder') return [['chest', 0.6], [`arm${s}`, 0.4]];
  if (r === 'Arm') return `arm${s}`;
  if (r === 'ForeArm') return `fore${s}`;
  if (r === 'Hand') return `wrist${s}`;
  if (r === 'UpLeg') return `leg${s}`;
  if (r === 'Leg') return `shin${s}`;
  if (r === 'Foot' || /^Toe/.test(r)) return `foot${s}`;
  if (r === 'Eye') return `eye${s}`;
  const f = /^Hand(Thumb|Index|Middle|Ring|Pinky)(\d)$/.exec(r);
  if (f) {
    const k = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].indexOf(f[1]);
    if (k === 0) return f[2] === '1' ? `thumba${s}` : `thumbb${s}`;
    return `f${k}${f[2] === '1' ? 'a' : 'b'}${s}`;
  }
  return `wrist${s}`;
}

/**
 * A Mixamo character as a tour person `P` (owner, 2026-12-15: the boss who comes out of the men's toilet): its own
 * meshes, clothes and textures, skinned on the tour's skeleton (so character.ts walks and poses it like the staff), at
 * (x, y, z) facing `ry`, with the clips `clips` = { name: [file in models/clips or a path, moves the body] }.
 */
export async function mixamoPerson(P, url, x, y, z, ry, clips) {
  // (a copy of its own, apart from the clip read from the same file)
  const fbx = await load(`${url}?body`);
  fbx.scale.setScalar(0.01);
  fbx.updateMatrixWorld(true);
  const bonePos = {};
  fbx.traverse((b) => {
    if (b.isBone) {
      const n = b.name.replace(/^mixamorig\d*:?/, '');
      if (!bonePos[n]) bonePos[n] = b.getWorldPosition(new THREE.Vector3());
    }
  });
  const meshes0 = [];
  fbx.traverse((o) => o.isSkinnedMesh && meshes0.push(o));
  const centre = (m) => {
    const b = new THREE.Box3();
    const v = new THREE.Vector3();
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) b.expandByPoint(m.applyBoneTransform(i, v.fromBufferAttribute(pos, i)).applyMatrix4(m.matrixWorld));
    return b.getCenter(new THREE.Vector3());
  };
  // the joints, by MakeHuman's names (skeleton() and sockets() read those)
  const J = {};
  const put = (mh, mix) => {
    if (!bonePos[mix]) throw new Error(`${P}: no ${mix}`);
    J[mh] = bonePos[mix].clone();
  };
  put('spine04', 'Spine');
  put('spine02', 'Spine2');
  put('neck01', 'Neck');
  put('head', 'Head');
  for (const [s, side] of [
    ['L', 'Left'],
    ['R', 'Right'],
  ]) {
    put(`upperleg01${s}`, `${side}UpLeg`);
    put(`lowerleg01${s}`, `${side}Leg`);
    put(`foot${s}`, `${side}Foot`);
    put(`upperarm01${s}`, `${side}Arm`);
    put(`lowerarm01${s}`, `${side}ForeArm`);
    put(`wrist${s}`, `${side}Hand`);
    ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].forEach((f, k) => {
      for (const j of [1, 2, 3]) put(`finger${k + 1}-${j}${s}`, `${side}Hand${f}${j}`);
    });
    const eye = meshes0.find((m) => m.name.includes(`${s}_Eye`));
    J[`eye${s}`] = eye ? centre(eye) : bonePos.Head.clone().add(new THREE.Vector3(s === 'L' ? 0.03 : -0.03, 0.08, 0.08));
  }
  // standing on y 0 (the feet's soles)
  let low = Infinity;
  const parts = [];
  for (const m of meshes0) {
    if (/Teeth/i.test(m.name)) continue; // the mouth stays closed
    const g = m.geometry;
    const pos = g.attributes.position,
      si = g.attributes.skinIndex,
      sw = g.attributes.skinWeight;
    const out = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      m.applyBoneTransform(i, v.fromBufferAttribute(pos, i)).applyMatrix4(m.matrixWorld);
      out.set([v.x, v.y, v.z], i * 3);
      low = Math.min(low, v.y);
    }
    const eye = /([LR])_Eye/.exec(m.name);
    const weights = [];
    for (let i = 0; i < pos.count; i++) {
      if (eye) {
        weights.push([[`mixamorigEye${eye[1]}`, 1]]);
        continue;
      }
      const w = [];
      for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0) w.push([m.skeleton.bones[si.getComponent(i, k)].name, sw.getComponent(i, k)]);
      weights.push(w);
    }
    // FBX gives non-indexed or indexed: the tour's geometry() wants corners in threes
    const ix = g.index ? g.index.array : null;
    const tri = ix ? ix.length : pos.count;
    const P3 = new Float32Array(tri * 3),
      UV = g.attributes.uv ? new Float32Array(tri * 2) : null;
    const W = [];
    for (let t = 0; t < tri; t++) {
      const i = ix ? ix[t] : t;
      P3.set(out.subarray(i * 3, i * 3 + 3), t * 3);
      if (UV) UV.set(g.attributes.uv.array.subarray(i * 2, i * 2 + 2), t * 2);
      W.push(weights[i]);
    }
    const mat0 = Array.isArray(m.material) ? m.material[0] : m.material;
    parts.push({ name: m.name, pos: P3, uv: UV, weights: W, material: mat0 });
  }
  for (const p of parts) for (let i = 1; i < p.pos.length; i += 3) p.pos[i] -= low;
  for (const j of Object.values(J)) j.y -= low;
  // the eye bones' names (a Mixamo rig has none: the eyes' meshes were given to them above)
  const map = (n) => (/^mixamorigEye([LR])$/.exec(n) ? `eye${n.slice(-1)}` : mixTour(n));

  // built facing +z (as its clips are moved on facing that way: turned first, every clip would carry the turn and
  // play the body turned round, walking backwards); turned to `ry` once the clips are made
  const root = group(x, y, z, 0, P);
  root.userData = { real: true, blink: 0.55 };
  const holder = new THREE.Group();
  const { bones, world } = skeleton(P, J, holder);
  sockets(P, bones, J);
  const list = Object.values(bones);
  const index = (n) => list.indexOf(bones[n]);
  const ident = new THREE.Matrix4();
  const meshes = [];
  // its pictures as JPEGs (none has see-through parts: a tenth of the size)
  const pic = (t) => {
    if (t) t.userData.mimeType = 'image/jpeg';
    return t ?? null;
  };
  for (const part of parts) {
    const src = part.material;
    const mat = new THREE.MeshStandardMaterial({ map: pic(src.map), normalMap: pic(src.normalMap), color: src.map ? 0xffffff : src.color, roughness: /Eye/.test(part.name) ? 0.15 : 0.7, metalness: 0 });
    mat.name = `${P}_${part.name.replace(/^mixamorig\d*:?/, '')}`;
    if (src.transparent || src.alphaMap) {
      mat.alphaTest = 0.5;
      mat.side = THREE.DoubleSide;
    }
    const m = new THREE.SkinnedMesh(geometry(part, ident, index, () => true, map), mat);
    m.name = `${P}_${part.name.replace(/^mixamorig\d*:?/, '').replace(/_Geo$/, '')}`;
    m.frustumCulled = false;
    holder.add(m);
    meshes.push(m);
  }
  const skel = new THREE.Skeleton(list);
  holder.updateMatrixWorld(true);
  for (const m of meshes) m.bind(skel, m.matrixWorld);
  holder.name = `${P}_body`;
  root.add(holder);
  const animations = [];
  for (const [name, [file, drift]] of Object.entries(clips)) {
    const src = await load(file.includes('/') ? file : `models/clips/${file}.fbx`);
    animations.push(retarget(P, src, bones, world, name, { drift }).clip);
  }
  root.animations = animations;
  root.rotation.y = ry;
  return { root, bones, animations };
}
