import { readFileSync } from 'node:fs';
import type * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { Heads as Christmas1 } from '../../themes/christmas-museum/v1/engine/hair';
import { Heads as Christmas4 } from '../../themes/christmas-museum/v4/engine/hair';
import { Heads as Museum1 } from '../../themes/museum-for-two/v1/engine/hair';
import { Heads as Museum6 } from '../../themes/museum-for-two/v7/engine/hair';
import { inflate, unpack } from '../../themes/museum-for-two/v7/engine/unpack';

const couple = async () => {
  const file = readFileSync('themes/museum-for-two/v7/assets/models/cast/Bahjaaa_Hands.glb');
  return (await new GLTFLoader().parseAsync(unpack(await inflate(new Uint8Array(file))), '')).scene;
};
/** The colours of everything that is skin, by whose it is. */
const skins = (pair: T.Object3D, who: 'Aram' | 'Noor') => {
  const seen = new Set<T.MeshStandardMaterial>();
  pair.traverse((o) => {
    const m = (o as T.Mesh).material as T.MeshStandardMaterial | undefined;
    if (m?.name === `${who} • skin`) seen.add(m);
  });
  return [...seen].map((m) => `#${m.color.getHexString()}`);
};

describe('the skin colour a customer chooses', () => {
  for (const [name, Heads] of Object.entries({ Museum1, Museum6, Christmas1, Christmas4 }))
    it(`reaches the face and the neck, not only the hands (${name})`, async () => {
      const pair = await couple();
      const own = skins(pair, 'Aram');
      // The hands are a material of their own in the loaded model.
      expect(own.length).toBeGreaterThan(1);
      const heads = new Heads(pair);
      const looks = { man: 'swept', woman: 'wavy', beard: 'none', scarf: '#c98f97', tone: { man: null, woman: null }, glasses: { man: false, woman: false } } as const;
      heads.style({ ...looks, skin: { man: '#643a2a', woman: '#f4b68e' } });
      expect(new Set(skins(pair, 'Aram'))).toEqual(new Set(['#643a2a']));
      expect(new Set(skins(pair, 'Noor'))).toEqual(new Set(['#f4b68e']));
      heads.style({ ...looks, skin: { man: null, woman: null } });
      expect(skins(pair, 'Aram')).toEqual(own);
    });
});
