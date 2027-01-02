/** The museum in pictures, for devices without 3D: each room as a still, with the customer's words on its plate. */
import { DREAM_SPANS, roomPicture } from '../museum';
import { PAINTING, PANES, PICTURES, PLATES, type PictureKey } from '../pictures';
import { giftsOf, type DanceKey, type GiftKey, type Museum } from './data';
import { loadPicture, writeFitted } from './pixels';
import type { Scene, Scenes } from './scene';

const FONT = "'MFT Serif', 'MFT Arabic', serif";

export class FlatScene implements Scene {
  readonly flat = true;
  reduced = true;
  revealed = false;
  dance: DanceKey = 'govend';
  private room = 0;
  private museum: Museum | null = null;
  private photo: HTMLCanvasElement | null = null;
  private scenes: Scenes = [];
  private gift: GiftKey = 'bear';
  private pictures = new Map<PictureKey, HTMLImageElement>();
  private observer: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {
    this.observer = new ResizeObserver(() => this.redraw());
    this.observer.observe(canvas);
  }

  private async show(room: number, m: Museum) {
    this.room = room;
    this.museum = m;
    const { key } = roomPicture(room, m, this.gift);
    await Promise.all((room === 9 ? [key, 'dreamsEmpty' as const] : [key]).map((k) => this.load(k)));
    this.redraw();
  }
  private async load(key: PictureKey) {
    if (this.pictures.has(key)) return;
    const img = await loadPicture(PICTURES[key]);
    if (!img) throw new Error(`picture ${key}`);
    this.pictures.set(key, img);
  }

  async init() {
    await Promise.all([document.fonts.load(`40px ${FONT}`, 'Aa'), document.fonts.load(`40px ${FONT}`, 'نا')]).catch(() => {});
  }
  dispose() {
    this.observer.disconnect();
  }
  redraw() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const q = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(w * q));
    this.canvas.height = Math.max(1, Math.round(h * q));
    this.paint(this.canvas);
  }

  /** Draws the room over the whole canvas, its middle kept. */
  private paint(c: HTMLCanvasElement) {
    const m = this.museum;
    if (!m) return;
    const { key, text } = roomPicture(this.room, m, this.gift);
    const img = this.pictures.get(key);
    if (!img) return;
    const g = c.getContext('2d')!;
    const s = Math.max(c.width / img.width, c.height / img.height);
    const W = img.width * s;
    const H = img.height * s;
    const X = (c.width - W) / 2;
    const Y = (c.height - H) / 2;
    g.drawImage(img, X, Y, W, H);
    const empty = this.pictures.get('dreamsEmpty');
    if (this.room === 9 && empty) {
      DREAM_SPANS.forEach(([from, width], i) => {
        if (m.dreams[i]) return;
        const [x, w] = [(img.width * from) / 100, (img.width * width) / 100];
        g.drawImage(empty, x, 0, w, img.height, X + x * s, Y, w * s, H);
      });
    }
    if (this.room === 9)
      this.scenes.forEach((scene, i) => {
        if (!scene || !m.dreams[i]) return;
        const [x, y, w, h] = PANES[i]!;
        const [left, top, wide, tall] = [X + (W * x) / 100, Y + (H * y) / 100, (W * w) / 100, (H * h) / 100];
        g.save();
        g.beginPath();
        g.moveTo(left, top + tall);
        g.arc(left + wide / 2, top + wide / 2, wide / 2, Math.PI, 0);
        g.lineTo(left + wide, top + tall);
        g.clip();
        g.drawImage(scene, left, top, wide, tall);
        g.restore();
      });
    if (this.room === 2 && this.photo) {
      const [x, y, w, h] = PAINTING;
      g.drawImage(this.photo, X + (W * x) / 100, Y + (H * y) / 100, (W * w) / 100, (H * h) / 100);
    }
    const lines = text.split('\n');
    for (const [i, plate] of (PLATES[key] ?? []).entries()) {
      if (!lines[i]) continue;
      const [x, y, w, h] = plate.at;
      g.direction = m.dir;
      writeFitted(g, lines[i], X + (W * (x + w / 2)) / 100, Y + (H * (y + h / 2)) / 100, (W * w * 0.9) / 100, (H * h * 0.6) / 100, FONT, plate.ink);
    }
  }

  dress(m: Museum) {
    this.museum = m;
    void this.show(this.room, m).catch(() => {});
  }
  intro() {
    if (this.museum) void this.show(0, this.museum).catch(() => {});
    else this.room = 0;
  }
  async place(id: number, m: Museum, photo: HTMLCanvasElement | null, scenes: Scenes = []) {
    this.photo = photo;
    this.scenes = scenes;
    // The one chosen; the first of theirs while the guest hasn't.
    if (m.gift) this.gift = m.gift;
    else if (!giftsOf(m).includes(this.gift)) this.gift = giftsOf(m)[0]!;
    await this.show(id, m);
  }
  async displayGift(key: GiftKey) {
    this.gift = key;
    if (this.museum && this.room >= 13) await this.show(this.room, this.museum);
  }
  reveal() {}
  carry() {}
  drop() {}
  async openGate() {}
  async path() {
    return false;
  }
  async glide() {}
  snapshot(cutout = false) {
    if (cutout) return null;
    const c = document.createElement('canvas');
    c.width = 1632;
    c.height = 1020;
    this.paint(c);
    return c;
  }
}
