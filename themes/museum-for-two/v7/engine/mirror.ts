/** The live picture in the customer's form (the owner's fitting mirror, 2026-12-26): the two of them as they are being dressed, in 3D. */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Ahead } from './ahead';
import { Couple } from './couple';
import type { Museum } from './data';
import { asMade, twoFriends } from './friends';
import { Heads } from './hair';
import { CAST } from './models';
import { unpack } from './unpack';
import { Wardrobe } from './wardrobe';

export type MirrorView = 'both' | 'outfit' | 'face';
type Who = 'man' | 'woman';

/** Where the eye rests in each view, how much of the height is seen, for him and for her. */
const FRAMES: Record<MirrorView, Record<Who, readonly [height: number, tall: number]>> = {
  both: { man: [0.93, 2.06], woman: [0.93, 2.06] },
  outfit: { man: [0.93, 2.06], woman: [0.84, 1.9] },
  face: { man: [1.69, 0.6], woman: [1.5, 0.62] },
};
const FOV = 24;

export class Mirror {
  private renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(FOV, 4 / 3, 0.05, 30);
  private pair: T.Group | null = null;
  private couple: Couple | null = null;
  /** As they came, to make two friends from; and the friends as they are dressed now. */
  private usual: { model: T.Object3D; clip: T.AnimationClip } | null = null;
  private two: (ReturnType<typeof twoFriends> & { as: string }) | null = null;
  private heads: Heads | null = null;
  private wardrobe: Wardrobe | null = null;
  private watch: ResizeObserver;
  private goal = { y: 0.93, tall: 2.06, turn: 0 };
  private now = { y: 0.93, tall: 2.06, turn: 0 };
  private frame = 0;
  private last = 0;
  private alive = true;
  private still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.toneMapping = T.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.scene.add(new T.HemisphereLight(0xffe7d4, 0xc1a5a2, 1.2));
    for (const [x, y, z, c, n] of [[-2, 2.8, 1.7, 0xffdfbc, 2.55], [1.2, 1.7, 2, 0xffe0d3, 0.84], [-0.55, 1.5, -1.34, 0xffcf8b, 3], [2, 1, -1, 0xd3c9ee, 1.17]] as const) {
      const l = new T.DirectionalLight(c, n);
      l.position.set(x, y, z);
      this.scene.add(l);
    }
    this.watch = new ResizeObserver(() => this.resize());
    this.watch.observe(canvas);
  }
  async load() {
    const gltf = await new GLTFLoader().parseAsync(unpack(await new Ahead().model(CAST.couple)), '');
    if (!this.alive) return;
    this.pair = gltf.scene;
    this.usual = { model: asMade(gltf.scene), clip: gltf.animations[0]! };
    this.couple = new Couple(this.pair, gltf.animations[0]!);
    this.pair.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      const mat = m.material as T.MeshStandardMaterial;
      if (/skin|ear/.test(mat.name)) mat.roughness = 0.86;
    });
    this.heads = new Heads(this.pair);
    this.couple.wardrobe = this.wardrobe = new Wardrobe(this.pair);
    this.scene.add(this.pair);
    this.resize();
  }
  /** Dressed again after every choice; `who` is the one being dressed. */
  show(m: Museum, view: MirrorView, who: Who) {
    if (!this.couple || !this.pair) return;
    if (m.friends) this.befriend(m.friends);
    else {
      this.wardrobe!.dress(m);
      this.heads!.style(m.looks, this.wardrobe!.over());
    }
    this.pair.visible = !m.friends;
    const pair = m.friends ? this.two!.pair : this.pair;
    const couple = m.friends ? this.two!.couple : this.couple;
    /** Who that is: between friends, either side may be either. */
    const is = m.friends ? m.friends[who === 'man' ? 'you' : 'guest'].is : who;
    const alone = view !== 'both';
    couple.only(alone ? who : null);
    // Alone, in the middle, arms by their sides, looking out of the mirror.
    const stand = { at: new T.Vector3(), heading: 0, time: 0, gait: 0 };
    couple.two = alone ? { man: { ...stand, at: stand.at.clone() }, woman: { ...stand, at: stand.at.clone() } } : null;
    couple.hand = { man: alone ? 0 : 1, woman: alone ? 0 : 1 };
    couple.gaze = alone ? { other: 0, at: new T.Vector3(0, is === 'man' ? 1.72 : 1.56, 4), w: 1 } : null;
    pair.rotation.set(0, 0, 0);
    couple.pose(0, 0);
    const [y, tall] = FRAMES[view][is];
    Object.assign(this.goal, { y, tall });
    this.draw();
  }
  /** Two friends are dressed each by themselves, so made anew when one of them changes. */
  private befriend(of: NonNullable<Museum['friends']>) {
    const as = JSON.stringify([of.you, of.guest]);
    if (this.two?.as === as) return;
    this.two?.dispose();
    this.two?.pair.removeFromParent();
    this.two = { ...twoFriends(this.usual!.model, this.usual!.clip, of), as };
    this.scene.add(this.two.pair);
  }
  /** Turned by hand or by the button, in radians. */
  turn(by: number, held = false) {
    this.goal.turn += by;
    if (held) this.now.turn = this.goal.turn;
    this.draw();
  }
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.draw();
  }
  private draw() {
    if (this.frame || !this.pair) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(() => this.tick());
  }
  private tick() {
    this.frame = 0;
    if (!this.alive || !this.pair) return;
    const time = performance.now();
    const k = this.still ? 1 : 1 - Math.exp(-Math.min(0.06, (time - this.last) / 1000) * 7);
    this.last = time;
    let left = 0;
    for (const key of ['y', 'tall', 'turn'] as const) {
      this.now[key] += (this.goal[key] - this.now[key]) * k;
      left = Math.max(left, Math.abs(this.goal[key] - this.now[key]));
    }
    const { y, tall, turn } = this.now;
    // The camera goes round them, so whoever looks out keeps looking the same way.
    const far = tall / 2 / Math.tan((FOV * Math.PI) / 360);
    this.camera.position.set(-Math.sin(turn) * far, y + 0.03 * tall, Math.cos(turn) * far);
    this.camera.lookAt(0, y, 0);
    this.renderer.render(this.scene, this.camera);
    if (left > 0.0008) this.frame = requestAnimationFrame(() => this.tick());
  }
  dispose() {
    this.alive = false;
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
    this.two?.dispose();
    this.couple?.dispose();
    this.heads?.dispose();
    this.wardrobe?.dispose();
    this.pair?.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const q of [m.material].flat()) q.dispose();
    });
    this.renderer.dispose();
  }
}
