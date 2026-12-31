/**
 * The promo recorder's set (promo.cjs): the museum's real stage on its own clock, a camera of our own. Nothing here is part of the website.
 */
import * as T from 'three';
import { COPY, dateWords } from '../../../themes/christmas-museum/v3/copy';
import { oil, loadPicture } from '../../../themes/christmas-museum/v3/engine/pixels';
import { Stage } from '../../../themes/christmas-museum/v3/engine/stage';
import { museumOf } from '../../../themes/christmas-museum/v3/museum';
import fonts from '../../../themes/christmas-museum/v3/fonts.module.css';
import { WORDING } from '../../../themes/christmas-museum/v3/texts';

export type Any = ReturnType<typeof JSON.parse>;
export type V3 = readonly [number, number, number];
/** Where the camera is, what it looks at, its lens (degrees, up and down the tall picture), how far it leans (radians). */
export type Cam = { from: V3; to: V3; fov: number; roll?: number; near?: number;
  /** The frame moved up over the same picture, a share of its height (an architect's lens: upright lines stay upright). */
  shift?: number };
export const FPS = 60;
export const copy = COPY.ar;

export const clamp = (t: number, a = 0, b = 1) => Math.min(b, Math.max(a, t));
/** Slow, fast, slow: no jerk at either end. */
export const ease = (t: number) => { const x = clamp(t); return x * x * x * (x * (6 * x - 15) + 10); };
/** The same, gentler: for a move that lasts the whole clip. */
export const soft = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** A camera's way through `[second, Cam]`: one smooth line, no stop at the moments between. */
export function way(keys: readonly (readonly [number, Cam])[]) {
  const n = keys.length;
  const line = (pick: (c: Cam) => number) => {
    const y = keys.map(([, c]) => pick(c));
    const x = keys.map(([t]) => t);
    const d = x.slice(1).map((v, i) => (y[i + 1]! - y[i]!) / (v - x[i]!));
    // Flat at both ends, and never past a moment (monotone).
    const m = y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1]! * d[i]! <= 0 ? 0 : (2 * d[i - 1]! * d[i]!) / (d[i - 1]! + d[i]!)));
    return (t: number) => {
      if (t <= x[0]!) return y[0]!;
      if (t >= x[n - 1]!) return y[n - 1]!;
      const i = x.findIndex((v) => v > t) - 1;
      const h = x[i + 1]! - x[i]!;
      const u = (t - x[i]!) / h;
      return (2 * u ** 3 - 3 * u * u + 1) * y[i]! + (u ** 3 - 2 * u * u + u) * h * m[i]! + (-2 * u ** 3 + 3 * u * u) * y[i + 1]! + (u ** 3 - u * u) * h * m[i + 1]!;
    };
  };
  const [f, g] = [[0, 1, 2].map((k) => line((c) => c.from[k]!)), [0, 1, 2].map((k) => line((c) => c.to[k]!))];
  const [lens, roll, shift] = [line((c) => c.fov), line((c) => c.roll ?? 0), line((c) => c.shift ?? 0)];
  return (t: number): Cam => ({ from: f.map((q) => q(t)) as Any, to: g.map((q) => q(t)) as Any, fov: lens(t), roll: roll(t), shift: shift(t) });
}

/** The order's own words and choices (all of them are in the customer's form). */
export const ORDER: Record<string, string> = {
  personA: 'man', personB: 'woman', wearA: 'classic', wearB: 'classic',
  hairManA: 'swept', beardA: 'full', toneA: 'espresso', skinA: 'tan', colourA: 'ivory',
  hairWomanB: 'wavy', toneB: 'chestnut', skinB: 'light', colourB: 'burgundy',
  date: '2027-01-01',
  line: 'نستقبل رأس السنة سوا بالمتحف؟',
  portrait: 'أحمد ونور، رأس السنة',
  plinth: 'أحمد ونور',
  plinthNames: '',
  pose: 'foreheads', word: 'أحمد ونور',
  lights: 'sunset', dance: 'govend', gift: 'bear',
  letter: 'كل عام وإنتِ\nأجمل شي صار بحياتي',
};

export type Set = Awaited<ReturnType<typeof open>>;
export async function open(o: { width: number; height: number; order?: Record<string, string>; own?: { src: string; size: number; turn: number; colours?: boolean } | null }) {
  const order = { ...ORDER, ...o.order };
  const word = (key: string) => order[key] ?? (WORDING as readonly Any[]).find((l) => l.key === key)?.ar ?? '';
  const date = dateWords(order.date, 'ar', String);
  const museum = museumOf(word, { you: 'أحمد', guest: 'نور' }, date, 'rtl');
  museum.statue = o.own ?? null;
  document.body.classList.add(fonts.root!);
  // What is written in the rooms is painted once: its letters first.
  await Promise.all(['400 40px "MFT Arabic"', '700 40px "MFT Arabic"', '400 40px "MFT Serif"', 'italic 400 40px "MFT Serif"', '400 40px "MFT Sans"', '400 40px "MFT Engraved"'].map((f) => document.fonts.load(f, 'أحمد ونور Bahja 2027')));
  const canvas = document.querySelector('canvas')!;
  const stage = new Stage(canvas, 'rtl') as Any;
  stage.resize = () => {};
  await stage.init(() => {});
  stage.renderer.setAnimationLoop(null);
  stage.renderer.setPixelRatio(1);
  stage.renderer.setSize(o.width, o.height, false);
  stage.camera.aspect = o.width / o.height;

  let now = 1000;
  let waiting: FrameRequestCallback[] = [];
  performance.now = () => now;
  window.requestAnimationFrame = (fn) => waiting.push(fn);

  const self = {
    stage, museum, canvas, order,
    /** Our camera; null: the guest's own. */
    cam: null as Cam | null,
    /** Pictures are drawn only when they are wanted. */
    draw: true,
    /** Runs before the picture is drawn, after everything has moved. */
    before: null as (() => void) | null,
    /** One picture further. */
    step() {
      now += 1000 / FPS;
      const due = waiting;
      waiting = [];
      for (const fn of due) fn(now);
      for (const m of self.moving) m.to(clamp((m.t += 1 / FPS) / m.seconds));
      self.moving = self.moving.filter((m) => m.t < m.seconds);
      stage.tick(1 / FPS);
    },
    async place(room: number, painting: HTMLCanvasElement | null = null) {
      if (room) await stage.place(room, museum, painting);
      else {
        stage.dress(museum);
        stage.intro();
      }
      if (!room) return void sharpen(stage.scene, stage.renderer);
      for (const m of [stage.roam.mark, stage.roam.arrow]) Object.defineProperty(m, 'visible', { get: () => false, set: () => {} });
      // Their shadows lie on the floor, never in it, and blend where they meet.
      for (const o of [stage.shadow, stage.second]) if (o) Object.assign(o.material, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -200 });
      sharpen(stage.scene, stage.renderer);
    },
    /** The answer on the ticket: whoever asks replies with their next pose. */
    said: 0,
    answer(what: 'no' | 'yes') {
      stage.plead(what === 'yes' ? 'yes' : ++self.said);
    },
    /** Their shadow on the ground, darker (their own, before the doors). */
    shade(opacity: number) {
      stage.shadow.visible = true;
      stage.shadow.renderOrder = 3;
      stage.shadow.material.opacity = opacity;
    },
    painting: async () => oil((await loadPicture('photo'))!),
    /** Something of ours, from 0 to 1 in so many seconds, moved with the stage. */
    moving: [] as { t: number; seconds: number; to: (u: number) => void }[],
    over(seconds: number, to: (u: number) => void) {
      self.moving.push({ t: 0, seconds, to });
    },
    /** Plays, unseen, until it is over. */
    async run(scene: Promise<unknown> | null, most = 60, until: () => boolean = () => false) {
      let over = false;
      void scene?.then(() => (over = true));
      const was = self.draw;
      self.draw = false;
      for (let i = 0; !over && !until(); i++) {
        if (i > most * FPS) throw new Error('never over');
        self.step();
        await Promise.resolve();
        await new Promise((r) => setTimeout(r, 0));
      }
      self.draw = was;
    },
  };
  // The doors' own stage draws without `render`: its last look is ours.
  const look = stage.look.bind(stage);
  stage.look = (...a: number[]) => {
    look(...a);
    if (stage.id) return;
    self.before?.();
    if (self.cam) aim(stage.camera, self.cam);
  };
  const drawn = stage.renderer.render.bind(stage.renderer);
  stage.renderer.render = (...a: Any[]) => {
    if (self.draw) drawn(...a);
  };
  const render = stage.render.bind(stage);
  stage.render = () => {
    self.before?.();
    if (!self.draw) return;
    if (self.cam) aim(stage.camera, self.cam);
    const south = stage.id === 2 ? 3.02 : stage.id === 4 ? 4.6 : 0;
    if (south) for (const r of stage.room.children) if (r.name.startsWith('South_')) r.visible = stage.camera.position.z < south;
    render();
  };
  return self;
}

export function aim(camera: T.PerspectiveCamera, c: Cam) {
  camera.position.set(...c.from);
  camera.up.set(0, 1, 0);
  camera.lookAt(...c.to);
  if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov;
  camera.near = c.near ?? 0.05;
  camera.updateProjectionMatrix();
  if (c.shift) {
    camera.projectionMatrix.elements[9]! += -2 * c.shift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
}
/** Every picture as sharp as the machine can, also seen from the side. */
export function sharpen(root: T.Object3D, renderer: T.WebGLRenderer) {
  const most = renderer.capabilities.getMaxAnisotropy();
  root.traverse((o) => {
    for (const m of [(o as T.Mesh).material].flat().filter(Boolean) as Any[]) {
      for (const t of [m.map, ...Object.values(m.uniforms ?? {}).map((u: Any) => u?.value)]) {
        if (!(t instanceof T.Texture) || t.anisotropy === most || !t.image) continue;
        t.anisotropy = most;
        t.needsUpdate = true;
      }
    }
  });
}
