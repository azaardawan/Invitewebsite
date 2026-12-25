/**
 * The museum's models (the owner's Blender files, packed: gzip, no pictures inside). A room is 0.2 to 2.5 MB and is
 * loaded when the visit reaches it.
 */
import type { DanceKey } from './data';

export const CAST = {
  couple: new URL('../assets/models/cast/Bahjaaa_Hands.glb', import.meta.url).href,
  gallery: new URL('../assets/models/cast/west.glb', import.meta.url).href,
};
export const ROOMS = [
  new URL('../assets/models/rooms/01.glb', import.meta.url).href,
  new URL('../assets/models/rooms/02.glb', import.meta.url).href,
  new URL('../assets/models/rooms/03.glb', import.meta.url).href,
  new URL('../assets/models/rooms/04.glb', import.meta.url).href,
  new URL('../assets/models/rooms/05.glb', import.meta.url).href,
  new URL('../assets/models/rooms/06.glb', import.meta.url).href,
  new URL('../assets/models/rooms/07.glb', import.meta.url).href,
  new URL('../assets/models/rooms/08.glb', import.meta.url).href,
  new URL('../assets/models/rooms/09.glb', import.meta.url).href,
  new URL('../assets/models/rooms/10.glb', import.meta.url).href,
  new URL('../assets/models/rooms/11.glb', import.meta.url).href,
  // One of the three halls: `HALLS`.
  '',
  new URL('../assets/models/rooms/13.glb', import.meta.url).href,
  new URL('../assets/models/rooms/14.glb', import.meta.url).href,
];
/** The pictures of the rooms whose light is baked in (`baked.ts`). */
export const BAKED: Partial<Record<number, Partial<Record<'floor' | 'burning' | 'walls' | 'tile' | 'lights' | 'look', string>>>> = {
  1: {
    floor: new URL('../assets/models/rooms/01-floor.webp', import.meta.url).href,
    walls: new URL('../assets/models/rooms/01-walls.webp', import.meta.url).href,
    tile: new URL('../assets/models/rooms/01-tile.webp', import.meta.url).href,
  },
  2: {
    floor: new URL('../assets/models/rooms/02-floor.webp', import.meta.url).href,
    tile: new URL('../assets/models/rooms/02-tile.webp', import.meta.url).href,
  },
  3: {
    floor: new URL('../assets/models/rooms/03-floor.webp', import.meta.url).href,
    walls: new URL('../assets/models/rooms/03-walls.webp', import.meta.url).href,
  },
  4: {
    floor: new URL('../assets/models/rooms/04-floor.webp', import.meta.url).href,
    walls: new URL('../assets/models/rooms/04-walls.webp', import.meta.url).href,
  },
  5: { floor: new URL('../assets/models/rooms/05-floor.webp', import.meta.url).href },
  6: {
    floor: new URL('../assets/models/rooms/06-floor.webp', import.meta.url).href,
    lights: new URL('../assets/models/rooms/06-floor-lights.webp', import.meta.url).href,
    look: new URL('../assets/models/rooms/06-look.webp', import.meta.url).href,
  },
  7: {
    floor: new URL('../assets/models/rooms/07-floor.webp', import.meta.url).href,
    lights: new URL('../assets/models/rooms/07-floor-lights.webp', import.meta.url).href,
    look: new URL('../assets/models/rooms/07-look.webp', import.meta.url).href,
  },
  8: { floor: new URL('../assets/models/rooms/08-floor.webp', import.meta.url).href },
  9: { floor: new URL('../assets/models/rooms/09-floor.webp', import.meta.url).href },
  10: {
    floor: new URL('../assets/models/rooms/10-floor.webp', import.meta.url).href,
    walls: new URL('../assets/models/rooms/10-walls.webp', import.meta.url).href,
  },
  11: {
    floor: new URL('../assets/models/rooms/11-floor.webp', import.meta.url).href,
    burning: new URL('../assets/models/rooms/11-floor-lit.webp', import.meta.url).href,
  },
  13: { floor: new URL('../assets/models/rooms/13-floor.webp', import.meta.url).href },
};
/** The dance hall: one for each dance, only the chosen one is loaded. */
export const HALLS: Record<DanceKey, { room: string; floor: string }> = {
  govend: {
    room: new URL('../assets/models/rooms/12-govend.glb', import.meta.url).href,
    floor: new URL('../assets/models/rooms/12-govend-floor.webp', import.meta.url).href,
  },
  chobi: {
    room: new URL('../assets/models/rooms/12-chobi.glb', import.meta.url).href,
    floor: new URL('../assets/models/rooms/12-chobi-floor.webp', import.meta.url).href,
  },
  waltz: {
    room: new URL('../assets/models/rooms/12-waltz.glb', import.meta.url).href,
    floor: new URL('../assets/models/rooms/12-waltz-floor.webp', import.meta.url).href,
  },
};
/** The light on the marble couple's silk (`silk.ts`). */
export const SILK = new URL('../assets/models/rooms/03-silk.webp', import.meta.url).href;
/** The passage after each room (none after the last; the first five rooms have their own way on). */
export const PATHS = [
  new URL('../assets/models/paths/01.glb', import.meta.url).href,
  new URL('../assets/models/paths/02.glb', import.meta.url).href,
  new URL('../assets/models/paths/03.glb', import.meta.url).href,
  new URL('../assets/models/paths/04.glb', import.meta.url).href,
  new URL('../assets/models/paths/05.glb', import.meta.url).href,
  new URL('../assets/models/paths/06.glb', import.meta.url).href,
  new URL('../assets/models/paths/07.glb', import.meta.url).href,
  new URL('../assets/models/paths/08.glb', import.meta.url).href,
  new URL('../assets/models/paths/09.glb', import.meta.url).href,
  new URL('../assets/models/paths/10.glb', import.meta.url).href,
  new URL('../assets/models/paths/11.glb', import.meta.url).href,
  new URL('../assets/models/paths/12.glb', import.meta.url).href,
  new URL('../assets/models/paths/13.glb', import.meta.url).href,
];
export const GIFT_MODELS = {
  bear: new URL('../assets/models/gifts/bear.glb', import.meta.url).href,
  flowers: new URL('../assets/models/gifts/flowers.glb', import.meta.url).href,
  globe: new URL('../assets/models/gifts/globe.glb', import.meta.url).href,
  charm: new URL('../assets/models/gifts/charm.glb', import.meta.url).href,
  car: new URL('../assets/models/gifts/car.glb', import.meta.url).href,
  fob: new URL('../assets/models/gifts/fob.glb', import.meta.url).href,
};
/** The seal that spins before the globe's stamp. */
export const SEAL = [
  new URL('../assets/seal/s0.png', import.meta.url).href,
  new URL('../assets/seal/s1.png', import.meta.url).href,
  new URL('../assets/seal/s2.png', import.meta.url).href,
  new URL('../assets/seal/s3.png', import.meta.url).href,
  new URL('../assets/seal/s4.png', import.meta.url).href,
  new URL('../assets/seal/s5.png', import.meta.url).href,
  new URL('../assets/seal/s6.png', import.meta.url).href,
  new URL('../assets/seal/s7.png', import.meta.url).href,
  new URL('../assets/seal/s8.png', import.meta.url).href,
  new URL('../assets/seal/s9.png', import.meta.url).href,
  new URL('../assets/seal/s10.png', import.meta.url).href,
  new URL('../assets/seal/s11.png', import.meta.url).href,
  new URL('../assets/seal/s12.png', import.meta.url).href,
  new URL('../assets/seal/s13.png', import.meta.url).href,
  new URL('../assets/seal/s14.png', import.meta.url).href,
  new URL('../assets/seal/s15.png', import.meta.url).href,
  new URL('../assets/seal/s16.png', import.meta.url).href,
  new URL('../assets/seal/s17.png', import.meta.url).href,
  new URL('../assets/seal/s18.png', import.meta.url).href,
  new URL('../assets/seal/s19.png', import.meta.url).href,
  new URL('../assets/seal/s20.png', import.meta.url).href,
];
