/**
 * What the couple keeps, over the picture as on the site (there in a sheet): the passport with their photograph and all fourteen
 * stamps, and the pixel stickers. All drawn by the museum's own code (engine/pixels.ts); here they come up before the camera.
 */
import * as T from 'three';
import { expand, loadArt, namedGift, outlined, passport } from '../../../themes/christmas-museum/v2/engine/pixels';
import { copy, ease, type Set } from './stage';

/** Each picture: where its middle is (shares of the frame's height from its middle), how high, its lean, how long after the first. */
const PLACES = {
  passport: { at: [0, -0.158], high: 0.325, lean: 0.018, after: 0 },
  gift: { at: [0.198, -0.378], high: 0.118, lean: -0.09, after: 0.28 },
  couple: { at: [-0.185, -0.375], high: 0.115, lean: 0.09, after: 0.42 },
} as const;

/** Takes their photograph as the visitor does, and draws what is made of it. */
export async function keepsakes(set: Set) {
  const { stage, museum } = set;
  await loadArt();
  const [w, h] = [set.canvas.width, set.canvas.height];
  set.draw = true;
  const still = stage.snapshot() as HTMLCanvasElement;
  const small = stage.snapshot(true) as HTMLCanvasElement;
  set.draw = false;
  stage.renderer.setSize(w, h, false);
  stage.camera.aspect = w / h;
  const words = { front: copy.passportFront, back: copy.passportBack, names: `${museum.you} & ${museum.guest}`, occasion: copy.occasion, date: museum.date, done: copy.allMemories, number: String, dir: museum.dir };
  const drawn = {
    passport: passport(words, 'both', 14, still, { side: museum.guestIs === 'woman' ? 1 : -1 }),
    gift: namedGift('bear', museum.guest),
    couple: expand(outlined(small), 9),
  };
  stage.scene.add(stage.camera);
  const all = Object.entries(PLACES).map(([key, p], i) => {
    const c = drawn[key as keyof typeof drawn];
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 16;
    const o = new T.Mesh(new T.PlaneGeometry(c.width / c.height, 1), new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    o.renderOrder = 1000 + i;
    o.frustumCulled = false;
    o.visible = false;
    stage.camera.add(o);
    return { o, p };
  });
  /** `s` seconds after they begin to come up, seen with this lens. */
  return (s: number, fov: number) => {
    // One unit away: the frame is this high there.
    const tall = 2 * Math.tan((fov * Math.PI) / 360);
    for (const { o, p } of all) {
      const u = ease((s - p.after) / 1.15);
      o.visible = u > 0;
      o.position.set(p.at[0] * tall, (p.at[1] - 0.55 * (1 - u)) * tall, -1);
      o.rotation.set(-0.7 * (1 - u), 0, p.lean + 0.1 * (1 - u));
      o.scale.setScalar(p.high * tall);
    }
  };
}
