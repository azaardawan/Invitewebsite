/** Room 11: fireflies wandering over the streams, each on its own slow way. */
import * as T from 'three';

export class Fireflies {
  readonly points: T.Points;
  private time = { value: 0 };

  constructor(count = 26) {
    let k = 1118;
    const chance = () => (k = (k * 16807) % 2147483647) / 2147483647;
    const [at, seed]: [number[], number[]] = [[], []];
    for (let i = 0; i < count; i++) {
      const s = i % 2 ? 1 : -1;
      at.push(s * (0.95 + 1.75 * chance()), 0.55 + 1.75 * chance(), 3.5 - 9.5 * chance());
      seed.push(chance() * 6.28);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
    g.setAttribute('seed', new T.Float32BufferAttribute(seed, 1));
    const m = new T.ShaderMaterial({
      uniforms: { time: this.time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute float seed;
uniform float time;
varying float vOn;
void main() {
  vec3 p = position + vec3(0.2 * sin(time * 0.7 + seed), 0.14 * sin(time * 1.1 - seed * 3.0), 0.27 * cos(time * 0.6 + seed * 2.0));
  vOn = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(time * 1.6 + seed * 5.0), 2.0);
  vec4 at = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * at;
  gl_PointSize = clamp(95.0 / -at.z, 5.0, 60.0);
}`,
      fragmentShader: `varying float vOn;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4((vec3(1.0, 0.95, 0.7) * smoothstep(0.24, 0.1, d) + vec3(1.0, 0.72, 0.25) * 0.3 * exp(-d * d * 7.0)) * vOn * step(d, 1.0), 1.0);
}`,
    });
    this.points = new T.Points(g, m);
    this.points.frustumCulled = false;
    this.points.userData.air = true;
  }

  play(t: number) {
    this.time.value = t;
  }
}
