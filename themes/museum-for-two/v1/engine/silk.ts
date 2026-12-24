/**
 * The silk round the marble couple (the owner's room 3): two curtains on a circular rail, drawn to the sides along it, never
 * straight through the statue. The cloth is the designer's own surface (`fabric`); its light, closed and open, is a small
 * picture with a dot for each knot of the cloth (`scripts/museum/pack.py`).
 */
import * as T from 'three';

const { sin, cos, exp, PI } = Math;
/** The rail: its middle on the floor (z), its radius and height; and the cloth's length. */
const RAIL = { z: -0.255, r: 1.481, y: 4.083 };
const [NX, NY] = [130, 30];
const [RINGS, SIDES] = [14, 6];

/** A point of a curtain (`j`: -1 left, 1 right): `u` along the rail from the front, `t` down, `f` how open. */
function fabric(j: number, u: number, t: number, f: number, out: T.Vector3) {
  const start = -0.009 + 1.377 * f + (0.22 * exp(-(((t - 0.637) / 0.256) ** 2)) - 0.122 * t * t) * f;
  // Closed, all the way round to the back.
  const end = PI + (2.152 - PI) * f;
  const a = start + (end - start) * u - 0.119 * t * (1 - u) * sin(f * PI);
  const fold = 26 * PI * u + 0.128 * sin(t * 6) * sin(10 * u) + 0.18 * sin(t * 4 + u * 3) * f;
  const r = RAIL.r + (0.059 + 0.016 * t - 0.016 * f) * sin(fold) + 0.015 * cos(fold * 2) + 0.011 * sin(39 * u + 10 * t);
  return out.set(j * r * sin(a), 4.015 - 3.899 * t + t ** 8 * (0.022 * cos(fold) + 0.031 * sin(u * 11 + 0.36)), RAIL.z + r * cos(a));
}

type Trim = { mesh: T.Mesh; at: (i: number, f: number, p: T.Vector3) => void; n: number; r: number };

export class Silk {
  readonly group = new T.Group();
  private open = { value: 0 };
  private cloths: { j: number; mesh: T.Mesh }[] = [];
  private trims: Trim[] = [];
  private rings: T.InstancedMesh;

  /** `light`: the picture of the cloth's light: closed, open, and open from inside, each left and right. */
  constructor(light: HTMLImageElement) {
    const c = document.createElement('canvas');
    [c.width, c.height] = [light.width, light.height];
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(light, 0, 0);
    const dots = g.getImageData(0, 0, c.width, c.height).data;
    const cloth = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false });
    cloth.onBeforeCompile = (s) => {
      s.uniforms.open = this.open;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 shut;\nattribute vec3 wide;\nattribute vec3 inner;\nuniform float open;\nvarying vec3 vOut;\nvarying vec3 vIn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut = mix(shut, wide, open);\nvIn = inner;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vOut;\nvarying vec3 vIn;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = pow(gl_FrontFacing ? vOut : vIn, vec3(2.2));');
    };
    const gold = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const count = (NX + 1) * (NY + 1);
    for (const j of [-1, 1]) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage));
      ['shut', 'wide', 'inner'].forEach((name, k) => {
        const colours = new Uint8Array(count * 3);
        const first = (2 * k + (j > 0 ? 1 : 0)) * (NY + 1);
        for (let x = 0; x <= NX; x++)
          for (let y = 0; y <= NY; y++) for (let q = 0; q < 3; q++) colours[(x * (NY + 1) + y) * 3 + q] = dots[((first + y) * (NX + 1) + x) * 4 + q]!;
        geometry.setAttribute(name, new T.BufferAttribute(colours, 3, true));
      });
      const order: number[] = [];
      for (let x = 0; x < NX; x++)
        for (let y = 0; y < NY; y++) {
          const i = x * (NY + 1) + y;
          const [a, b, d, e] = [i, i + 1, i + NY + 2, i + NY + 1];
          order.push(...(j < 0 ? [a, d, b, a, e, d] : [a, b, d, a, d, e]));
        }
      geometry.setIndex(order);
      const mesh = new T.Mesh(geometry, cloth);
      this.cloths.push({ j, mesh });
      for (const u of [0, 1]) this.trim(gold, NY, 0.009, (i, f, p) => fabric(j, u, i / NY, f, p));
      for (const [t, r] of [[0.005, 0.009], [0.015, 0.004], [0.971, 0.004], [0.986, 0.01]] as const) this.trim(gold, NX, r, (i, f, p) => fabric(j, i / NX, t, f, p));
    }
    this.rings = new T.InstancedMesh(new T.TorusGeometry(0.042, 0.008, 6, 16), new T.MeshBasicMaterial({ color: '#7d6636', toneMapped: false }), RINGS * 2);
    this.group.add(...this.cloths.map((q) => q.mesh), ...this.trims.map((q) => q.mesh), this.rings);
    this.group.traverse((o) => (o.frustumCulled = false));
    this.set(0);
  }

  /** A gold edge along points of the cloth. */
  private trim(gold: T.Material, n: number, r: number, at: Trim['at']) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((n + 1) * SIDES * 3), 3).setUsage(T.DynamicDrawUsage));
    const colours: number[] = [];
    const order: number[] = [];
    // Light from above, as on the room's own bronze.
    const [dark, bright] = [new T.Color('#4a3a1c'), new T.Color('#d8bd7c')];
    for (let i = 0; i <= n; i++)
      for (let k = 0; k < SIDES; k++) {
        dark.clone().lerp(bright, 0.5 + 0.5 * sin((2 * PI * k) / SIDES + 0.5)).toArray(colours, colours.length);
        if (i === n) continue;
        const [a, b] = [i * SIDES + k, i * SIDES + ((k + 1) % SIDES)];
        order.push(a, b, b + SIDES, a, b + SIDES, a + SIDES);
      }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
    geometry.setIndex(order);
    const mesh = new T.Mesh(geometry, gold);
    (mesh.material as T.Material).side = T.DoubleSide;
    this.trims.push({ mesh, at, n, r });
  }

  /** 0 closed round the statue, 1 drawn to its sides. */
  set(f: number) {
    this.open.value = f;
    const [p, q, way, out, up] = Array.from({ length: 5 }, () => new T.Vector3()) as [T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3];
    for (const { j, mesh } of this.cloths) {
      const at = mesh.geometry.getAttribute('position') as T.BufferAttribute;
      for (let x = 0; x <= NX; x++) for (let y = 0; y <= NY; y++) at.setXYZ(x * (NY + 1) + y, ...fabric(j, x / NX, y / NY, f, p).toArray());
      at.needsUpdate = true;
      mesh.geometry.computeBoundingSphere();
    }
    for (const { mesh, at, n, r } of this.trims) {
      const to = mesh.geometry.getAttribute('position') as T.BufferAttribute;
      for (let i = 0; i <= n; i++) {
        at(Math.max(0, i - 1), f, q);
        at(Math.min(n, i + 1), f, way);
        way.sub(q).normalize();
        at(i, f, p);
        out.set(p.x, 0, p.z - RAIL.z).normalize();
        up.crossVectors(way, out).normalize();
        out.crossVectors(up, way);
        for (let k = 0; k < SIDES; k++) {
          const a = (2 * PI * k) / SIDES;
          to.setXYZ(i * SIDES + k, p.x + r * (out.x * cos(a) + up.x * sin(a)), p.y + r * (out.y * cos(a) + up.y * sin(a)), p.z + r * (out.z * cos(a) + up.z * sin(a)));
        }
      }
      to.needsUpdate = true;
      mesh.geometry.computeBoundingSphere();
    }
    const m = new T.Matrix4();
    const turn = new T.Quaternion();
    this.cloths.forEach(({ j }, side) => {
      for (let i = 0; i < RINGS; i++) {
        fabric(j, i / (RINGS - 1), 0, f, p);
        const a = Math.atan2(p.x, p.z - RAIL.z);
        // Round the rail, which goes sideways there.
        turn.setFromAxisAngle(up.set(0, 1, 0), a + PI / 2);
        m.compose(p.set(RAIL.r * sin(a), RAIL.y, RAIL.z + RAIL.r * cos(a)), turn, q.set(1, 1, 1));
        this.rings.setMatrixAt(side * RINGS + i, m);
      }
    });
    this.rings.instanceMatrix.needsUpdate = true;
  }
}
