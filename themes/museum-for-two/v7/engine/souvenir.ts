/**
 * Room 13's gift: on a little coral tray with the guest's name on its tag (the designer's own measures). Until the display is
 * opened, a wrapped parcel stands in its place. It leaves the shop with the two of them.
 */
import * as T from 'three';
import { initials, type GiftKey, type Museum } from './data';
import { FONT, writeFitted } from './pixels';

/** How big each gift is, its longest side in metres. */
const SIZES: Record<GiftKey, number> = { bear: 0.402, flowers: 0.414, globe: 0.317, charm: 0.253, car: 0.389, fob: 0.244, duck: 0.33, cup: 0.25, bracelets: 0.38, pizza: 0.36, teddy: 0.402 };
/** The tray: how far its rim is from its middle, and how thick it is under the gift. */
export const TRAY = { r: 0.197, thick: 0.034 };

const plain = (color: string, roughness = 0.4, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number) => {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  return o;
};

/** Words on something, `w` by `h` (in its own measures), clear round them. */
function words(text: string, dir: 'rtl' | 'ltr', w: number, h: number, ink: string, stitched = false, paper: string | null = null) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = Math.round((768 * h) / w);
  const g = c.getContext('2d')!;
  if (paper) {
    g.fillStyle = paper;
    g.beginPath();
    g.roundRect(0, 0, c.width, c.height, c.height * 0.16);
    g.fill();
  }
  g.direction = dir;
  writeFitted(g, text, c.width / 2, c.height * 0.52, c.width * 0.92, c.height * 0.74, FONT, ink);
  if (stitched) {
    // Sewn on: a dark edge, and short stitches across the letters.
    g.globalCompositeOperation = 'destination-over';
    g.shadowColor = '#4a1020';
    g.shadowBlur = 9;
    for (let i = 0; i < 3; i++) g.drawImage(c, 0, 0);
    g.shadowColor = 'transparent';
    g.globalCompositeOperation = 'source-atop';
    g.strokeStyle = 'rgba(150,90,80,0.35)';
    g.lineWidth = 2;
    for (let x = -c.height; x < c.width; x += 8) {
      g.beginPath();
      g.moveTo(x, c.height);
      g.lineTo(x + c.height, 0);
      g.stroke();
    }
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return new T.Mesh(new T.PlaneGeometry(w, h, stitched ? 20 : 1, stitched ? 8 : 1), new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false, side: T.FrontSide }));
}
/** A velvet slope under something flat, so that it is seen as it lies on the tray: `a` how steep. */
function onSlope(item: T.Object3D, a: number, cloth: string) {
  const size = new T.Box3().setFromObject(item).getSize(new T.Vector3());
  const [w, d] = [size.x * 0.96, size.z * 0.98];
  const side = new T.Shape([new T.Vector2(0, 0), new T.Vector2(d * Math.cos(a), 0), new T.Vector2(d * Math.cos(a), d * Math.sin(a))]);
  const wedge = new T.Mesh(new T.ExtrudeGeometry(side, { depth: w, bevelEnabled: false }), plain(cloth, 0.8));
  // The shape's own x goes away from the guest.
  wedge.rotation.y = Math.PI / 2;
  wedge.position.set(-w / 2, 0, (d * Math.cos(a)) / 2);
  const lying = new T.Group();
  lying.add(item);
  lying.rotation.x = a;
  lying.position.set(0, (d * Math.sin(a)) / 2, 0);
  return new T.Group().add(wedge, lying);
}
/** Two friends' gifts carry their names: the guest's on the duck's tag, the cup and the teddy, both on the pizza, a letter each on the bracelets. */
export function named(key: GiftKey, item: T.Object3D, m: Museum): T.Object3D {
  const { dir, you, guest } = m;
  const all = new T.Group().add(item);
  // (Their own colours, as deep as they are out of the shop's bright lamps.)
  if (key !== 'teddy')
    item.traverse((o) => {
      for (const c of [(o as T.Mesh).material ?? []].flat() as T.MeshStandardMaterial[]) if (!c.userData.deep && (c.userData.deep = true)) c.color?.multiplyScalar(0.62);
      // The duck without any gloss: every lamp's shine on it turned its yellow pale.
      const mesh = o as T.Mesh;
      if (key === 'duck' && mesh.isMesh) {
        const matt = ({ color, side }: T.MeshStandardMaterial) => new T.MeshLambertMaterial({ color: color.clone().multiplyScalar(1.3), side });
        mesh.material = Array.isArray(mesh.material) ? (mesh.material as T.MeshStandardMaterial[]).map(matt) : matt(mesh.material as T.MeshStandardMaterial);
      }
    });
  const put = (o: T.Object3D, x: number, y: number, z: number, flat = false) => {
    o.position.set(x, y, z);
    if (flat) o.rotation.x = -Math.PI / 2;
    all.add(o);
  };
  if (key === 'cup' && guest) put(words(guest, dir, 0.051, 0.022, '#672f29', false, '#ffe9cb'), 0, 0.0522, 0.0517);
  if (key === 'pizza') {
    put(words([you, guest].filter(Boolean).join(' & '), dir, 0.186, 0.078, '#8a2230'), 0, 0.0574, 0, true);
    return onSlope(all, 0.5, '#7d2430');
  }
  if (key === 'bracelets') {
    const [a, b] = initials(m).split(/\s*[+&]\s*/);
    [a, b].forEach((letter, i) => letter && put(words(letter, dir, 0.0165, 0.0125, '#4f2408', false, '#ffd98a'), i ? 0.0538 : -0.0538, 0.0181, 0.04, true));
    return onSlope(all, 0.85, '#f4e2c8');
  }
  if ((key !== 'duck' && key !== 'teddy') || !guest) return all;
  all.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(item);
  const size = box.getSize(new T.Vector3());
  const ray = new T.Raycaster();
  const middle = box.getCenter(new T.Vector3());
  /** How far forward it is there. */
  const front = (x: number, y: number) => {
    ray.set(new T.Vector3(x, y, box.max.z + 1), new T.Vector3(0, 0, -1));
    return ray.intersectObject(item, true)[0]?.point.z ?? null;
  };
  if (key === 'teddy') {
    // Sewn on its tummy, as round as that is.
    const [w, h, y0] = [size.x * 0.5, size.y * 0.17, box.min.y + size.y * 0.365];
    const sewn = words(guest, dir, w, h, '#fff3dc', true);
    const at = sewn.geometry.attributes.position as T.BufferAttribute;
    let last = front(middle.x, y0) ?? box.max.z;
    for (let i = 0; i < at.count; i++) at.setZ(i, (last = front(middle.x + at.getX(i), y0 + at.getY(i)) ?? last) + size.z * 0.006);
    put(sewn, middle.x, y0, 0);
    return all;
  }
  // The duck's tag, on its breast.
  const [w, h, y0] = [size.x * 0.42, size.y * 0.13, box.min.y + size.y * 0.3];
  const [low, high] = [front(middle.x, y0 - h / 2) ?? 0, front(middle.x, y0 + h / 2) ?? 0];
  const tag = new T.Group().add(box_(w * 1.08, h * 1.2, h * 0.16, '#dba04c'), box_(w, h, h * 0.2, '#ffe9cb'), words(guest, dir, w * 0.98, h * 0.95, '#672f29', false, '#ffe9cb'));
  tag.children[2]!.position.z = h * 0.11;
  tag.rotation.x = -Math.atan2(low - high, h);
  put(tag, middle.x, y0, Math.max(low, high, front(middle.x, y0) ?? 0) + h * 0.02);
  return all;
}
const box_ = (w: number, h: number, d: number, color: string) => box(w, h, d, plain(color), 0, 0, 0);

/** As big as it is in the shop, standing on the middle of its foot. */
export function sized(key: GiftKey, item: T.Object3D, times = 1) {
  const own = new T.Box3().setFromObject(item);
  const size = own.getSize(new T.Vector3());
  const middle = own.getCenter(new T.Vector3());
  const holder = new T.Group();
  item.position.sub(new T.Vector3(middle.x, own.min.y, middle.z));
  holder.add(item);
  holder.scale.setScalar((times * SIZES[key]) / Math.max(size.x, size.y, size.z));
  return holder;
}

export class Souvenir {
  readonly group = new T.Group();
  private item: T.Object3D | null = null;
  private parcel = new T.Group();
  private tag: T.Group | null = null;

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
      this.tag = new T.Group().add(box(0.186, 0.064, 0.021, gold, 0, 0.003, 0.189), box(0.174, 0.053, 0.008, ivory, 0, 0.003, 0.202), words);
      this.group.add(this.tag);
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
    const holder = sized(key, item);
    // What has the guest's name on it needs no second one on the tray.
    if (this.tag) this.tag.visible = !['duck', 'cup', 'teddy'].includes(key);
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
