/**
 * Room 13's gift: on a little coral tray with the guest's name on its tag (the designer's own measures). Until the display is
 * opened, a wrapped parcel stands in its place. It leaves the shop with the two of them.
 */
import * as T from 'three';
import type { GiftKey } from './data';
import { FONT, writeFitted } from './pixels';

/** How big each gift is, its longest side in metres. */
const SIZES: Record<GiftKey, number> = { bear: 0.402, flowers: 0.414, globe: 0.317, charm: 0.253, car: 0.389, fob: 0.244 };
/** The tray: how far its rim is from its middle, and how thick it is under the gift. */
export const TRAY = { r: 0.197, thick: 0.034 };

const plain = (color: string, roughness = 0.4, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number) => {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  return o;
};

export class Souvenir {
  readonly group = new T.Group();
  private item: T.Object3D | null = null;
  private parcel = new T.Group();

  constructor(name: string, dir: 'rtl' | 'ltr') {
    const [coral, gold, ivory, ribbon] = [plain('#cc4f58', 0.32), plain('#dba04c', 0.35, 0.25), plain('#ffe3be', 0.4), plain('#ffeccf', 0.45)];
    const plate = new T.Mesh(new T.CylinderGeometry(TRAY.r, TRAY.r, TRAY.thick, 48), coral);
    plate.position.y = -TRAY.thick / 2;
    const rim = new T.Mesh(new T.TorusGeometry(TRAY.r - 0.001, 0.005, 8, 64), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.013;
    this.group.add(plate, rim);
    if (name) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 156;
      const g = c.getContext('2d')!;
      g.fillStyle = '#ffe9cb';
      g.fillRect(0, 0, 512, 156);
      g.direction = dir;
      writeFitted(g, name, 256, 80, 470, 122, FONT, '#672f29');
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 8;
      // Read at a glance, whatever light falls on it.
      const words = new T.Mesh(new T.PlaneGeometry(0.174, 0.053), new T.MeshBasicMaterial({ map, toneMapped: false }));
      words.position.set(0, 0.003, 0.2065);
      this.group.add(box(0.186, 0.064, 0.021, gold, 0, 0.003, 0.189), box(0.174, 0.053, 0.008, ivory, 0, 0.003, 0.202), words);
    }
    // The parcel, like those on the shelves.
    const w = 0.25;
    this.parcel.add(
      box(w, w * 0.8, w * 0.86, coral, 0, w * 0.4, 0),
      box(w * 1.05, w * 0.19, w * 0.91, coral, 0, w * 0.75, 0),
      box(w * 0.124, w * 0.86, w * 0.93, ribbon, 0, w * 0.435, 0),
      ...[-1, 1].map((s) => {
        const o = new T.Mesh(new T.SphereGeometry(1, 14, 9), ribbon);
        o.position.set(s * w * 0.119, w * 0.9, 0);
        o.scale.set(w * 0.13, w * 0.079, w * 0.05);
        return o;
      }),
    );
    this.parcel.visible = false;
    this.group.add(this.parcel);
    this.group.traverse((o) => void (o.frustumCulled = false));
  }

  /** Puts another gift on the tray; the one before it is given back, to be freed. */
  put(key: GiftKey, item: T.Object3D) {
    const old = this.item;
    old?.removeFromParent();
    const own = new T.Box3().setFromObject(item);
    const size = own.getSize(new T.Vector3());
    const k = SIZES[key] / Math.max(size.x, size.y, size.z);
    const middle = own.getCenter(new T.Vector3());
    const holder = new T.Group();
    item.position.sub(new T.Vector3(middle.x, own.min.y, middle.z));
    holder.add(item);
    holder.scale.setScalar(k);
    holder.visible = !this.parcel.visible;
    this.group.add(holder);
    this.item = holder;
    return old;
  }
  /** Wrapped: the parcel is there, the gift isn't seen yet. */
  set wrapped(on: boolean) {
    this.parcel.visible = on;
    if (this.item) this.item.visible = !on;
  }
}
