/**
 * Rooms whose light is baked into them (`scripts/museum`): the owner's Blender light, colours and look are in the model's
 * corners and a few pictures, so they are shown as they are, without lamps.
 */
import * as T from 'three';

export type Pictures = Partial<Record<'floor' | 'walls' | 'tile', string>>;
/** What moves in a baked room: the water, and lights that come up (`glow` 0 to 1). */
export type Living = { time: { value: number }; glow: { value: number } };

async function picture(url: string, repeats: boolean) {
  const map = await new T.TextureLoader().loadAsync(url);
  map.colorSpace = T.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 8;
  if (repeats) map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

/** Colours at the corners are kept as a screen shows them; `code` may change them further. */
function painted(settings: T.MeshBasicMaterialParameters, live: Living, code = '') {
  const m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...settings });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.time = live.time;
    shader.uniforms.glow = live.glow;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;\nuniform float time;\nuniform float glow;')
      .replace('#include <color_fragment>', `diffuseColor.rgb *= pow(vColor.rgb, vec3(2.2));\n${code}`);
  };
  m.customProgramCacheKey = () => code;
  return m;
}

/** Gives a baked room its materials. */
export async function paint(room: T.Object3D, pictures: Pictures): Promise<Living> {
  const live: Living = { time: { value: 0 }, glow: { value: 0 } };
  const maps = Object.fromEntries(await Promise.all(Object.entries(pictures).map(async ([k, url]) => [k, await picture(url, k === 'tile')] as const))) as Partial<Record<keyof Pictures, T.Texture>>;
  const looks: Record<string, () => T.Material> = {
    colours: () => painted({ side: T.DoubleSide }, live),
    floor: () => new T.MeshBasicMaterial({ map: maps.floor, toneMapped: false }),
    walls: () => new T.MeshBasicMaterial({ map: maps.walls, toneMapped: false, side: T.DoubleSide }),
    tile: () => painted({ map: maps.tile, side: T.DoubleSide }, live, 'diffuseColor.rgb *= 2.0;'),
    fan: () => painted({ side: T.DoubleSide }, live, 'diffuseColor.rgb *= 1.0 + 0.55 * glow;'),
    lamps: () => painted({}, live, 'diffuseColor.rgb *= 1.0 + 0.3 * glow;'),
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
