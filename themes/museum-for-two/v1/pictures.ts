/**
 * Pictures of the museum's rooms (rendered from the 3D models), for the customer's form and for devices without 3D.
 * `PLATES`: where each picture's empty plate is, as [left, top, width, height] in % of the picture, and its ink.
 */
export const PICTURES = {
  'coat0': new URL('./assets/pictures/coat0.webp', import.meta.url).href,
  'coat1': new URL('./assets/pictures/coat1.webp', import.meta.url).href,
  'coat2': new URL('./assets/pictures/coat2.webp', import.meta.url).href,
  'coat3': new URL('./assets/pictures/coat3.webp', import.meta.url).href,
  'coat4': new URL('./assets/pictures/coat4.webp', import.meta.url).href,
  'coat5': new URL('./assets/pictures/coat5.webp', import.meta.url).href,
  'coat6': new URL('./assets/pictures/coat6.webp', import.meta.url).href,
  'coat7': new URL('./assets/pictures/coat7.webp', import.meta.url).href,
  'crest': new URL('./assets/pictures/crest.webp', import.meta.url).href,
  'dance-chobi': new URL('./assets/pictures/dance-chobi.webp', import.meta.url).href,
  'dance-govend': new URL('./assets/pictures/dance-govend.webp', import.meta.url).href,
  'dance-waltz': new URL('./assets/pictures/dance-waltz.webp', import.meta.url).href,
  'dino': new URL('./assets/pictures/dino.webp', import.meta.url).href,
  'doors': new URL('./assets/pictures/doors.webp', import.meta.url).href,
  'dreams': new URL('./assets/pictures/dreams.webp', import.meta.url).href,
  'dreamsEmpty': new URL('./assets/pictures/dreamsEmpty.webp', import.meta.url).href,
  'dress0': new URL('./assets/pictures/dress0.webp', import.meta.url).href,
  'dress1': new URL('./assets/pictures/dress1.webp', import.meta.url).href,
  'dress2': new URL('./assets/pictures/dress2.webp', import.meta.url).href,
  'dress3': new URL('./assets/pictures/dress3.webp', import.meta.url).href,
  'dress4': new URL('./assets/pictures/dress4.webp', import.meta.url).href,
  'dress5': new URL('./assets/pictures/dress5.webp', import.meta.url).href,
  'dress6': new URL('./assets/pictures/dress6.webp', import.meta.url).href,
  'dress7': new URL('./assets/pictures/dress7.webp', import.meta.url).href,
  'end-bear': new URL('./assets/pictures/end-bear.webp', import.meta.url).href,
  'end-car': new URL('./assets/pictures/end-car.webp', import.meta.url).href,
  'end-charm': new URL('./assets/pictures/end-charm.webp', import.meta.url).href,
  'end-flowers': new URL('./assets/pictures/end-flowers.webp', import.meta.url).href,
  'end-fob': new URL('./assets/pictures/end-fob.webp', import.meta.url).href,
  'end-globe': new URL('./assets/pictures/end-globe.webp', import.meta.url).href,
  'garden': new URL('./assets/pictures/garden.webp', import.meta.url).href,
  'gift-bear': new URL('./assets/pictures/gift-bear.webp', import.meta.url).href,
  'gift-car': new URL('./assets/pictures/gift-car.webp', import.meta.url).href,
  'gift-charm': new URL('./assets/pictures/gift-charm.webp', import.meta.url).href,
  'gift-flowers': new URL('./assets/pictures/gift-flowers.webp', import.meta.url).href,
  'gift-fob': new URL('./assets/pictures/gift-fob.webp', import.meta.url).href,
  'gift-globe': new URL('./assets/pictures/gift-globe.webp', import.meta.url).href,
  'globe0': new URL('./assets/pictures/globe0.webp', import.meta.url).href,
  'globe1': new URL('./assets/pictures/globe1.webp', import.meta.url).href,
  'globe2': new URL('./assets/pictures/globe2.webp', import.meta.url).href,
  'globe3': new URL('./assets/pictures/globe3.webp', import.meta.url).href,
  'globe4': new URL('./assets/pictures/globe4.webp', import.meta.url).href,
  'letter': new URL('./assets/pictures/letter.webp', import.meta.url).href,
  'lights0': new URL('./assets/pictures/lights0.webp', import.meta.url).href,
  'lights1': new URL('./assets/pictures/lights1.webp', import.meta.url).href,
  'lights2': new URL('./assets/pictures/lights2.webp', import.meta.url).href,
  'lights3': new URL('./assets/pictures/lights3.webp', import.meta.url).href,
  'lights4': new URL('./assets/pictures/lights4.webp', import.meta.url).href,
  'portrait': new URL('./assets/pictures/portrait.webp', import.meta.url).href,
  'sky': new URL('./assets/pictures/sky.webp', import.meta.url).href,
  'statue-foreheads': new URL('./assets/pictures/statue-foreheads.webp', import.meta.url).href,
  'statue-hands': new URL('./assets/pictures/statue-hands.webp', import.meta.url).href,
  'statue-hug': new URL('./assets/pictures/statue-hug.webp', import.meta.url).href,
  'ticket': new URL('./assets/pictures/ticket.webp', import.meta.url).href,
} as const;
export type PictureKey = keyof typeof PICTURES;
export type Place = readonly [number, number, number, number];
export type Plate = { at: Place; ink: string };

/** Room 9's picture: the arch each dream's photo fills (round at the top), once the curtain is up. */
export const PANES: readonly Place[] = [
  [4.09, 29.84, 25.02, 35.36],
  [37.49, 29.84, 25.02, 35.36],
  [70.89, 29.84, 25.02, 35.36],
];

export const PLATES: Partial<Record<PictureKey, readonly Plate[]>> = {
  'crest': [
    { at: [32.5, 47.3, 17, 26], ink: '#f7f0df' },
    { at: [50.5, 47.3, 17, 26], ink: '#f7f0df' },
  ],
  'dino': [{ at: [40, 72.9, 26.5, 6.6], ink: '#ffe0ab' }],
  'end-bear': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'end-car': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'end-charm': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'end-flowers': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'end-fob': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'end-globe': [{ at: [69.41, 75.86, 11.47, 4.65], ink: '#573126' }],
  'garden': [{ at: [4, 86, 92, 9.6], ink: '#ffe9c9' }],
  'gift-bear': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'gift-car': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'gift-charm': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'gift-flowers': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'gift-fob': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'gift-globe': [{ at: [41.5, 68.8, 16.9, 6.2], ink: '#672f29' }],
  'lights0': [{ at: [32, 25.5, 36, 23], ink: '#fff0d4' }],
  'lights1': [{ at: [32, 25.5, 36, 23], ink: '#fff0d4' }],
  'lights2': [{ at: [32, 25.5, 36, 23], ink: '#fff0d4' }],
  'lights3': [{ at: [32, 25.5, 36, 23], ink: '#fff0d4' }],
  'lights4': [{ at: [32, 25.5, 36, 23], ink: '#fff0d4' }],
  'portrait': [{ at: [42.98, 60.85, 14.05, 2.43], ink: '#f6dd9c' }],
  'sky': [
    { at: [22.49, 55.34, 54.6, 10.56], ink: '#ffdc9a' },
    { at: [16, 64.2, 68, 7.4], ink: '#e8f1ff' },
  ],
  'statue-foreheads': [{ at: [40.2, 85.4, 19.6, 5.5], ink: '#efe7d2' }],
  'statue-hands': [{ at: [40.2, 85.4, 19.6, 5.5], ink: '#efe7d2' }],
  'statue-hug': [{ at: [40.2, 85.4, 19.6, 5.5], ink: '#efe7d2' }],
  // The ticket before the doors: its title, the names, the date, who it admits.
  'doors': [{ at: [20, 53, 46, 11.5], ink: '#602526' }, { at: [20, 64, 46, 8], ink: '#7d3a30' }, { at: [20, 72, 46, 6], ink: '#84312a' }, { at: [70, 60, 11.5, 9], ink: '#a6402c' }],
  'ticket': [{ at: [47.2, 30.63, 17.73, 4.25], ink: '#ffe6b0' }],
};
/** The painting's canvas in the portrait picture. */
export const PAINTING: Place = [31.25, 18.23, 37.49, 37.42];
