/**
 * The entrance in depth. On the website the doors are the owner's picture behind the 3D character; here the same picture is
 * laid on the shapes it shows (the wall, three steps, the ground, the trees and barriers before the wall), as seen from
 * where it was painted, so that a real camera can walk up to it. Its pixels only; `layers.py` takes it apart.
 */
import * as T from 'three';

/** The picture: its size, where its lines meet, its lens in pixels; the eye's height and the wall's distance in metres. */
const [SIZE, CX, HORIZON, LENS, EYE, WALL] = [1254, 627, 602, 1254, 1.69, 8.26];
/** The steps: where each rises (the picture's row at its foot and at its top). */
const RISERS = [[895, 862], [860, 835], [833, 804]] as const;
/** The carpet's nearest row: nearer than this the ground goes on as its own mirror (the lines run straight on). */
const NEAREST = 3.3;
/** Where they stand, from where the picture was painted. */
export const STANDS = 5.55;

export async function facade() {
  const load = async (url: string) => {
    const t = await new T.TextureLoader().loadAsync(url);
    t.colorSpace = T.NoColorSpace;
    t.anisotropy = 16;
    return t;
  };
  const [wall, front] = await Promise.all([load('/layers/wall.png'), load('/layers/front.png')]);
  const material = (map: T.Texture, over = false) =>
    new T.ShaderMaterial({
      uniforms: { map: { value: map } },
      transparent: over,
      depthWrite: !over,
      side: T.DoubleSide,
      vertexShader: 'varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `
        uniform sampler2D map; varying vec3 at;
        void main() {
          float far = -at.z;
          if (far < ${NEAREST}) far = ${(2 * NEAREST).toFixed(2)} - far;
          vec2 p = vec2(${CX}. + at.x / far * ${LENS}., ${HORIZON}. - at.y / far * ${LENS}.) / ${SIZE}.;
          vec4 c = texture2D(map, vec2(p.x, 1. - p.y));
          gl_FragColor = vec4(c.rgb, ${over ? 'c.a' : '1.'});
        }`,
    });
  const group = new T.Group();
  const stone = material(wall);
  const quad = (a: number[], b: number[], c: number[], d: number[], m: T.Material) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    const mesh = new T.Mesh(g, m);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const X = 9;
  let y = -EYE;
  let from = 0.1;
  for (const [foot, top] of RISERS) {
    const far = (-y * LENS) / (foot - HORIZON);
    const next = (-(top - HORIZON) * far) / LENS;
    quad([-X, y, -from], [X, y, -from], [X, y, -far], [-X, y, -far], stone);
    quad([-X, y, -far], [X, y, -far], [X, next, -far], [-X, next, -far], stone);
    [y, from] = [next, far];
  }
  const edge = from;
  quad([-X, y, -from], [X, y, -from], [X, y, -WALL], [-X, y, -WALL], stone);
  quad([-X, y, -WALL], [X, y, -WALL], [X, 9, -WALL], [-X, 9, -WALL], stone);
  // On the landing's edge, where their feet are painted.
  const near = edge - 0.01;
  const green = quad([-X, -3, -near], [X, -3, -near], [X, 5, -near], [-X, 5, -near], material(front, true));
  green.renderOrder = 1;
  // The painter's eye comes to where the visitor stands: the one who waits is at the middle of the stage.
  group.position.set(0, EYE, STANDS);
  return group;
}
