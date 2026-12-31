/** White marble for the couple's statue: their own shapes and hair, in the room's daylight (from the glass roof and the west). */
import * as T from 'three';

type Part = 'skin' | 'hair' | 'cloth' | 'deep';
/** The owner's marbles: the skin smoothest, the cloth veined, the eyes and brows cut deeper. */
const STONE: Record<Part, [string, number]> = { skin: ['#f4f1e9', 0.35], hair: ['#ebe7dd', 0.5], cloth: ['#e9e8e2', 1], deep: ['#8f938d', 0] };

/** Which marble a part of the couple becomes, by its material's name. */
function partOf(name: string): Part {
  const n = name.toLowerCase();
  if (/iris|espresso|nostril|brow|lash|4d1c1f/.test(n) && !/wool/.test(n)) return 'deep';
  if (/skin|eyelid|nail|lip|vermilion|tooth/.test(n)) return 'skin';
  if (/aram|noor|ivory|gold|jewel|seam|piping|sunlight/.test(n) && !/cashmere/.test(n)) return 'hair';
  return 'cloth';
}

export class Marble {
  private made = new Map<Part, T.Material>();
  private coloured: T.Material[] = [];

  /** `hair`: one of the sculpted styles (its material has no name). */
  of(before: T.Material, hair: boolean): T.Material {
    return this.part(hair ? 'hair' : partOf(before.name));
  }
  /** That marble; a statue made for them names its parts itself. */
  part(name: string): T.Material {
    const part = name in STONE ? (name as Part) : 'skin';
    const old = this.made.get(part);
    if (old) return old;
    const [colour, veins] = STONE[part];
    const m = this.stone(colour, veins);
    this.made.set(part, m);
    return m;
  }

  private stone(colour: T.ColorRepresentation, veins: number, own = false) {
    const m = new T.MeshStandardMaterial({ color: colour, side: T.DoubleSide, toneMapped: false });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vRest;
float grain(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 n = i.x + i.y * 57.0 + i.z * 113.0 + vec4(0.0, 57.0, 113.0, 170.0);
  vec4 a = mix(fract(sin(n) * 43758.5), fract(sin(n + 1.0) * 43758.5), f.x);
  return mix(mix(a.x, a.y, f.y), mix(a.z, a.w, f.y), f.z);
}`,
        )
        .replace(
          '#include <opaque_fragment>',
          `vec3 N = inverseTransformDirection(normal, viewMatrix);
float sky = N.y * 0.5 + 0.5;
float sun = max(dot(N, normalize(vec3(-0.62, 0.5, 0.6))), 0.0);
float cloud = grain(vRest * 5.0) + 0.5 * grain(vRest * 11.0) + 0.25 * grain(vRest * 23.0);
float vein = smoothstep(0.075, 0.0, abs(cloud - 0.86)) * ${veins.toFixed(2)};
vec3 stone = diffuseColor.rgb${own ? '' : ' * (0.95 + 0.06 * cloud) * (1.0 - 0.17 * vein)'};
outgoingLight = stone * (${own ? 'mix(vec3(0.52, 0.52, 0.50), vec3(0.88, 0.88, 0.85), sky) + vec3(0.42, 0.39, 0.34)' : 'mix(vec3(0.19, 0.215, 0.19), vec3(0.61, 0.62, 0.575), sky * sky) + vec3(0.52, 0.48, 0.40)'} * sun);
#include <opaque_fragment>`,
        );
    };
    m.customProgramCacheKey = () => `marble ${own ? 'own' : veins}`;
    return m;
  }

  /** A statue made for them in its own colours, in the same daylight: no veins of ours. */
  own(before: T.MeshStandardMaterial, picture: T.Texture | null): T.Material {
    const m = this.stone(before.color, 0, true);
    m.map = picture;
    m.vertexColors = before.vertexColors;
    this.coloured.push(m);
    return m;
  }

  dispose() {
    for (const m of [...this.made.values(), ...this.coloured]) m.dispose();
  }
}
