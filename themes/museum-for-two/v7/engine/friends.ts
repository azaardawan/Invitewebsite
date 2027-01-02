/** Two friends side by side (owner, 2027-01-02): any two of the museum's characters, each dressed as usual, then given their side. */
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { Couple, type Cast, type Who } from './couple';
import type { Friend, Museum } from './data';
import { Heads } from './hair';
import { mirror, mirrorClip } from './twin';
import { Wardrobe } from './wardrobe';

/** The characters as they came, before anyone is dressed: a copy to make others from. Faces that move are its own. */
export function asMade(model: T.Object3D) {
  const copy = clone(model);
  copy.traverse((o) => {
    const m = o as T.Mesh;
    if (m.isMesh && /gaze|smile/.test(m.name)) m.geometry = m.geometry.clone();
  });
  return copy;
}

/** One of them, dressed by the same hands as the couple: the other character of the copy is left out. */
function dressed(model: T.Object3D, f: Friend) {
  const copy = asMade(model);
  const own = new Map<T.Material, T.Material>();
  copy.traverse((o) => {
    const m = o as T.Mesh;
    if (!m.isMesh) return;
    m.frustumCulled = false;
    const mat = m.material as T.Material;
    if (!own.has(mat)) own.set(mat, mat.clone());
    m.material = own.get(mat)!;
    if (/skin|ear/.test(mat.name)) (m.material as T.MeshStandardMaterial).roughness = 0.86;
  });
  const heads = new Heads(copy);
  const wardrobe = new Wardrobe(copy);
  const looks = {
    man: f.is === 'man' ? f.hair : 'swept',
    woman: f.is === 'woman' ? f.hair : 'wavy',
    beard: f.beard,
    scarf: f.scarf,
    skin: { man: f.skin, woman: f.skin },
    tone: { man: f.tone, woman: f.tone },
    glasses: { man: f.is === 'man' && f.glasses, woman: f.is === 'woman' && f.glasses },
  } as Museum['looks'];
  wardrobe.dress({ coat: f.colour, dress: f.colour, outfits: { man: f.is === 'man' ? f.outfit : 'classic', woman: f.is === 'woman' ? f.outfit : 'classic' }, looks });
  heads.style(looks, wardrobe.over());
  const name = f.is === 'man' ? /^Aram.*rig/ : /^Noor.*rig/;
  let root!: T.Object3D;
  copy.traverse((o) => {
    if (name.test(o.name)) root = o;
  });
  return { root, heads, wardrobe };
}

export function twoFriends(model: T.Object3D, clip: T.AnimationClip, of: NonNullable<Museum['friends']>) {
  const { you, guest } = of;
  const pair = new T.Group();
  const one = (side: Who, f: Friend) => {
    const { root, heads, wardrobe } = dressed(model, f);
    const twin = f.is !== side;
    if (twin) mirror(root);
    pair.add(root);
    return { root, heads, wardrobe, is: f.is, twin, clip: twin ? mirrorClip(clip) : clip };
  };
  const cast = { man: one('man', you), woman: one('woman', guest) };
  const couple = new Couple(pair, clip, cast satisfies Cast);
  return {
    of,
    pair,
    couple,
    dispose() {
      for (const { heads, wardrobe } of Object.values(cast)) {
        heads.dispose();
        wardrobe.dispose();
      }
    },
  };
}
