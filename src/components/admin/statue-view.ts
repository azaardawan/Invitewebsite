import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** The room's round plinth, its usual statue and the silk's rail, in metres (the museum's `STATUE` and `RAIL`). */
const PLINTH = { r: 1.13, high: 0.78 };
const RAIL = { r: 1.481, y: 4.05 };
const USUAL = 2.6;

/** The statue on its base, as the owner sets its size and turn (Admin); a thin ring marks the usual statue's height, the thick one is the silk's rail. */
export class StatueView {
  private renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(32, 3 / 4, 0.1, 40);
  private controls: OrbitControls;
  private statue = new T.Group();

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.camera.position.set(2, 2.9, 8.6);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 2.05, 0);
    this.controls.enablePan = false;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 11;
    this.controls.addEventListener('change', this.draw);
    const sun = new T.DirectionalLight('#fff3dc', 2.2);
    sun.position.set(-3, 5, 4);
    const base = new T.Mesh(new T.CylinderGeometry(PLINTH.r, PLINTH.r * 1.04, PLINTH.high, 64), new T.MeshStandardMaterial({ color: '#1d3a33', roughness: 0.5 }));
    base.position.y = PLINTH.high / 2;
    const gold = new T.LineBasicMaterial({ color: '#e2b96a' });
    const ring = (r: number, y: number) =>
      new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 72 }, (_, i) => new T.Vector3(r * Math.sin((i * Math.PI) / 36), y, r * Math.cos((i * Math.PI) / 36)))), gold);
    const rail = new T.Mesh(new T.TorusGeometry(RAIL.r, 0.03, 8, 72), new T.MeshBasicMaterial({ color: '#e2b96a' }));
    rail.rotation.x = Math.PI / 2;
    rail.position.y = RAIL.y;
    const arrow = new T.Mesh(new T.ConeGeometry(0.09, 0.26, 20), new T.MeshBasicMaterial({ color: '#e2b96a' }));
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.05, PLINTH.r + 0.3);
    this.statue.position.y = PLINTH.high;
    this.scene.add(new T.HemisphereLight('#eaf2ee', '#5b6a62', 1.5), sun, base, rail, ring(PLINTH.r, PLINTH.high + USUAL), ring(RAIL.r, 0.01), arrow, this.statue);
    this.controls.update();
    this.draw();
  }
  private draw = () => this.renderer.render(this.scene, this.camera);

  async load(src: string) {
    const { scene } = await new GLTFLoader().loadAsync(src);
    scene.traverse((o) => {
      const m = o as T.Mesh;
      if (m.isMesh) m.material = new T.MeshStandardMaterial({ color: (m.material as T.Material).name === 'deep' ? '#8f938d' : '#f1eee6', roughness: 0.55, side: T.DoubleSide });
    });
    this.statue.add(scene);
    this.draw();
  }
  set(size: number, turn: number) {
    this.statue.scale.setScalar(USUAL * size);
    this.statue.rotation.y = (turn * Math.PI) / 180;
    this.draw();
  }
  dispose() {
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as T.Mesh;
      m.geometry?.dispose();
      for (const q of [m.material].flat()) (q as T.Material | undefined)?.dispose();
    });
    this.renderer.dispose();
  }
}
