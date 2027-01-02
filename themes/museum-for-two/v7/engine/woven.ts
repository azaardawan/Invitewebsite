/**
 * Room 7's living parts, over the owner's baked hall of silk: two bundles of threads that grow from the couple's shoes, sweep
 * apart, cross and close above them as a heart, the dust of light round them, and the word that lights up from its middle.
 */
import * as T from 'three';
import { ARABIC, FONT, SERIF } from './pixels';

/** The way of the right bundle, in metres; the left one is its mirror (the owner's own curve). */
const WAY = [
  [0.262, 0.034, 1.321], [0.55, 0.031, 1.933], [1.12, 0.044, 2.342], [2.029, 0.101, 2.124], [2.534, 0.267, 1.371], [2.209, 0.486, 0.438],
  [1.364, 0.698, -0.359], [0.412, 0.867, -0.79], [-0.109, 1.128, -0.965], [0.607, 1.526, -1.057], [1.56, 2.035, -1.152], [2.107, 2.71, -1.31],
  [2.11, 3.365, -1.419], [1.638, 3.912, -1.482], [0.928, 4.037, -1.522], [0.411, 3.861, -1.546], [0, 3.462, -1.58],
] as const;
const STEPS = 220;
/** What the lights become: a couple's heart; between friends a star, or the sign of what never ends. */
export type Shape = 'heart' | 'star' | 'infinity';
/** The first steps are the same whatever they become; then these. */
const TURN = 9;
const STAR = Array.from({ length: 6 }, (_, k) => {
  // From the notch at the bottom, tip by tip, up to the top: the right half of a star.
  const [a, r] = [Math.PI - (k * Math.PI) / 5, k % 2 ? 1.5 : 0.82];
  return [r * Math.sin(a), 2.63 + r * Math.cos(a), -1.16 - 0.08 * k] as const;
});
const ENDLESS = [
  // Up between them to its middle, then each light its own loop, and back to the middle.
  [-0.1, 1.5, -1.06], [-0.1, 2.05, -1.12], [0, 2.6, -1.16], [0.44, 2.96, -1.19], [0.98, 3.17, -1.23], [1.5, 3.06, -1.28], [1.78, 2.6, -1.33],
  [1.5, 2.14, -1.38], [0.98, 2.03, -1.42], [0.44, 2.24, -1.46], [0, 2.6, -1.5],
] as const;
/** A star's sides are straight: between its points, more points on the way. */
const sides = STAR.flatMap((p, k) => (k ? [0.07, 0.3, 0.6, 0.93].map((u) => STAR[k - 1]!.map((v, i) => v + (p[i]! - v) * u)).concat(k === 5 ? [[...p]] : []) : []));
const waysOf = (shape: Shape): readonly (readonly number[])[] => (shape === 'heart' ? WAY : [...WAY.slice(0, TURN), ...(shape === 'star' ? [[-0.07, 1.5, -1.06], ...sides] : ENDLESS)]);
/** From here on the threads stay over the two of them as they walk out: clear of their heads. */
export const RISEN = 0.7;
/** The same for each: where along them nothing is lower than a raised hand. */
export function risen(shape: Shape): number {
  if (shape === 'heart') return RISEN;
  const points = thread(1, shape);
  return points.findIndex((p) => p.y > (shape === 'star' ? 1.72 : 2.55)) / points.length;
}
/** The word: its middle, and the picture it is on (metres). */
const WORD = { at: [0, 2.7, -1.11] as const, w: 3.8, h: 1.6 };

/** The bundle's middle thread, from the shoe to the crown. */
export function thread(side: -1 | 1, shape: Shape = 'heart') {
  const curve = new T.CatmullRomCurve3(waysOf(shape).map(([x = 0, y = 0, z = 0]) => new T.Vector3(side * x, y, z - side * 0.054)), false, 'catmullrom', 0.5);
  return curve.getSpacedPoints(STEPS);
}

const RIBBON = /* glsl */ `
attribute vec3 way;
attribute vec3 edge;
uniform float time;
uniform float soft;
varying float vEdge;
varying float vAlong;
void main() {
  vEdge = edge.x;
  vAlong = edge.z;
  vec3 p = position;
  // Alive, not restless: a slow wave runs along them.
  p += 0.008 * sin(vec3(edge.z * 60.0 - time * 2.1, edge.z * 47.0 - time * 1.7, edge.z * 53.0 + time * 1.3)) * smoothstep(0.0, 0.05, edge.z) * smoothstep(1.0, 0.95, edge.z);
  vec4 at = modelViewMatrix * vec4(p, 1.0);
  vec3 across = normalize(cross(normalize((modelViewMatrix * vec4(way, 0.0)).xyz), normalize(at.xyz)));
  at.xyz += across * edge.x * max(edge.y, 0.0016 * -at.z) * (3.4 + 6.0 * soft);
  gl_Position = projectionMatrix * at;
}`;
const LIT = /* glsl */ `
uniform float time;
uniform float reach;
uniform float tail;
uniform float power;
uniform float soft;
uniform vec3 tint;
uniform vec2 stem;
varying float vEdge;
varying float vAlong;
void main() {
  if (vAlong > reach || vAlong < tail) discard;
  float e = 1.0 - abs(vEdge);
  float head = exp(-(reach - vAlong) * 42.0) * step(reach, 0.999);
  float run = 0.85 + 0.15 * sin(vAlong * 90.0 - time * 5.0);
  // In the floor they are only a soft light.
  vec3 c = tint * mix(e * e * e * 0.6, e * e * (3.0 - 2.0 * e) * 0.42 * (1.0 - smoothstep(reach - 0.07, reach, vAlong)), soft) + mix(tint, vec3(1.0), 0.45 + 0.5 * head) * smoothstep(0.62, 0.95, e) * (1.0 - soft);
  // The way up to the sign goes out once the sign is there.
  c *= 1.0 - smoothstep(0.9, 0.97, reach) * smoothstep(stem.x - 0.04, stem.x, vAlong) * (1.0 - smoothstep(stem.y - 0.01, stem.y, vAlong));
  gl_FragColor = vec4(c * power * run * (1.0 + head * (1.0 - soft)) * smoothstep(tail, tail + 0.03, vAlong + step(tail, 0.0)), 1.0);
}`;
const DUST = /* glsl */ `
attribute vec3 about;
uniform float time;
uniform float reach;
uniform float tail;
uniform float px;
varying float vLit;
varying float vWhite;
void main() {
  vWhite = step(0.66, fract(about.z * 7.0));
  vLit = smoothstep(about.x, about.x + 0.02, reach) * (1.0 - smoothstep(about.x - 0.02, about.x, tail)) * (0.55 + 0.45 * sin(time * (1.5 + 3.0 * about.z) + about.z * 40.0));
  vec4 at = modelViewMatrix * vec4(position + 0.02 * sin(vec3(time * 0.7 + about.z * 30.0, time * 0.9 + about.z * 50.0, time * 0.6 + about.z * 70.0)), 1.0);
  gl_PointSize = max(1.5, about.y * 5.0 * px * projectionMatrix[1][1] / -at.z);
  gl_Position = projectionMatrix * at;
}`;
const GRAIN = /* glsl */ `
uniform vec3 tint;
uniform float power;
varying float vLit;
varying float vWhite;
void main() {
  float d = 1.0 - min(1.0, length(gl_PointCoord - 0.5) * 2.0);
  vec3 c = mix(tint, vec3(1.0), 0.25 + 0.65 * vWhite);
  gl_FragColor = vec4(c * (d * d * 0.5 + smoothstep(0.55, 0.85, d)) * vLit * power, 1.0);
}`;

/** How wide and high it may be, round which height, and the picture's own middle. */
const ROOMY: Record<Shape, readonly [w: number, h: number, y: number, at: number]> = { heart: [2.62, 0.74, 2.79, WORD.at[1]], star: [1.56, 0.6, 2.74, WORD.at[1]], infinity: [2.5, 0.52, 3.62, 3.4] };
/** The word (any script, one line), two small stars and two arcs under it, on nothing. */
function lettering(text: string, dir: 'rtl' | 'ltr', shape: Shape) {
  const [wide, high, middle, at] = ROOMY[shape];
  const k = 420;
  const c = document.createElement('canvas');
  c.width = WORD.w * k;
  c.height = WORD.h * k;
  const g = c.getContext('2d')!;
  // From metres in the room to the picture.
  const [X, Y] = [(x: number) => (x + WORD.w / 2) * k, (y: number) => (WORD.h / 2 - (y - at)) * k];
  g.shadowColor = 'rgb(255 208 150 / 0.7)';
  g.shadowBlur = 15;
  g.fillStyle = g.strokeStyle = '#fff0d4';
  g.direction = dir;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  // A slanted Latin hand, as drawn; Arabic letters are never slanted.
  g.font = ARABIC.test(text) ? `500 300px ${FONT}` : `italic 300px ${SERIF}`;
  const m = g.measureText(text);
  const [l, r, up, down] = [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent];
  const s = Math.min((wide * k) / Math.max(1, l + r), (high * k) / Math.max(1, up + down));
  g.save();
  g.translate(X(0), Y(middle));
  g.scale(s, s);
  for (let i = 0; i < 2; i++) g.fillText(text, (l - r) / 2, (up - down) / 2);
  g.restore();
  if (shape !== 'heart') return c;
  g.lineWidth = 0.01 * k;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(X(side * 0.1), Y(2.132));
    g.quadraticCurveTo(X(side * 0.5), Y(2.14), X(side * 0.886), Y(2.25));
    g.stroke();
  }
  for (const [x, y, size] of [[-1.626, 3.204, 0.083], [-1.724, 3.322, 0.036], [1.5, 2.474, 0.078], [0, 2.129, 0.051]] as const) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const [a, q] = [(i * Math.PI) / 4, i % 2 ? size * 0.24 : size];
      g.lineTo(X(x + q * Math.sin(a)), Y(y + q * Math.cos(a)));
    }
    g.fill();
  }
  return c;
}

export class Woven {
  readonly group = new T.Group();
  /** How far the threads have grown, and from where they are still there (0 to 1 along them). */
  reach = 0;
  tail = 0;
  /** The word, lit from its middle (0 to 1), and how bright. */
  open = 0;
  lit = 1;
  /** From here on they stay over the two as they walk out. */
  readonly risen: number;
  private live = { time: { value: 0 }, reach: { value: 0 }, tail: { value: 0 }, px: { value: 400 } };
  private word: T.ShaderMaterial;

  constructor([left, right]: readonly [T.Color, T.Color], text: string, dir: 'rtl' | 'ltr', shape: Shape = 'heart') {
    this.risen = risen(shape);
    let seed = 701;
    const roll = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const gauss = () => Math.sqrt(-2 * Math.log(roll() + 1e-9)) * Math.cos(6.2832 * roll());
    // Upright, and on its head in the polished floor: there before the floor is laid over it.
    const drawn = [this.group, new T.Group()];
    drawn[1]!.scale.y = -1;
    this.group.add(drawn[1]!);
    const put = (o: (under: boolean) => T.Object3D) =>
      drawn.forEach((parent, i) => {
        const mesh = o(i === 1);
        mesh.frustumCulled = false;
        mesh.renderOrder = i ? -2 : 3;
        // Light, not a thing to walk round.
        mesh.userData.air = true;
        parent.add(mesh);
      });
    for (const [side, tint] of [[-1, left], [1, right]] as const) {
      const middle = thread(side, shape);
      const climbs = middle.findIndex((p) => p.y > 1.15) / STEPS;
      const [position, way, edge, index]: [number[], number[], number[], number[]] = [[], [], [], []];
      for (let j = 0; j < 5; j++) {
        const line = middle.map((p, i) => {
          const d = i / STEPS;
          const w = (j - 2) * 0.039 * Math.sin(Math.PI * d) ** 0.57;
          return new T.Vector3(p.x + w * Math.cos(d * 43), p.y + w * Math.sin(d * 32) * Math.min(1, d * 3), p.z - w * Math.sin(d * 43));
        });
        const from = position.length / 3;
        line.forEach((p, i) => {
          const d = (line[i + 1] ?? p).clone().sub(line[i - 1] ?? p).normalize();
          for (const e of [-1, 1]) {
            position.push(p.x, p.y, p.z);
            way.push(d.x, d.y, d.z);
            edge.push(e, j === 2 ? 0.0125 : 0.0042, i / STEPS);
          }
          const k = from + i * 2;
          if (i) index.push(k - 2, k - 1, k, k - 1, k + 1, k);
        });
      }
      const g = new T.BufferGeometry();
      for (const [name, a] of [['position', position], ['way', way], ['edge', edge]] as const) g.setAttribute(name, new T.Float32BufferAttribute(a, 3));
      g.setIndex(index);
      const of = (vertexShader: string, fragmentShader: string, power: number, soft = 0) =>
        new T.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...this.live, tint: { value: tint }, stem: { value: shape !== 'heart' ? new T.Vector2(climbs, this.risen) : new T.Vector2(2, 2) }, power: { value: power }, soft: { value: soft } } });
      const lines = [of(RIBBON, LIT, 1.05), of(RIBBON, LIT, 0.8, 1)];
      put((under) => new T.Mesh(g, lines[under ? 1 : 0]));
      const [grains, about]: [number[], number[]] = [[], []];
      for (let i = 0; i < 540; i++) {
        const d = roll();
        const p = middle[Math.round(d * STEPS)]!;
        grains.push(p.x + 0.084 * gauss(), Math.max(0.01, p.y + 0.084 * gauss()), p.z + 0.084 * gauss());
        about.push(d, 0.004 + 0.014 * roll() ** 2, roll());
      }
      const dust = new T.BufferGeometry();
      dust.setAttribute('position', new T.Float32BufferAttribute(grains, 3));
      dust.setAttribute('about', new T.Float32BufferAttribute(about, 3));
      const specks = of(DUST, GRAIN, 0.9);
      put(() => {
        const o = new T.Points(dust, specks);
        const size = new T.Vector2();
        o.onBeforeRender = (renderer) => void (this.live.px.value = renderer.getDrawingBufferSize(size).y / 2);
        return o;
      });
    }
    const map = new T.CanvasTexture(lettering(text, dir, shape));
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    this.word = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { map: { value: map }, open: { value: 0 }, lit: { value: 1 } },
      vertexShader: 'varying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}',
      fragmentShader: `uniform sampler2D map;\nuniform float open;\nuniform float lit;\nvarying vec2 vUv;\nvoid main() {\n  vec4 c = texture2D(map, vUv);\n  float on = 1.0 - smoothstep(open * 0.62 - 0.1, open * 0.62, abs(vUv.x - 0.5));\n  gl_FragColor = vec4(c.rgb, c.a * on * lit);\n  #include <colorspace_fragment>\n}`,
    });
    const plane = new T.PlaneGeometry(WORD.w, WORD.h);
    put(() => {
      const o = new T.Mesh(plane, this.word);
      o.position.set(WORD.at[0], ROOMY[shape][3], WORD.at[2]);
      return o;
    });
  }

  /** One moment. */
  play(t: number) {
    this.live.time.value = t;
    this.live.reach.value = this.reach;
    this.live.tail.value = this.tail;
    this.word.uniforms.open!.value = this.open;
    this.word.uniforms.lit!.value = this.lit;
    this.group.visible = this.reach > 0 || this.open > 0;
  }
}
