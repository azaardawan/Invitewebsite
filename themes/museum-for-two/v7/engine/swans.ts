/**
 * Room 10: two swans among the stars, as the owner drew them, on a plane that leans over the two of them. Two guide stars come
 * first; joined, the gold wire runs from beak to breast to wing until their necks make a heart, and the words light up below.
 */
import * as T from 'three';
import { SERIF, writeFitted } from './pixels';
import { DUCK, DUCK_WIRE, drawStar, sizeOf, SWAN, WIRE, type P2 } from './sky';

/** The owner's own moments (24 a second): the guide stars, the first wire, the rest one after another, all of it there. */
export const MOMENTS = { first: 26, second: 48, join: 69, trace: 77, step: 2, drawn: 6, all: 118 };
/** Where the plane's middle is, and how it leans. */
export const PLANE = { y: 4.712, z: -2.46, lean: 0.612 };
/** A place of the plane, in the room. */
export const inRoom = (x: number, y: number) => new T.Vector3(x, PLANE.y + y * Math.cos(PLANE.lean), PLANE.z + y * Math.sin(PLANE.lean));

function star() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  drawStar(c.getContext('2d')!, 64, 64, 64);
  return new T.CanvasTexture(c);
}

export class Swans {
  readonly group = new T.Group();
  /** How far the drawing is, in the owner's moments (`MOMENTS`). */
  told = 0;
  /** How far the words are lit, 0 to 1. */
  read = 0;
  private stars: readonly P2[];
  private wire: readonly P2[];
  private time = { value: 0 };
  private frame = { value: 0 };
  private calls = { value: 0 };
  private words: T.MeshBasicMaterial[] = [];

  /** `first`: the side of the star that is found first (-1 left, 1 right). */
  constructor(first: -1 | 1, lines: readonly [string, string], dir: 'rtl' | 'ltr', ducks = false) {
    [this.stars, this.wire] = ducks ? [DUCK, DUCK_WIRE] : [SWAN, WIRE];
    this.group.position.set(0, PLANE.y, PLANE.z);
    this.group.rotation.x = PLANE.lean;
    this.group.userData.air = true;
    this.wires();
    this.jewels(first);
    const [date, more] = lines;
    if (date) this.line(date, dir, -1.038, 0.355, '#ffdc9a');
    if (more) this.line(more, dir, date ? -1.42 : -1.1, 0.224, '#e8f1ff');
  }

  private line(text: string, dir: 'rtl' | 'ltr', y: number, high: number, colour: string) {
    const [w, h] = [4.5, high * 1.9];
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = Math.round((2048 * h) / w);
    const g = c.getContext('2d')!;
    g.direction = dir;
    g.shadowColor = '#ff9d3c';
    g.shadowBlur = 16;
    writeFitted(g, text, 1024, c.height / 2, 1980, (2048 * high) / w, SERIF, colour);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 });
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
    o.position.y = y;
    this.words.push(m);
    this.group.add(o);
  }

  private wires() {
    const [at, uv, when, index]: [number[], number[], number[], number[]] = [[], [], [], []];
    const wide = 0.085;
    const add = (a: P2, b: P2, t: number) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [(-(b[1] - a[1]) / long) * wide, ((b[0] - a[0]) / long) * wide];
      const n = at.length / 3;
      for (const [p, u] of [[a, 0], [b, 1]] as const)
        for (const s of [-1, 1]) {
          at.push(p[0] + s * nx, p[1] + s * ny, 0);
          uv.push(u, s);
          when.push(t);
        }
      index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    };
    for (const s of [-1, 1]) this.wire.forEach(([a, b], j) => add([s * this.stars[a]![0], this.stars[a]![1]], [s * this.stars[b]![0], this.stars[b]![1]], MOMENTS.trace + j * MOMENTS.step));
    add([-this.stars[0]![0], this.stars[0]![1]], [this.stars[0]![0], this.stars[0]![1]], MOMENTS.join);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('since', new T.Float32BufferAttribute(when, 1));
    g.setIndex(index);
    const m = this.light(
      'attribute float since;\nvarying vec2 vUv;\nvarying float vOn;\nuniform float frame;\nvoid main() {\n  vUv = uv;\n  vOn = (frame - since) / 6.0;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}',
      `varying vec2 vUv;
varying float vOn;
uniform float time;
void main() {
  if (vUv.x > vOn) discard;
  float far = abs(vUv.y);
  float bright = smoothstep(0.17, 0.05, far) + 0.3 * exp(-far * far * 9.0);
  // Its end shines as it is drawn.
  bright *= 1.0 + 1.6 * exp(-(vOn - vUv.x) * 9.0) * step(vOn, 1.6);
  bright *= 0.92 + 0.08 * sin(time * 1.7 + vUv.x * 7.0);
  gl_FragColor = vec4(mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.86, 0.6), smoothstep(0.2, 0.0, far)) * bright, 1.0);
}`,
    );
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    this.group.add(o);
  }

  private jewels(first: -1 | 1) {
    const [middle, corner, size, since, seed, index]: [number[], number[], number[], number[], number[], number[]] = [[], [], [], [], [], []];
    let k = 7;
    const chance = () => (k = (k * 16807) % 2147483647) / 2147483647;
    const add = (x: number, y: number, z: number, r: number, t: number, call = 0) => {
      const n = middle.length / 3;
      const s = chance() * 6.28;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
        middle.push(x, y, z);
        corner.push(a, b);
        size.push(r);
        since.push(t);
        seed.push(s, call);
      }
      index.push(n, n + 1, n + 2, n, n + 2, n + 3);
    };
    for (const s of [-1, 1] as const)
      this.stars.forEach(([x, y], j) => add(s * x, y, 0.01, sizeOf(j) * 3.4, j ? MOMENTS.trace + j * MOMENTS.step : s === first ? MOMENTS.first : MOMENTS.second, j || s === first ? 0 : 1));
    // A river of dust behind them, always there.
    for (let i = 0; i < 230; i++) {
      const x = (chance() - 0.5) * 6.6;
      const y = 0.126 + 0.43 * Math.sin(1.8 * x) + (chance() + chance() + chance() - 1.5) * 1.1;
      add(x, y, -0.15, 0.03 + 0.05 * chance(), -99);
    }
    const g = new T.BufferGeometry();
    for (const [name, list, n] of [['position', middle, 3], ['corner', corner, 2], ['size', size, 1], ['since', since, 1], ['seed', seed, 2]] as const) g.setAttribute(name, new T.Float32BufferAttribute(list, n));
    g.setIndex(index);
    const m = this.light(
      `attribute vec2 corner;
attribute float size;
attribute float since;
attribute vec2 seed;
uniform float frame;
uniform float time;
uniform float calls;
varying vec2 vUv;
varying float vBright;
void main() {
  vUv = corner * 0.5 + 0.5;
  float on = clamp((frame - since) / 6.0, 0.0, 1.0);
  on = on * on * (3.0 - 2.0 * on);
  float beat = sin(time * 3.4);
  // The second guide star waits to be joined.
  float call = seed.y * calls * (0.35 + 0.22 * beat);
  vBright = on * (0.85 + 0.15 * sin(time * (1.1 + 0.2 * seed.x) + seed.x * 5.0)) * (1.0 + call);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(corner * size * on * (1.0 + call), 0.0), 1.0);
}`,
      'uniform sampler2D map;\nvarying vec2 vUv;\nvarying float vBright;\nvoid main() {\n  vec4 c = texture2D(map, vUv);\n  gl_FragColor = vec4(c.rgb * c.a * vBright, 1.0);\n}',
    );
    m.uniforms.map = { value: star() };
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    this.group.add(o);
  }

  private light(vertexShader: string, fragmentShader: string) {
    return new T.ShaderMaterial({ uniforms: { time: this.time, frame: this.frame, calls: this.calls }, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  }

  play(t: number) {
    this.time.value = t;
    this.frame.value = this.told;
    this.calls.value = Math.max(0, 1 - Math.max(0, this.told - MOMENTS.join) / 6);
    for (const m of this.words) {
      m.opacity = this.read;
      m.visible = this.read > 0;
    }
  }
}
