/**
 * The two long mirrors of the walk behind the dance hall: the room and the two of them seen in each, really. The picture is drawn
 * once more for each mirror in view, turned about it and only where its glass is.
 */
import * as T from 'three';

/** The glass, on both sides of the way: how far from its middle, from where to where, and how high. */
const GLASS = { x: 1.346, z: [-8.4, -3.6], y: [0.02, 3.4] } as const;

export class Mirrors {
  readonly group = new T.Group();
  /** Seen only while the curtain before them is open. */
  open = false;
  private panes: { glass: T.Mesh; side: 1 | -1 }[];
  private cutter = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  private dull: T.MeshBasicMaterial;
  private smoke: T.MeshBasicMaterial;
  private frustum = new T.Frustum();
  private box = new T.Box3();

  constructor(tint: string) {
    const [z0, z1] = GLASS.z;
    const [y0, y1] = GLASS.y;
    // What a mirror shows inside the other one.
    this.dull = new T.MeshBasicMaterial({ color: tint, vertexColors: true, side: T.DoubleSide, toneMapped: false });
    this.smoke = new T.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.2, side: T.DoubleSide, toneMapped: false });
    this.panes = ([-1, 1] as const).map((side) => {
      const glass = new T.Mesh(new T.PlaneGeometry(z1 - z0, y1 - y0, 24, 8), this.dull);
      // The walk again, dimly: its beams dark above, a lamp at each rib, the floor warm below.
      const { position } = glass.geometry.attributes as { position: T.BufferAttribute };
      const shade = new Float32Array(position.count * 3);
      for (let i = 0; i < position.count; i++) {
        const up = position.getY(i) / (y1 - y0) + 0.5;
        const rib = Math.cos((position.getX(i) / 1.1) * Math.PI * 2) ** 8;
        shade.fill(0.16 + 0.62 * Math.exp(-(((up - 0.5) / 0.3) ** 2)) * (0.45 + rib) + (up < 0.1 ? 0.55 : 0), i * 3, i * 3 + 3);
      }
      glass.geometry.setAttribute('color', new T.BufferAttribute(shade, 3));
      glass.position.set(side * GLASS.x, (y0 + y1) / 2, (z0 + z1) / 2);
      glass.rotation.y = -side * (Math.PI / 2);
      glass.userData.air = true;
      this.group.add(glass);
      return { glass, side };
    });
    this.group.userData.air = true;
  }

  /** After the picture itself. `base`: where the scene is now (seen from the next room, it isn't in its own place). */
  draw(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, base = new T.Matrix4()) {
    if (!this.open) return;
    const gl = renderer.getContext();
    const { stencil, depth } = renderer.state.buffers;
    this.frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const ground = scene.background;
    const { matrixAutoUpdate } = scene;
    const { clippingPlanes } = renderer;
    const eye = new T.Vector3().setFromMatrixPosition(camera.matrixWorld);
    for (const { glass, side } of this.panes) {
      if (eye.x * side > GLASS.x - 0.02 || !this.frustum.intersectsBox(this.box.setFromObject(glass))) continue;
      renderer.autoClear = false;
      scene.background = null;
      // The glass that is really seen: marked, and emptied of what is behind it.
      const alone = new T.Scene();
      const cut = new T.Mesh(glass.geometry, this.cutter);
      cut.matrixAutoUpdate = false;
      cut.matrix.copy(glass.matrixWorld);
      alone.add(cut);
      renderer.clearStencil();
      stencil.setTest(true);
      stencil.setMask(0xff);
      stencil.setFunc(gl.ALWAYS, 1, 0xff);
      stencil.setOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      stencil.setLocked(true);
      this.cutter.depthFunc = T.LessEqualDepth;
      this.cutter.depthWrite = false;
      renderer.render(alone, camera);
      stencil.setLocked(false);
      stencil.setFunc(gl.EQUAL, 1, 0xff);
      stencil.setOp(gl.KEEP, gl.KEEP, gl.KEEP);
      stencil.setLocked(true);
      this.cutter.depthFunc = T.AlwaysDepth;
      this.cutter.depthWrite = true;
      gl.depthRange(1, 1);
      renderer.render(alone, camera);
      gl.depthRange(0, 1);
      // The room on the other side of the glass.
      scene.matrixAutoUpdate = false;
      scene.matrix.makeScale(-1, 1, 1).setPosition(2 * side * GLASS.x, 0, 0).multiply(base);
      scene.matrixWorldNeedsUpdate = true;
      renderer.clippingPlanes = [new T.Plane(new T.Vector3(side, 0, 0), -GLASS.x - 0.004)];
      renderer.render(scene, camera);
      renderer.clippingPlanes = clippingPlanes;
      scene.matrix.copy(base);
      scene.matrixWorldNeedsUpdate = true;
      scene.updateMatrixWorld(true);
      // A breath of the glass's own colour over it.
      const over = new T.Scene();
      const veil = new T.Mesh(glass.geometry, this.smoke);
      veil.matrixAutoUpdate = false;
      veil.matrix.copy(glass.matrixWorld);
      over.add(veil);
      depth.setTest(true);
      this.smoke.depthTest = false;
      renderer.render(over, camera);
      this.smoke.depthTest = true;
      stencil.setLocked(false);
      stencil.setTest(false);
    }
    renderer.autoClear = true;
    scene.matrixAutoUpdate = matrixAutoUpdate;
    scene.background = ground;
  }

  dispose() {
    for (const { glass } of this.panes) glass.geometry.dispose();
    this.cutter.dispose();
    this.smoke.dispose();
    this.dull.dispose();
  }
}
