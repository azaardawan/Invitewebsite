/**
 * From one room into the next without a cut (owner, 2026-12-26). A doorway stands at the end of every room's way on. While
 * they walk towards it the next room is built behind it; its doors slide open, the next room is really seen through them,
 * they walk in, and the doors close behind them. The two rooms need not fit into each other: through the opening the next
 * room is drawn in its own place, and only there.
 */
import * as T from 'three';
import type { Point, WalkPlan } from './roam';

/** A place on the floor, and which way it is walked through (`turn`: 0 is towards +z). */
export type Seam = { at: Point; y?: number; turn: number };
/** One side of the doorway: how far its wall reaches to each side of the middle, and how high. */
type Side = readonly [half: number, high: number];
type Plan = {
  out: Seam;
  into: Seam;
  /** Where they stop in the next room (its own `start`, unless there is a better place). */
  to?: Point;
  /** From how near the doors open. */
  near?: number;
  /** The wall round the opening, before it and behind it. */
  before: Side;
  after: Side;
  /** The wall, the frame, the doors, and their inlay. */
  look: readonly [wall: string, frame: string, door: string, inlay: string];
};

const { PI } = Math;
/** The opening, and how thick the wall round it is. */
export const DOOR = { half: 0.88, high: 2.2, deep: 0.13, /** The view stops this far before it until they are through. */ stop: 0.15 };

/** How each room (1 to 13) goes on into the next. */
export const JOINS: Record<number, Plan> = {
  1: { out: { at: [0.999, -9.806], y: 0.972, turn: PI - 0.55 }, into: { at: [5.75, 0], turn: -PI / 2 }, before: [2.3, 4.4], after: [1.06, 2.56], look: ['#b4532c', '#c98f45', '#4a1520', '#e2b566'] },
  2: { out: { at: [-8.2, -1.22], turn: -PI + 0.62 }, into: { at: [4.5, 0], turn: -PI / 2 }, before: [1.2, 2.6], after: [1.24, 2.86], look: ['#2c0f18', '#a9793c', '#164234', '#d8b267'] },
  3: { out: { at: [-8.143, 1.974], y: -1.7, turn: 0.432 }, into: { at: [-11.6, 2], turn: PI / 2 }, near: 1.9, before: [1.25, 3], after: [1.6, 2.8], look: ['#123a2b', '#a9793c', '#2a1c16', '#e08a52'] },
  4: { out: { at: [15.55, 1.96], turn: PI / 2 }, into: { at: [0, 10.2], turn: PI }, before: [1.55, 2.85], after: [1.54, 2.95], look: ['#241815', '#b8703f', '#1d2c50', '#e3b45f'] },
  5: { out: { at: [0, -13.4], turn: PI }, into: { at: [0, 8.4], turn: PI }, before: [1.62, 3.1], after: [1.34, 2.65], look: ['#101631', '#6f8fb0', '#0c1020', '#8fd5e6'] },
  6: { out: { at: [0, -10.2], turn: PI }, into: { at: [0, 8.6], turn: PI }, before: [1.36, 3.1], after: [1.34, 2.65], look: ['#0b0a12', '#8a6a4a', '#1a1230', '#b99be8'] },
  7: { out: { at: [0, -11.2], turn: PI }, into: { at: [0, 8.1], turn: PI }, before: [1.43, 3.3], after: [1.34, 2.75], look: ['#2a1a30', '#c9a57d', '#4a0f12', '#e3b45f'] },
  8: { out: { at: [0, -5.98], y: 3.85, turn: PI }, into: { at: [0, 7.62], turn: PI }, before: [1.1, 2.42], after: [1.16, 2.66], look: ['#6b3f1e', '#c08a3e', '#0d3a37', '#e3b45f'] },
  9: { out: { at: [11, 1.27], turn: PI / 2 }, into: { at: [0, 7.9], turn: PI }, before: [1.36, 3.3], after: [1.24, 2.3], look: ['#0c1433', '#9c7a45', '#0a1536', '#e9d9a8'] },
  10: { out: { at: [0, -10.5], turn: PI }, into: { at: [0, 6.8], turn: PI }, before: [1.2, 2.6], after: [1.2, 2.6], to: [0, 4.4], look: ['#5b3a3c', '#a86f52', '#2a1838', '#d9a3c0'] },
  11: { out: { at: [0, -8.5], turn: PI }, into: { at: [0, 5.05], turn: PI }, before: [1.5, 2.9], after: [1.26, 2.72], to: [0, 3.1], look: ['#3a2030', '#a8763a', '#1d2a1c', '#e3b45f'] },
  12: { out: { at: [0, -8], turn: PI }, into: { at: [0.05, 4.4], turn: PI }, before: [1.4, 3], after: [1.32, 2.95], to: [0.05, 2.75], look: ['#4a0c10', '#b98240', '#7fb0a8', '#f1d9a6'] },
  13: { out: { at: [0, -6.35], turn: PI }, into: { at: [0, -5.45], turn: 0 }, before: [1.16, 2.56], after: [1.16, 2.56], to: [0, -3.4], look: ['#8a4526', '#c98f45', '#14204a', '#f1d9a6'] },
};

export const frameOf = ({ at, y = 0, turn }: Seam) => new T.Matrix4().makeRotationY(turn).setPosition(at[0], y, at[1]);
/** From one room's own place into the next one's. */
export function across(n: number, y = JOINS[n]!.out.y ?? 0) {
  const { out, into } = JOINS[n]!;
  return frameOf(into).multiply(frameOf({ ...out, y }).invert());
}
const ahead = ({ at, turn }: Seam, by: number): Point => [at[0] + Math.sin(turn) * by, at[1] + Math.cos(turn) * by];
/** The room's own plan, its way on led through the doorway. */
export function onward(plan: WalkPlan, n: number): WalkPlan {
  const join = JOINS[n];
  if (!join || !plan.beyond) return plan;
  const { way, half } = plan.beyond;
  return { ...plan, beyond: { way: [...way, ahead(join.out, -0.35), ahead(join.out, 0.9)], half } };
}
/** The way through: straight at the opening, and out of it. */
export const through = (n: number): Point[] => [ahead(JOINS[n]!.out, -0.3), ahead(JOINS[n]!.out, 0.8)];
/** Where they come to in the room after room `n`. */
export const arrival = (n: number, plan: WalkPlan): Point => JOINS[n]!.to ?? plan.start;
/** How far to the side of its middle. */
export const aside = ({ at, turn }: Seam, x: number, z: number) => (x - at[0]) * Math.cos(turn) - (z - at[1]) * Math.sin(turn);
/** How far past the doorway a point is (metres; before it: less than 0). */
export const past = ({ at, turn }: Seam, x: number, z: number) => (x - at[0]) * Math.sin(turn) + (z - at[1]) * Math.cos(turn);

/** One leaf, as wide and high as half the opening: panels, a brass line round each, half a star where the two meet. */
function drawn(door: string, inlay: string, s: -1 | 1) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [256, 640];
  const g = c.getContext('2d')!;
  g.fillStyle = door;
  g.fillRect(0, 0, 256, 640);
  // Lit from above, a little darker at its foot and its hinge side.
  for (const [x1, y1, a, b] of [[0, 640, 'rgba(255,235,200,.2)', 'rgba(0,0,0,.42)'], [256, 0, s < 0 ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,0)', s < 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.3)']] as const) {
    const shade = g.createLinearGradient(0, 0, x1, y1);
    shade.addColorStop(0, a);
    shade.addColorStop(1, b);
    g.fillStyle = shade;
    g.fillRect(0, 0, 256, 640);
  }
  const box = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 9;
    g.strokeRect(x, y, w, h);
    g.strokeStyle = inlay;
    g.lineWidth = 3.5;
    g.strokeRect(x, y, w, h);
  };
  box(34, 30, 188, 150);
  box(34, 452, 188, 156);
  box(34, 208, 188, 216);
  // The star, its other half on the other leaf.
  const x = s < 0 ? 256 : 0;
  g.fillStyle = door;
  g.beginPath();
  g.arc(x, 316, 92, 0, 7);
  g.fill();
  g.strokeStyle = inlay;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, 316, 84, 0, 7);
  g.stroke();
  g.fillStyle = inlay;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const [r, a] = [i % 2 ? 20 : 66, (i * PI) / 4];
    g.lineTo(x + r * Math.sin(a), 316 - r * Math.cos(a));
  }
  g.fill();
  g.fillRect(s < 0 ? 251 : 0, 0, 5, 640);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** A box whose faces are lit as if from above and before: the rooms' own light is in their colours, so is this. */
function block(color: string, w: number, h: number, d: number, x: number, y: number, z: number, shine = 1) {
  const g = new T.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const { position: at, normal } = g.attributes as { position: T.BufferAttribute; normal: T.BufferAttribute };
  const shades = new Float32Array(at.count * 3);
  const base = new T.Color(color);
  for (let i = 0; i < at.count; i++) {
    const up = T.MathUtils.clamp(at.getY(i) / 2.6, 0, 1.2);
    const lit = shine * (Math.abs(normal.getZ(i)) > 0.5 ? 0.62 + 0.46 * up : normal.getY(i) > 0.5 ? 1.15 : normal.getY(i) < -0.5 ? 0.5 : 0.42 + 0.3 * up);
    shades.set([base.r * lit, base.g * lit, base.b * lit], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(shades, 3));
  return g;
}

/** The view stays this side of a doorway until they walk through it. */
export const barred = (n: number, x: number, z: number) => {
  const { out } = JOINS[n]!;
  return past(out, x, z) > -DOOR.stop && Math.hypot(x - out.at[0], z - out.at[1]) < 2.2;
};
/**
 * Where the view may not be (true), may be (false), or as the room itself says (null), once they came through doorway `n`.
 * `sees`: whether the room they left allows a place of this room; `shut`: the doors are closed behind them.
 */
export function passage(n: number, lane: number, shut: () => boolean, sees: (x: number, z: number) => boolean) {
  const { into } = JOINS[n]!;
  return (x: number, z: number) => {
    if (JOINS[n + 1] && barred(n + 1, x, z)) return true;
    const gone = past(into, x, z);
    // Back over the threshold while the doors are open. (The strip before it, which the room they left kept closed, is open now.)
    if (gone < 0.3) return shut() ? true : gone < -DOOR.stop - 0.01 ? !sees(x, z) : false;
    return gone < lane && Math.hypot(x - into.at[0], z - into.at[1]) ** 2 - gone ** 2 < 0.5 ? false : null;
  };
}
/** How near the camera may come to a doorway and still see its whole opening, whichever way it is turned. */
export function unseen({ fov, near, aspect }: { fov: number; near: number; aspect: number }) {
  const tall = Math.tan((fov * Math.PI) / 360);
  return 1.05 * near * Math.hypot(1, tall, tall * aspect);
}

export class Doorway {
  /** In the current room's place; +z is the way they walk. */
  readonly group = new T.Group();
  private leaves: T.Mesh[];
  private quad: T.Mesh;
  private cutter = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  private air = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false });
  private other = new T.PerspectiveCamera();
  /** 0 closed, 1 open. */
  wide = 0;

  constructor(n: number) {
    const { before, after, look: [wall, frame, door, inlay] } = JOINS[n]!;
    const { half, high, deep } = DOOR;
    const paint = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const add = (g: T.BufferGeometry) => this.group.add(new T.Mesh(g, paint));
    for (const [[w, h], s] of [[before, -1], [after, 1]] as const) {
      const z = (s * deep) / 2;
      const d = deep;
      for (const side of [-1, 1]) add(block(wall, w - half, h, d, side * (half + (w - half) / 2), h / 2, z));
      if (h > high) add(block(wall, 2 * half, h - high, d, 0, high + (h - high) / 2, z));
      // The frame stands out a little, a bright line at its inner edge.
      const t = Math.min(0.13, w - half);
      for (const side of [-1, 1]) add(block(frame, t, high + t, 0.05, side * (half + t / 2), (high + t) / 2, s * (deep + 0.02), 0.95));
      add(block(frame, 2 * half, t, 0.05, 0, high + t / 2, s * (deep + 0.02), 1.05));
      for (const side of [-1, 1]) add(block(inlay, 0.022, high, 0.02, side * (half + 0.011), high / 2, s * (deep + 0.05), 1.15));
      add(block(inlay, 2 * half + 0.044, 0.022, 0.02, 0, high + 0.011, s * (deep + 0.05), 1.15));
    }
    // The threshold, over whatever the two floors do there.
    add(block(frame, 2 * half, 0.03, 2 * deep + 0.1, 0, 0, 0, 0.62));
    this.leaves = ([-1, 1] as const).map((s) => {
      const g = new T.BoxGeometry(half, high, 0.045);
      // From its hinge side: closed it reaches the middle.
      g.translate((-s * half) / 2, high / 2, 0);
      const face = new T.MeshBasicMaterial({ map: drawn(door, inlay, s), toneMapped: false });
      const back = new T.MeshBasicMaterial({ map: drawn(door, inlay, -s as -1 | 1), toneMapped: false });
      const edge = new T.MeshBasicMaterial({ color: inlay, toneMapped: false });
      // Seen from before, right is left: the picture of each face has its star at the middle.
      const leaf = new T.Mesh(g, [edge, edge, edge, edge, face, back]);
      leaf.position.x = s * half;
      this.group.add(leaf);
      return leaf;
    });
    this.group.matrixAutoUpdate = false;
    this.group.userData.air = true;
    this.quad = new T.Mesh(new T.PlaneGeometry(2 * half, high), this.cutter);
    this.quad.matrixAutoUpdate = false;
    this.other.matrixAutoUpdate = this.other.matrixWorldAutoUpdate = false;
  }

  /** Where it stands now. */
  put(seam: T.Matrix4) {
    this.group.matrix.copy(seam);
    this.group.matrixWorldNeedsUpdate = true;
  }
  swing(wide: number) {
    this.wide = wide;
    // They fold into the wall.
    for (const leaf of this.leaves) leaf.scale.x = 1 - 0.955 * wide;
  }

  /**
   * What is on the other side: marks the opening where it is really seen, empties it, and has `draw` draw there with a camera
   * that sees nothing before the doorway. `to`: from the current room's place into the other's.
   */
  open(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, to: T.Matrix4, ground: T.Color, draw: (camera: T.Camera) => void) {
    const { quad, cutter, air } = this;
    const gl = renderer.getContext();
    const { stencil } = renderer.state.buffers;
    quad.matrix.copy(this.group.matrix).multiply(new T.Matrix4().makeTranslation(0, DOOR.high / 2, 0));
    const alone = new T.Scene();
    alone.add(quad);
    const { autoClear } = renderer;
    renderer.autoClear = false;
    renderer.clearStencil();
    stencil.setTest(true);
    stencil.setMask(0xff);
    stencil.setFunc(gl.ALWAYS, 1, 0xff);
    stencil.setOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    stencil.setLocked(true);
    quad.material = cutter;
    cutter.depthWrite = false;
    renderer.render(alone, camera);
    stencil.setLocked(false);
    stencil.setFunc(gl.EQUAL, 1, 0xff);
    stencil.setOp(gl.KEEP, gl.KEEP, gl.KEEP);
    stencil.setLocked(true);
    // Emptied: the other room's air, as far away as can be.
    quad.material = air;
    air.color.copy(ground);
    air.depthFunc = T.AlwaysDepth;
    gl.depthRange(1, 1);
    renderer.render(alone, camera);
    gl.depthRange(0, 1);
    draw(this.beyond(camera, to));
    stencil.setLocked(false);
    stencil.setTest(false);
    renderer.autoClear = autoClear;
  }
  /** The camera as it stands to the other room; nothing nearer than the doorway is drawn. */
  beyond(camera: T.PerspectiveCamera, to: T.Matrix4, cut = true) {
    const { other } = this;
    camera.updateMatrixWorld();
    other.projectionMatrix.copy(camera.projectionMatrix);
    other.matrixWorld.multiplyMatrices(to, camera.matrixWorld);
    other.matrixWorldInverse.copy(other.matrixWorld).invert();
    if (cut) {
      const seam = new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(0, 0, 1), new T.Vector3()).applyMatrix4(this.group.matrix);
      const eye = new T.Vector3().setFromMatrixPosition(camera.matrixWorld);
      const far = seam.distanceToPoint(eye);
      if (far > 0) seam.negate();
      // Down to the last centimetre: a room's own outer wall may stand right before its doorway.
      if (Math.abs(far) > 0.01) {
        seam.constant += 0.004;
        seam.applyMatrix4(camera.matrixWorldInverse);
        const p = other.projectionMatrix;
        const e = p.elements;
        const clip = new T.Vector4(seam.normal.x, seam.normal.y, seam.normal.z, seam.constant);
        const q = new T.Vector4((Math.sign(clip.x) + e[8]!) / e[0]!, (Math.sign(clip.y) + e[9]!) / e[5]!, -1, (1 + e[10]!) / e[14]!);
        clip.multiplyScalar(2 / clip.dot(q));
        [e[2], e[6], e[10], e[14]] = [clip.x, clip.y, clip.z + 1, clip.w];
      }
    }
    other.projectionMatrixInverse.copy(other.projectionMatrix).invert();
    return other;
  }

  dispose() {
    this.group.removeFromParent();
    for (const o of this.group.children as T.Mesh[]) {
      o.geometry.dispose();
      for (const m of [o.material].flat() as T.MeshBasicMaterial[]) {
        m.map?.dispose();
        m.dispose();
      }
    }
    this.quad.geometry.dispose();
    this.cutter.dispose();
    this.air.dispose();
  }
}
