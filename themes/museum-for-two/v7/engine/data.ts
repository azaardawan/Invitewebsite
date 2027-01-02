/** What the visit needs from the order: the customer's words and choices, ready to show (see `museumData` in Theme.tsx). */
import type { BEARDS, MEN_HAIR, WOMEN_HAIR } from '../texts';
import type { Outfit } from './wardrobe';

export type GiftKey = 'bear' | 'flowers' | 'globe' | 'charm' | 'car' | 'fob' | 'duck' | 'cup' | 'bracelets' | 'pizza' | 'teddy';
export type DanceKey = 'govend' | 'chobi' | 'waltz' | 'freestyle';
/** Who the museum is for (owner, 2027-01-02): a couple, or two friends; `ask` until the customer has said (a couple then). */
export const MODES = ['ask', 'couples', 'friends'] as const;
export type Mode = (typeof MODES)[number];
export type ColourKey = 'ivory' | 'black' | 'beige' | 'brown' | 'navy' | 'sky' | 'burgundy' | 'emerald';

export const GIFTS: readonly GiftKey[] = ['bear', 'flowers', 'globe', 'charm', 'car', 'fob'];
/** Two friends' own five (owner, 2027-01-02), each with a name on it. */
export const FRIENDS_GIFTS: readonly GiftKey[] = ['duck', 'cup', 'bracelets', 'pizza', 'teddy'];
export const giftsOf = (m: Museum): readonly GiftKey[] => (m.friends ? FRIENDS_GIFTS : GIFTS);
export const DANCES: readonly DanceKey[] = ['govend', 'chobi', 'waltz'];
/** Two friends never waltz: each dances their own way instead. */
export const FRIENDS_DANCES: readonly DanceKey[] = ['govend', 'chobi', 'freestyle'];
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
export type ScarfKey = 'rose' | 'cream' | 'beige' | 'grey' | 'black' | 'navy' | 'burgundy' | 'olive';
/** The hijab's colours. */
export const SCARVES: Readonly<Record<ScarfKey, string>> = {
  rose: '#c98f97',
  cream: '#efe2cd',
  beige: '#c9a883',
  grey: '#8f8d94',
  black: '#29262d',
  navy: '#24395f',
  burgundy: '#7b2740',
  olive: '#6d7350',
};
export type SkinKey = 'fair' | 'light' | 'golden' | 'tan' | 'brown' | 'deep';
/** The skin tones: in the form's drawings, and on the characters under the museum's lights. */
export const SKINS: Readonly<Record<SkinKey, readonly [string, string]>> = {
  fair: ['#f8dcc8', '#f4b68e'],
  light: ['#efc0a2', '#eca175'],
  golden: ['#e4ad84', '#dd9160'],
  tan: ['#d0906a', '#cb7951'],
  brown: ['#a2694b', '#9c5a3a'],
  deep: ['#6f4433', '#643a2a'],
};
/** The skin a person chose, or their character's own. */
export const skinOf = (value: string, man: boolean): SkinKey => (value in SKINS ? (value as SkinKey) : man ? 'tan' : 'light');
/** The two lights that meet in the globe and lead into the next room: [yours, theirs]. */
export const LIGHTS: Readonly<Record<string, readonly [string, string]>> = {
  sea: ['#55d6da', '#ff9b7f'],
  sunset: ['#ffd36e', '#ff7fae'],
  moon: ['#8fb4ff', '#ffe08a'],
  garden: ['#b79bff', '#7fe0b0'],
  ember: ['#ff6f6f', '#fff1d6'],
};

export type WomanHair = (typeof WOMEN_HAIR)[number];
export type ManHair = (typeof MEN_HAIR)[number];
export type Beard = (typeof BEARDS)[number];
/** The two characters' heads. Colours as the 3D wants them. */
export type Looks = {
  man: ManHair;
  woman: WomanHair;
  beard: Beard;
  /** The hijab's colour. */
  scarf: string;
  /** Their skin, or null: the character's own. */
  skin: { man: string | null; woman: string | null };
  /** The colour of their hair, or null: the character's own. */
  tone: { man: string | null; woman: string | null };
  glasses: { man: boolean; woman: boolean };
};

/** Hair colours (the owner's, 2026-12-26): the swatch, and what the hair is painted with (null: the character's own). */
export const TONES = { espresso: ['#3b2226', null], black: ['#221d20', '#18151b'], chestnut: ['#7a4433', '#69382b'], honey: ['#b27a4c', '#99613d'], silver: ['#b3a9a0', '#998d85'] } as const;
export type ToneKey = keyof typeof TONES;

/** The statue's poses. */
export const POSES = ['hands', 'foreheads', 'hug'] as const;
/** Two friends': back to back with their arms folded, or like superheroes. */
export const FRIENDS_POSES = ['back', 'heroes'] as const;
export type PoseKey = (typeof POSES)[number] | (typeof FRIENDS_POSES)[number];

/** What stands in room 4, for two friends: the sender's choice. */
export const GIANTS = ['dinosaur', 'duck', 'capybara', 'penguin'] as const;
export type GiantKey = (typeof GIANTS)[number];
/** What room 7's lights become between two friends. */
export const SHAPES = ['star', 'infinity'] as const;
export type ShapeKey = (typeof SHAPES)[number];
/** The letter's paper between two friends: sent by air, or the museum's own. */
export const PAPERS = ['airmail', 'classic'] as const;
export type PaperKey = (typeof PAPERS)[number];

/** What two friends' passport calls them. */
/** How two friends greet each other in room 1 (the owner's three handshakes). */
export const SHAKES = ['spark', 'switchback', 'orbit'] as const;
export type ShakeKey = (typeof SHAKES)[number];
export const TITLES = ['life', 'crime'] as const;
export type TitleKey = (typeof TITLES)[number];
/** One of two friends, as the customer made them. */
export type Friend = { is: 'man' | 'woman'; hair: ManHair | WomanHair; beard: Beard; scarf: string; skin: string | null; tone: string | null; glasses: boolean; colour: ColourKey; outfit: Outfit };

export type Museum = {
  /** Two friends instead of a couple: the customer on the left, the guest on the right (`guestIs` is the right one's side then). */
  friends: { you: Friend; guest: Friend; giant: GiantKey; shape: ShapeKey; paper: PaperKey; title: TitleKey; shake: ShakeKey } | null;
  you: string;
  guest: string;
  /** The date in the museum's language, or ''. */
  date: string;
  line: string;
  /** The clothes' colours of the man and the woman in the scene. */
  coat: ColourKey;
  dress: ColourKey;
  looks: Looks;
  /** What each wears: the Kurdish suit and gown, or the sweater and evening dress. */
  outfits: { man: Outfit; woman: Outfit };
  /** Which of the two characters is the guest. */
  guestIs: 'man' | 'woman';
  portrait: string;
  plinth: string;
  /** A line of its own above those words, e.g. the two names; may be empty. */
  plinthNames: string;
  /** How the statue stands. */
  pose: PoseKey;
  /** A statue made for them, in place of the usual one: its file, its size (1 = the usual height), turn (degrees) and whether in its own colours. */
  statue?: { src: string; size: number; turn: number; colours?: boolean } | null;
  /** What stands in room 4 in place of the dinosaur, on this invitation only (the owner's choice). */
  beast?: { src: string; size: number; turn: number } | null;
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

export const first = (s: string) => {
  const letters = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? Array.from(new Intl.Segmenter().segment(s.trim()), (x) => x.segment) : Array.from(s.trim());
  return letters[0] ?? '';
};
/** The letter on each one's half of the crest. */
export const letterOf = (name: string) => first(name).toUpperCase();
/** Who is who: she and he, whoever the guest is. */
export const pairOf = (m: Pick<Museum, 'you' | 'guest' | 'guestIs'>) => (m.guestIs === 'man' ? { man: m.guest, woman: m.you } : { man: m.you, woman: m.guest });
/** The couple's initials, as words. */
export const initials = (m: Pick<Museum, 'you' | 'guest'>) => [first(m.you), first(m.guest)].filter(Boolean).join(' + ');
/** The word written in lights: the customer's, or the initials. */
export const lightWord = (m: Museum) => m.word || initials(m);
/** Long words in two lines, parted near their middle. */
const halves = (text: string): string[] => {
  if (text.length < 24) return [text];
  const cuts = [...text.matchAll(/\s+/g)].map((x) => x.index);
  if (!cuts.length) return [text];
  const at = cuts.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return [text.slice(0, at), text.slice(at).trim()];
};
/** The lines on the plate under the statue, above the date: the names on their own, then the words, whole while they fit. */
export const plinthRows = (m: Pick<Museum, 'plinth' | 'plinthNames'>): string[] =>
  m.plinthNames ? [m.plinthNames, ...(m.plinth.length <= 32 ? [m.plinth] : halves(m.plinth))] : halves(m.plinth);
/** What the stars say under the swans: the date, or the initials; then the customer's words. */
export const skyLines = (m: Pick<Museum, 'you' | 'guest' | 'date' | 'sky'>): [string, string] => [m.date || initials(m), m.sky];
/** The two names on the dinosaur's plaque. */
export const dinosaurPlate = (m: Pick<Museum, 'you' | 'guest'>) => [m.you, m.guest].filter(Boolean).join('  &  ');
