/**
 * The Christmas edition's garden (room 11; owner's «Christmas edition», 2026-12-28): two trees with garlands, baubles and a
 * star, a present with each of the two names beside the path. After the owner's own (`christmas.js`), grown to this garden's
 * finish: boughs with their own shadow, a stone foot in the stream for each tree. No lamps of their own: light on phones.
 */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SERIF, writeFitted } from './pixels';

const { PI, sin, cos } = Math;
const TURN = 2 * PI;
/** Where they stand (the left one; the other mirrored), between the lanterns; the presents with the names, beside the path. */
export const TREES = { x: 1.6, z: -0.86, y: 0.06, size: 0.86, star: 2.4 } as const;
export const PRESENTS = { x: 1.14, z: 1.88, y: 0.06 } as const;
const TIERS = 8;
const COLORS = { trunk: '#4a2d1c', gold: '#f2a62c', red: '#c01a33', wine: '#8d1c2d', cream: '#f5dcb2', stone: '#2b2733' };

type Vec = readonly [number, number, number];
/** The garlands' small lamps, from the lowest up; the baubles between them. */
type Hung = { lamps: Vec[]; red: Vec[]; gold: Vec[]; garlands: T.BufferGeometry[] };

const tint = (g: T.BufferGeometry, color: string) => {
  const c = new T.Color(color);
  const n = g.getAttribute('position').count;
  g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]!), 3));
  return g;
};
const placed = (g: T.BufferGeometry, x: number, y: number, z: number, s: number | Vec = 1) => {
  if (typeof s === 'number') g.scale(s, s, s);
  else g.scale(...s);
  return g.translate(x, y, z);
};
/** One material for everything of a kind, one draw for each. */
const joined = (list: T.BufferGeometry[]) => {
  const g = mergeGeometries(list.map((one) => (one.index ? one.toNonIndexed() : one)).map((one) => (one.deleteAttribute('uv'), one)))!;
  for (const one of list) one.dispose();
  return g;
};

/** A bough tier: a skirt of pointed branches, dark under the tier above and at its folds, light at its tips. */
function bough(j: number) {
  const n = 96;
  const rings = 6;
  const y = 0.38 + j * 0.231;
  const r = 0.545 - j * 0.059;
  const [at, color, index]: [number[], number[], number[]] = [[], [], []];
  const [dark, light, tipped] = [new T.Color('#02130d'), new T.Color('#06402a'), new T.Color('#1c7446')];
  const c = new T.Color();
  for (let k = 0; k <= rings; k++)
    for (let i = 0; i < n; i++) {
      const a = (i * TURN) / n;
      const q = k / rings;
      const tip = Math.pow(0.5 + 0.5 * cos(16 * a + j * 1.7), 2);
      const fine = 0.018 * sin(i * 12.9 + j * 4.1 + k * 7.3) * (1 - q);
      const rad = r * (1 - q * 0.97) * (0.86 + 0.16 * tip) * (1 - 0.23 * sin(q * PI)) + fine;
      at.push(rad * sin(a), y + q * (0.58 - j * 0.032) - 0.085 * tip * (1 - q), rad * cos(a));
      c.copy(dark).lerp(light, (0.25 + 0.75 * tip) * (1 - 0.8 * q)).lerp(tipped, k ? 0 : 0.75 * tip);
      color.push(c.r, c.g, c.b);
      if (k < rings) {
        const [b, d] = [k * n + i, k * n + ((i + 1) % n)];
        index.push(b, d, b + n, d, d + n, b + n);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((at.length / 3) * 2), 2));
  return g;
}

function hung(): Hung {
  const h: Hung = { lamps: [], red: [], gold: [], garlands: [] };
  for (let j = 0; j < TIERS; j++) {
    const y = 0.38 + j * 0.231;
    const r = (0.545 - j * 0.059) * 0.93;
    const line: T.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i * TURN) / 64;
      const [x, up, z] = [r * sin(a), y + 0.015 + 0.039 * sin(5 * a + j), r * cos(a)];
      line.push(new T.Vector3(x, up, z));
      if (i % 4 === 0) h.lamps.push([x, up, z]);
      if (i % 8 === 2 && j < 7) h[(j + Math.floor(i / 8)) % 2 ? 'gold' : 'red'].push([x, up - 0.045, z]);
    }
    h.garlands.push(new T.TubeGeometry(new T.CatmullRomCurve3(line, true), 72, 0.0055, 4, true));
  }
  return h;
}

/** A wrapped box with its ribbon and bow, standing at a place. */
function present(x: number, z: number, w: number, h: number, paper: string): { paper: T.BufferGeometry[]; gold: T.BufferGeometry[] } {
  const box = (W: number, H: number, D: number, y: number) => new T.BoxGeometry(W, H, D).translate(x, y, z);
  const gold: T.BufferGeometry[] = [box(w * 0.15, h + 0.02, w * 0.81 + 0.024, h / 2 + 0.002), box(w + 0.024, h + 0.021, w * 0.14, h / 2 + 0.003)];
  for (const s of [-1, 1]) {
    const loop = new T.TorusGeometry(w * 0.106, 0.012, 6, 18);
    loop.scale(1.37, 0.62, 1).rotateZ(s * 0.5);
    gold.push(loop.translate(x + s * w * 0.107, h + 0.047, z));
  }
  return { paper: [tint(box(w, h, w * 0.81, h / 2), paper), tint(box(w + 0.02, 0.048, w * 0.81 + 0.02, h - 0.018), paper)], gold };
}

/** The card on a present: the name, as long as it is, in the museum's serif. */
function card(name: string) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [640, 200];
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff0c9';
  g.fillRect(0, 0, 640, 200);
  g.strokeStyle = '#ba8131';
  g.lineWidth = 8;
  g.strokeRect(10, 10, 620, 180);
  writeFitted(g, name, 320, 104, 560, 104, SERIF, '#54101e');
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return new T.Mesh(new T.PlaneGeometry(0.39, 0.122), new T.MeshBasicMaterial({ map, toneMapped: false }));
}

/** A small lamp's glow. */
function glow() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const round = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, color] of [[0, '#ffffff'], [0.14, '#fff9d9'], [0.24, '#ffd06788'], [0.6, '#ff942122'], [1, '#ff922000']] as const) round.addColorStop(at, color);
  g.fillStyle = round;
  g.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}

export class Christmas {
  readonly group = new T.Group();
  private lights: { chain: T.Points; star: T.MeshStandardMaterial; leaves: T.MeshStandardMaterial }[] = [];
  private lamps: number;

  /** `names`: on the left and on the right present. */
  constructor(names: readonly [string, string]) {
    this.group.name = 'Christmas';
    const h = hung();
    this.lamps = h.lamps.length;
    const gold = new T.MeshStandardMaterial({ color: COLORS.gold, metalness: 0.25, roughness: 0.28 });
    const papers = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
    const shiny = new T.MeshStandardMaterial({ color: COLORS.red, metalness: 0.25, roughness: 0.26 });
    const ball = (at: Vec, j: number) => placed(new T.SphereGeometry(1, 12, 9), ...at, 0.045 - 0.0002 * j);
    const boughs = joined([...Array.from({ length: TIERS }, (_, j) => bough(j)), tint(new T.BoxGeometry(0.14, 0.6, 0.14).translate(0, 0.28, 0), COLORS.trunk)]);
    boughs.computeVertexNormals();
    const reds = joined(h.red.map(ball));
    const golds = joined([...h.gold.map(ball), ...h.garlands]);
    const outline = new T.Shape();
    for (let j = 0; j < 10; j++) outline[j ? 'lineTo' : 'moveTo']((j % 2 ? 0.083 : 0.183) * sin((TURN * j) / 10), (j % 2 ? 0.083 : 0.183) * cos((TURN * j) / 10));
    outline.closePath();
    const star = new T.ExtrudeGeometry(outline, { depth: 0.035, bevelThickness: 0.012, bevelSize: 0.013, bevelSegments: 1 }).translate(0, TREES.star, -0.017);
    const dots = [...h.lamps, [0, TREES.star, 0.06] as Vec];
    const map = glow();
    for (const s of [-1, 1] as const) {
      const tree = new T.Group();
      tree.position.set(s * TREES.x, TREES.y, TREES.z);
      tree.scale.setScalar(TREES.size);
      const leaves = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide, emissive: '#0c1c08', emissiveIntensity: 0 });
      const lit = new T.MeshStandardMaterial({ color: '#ffbc46', metalness: 0.3, roughness: 0.35 });
      const chain = new T.Points(new T.BufferGeometry().setFromPoints(dots.map((p) => new T.Vector3(...p))), new T.PointsMaterial({ size: 0.25, transparent: true, map, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      chain.frustumCulled = false;
      chain.userData.air = true;
      // At its foot, on the stone: two small presents.
      const small = [present(s * 0.2, 0.42, 0.25, 0.22, COLORS.cream), present(-s * 0.12, 0.47, 0.2, 0.17, COLORS.red)];
      const foot = tint(new T.CylinderGeometry(0.62, 0.68, 0.1, 40).translate(0, -0.045, 0), COLORS.stone);
      tree.add(new T.Mesh(boughs, leaves), new T.Mesh(reds, shiny), new T.Mesh(golds, gold), new T.Mesh(star, lit), new T.Mesh(joined([...small.flatMap((p) => p.paper), foot]), papers), new T.Mesh(joined(small.flatMap((p) => p.gold)), gold), chain);
      this.group.add(tree);
      this.lights.push({ chain, star: lit, leaves });
      // Beside the path, turned to them as they come: the one with the name.
      const named = new T.Group();
      named.position.set(s * PRESENTS.x, PRESENTS.y, PRESENTS.z);
      named.rotation.y = -s * 0.3;
      const own = present(0, 0, 0.44, 0.3, COLORS.wine);
      const name = card(names[s < 0 ? 0 : 1]);
      name.position.set(0, 0.147, 0.44 * 0.405 + 0.019);
      named.add(new T.Mesh(joined(own.paper), papers), new T.Mesh(joined(own.gold), gold), name);
      this.group.add(named);
    }
    this.light(0);
  }

  /** The lamps come on from the lowest garland up, the second tree a little after the first; then its star. */
  light(q: number) {
    this.lights.forEach(({ chain, star, leaves }, i) => {
      const u = Math.max(0, Math.min(1, (q - 0.24 * i) / 0.76));
      const top = Math.max(0, (u - 0.86) / 0.14);
      chain.geometry.setDrawRange(0, Math.floor(Math.min(1, u / 0.86) * this.lamps) + (top > 0.5 ? 1 : 0));
      star.emissive.setRGB(2.4, 1.3, 0.2).multiplyScalar(top);
      leaves.emissiveIntensity = 1.6 * u;
    });
  }
}
