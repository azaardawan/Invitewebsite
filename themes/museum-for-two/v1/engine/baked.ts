/**
 * Rooms whose light is baked into them (`scripts/museum`): the owner's Blender light, colours and look are in the model's
 * corners and a few pictures, so they are shown as they are, without lamps.
 */
import * as T from 'three';

export type Pictures = Partial<Record<'floor' | 'burning' | 'walls' | 'tile' | 'lights' | 'look', string>>;
/** What moves in a baked room: the water, lights that come up (`glow` 0 to 1), how far along the way it is lit (`lit`, metres), and the first lamp (`from`). */
export type Living = { time: { value: number }; glow: { value: number }; lit: { value: number }; from: { value: T.Vector3 } };
/** The two lights of a room that takes the couple's colours: the left one, the right one, and how strong they are now. */
export type Tint = { left: T.Color; right: T.Color; charge: { value: number }; polish?: number };

async function picture(url: string, repeats: boolean) {
  const map = await new T.TextureLoader().loadAsync(url);
  map.colorSpace = T.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 8;
  if (repeats) map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

const living = (): Living => ({ time: { value: 0 }, glow: { value: 0 }, lit: { value: -99 }, from: { value: new T.Vector3() } });
/**
 * A garden baked twice, its lanterns dark and burning: how much of the burning one is seen at a place. The first lantern lights
 * what is round it (`glow`); then the light runs along the path, away from where they came in (`lit`).
 */
const BURNING = /* glsl */ `
uniform vec3 from;
float burning(vec3 at) {
  vec3 d = at - from;
  return clamp(smoothstep(0.0, 1.7, lit - 3.4 + at.z) + glow * exp(-dot(d, d) * 0.9), 0.0, 1.0);
}`;
/** Colours at the corners are kept as a screen shows them; `code` may change them further. `twice`: baked dark and burning. */
function painted(settings: T.MeshBasicMaterialParameters, live: Living, code = '', twice = false) {
  const m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...settings });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.time = live.time;
    shader.uniforms.glow = live.glow;
    shader.uniforms.lit = live.lit;
    shader.uniforms.from = live.from;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz;');
    if (twice)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float glow;\nuniform float lit;\nattribute vec4 _lit;\nvarying vec4 vLit;\n${BURNING}`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLit = vec4(_lit.rgb, burning(vAt));');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;\nuniform float time;\nuniform float glow;\nuniform float lit;' + (twice ? '\nvarying vec4 vLit;' : ''))
      .replace('#include <color_fragment>', `diffuseColor.rgb *= pow(${twice ? 'mix(vColor.rgb, vLit.rgb, vLit.a)' : 'vColor.rgb'}, vec3(2.2));\n${code}`);
  };
  m.customProgramCacheKey = () => `${twice}${code}`;
  return m;
}

/** The garden's floor: the path and, beside it, the two streams, dark and burning. */
function streams(dark: T.Texture, burning: T.Texture, live: Living) {
  const m = new T.MeshBasicMaterial({ map: dark, toneMapped: false });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { time: live.time, glow: live.glow, lit: live.lit, from: live.from, lamps: { value: burning } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAt;\nuniform float time;\nuniform float glow;\nuniform float lit;\nuniform sampler2D lamps;\n${BURNING}`)
      .replace(
        '#include <map_fragment>',
        `float side = abs(vAt.x);
float water = smoothstep(1.4, 1.46, side) * (1.0 - smoothstep(3.18, 3.24, side));
float w = sin(vAt.x * 11.0 + time * 1.1) * sin(vAt.z * 7.0 + time * 1.6) + 0.6 * sin((vAt.x - vAt.z) * 15.0 + time * 2.3);
vec2 at = vMapUv + water * 0.0012 * vec2(sin(vAt.z * 9.0 + time * 1.7), 0.4 * sin(vAt.x * 12.0 + time));
diffuseColor.rgb = mix(texture2D(map, at).rgb, texture2D(lamps, at).rgb, burning(vAt)) * (1.0 + 0.12 * water * w);`,
      );
  };
  return m;
}

/** The light the footprints throw on the floor round them, coming up with them. */
export function halo(live: Living, points: readonly (readonly [number, number])[], size: number, round: HTMLCanvasElement) {
  const g = new T.BufferGeometry();
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const;
  g.setAttribute('position', new T.Float32BufferAttribute(points.flatMap(([x, z]) => corners.flatMap(([a, b]) => [x + (a * size) / 2, 0.02, z + (b * size) / 2])), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(points.flatMap(() => corners.flatMap(([a, b]) => [(a + 1) / 2, (b + 1) / 2])), 2));
  g.setAttribute('color', new T.Float32BufferAttribute(points.flatMap(() => corners.flatMap(() => [1, 1, 1])), 3));
  const m = painted(
    { map: new T.CanvasTexture(round), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide },
    live,
    'diffuseColor.rgb = vec3(1.0, 0.36, 0.09);\ndiffuseColor.a *= 0.3 * smoothstep(0.0, 0.5, lit - vAt.x);',
  );
  const o = new T.Mesh(g, m);
  // Light: walked through.
  o.userData.air = true;
  return o;
}

/** Light as it was packed (scripts/museum/pack.py), and the designer's look: a table of 33 squares side by side. */
const LOOK = /* glsl */ `
uniform sampler2D look;
vec3 light(vec3 c) { return c * c * c * 12.0; }
vec3 shown(vec3 c) {
  vec3 at = clamp((log2(max(c, 0.0) + 0.0009765625) + 10.0) / 14.0, 0.0, 1.0) * 32.0;
  float b = min(floor(at.b), 31.0);
  float y = (at.g + 0.5) / 33.0;
  vec3 low = texture2D(look, vec2((b * 33.0 + at.r + 0.5) / 1089.0, y)).rgb;
  vec3 high = texture2D(look, vec2(((b + 1.0) * 33.0 + at.r + 0.5) / 1089.0, y)).rgb;
  return mix(low, high, at.b - b);
}`;
const table = async (url: string) => {
  const map = await picture(url, false);
  map.colorSpace = T.NoColorSpace;
  map.anisotropy = 1;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  return map;
};
/**
 * A room whose light takes the couple's two colours: baked in three layers (its own, the left light, the right one), put
 * together here as light and then shown with the designer's look. Its floor is polished: the room stands on its head under it.
 */
async function tinted(room: T.Object3D, pictures: Pictures, tint: Tint): Promise<Living> {
  const live = living();
  const [floor, lights, look] = await Promise.all([picture(pictures.floor!, false), picture(pictures.lights!, false), table(pictures.look!)]);
  floor.colorSpace = lights.colorSpace = T.NoColorSpace;
  const uniforms = { look: { value: look }, left: { value: tint.left }, right: { value: tint.right }, charge: tint.charge };
  const colours = (mirror: boolean) =>
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `attribute vec4 color;\nattribute vec4 _left;\nattribute vec4 _right;\nuniform vec3 left;\nuniform vec3 right;\nuniform float charge;\nvarying vec3 vShown;\nvarying float vHigh;\n${LOOK}
void main() {
  vec4 at = modelMatrix * vec4(position, 1.0);
  vHigh = at.y;
  vec3 c = light(color.rgb) + (light(_left.rgb) * left + light(_right.rgb) * right) * charge;
  ${mirror ? 'at.y = -at.y;\n  c *= exp(-vHigh * 0.35);' : ''}
  vShown = shown(c);
  gl_Position = projectionMatrix * viewMatrix * at;
}`,
      fragmentShader: `varying vec3 vShown;\nvarying float vHigh;\nvoid main() {\n  ${mirror ? 'if (vHigh < 0.0) discard;' : ''}\n  gl_FragColor = vec4(vShown, 1.0);\n}`,
    });
  const polished = new T.ShaderMaterial({
    uniforms: { ...uniforms, ground: { value: floor }, lamps: { value: lights }, polish: { value: tint.polish ?? 0.22 } },
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vUv;\nvarying vec3 vAt;\nvoid main() {\n  vUv = uv;\n  vec4 at = modelMatrix * vec4(position, 1.0);\n  vAt = at.xyz;\n  gl_Position = projectionMatrix * viewMatrix * at;\n}',
    fragmentShader: `uniform sampler2D ground;\nuniform sampler2D lamps;\nuniform vec3 left;\nuniform vec3 right;\nuniform float charge;\nuniform float polish;\nvarying vec2 vUv;\nvarying vec3 vAt;\n${LOOK}
void main() {
  vec3 both = light(texture2D(lamps, vUv).rgb);
  vec3 c = shown(light(texture2D(ground, vUv).rgb) + (both.r * left + both.g * right) * charge);
  // The flatter one looks along it, the more it mirrors.
  float along = 1.0 - abs(normalize(cameraPosition - vAt).y);
  gl_FragColor = vec4(c, 1.0 - (polish + 0.5 * along * along * along) * (1.0 - 0.7 * max(c.r, max(c.g, c.b))));
}`,
  });
  const [upright, mirrored] = [colours(false), colours(true)];
  const meshes: T.Mesh[] = [];
  room.traverse((o) => void ((o as T.Mesh).isMesh && meshes.push(o as T.Mesh)));
  for (const mesh of meshes) {
    const { name } = mesh.material as T.Material;
    (mesh.material as T.Material).dispose();
    mesh.material = name === 'floor' ? polished : upright;
    if (name === 'floor') {
      // Before anything else one sees through: their shadows lie on it.
      mesh.renderOrder = -1;
      continue;
    }
    const under = new T.Mesh(mesh.geometry, mirrored);
    under.frustumCulled = false;
    // Seen in the floor, never walked round.
    under.userData.air = true;
    mesh.add(under);
  }
  return live;
}

/** Gives a baked room its materials. */
export async function paint(room: T.Object3D, pictures: Pictures, tint?: Tint): Promise<Living> {
  if (tint) return tinted(room, pictures, tint);
  const live = living();
  const twice = Boolean(pictures.burning);
  const maps = Object.fromEntries(await Promise.all(Object.entries(pictures).map(async ([k, url]) => [k, await picture(url, k === 'tile')] as const))) as Partial<Record<keyof Pictures, T.Texture>>;
  const looks: Record<string, () => T.Material> = {
    colours: () => painted({ side: T.DoubleSide }, live, '', twice),
    floor: () => (maps.burning ? streams(maps.floor!, maps.burning, live) : new T.MeshBasicMaterial({ map: maps.floor, toneMapped: false })),
    walls: () => new T.MeshBasicMaterial({ map: maps.walls, toneMapped: false, side: T.DoubleSide }),
    tile: () => painted({ map: maps.tile, side: T.DoubleSide }, live, 'diffuseColor.rgb *= 2.0;'),
    fan: () => painted({ side: T.DoubleSide }, live, 'diffuseColor.rgb *= 1.0 + 0.55 * glow;'),
    lamps: () => (twice ? painted({}, live, 'diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.8, 0.5), vLit.a);\ndiffuseColor.rgb *= 1.0 + 0.06 * vLit.a * sin(time * 7.0 + vAt.z * 5.0 + vAt.x * 3.0) * sin(time * 4.3 + vAt.z);', true) : painted({}, live, 'diffuseColor.rgb *= 1.0 + 0.3 * glow;')),
    // The dinosaur's footprints come up one after another; its plaque, when they stand before it.
    prints: () => painted({ side: T.DoubleSide }, live, 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.44, 0.3), smoothstep(0.0, 0.5, lit - vAt.x));'),
    plaque: () => painted({ side: T.DoubleSide }, live, 'diffuseColor.rgb *= 0.55 + 0.45 * glow;'),
    // Light runs over the pool, and down the falling water.
    water: () => painted({}, live, 'float w = sin(vAt.x * 9.0 + time * 1.3) * sin(vAt.z * 8.0 - time) + 0.6 * sin((vAt.x + vAt.z) * 17.0 + time * 2.1);\ndiffuseColor.rgb *= 1.0 + 0.09 * w;'),
    jets: () => painted({ transparent: true, depthWrite: false }, live, 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.88, 0.98), 0.45);\ndiffuseColor.a = 0.52 + 0.2 * sin(vAt.y * 26.0 + time * 11.0 + vAt.x * 9.0);'),
    glass: () => painted({ transparent: true, depthWrite: false, side: T.DoubleSide }, live, 'diffuseColor.a = 0.22;'),
  };
  const made = new Map<string, T.Material>();
  room.traverse((o) => {
    const mesh = o as T.Mesh;
    if (!mesh.isMesh) return;
    const { name } = mesh.material as T.Material;
    if (!made.has(name)) made.set(name, looks[name]!());
    (mesh.material as T.Material).dispose();
    mesh.material = made.get(name)!;
    if (name === 'jets' || name === 'glass') mesh.renderOrder = 2;
  });
  return live;
}
