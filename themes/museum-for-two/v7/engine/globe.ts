/**
 * Room 6's living parts, over the owner's baked instrument room: the glass sphere, its lightning (threads that always face
 * the camera and never stand still), the two bright arcs that follow the couple's fingertips, and the meter's needle and words.
 */
import * as T from 'three';
import { FONT, writeBlock } from './pixels';

/** The sphere: its middle and size; the meter's needle; where its numbers and the sender's words are. */
export const GLOBE = { at: [0, 1.497, 0] as const, r: 0.596 };
const NEEDLE = { at: [0, 0.421, 0.622] as const, long: 0.302, rest: -1.082 };
/** The designer's own swing: past the last number and back a little (seconds, turn). */
const SWING = [[0, -1.082], [0.96, -0.116], [1.33, -0.189], [2.08, 1.409], [2.33, 1.221], [2.75, 1.34], [3.13, 1.315]] as const;
export const SWUNG = 3.13;
/** Where 100 is, and from when on the swing goes past it. */
const FULL = 1.04;
export const PAST = 1.86;
/** When the words are lit: from, to (seconds into the swing). */
const LIT = [2.4, 2.95] as const;

const ease = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
const swing = (s: number) => {
  const i = Math.max(1, SWING.findIndex(([at]) => at >= s));
  if (s >= SWUNG) return SWING.at(-1)![1];
  const [[a, x], [b, y]] = [SWING[i - 1]!, SWING[i]!];
  return x + (y - x) * ease((s - a) / (b - a));
};

/** Where a finger rests on the glass: -1 his or her left side, 1 the right one; `t` moves it up and down a little. */
export function contact(side: -1 | 1, t: number) {
  const up = 0.127 * Math.sin(t * 3.181) - 0.078;
  const front = 0.267;
  return new T.Vector3(side * Math.sqrt(1 - front * front - up * up), up, front).multiplyScalar(GLOBE.r).add(new T.Vector3(...GLOBE.at));
}

type Thread = { points: T.Vector3[]; wide: number; tint: number; seed: number };
/** A thread as a ribbon: every point twice, with the way it goes; the browser turns it to the camera. */
function ribbons(threads: Thread[]) {
  const [position, way, edge, about, index] = [[], [], [], [], []] as number[][] as [number[], number[], number[], number[], number[]];
  for (const { points, wide, tint, seed } of threads) {
    const from = position.length / 3;
    points.forEach((p, i) => {
      const d = (points[i + 1] ?? p).clone().sub(points[i - 1] ?? p).normalize();
      for (const side of [-1, 1]) {
        position.push(p.x, p.y, p.z);
        way.push(d.x, d.y, d.z);
        edge.push(side, wide * (1.05 - (0.4 * i) / points.length));
        about.push(tint, seed);
      }
      if (i) {
        const k = from + i * 2;
        index.push(k - 2, k - 1, k, k - 1, k + 1, k);
      }
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('way', new T.Float32BufferAttribute(way, 3));
  g.setAttribute('edge', new T.Float32BufferAttribute(edge, 2));
  g.setAttribute('about', new T.Float32BufferAttribute(about, 2));
  g.setIndex(index);
  return g;
}

/** The same lightning every visit. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
/** A broken line between two points, halved `deep` times. */
function bolt(from: T.Vector3, to: T.Vector3, deep: number, roll: () => number) {
  let points = [from, to];
  for (let i = 0; i < deep; i++) {
    const next: T.Vector3[] = [];
    for (let k = 0; k < points.length - 1; k++) {
      const [a, b] = [points[k]!, points[k + 1]!];
      const off = a.distanceTo(b) * 0.204;
      next.push(a, a.clone().add(b).multiplyScalar(0.5).add(new T.Vector3(roll() * 2 - 1, roll() * 2 - 1, roll() * 2 - 1).multiplyScalar(off)));
    }
    points = [...next, points.at(-1)!];
  }
  return points;
}

const THREADS = /* glsl */ `
attribute vec3 way;
attribute vec2 edge;
attribute vec2 about;
uniform float time;
uniform float size;
uniform vec3 goal;
uniform float bound;
varying float vEdge;
varying float vAlong;
varying float vTint;
varying float vSeed;
void main() {
  vEdge = edge.x;
  vTint = about.x;
  vSeed = about.y;
  vec3 p = position;
  vec3 d = way;
  vAlong = length(p) / size;
  // The arcs run to the fingertip, wherever it is: along x they were drawn.
  if (bound > 0.5) {
    vAlong = p.x / size;
    vec3 x = normalize(goal);
    vec3 y = normalize(cross(vec3(0.1, 0.2, 1.0), x));
    mat3 turn = mat3(x, y, cross(x, y));
    p = turn * p;
    d = turn * d;
  }
  // Never still; the middle and the glass hold their ends.
  float free = sin(3.14159 * clamp(vAlong, 0.0, 1.0));
  float beat = floor(time * 9.0 + about.y * 7.0);
  vec3 wild = fract(sin(vec3(beat + about.y, beat * 1.7 + about.y * 3.1, beat * 2.3 + about.y * 5.7)) * 43758.5) - 0.5;
  p += free * free * size * (0.045 * sin(vec3(p.z * 31.0 + time * 3.1, p.x * 23.0 + time * 2.3 + about.y, p.y * 29.0 - time * 2.7)) + 0.05 * wild);
  vec4 at = modelViewMatrix * vec4(p, 1.0);
  vec3 along = normalize((modelViewMatrix * vec4(d, 0.0)).xyz);
  vec3 across = normalize(cross(along, normalize(at.xyz)));
  // As thin as it is, never thinner than the screen can show.
  float wide = max(edge.y, 0.0022 * -at.z);
  at.xyz += across * edge.x * wide * 3.2;
  gl_Position = projectionMatrix * at;
}`;
const SPARKS = /* glsl */ `
uniform float time;
uniform float power;
uniform float reach;
uniform vec3 left;
uniform vec3 right;
uniform vec3 own;
varying float vEdge;
varying float vAlong;
varying float vTint;
varying float vSeed;
void main() {
  if (vAlong > reach) discard;
  float e = 1.0 - abs(vEdge);
  float heart = smoothstep(0.62, 0.95, e);
  float air = e * e * e * 0.55;
  vec3 tint = vTint < 0.5 ? own : vTint < 1.5 ? left : right;
  float beat = 0.72 + 0.28 * sin(time * 17.0 + vSeed * 13.0) * sin(time * 7.3 + vSeed * 5.0);
  vec3 c = tint * air + mix(tint, vec3(1.0), 0.62) * heart;
  gl_FragColor = vec4(c * power * beat * (1.15 - 0.45 * vAlong), 1.0);
}`;

export class Globe {
  readonly group = new T.Group();
  /** How far the arcs reach from the core to the fingertips (0 to 1). */
  reach = 0;
  /** Where the two fingertips are, in the world. */
  readonly tips = { left: contact(-1, 0.5), right: contact(1, 0.5) };
  /** Seconds into the needle's swing; null: at rest. */
  swung: number | null = null;
  /** Two friends fill the meter themselves (0 to 1); null: it swings by itself. */
  level: number | null = null;
  private time = { value: 0 };
  private threads: T.ShaderMaterial[] = [];
  private lights: Record<'heart' | 'left' | 'right', T.Sprite>;
  private needle: T.Mesh;
  private words: T.Mesh;

  constructor([left, right]: readonly [T.Color, T.Color], message: string, dir: 'rtl' | 'ltr', soft: HTMLCanvasElement) {
    const { r } = GLOBE;
    const own = new T.Color(0.62, 0.42, 1);
    const sphere = new T.Group();
    sphere.position.set(...GLOBE.at);
    this.group.add(sphere);
    const material = (goal: T.Vector3 | null, power: number) => {
      const m = new T.ShaderMaterial({
        vertexShader: THREADS,
        fragmentShader: SPARKS,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        uniforms: {
          time: this.time, size: { value: r }, goal: { value: goal ?? new T.Vector3(1, 0, 0) }, bound: { value: goal ? 1 : 0 },
          power: { value: power }, reach: { value: 1.2 }, left: { value: left }, right: { value: right }, own: { value: own },
        },
      });
      this.threads.push(m);
      return m;
    };
    const add = (threads: Thread[], m: T.ShaderMaterial) => {
      const o = new T.Mesh(ribbons(threads), m);
      o.frustumCulled = false;
      o.renderOrder = 3;
      // Light, not a thing to walk round.
      o.userData.air = true;
      sphere.add(o);
    };
    // The corona: thirty threads from the core to the glass, each with two branches.
    const roll = dice(166);
    const corona: Thread[] = [];
    const away = (d: T.Vector3, by: number) => d.clone().add(new T.Vector3(roll() - 0.5, roll() - 0.5, roll() - 0.5).multiplyScalar(by * 2)).normalize();
    for (let i = 0; i < 30; i++) {
      const a = (Math.PI * 2 * (i + 0.063)) / 30;
      const d = new T.Vector3(Math.cos(a), Math.sin(a), roll() * 2 - 1).normalize();
      const tint = i % 4 ? (d.x < 0 ? 1 : 2) : 0;
      const points = bolt(d.clone().multiplyScalar(0.07), d.clone().multiplyScalar(r * 0.975), 4, roll);
      corona.push({ points, wide: i % 3 ? 0.0021 : 0.0034, tint, seed: i });
      for (const k of [6, 11]) corona.push({ points: bolt(points[k]!, away(d, 0.38).multiplyScalar(r * 0.96), 3, roll), wide: 0.0014, tint, seed: i + k * 40 });
    }
    add(corona, material(null, 0.6));
    // The two arcs, each drawn along x and turned to its fingertip.
    for (const [k, tip] of [this.tips.left, this.tips.right].entries()) {
      const arc: Thread[] = [];
      for (let i = 0; i < 4; i++) {
        const points = bolt(new T.Vector3(0.05, 0, 0), new T.Vector3(r * 0.985, 0, 0), 5, roll);
        arc.push({ points, wide: i ? 0.0042 : 0.0092, tint: k + 1, seed: 90 + i + k * 9 });
        for (const n of [9, 18]) arc.push({ points: bolt(points[n]!, new T.Vector3(r * 0.97, (roll() - 0.5) * 0.3, (roll() - 0.5) * 0.3), 4, roll), wide: 0.0019, tint: k + 1, seed: 120 + i * 3 + n });
      }
      const m = material(tip.clone().sub(sphere.position), 1.1);
      m.uniforms.reach!.value = 0;
      add(arc, m);
    }
    // Soft light round the core and each fingertip.
    const map = new T.CanvasTexture(soft);
    const light = (color: T.Color, size: number) => {
      const o = new T.Sprite(new T.SpriteMaterial({ alphaMap: map, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      o.scale.setScalar(size);
      o.renderOrder = 4;
      sphere.add(o);
      return o;
    };
    this.lights = { heart: light(new T.Color(0.86, 0.72, 1), 0.62), left: light(left.clone().lerp(new T.Color(1, 1, 1), 0.35), 0.24), right: light(right.clone().lerp(new T.Color(1, 1, 1), 0.35), 0.24) };
    // The glass: clear in the middle, the two lights and the lamps on its rim.
    const glass = new T.Mesh(
      new T.SphereGeometry(r, 64, 40),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { left: { value: left }, right: { value: right }, own: { value: own } },
        vertexShader: 'varying vec3 vN;\nvarying vec3 vE;\nvarying vec3 vP;\nvoid main() {\n  vec4 at = modelMatrix * vec4(position, 1.0);\n  vP = position;\n  vN = normalize(mat3(modelMatrix) * normal);\n  vE = normalize(cameraPosition - at.xyz);\n  gl_Position = projectionMatrix * viewMatrix * at;\n}',
        fragmentShader: /* glsl */ `
          uniform vec3 left; uniform vec3 right; uniform vec3 own;
          varying vec3 vN; varying vec3 vE; varying vec3 vP;
          float lamp(vec3 r, vec3 at, float tight) { return pow(max(dot(r, normalize(at)), 0.0), tight); }
          void main() {
            vec3 n = normalize(vN);
            float rim = 1.0 - max(dot(n, normalize(vE)), 0.0);
            vec3 r = reflect(-normalize(vE), n);
            vec3 c = own * (0.02 + 0.5 * pow(rim, 5.0));
            // The lit walls to each side, and the bright coils, bent over the glass.
            float ribs = 0.55 + 0.45 * step(0.35, fract(atan(r.z, abs(r.x)) * 9.0));
            c += (left * smoothstep(0.35, 1.0, -r.x) + right * smoothstep(0.35, 1.0, r.x)) * pow(rim, 1.5) * ribs * 0.75;
            c += vec3(1.0, 0.94, 0.9) * (0.7 * lamp(r, vec3(-0.25, 0.8, 0.75), 180.0) + 0.3 * lamp(r, vec3(0.3, 0.9, 0.5), 60.0));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    );
    glass.renderOrder = 5;
    sphere.add(glass);

    // The meter: its numbers, the needle, and under them the sender's words.
    const plate = (c: HTMLCanvasElement, w: number, h: number, y: number) => {
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 8;
      const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
      o.position.set(0, y, 0.6145);
      this.group.add(o);
      return o;
    };
    const numbers = document.createElement('canvas');
    numbers.width = 1024;
    numbers.height = 512;
    const g = numbers.getContext('2d')!;
    for (let i = 0; i <= 4; i++) {
      const a = -1.04 + 0.52 * i;
      writeBlock(g, String(i * 25), 512 + (0.294 * Math.sin(a) * 1024) / 0.8, 256 - ((0.294 * Math.cos(a) - 0.2) * 1024) / 0.8, 130, 90, 50, FONT, '#ffe9c4');
    }
    plate(numbers, 0.8, 0.4, 0.558);
    const c = document.createElement('canvas');
    c.width = 1536;
    c.height = 210;
    const w = c.getContext('2d')!;
    w.direction = dir;
    w.shadowColor = '#ffcf8f';
    w.shadowBlur = 16;
    writeBlock(w, message, 768, 110, 1440, 200, 100, FONT, '#ffeccb');
    this.words = plate(c, 0.76, 0.104, 0.3425);
    const hand = new T.Shape([new T.Vector2(-0.013, 0), new T.Vector2(0.013, 0), new T.Vector2(0.0022, NEEDLE.long), new T.Vector2(-0.0022, NEEDLE.long)]);
    this.needle = new T.Mesh(new T.ShapeGeometry(hand), new T.MeshBasicMaterial({ color: right.clone().lerp(new T.Color(1, 1, 1), 0.4), toneMapped: false, side: T.DoubleSide }));
    this.needle.position.set(...NEEDLE.at);
    this.group.add(this.needle);
  }

  /** One moment. */
  play(t: number) {
    this.time.value = t;
    const [corona, ...arcs] = this.threads;
    corona!.uniforms.power!.value = 0.62 - 0.17 * this.reach;
    const middle = new T.Vector3(...GLOBE.at);
    arcs.forEach((m, i) => {
      m.uniforms.reach!.value = this.reach * 1.02;
      (m.uniforms.goal!.value as T.Vector3).copy(i ? this.tips.right : this.tips.left).sub(middle);
    });
    const beat = 1 + 0.08 * Math.sin(t * 11) * Math.sin(t * 3.7);
    this.lights.heart.scale.setScalar((0.5 + 0.2 * this.reach) * beat);
    for (const side of ['left', 'right'] as const) {
      const o = this.lights[side];
      o.position.copy(this.tips[side]).sub(middle);
      const w = ease((this.reach - 0.8) / 0.2);
      o.visible = w > 0;
      o.scale.setScalar(0.27 * w * beat);
    }
    // Filled by hand it trembles on its way up, and stops where they let go.
    const filled = this.level === null ? null : NEEDLE.rest + (FULL - NEEDLE.rest) * this.level + 0.022 * this.level * Math.sin(t * 31) * Math.sin(t * 7.3);
    this.needle.rotation.z = -(this.swung !== null ? swing(this.swung) : (filled ?? NEEDLE.rest));
    const lit = this.swung === null ? 0 : ease((this.swung - LIT[0]) / (LIT[1] - LIT[0]));
    this.words.visible = lit > 0;
    (this.words.material as T.MeshBasicMaterial).opacity = lit;
  }
}
