import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { across, mirror, mirrorClip } from '../../themes/museum-for-two/v7/engine/twin';
import { inflate, unpack } from '../../themes/museum-for-two/v7/engine/unpack';

const load = async () => new GLTFLoader().parseAsync(unpack(await inflate(new Uint8Array(readFileSync('themes/museum-for-two/v7/assets/models/cast/Bahjaaa_Hands.glb')))), '');
/** Every `step`th point of a character as it is drawn, `t` seconds into the walk. */
function points(top: T.Object3D, clip: T.AnimationClip, t: number, step: number) {
  const mixer = new T.AnimationMixer(top);
  const names = new Set<string>();
  top.traverse((o) => names.add(o.name));
  mixer.clipAction(new T.AnimationClip('own', clip.duration, clip.tracks.filter((k) => names.has(T.PropertyBinding.parseTrackName(k.name).nodeName)))).play();
  mixer.setTime(t);
  top.parent!.updateMatrixWorld(true);
  const out: T.Vector3[] = [];
  top.traverse((o) => {
    const m = o as T.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    m.skeleton.update();
    for (let i = 0; i < m.geometry.attributes.position!.count; i += step) out.push(m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld));
  });
  return out;
}

describe('a friend seen in the mirror', () => {
  it('changes left and right over, and nothing else', () => {
    expect(['HandL', 'HandR_1', 'Aram______sleeveL_2', 'Hips', 'Hold_1', 'PleatR'].map(across)).toEqual(['HandR', 'HandL_1', 'Aram______sleeveR_2', 'Hips', 'Hold_1', 'PleatL']);
  });

  for (const who of ['Aram', 'Noor'])
    it(`${who}: every point is the other's mirror all through the walk`, async () => {
      const [a, b] = [await load(), await load()];
      const find = (g: typeof a) => g.scene.children[0]!.children.concat(g.scene.children).find((o) => o.name.startsWith(who) && /rig/.test(o.name))!;
      const [one, twin] = [find(a), find(b)];
      mirror(twin);
      const clip = mirrorClip(b.animations[0]!);
      for (const t of [0, 0.3, 0.77]) {
        const [p, q] = [points(one, a.animations[0]!, t, 97), points(twin, clip, t, 97)];
        expect(q.length).toBe(p.length);
        const far = Math.max(...p.map((v, i) => Math.hypot(v.x + q[i]!.x, v.y - q[i]!.y, v.z - q[i]!.z)));
        expect(far).toBeLessThan(1e-4);
      }
    });
});
