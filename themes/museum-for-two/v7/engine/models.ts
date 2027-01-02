/**
 * The museum's models (the owner's Blender files, packed: `unpack.ts`, no pictures inside). A room is 0.4 to 1.5 MB, and
 * its pictures; the next rooms are downloaded while the couple is still in this one (`ahead.ts`).
 */
import { FRIENDS_GIFTS } from './data';
import type { DanceKey, GiftKey, Museum } from './data';

export const CAST = {
  couple: new URL('../assets/models/cast/Bahjaaa_Hands.glb', import.meta.url).href,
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
  14: {
    floor: new URL('../assets/models/rooms/14-floor.webp', import.meta.url).href,
    walls: new URL('../assets/models/rooms/14-walls.webp', import.meta.url).href,
    // The court of room 1, its tiles too.
    tile: new URL('../assets/models/rooms/01-tile.webp', import.meta.url).href,
  },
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
  // The same hall as the waltz's.
  freestyle: {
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
  duck: new URL('../assets/models/friends/duck.glb', import.meta.url).href,
  cup: new URL('../assets/models/friends/cup.glb', import.meta.url).href,
  bracelets: new URL('../assets/models/friends/bracelets.glb', import.meta.url).href,
  pizza: new URL('../assets/models/friends/pizza.glb', import.meta.url).href,
  teddy: new URL('../assets/models/gifts/bear.glb', import.meta.url).href,
};

/** What lies on the shop's counters for two friends (the teddy there is the room's own). */
export const ON_COUNTERS = ['duck', 'cup', 'bracelets', 'pizza'] as const;
/** Everything a room needs: its models, and the pictures on them. */
export function filesOf(room: number, dance: DanceKey, gift: GiftKey): { models: string[]; pictures: string[] } {
  const hall = room === 12 ? HALLS[dance] : null;
  return {
    models: [hall ? hall.room : ROOMS[room - 1]!, ...(room >= 13 ? [GIFT_MODELS[gift]] : []), ...(room === 13 && FRIENDS_GIFTS.includes(gift) ? ON_COUNTERS.map((k) => GIFT_MODELS[k]).filter((url) => url !== GIFT_MODELS[gift]) : [])],
    pictures: hall ? [hall.floor] : [...Object.values(BAKED[room] ?? {}), ...(room === 3 ? [SILK] : [])],
  };
}

const GIANT_MODELS = {
  duck: new URL('../assets/models/friends/duck.glb', import.meta.url).href,
  capybara: new URL('../assets/models/friends/capybara.glb', import.meta.url).href,
  penguin: new URL('../assets/models/friends/penguin.glb', import.meta.url).href,
};
/** What stands in room 4 in place of the dinosaur: the owner's own for this invitation, or the giant two friends chose (as high as the owner's duck). */
export function standsIn(m: Pick<Museum, 'beast' | 'friends'>): NonNullable<Museum['beast']> | null {
  if (m.beast) return m.beast;
  const giant = m.friends?.giant ?? 'dinosaur';
  return giant === 'dinosaur' ? null : { src: GIANT_MODELS[giant], size: 1.2, turn: 0 };
}
