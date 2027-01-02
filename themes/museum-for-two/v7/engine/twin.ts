/**
 * Two friends (owner, 2027-01-02): the museum has one man, made to stand on the left, and one woman, made for the right. A twin is
 * a character seen in a mirror, its left and right changed over, so that two men or two women can stand side by side and every
 * movement made for one side fits the other. The shapes themselves are mirrored (never a negative scale: turns stay turns).
 */
import * as T from 'three';

const FLIP = new T.Matrix4().makeScale(-1, 1, 1);
/** `HandL`, `HandL_1`, `hand•nailsR_2` with their sides changed over. */
export const across = (name: string) => name.replace(/([a-z])([LR])(?=$|_\d+$)/, (_, a: string, k: string) => a + (k === 'L' ? 'R' : 'L'));

function flipped(m: T.Matrix4) {
  return new T.Matrix4().multiplyMatrices(FLIP, m).multiply(FLIP);
}
function shape(g: T.BufferGeometry) {
  const out = g.clone();
  for (const list of [Object.values({ p: out.attributes.position, n: out.attributes.normal, t: out.attributes.tangent }), ...Object.values(out.morphAttributes)])
    for (const a of list) if (a) for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  const n = out.index?.count ?? out.attributes.position!.count;
  const index = out.index ? Array.from(out.index.array) : Array.from({ length: n }, (_, i) => i);
  // A mirror turns every face inside out: wound the other way.
  for (let i = 0; i < n; i += 3) [index[i], index[i + 1]] = [index[i + 1]!, index[i]!];
  out.setIndex(index);
  out.boundingBox = out.boundingSphere = null;
  return out;
}

/** One character in the mirror, in place; its materials stay its own. */
export function mirror(top: T.Object3D) {
  const shapes = new Map<T.BufferGeometry, T.BufferGeometry>();
  const skeletons = new Set<T.Skeleton>();
  top.traverse((o) => {
    o.updateMatrix();
    if (o !== top) flipped(o.matrix).decompose(o.position, o.quaternion, o.scale);
    o.name = across(o.name);
    const m = o as T.SkinnedMesh;
    if (!m.isMesh) return;
    if (!shapes.has(m.geometry)) shapes.set(m.geometry, shape(m.geometry));
    m.geometry = shapes.get(m.geometry)!;
    if (!m.isSkinnedMesh) return;
    m.bindMatrix.copy(flipped(m.bindMatrix));
    m.bindMatrixInverse.copy(m.bindMatrix).invert();
    skeletons.add(m.skeleton);
  });
  // A copied character shares these with the one it was copied from.
  for (const s of skeletons) s.boneInverses = s.boneInverses.map(flipped);
}

/** A pose kept as [x, y, z, the turn's four, the size's three] by joint, for the twin. */
export const mirrorPose = (bones: Record<string, number[]>): Record<string, number[]> =>
  Object.fromEntries(Object.entries(bones).map(([name, [x, y, z, a, b, c, d, ...size]]) => [across(name.replace('.', '')), [-x!, y!, z!, a!, -b!, -c!, d!, ...size]]));
/** The skirt on a lap, for the twin. */
export const mirrorLap = ({ position, parts }: { position: number[]; parts: Record<string, number[]> }) => ({
  position: position.map((v, i) => (i % 3 ? v : -v)),
  parts: Object.fromEntries(Object.entries(parts).map(([name, tris]) => [name, tris.map((_, i) => tris[i % 3 === 2 ? i : i % 3 ? i - 1 : i + 1]!)])),
});

/** A movement made for a character, for its twin. */
export function mirrorClip(clip: T.AnimationClip) {
  const tracks = clip.tracks.map((track) => {
    const out = track.clone();
    const dot = track.name.lastIndexOf('.');
    out.name = across(track.name.slice(0, dot)) + track.name.slice(dot);
    const v = out.values;
    if (track.name.endsWith('.position')) for (let i = 0; i < v.length; i += 3) v[i] = -v[i]!;
    else if (track.name.endsWith('.quaternion'))
      for (let i = 0; i < v.length; i += 4) {
        v[i + 1] = -v[i + 1]!;
        v[i + 2] = -v[i + 2]!;
      }
    return out;
  });
  return new T.AnimationClip(clip.name, clip.duration, tracks);
}
