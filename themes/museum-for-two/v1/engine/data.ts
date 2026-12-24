/** What the visit needs from the order: the customer's words and choices, ready to show (see `museumData` in Theme.tsx). */
export type GiftKey = 'bear' | 'flowers' | 'globe' | 'charm' | 'car' | 'fob';
export type DanceKey = 'govend' | 'chobi' | 'waltz';
export type ColourKey = 'ivory' | 'black' | 'beige' | 'brown' | 'navy' | 'sky' | 'burgundy' | 'emerald';

export const GIFTS: readonly GiftKey[] = ['bear', 'flowers', 'globe', 'charm', 'car', 'fob'];
export const DANCES: readonly DanceKey[] = ['govend', 'chobi', 'waltz'];
export const COLOURS: Readonly<Record<ColourKey, string>> = {
  ivory: '#f5e6d0',
  black: '#25212c',
  beige: '#cead88',
  brown: '#794832',
  navy: '#1c3256',
  sky: '#78b0d5',
  burgundy: '#761d37',
  emerald: '#163c32',
};
/** The two lights that meet in the globe and lead into the next room: [yours, theirs]. */
export const LIGHTS: Readonly<Record<string, readonly [string, string]>> = {
  sea: ['#55d6da', '#ff9b7f'],
  sunset: ['#ffd36e', '#ff7fae'],
  moon: ['#8fb4ff', '#ffe08a'],
  garden: ['#b79bff', '#7fe0b0'],
  ember: ['#ff6f6f', '#fff1d6'],
};

export type Museum = {
  you: string;
  guest: string;
  /** The date in the museum's language, or ''. */
  date: string;
  line: string;
  /** The clothes' colours of the man and the woman in the scene. */
  coat: ColourKey;
  dress: ColourKey;
  portrait: string;
  plinth: string;
  city: string;
  joke: string;
  lights: readonly [string, string];
  /** Which pair of LIGHTS that is, by its place. */
  pair: number;
  glow: string;
  word: string;
  letter: string;
  /** A home, a journey, a companion; '' for none. */
  dreams: readonly [string, string, string];
  sky: string;
  garden: string;
  dance: DanceKey;
  /** The gift the customer chose, or null: the guest picks. */
  gift: GiftKey | null;
  closing: string;
  question: string;
  dir: 'rtl' | 'ltr';
};

const first = (s: string) => Array.from(s.trim())[0] ?? '';
/** The couple's initials, on the shield. */
export const initials = (m: Pick<Museum, 'you' | 'guest'>) => [first(m.you), first(m.guest)].filter(Boolean).join(' + ');
/** The word written in lights: the customer's, or the initials. */
export const lightWord = (m: Museum) => m.word || initials(m);
/** What the stars say: the customer's words, else the date, else the initials. */
export const starWord = (m: Museum) => m.sky || m.date || initials(m);
/** The plate under the dinosaur. */
export const dinosaurPlate = (m: Museum) => [m.you, m.guest, m.city || m.date].filter(Boolean).join('  ·  ');
