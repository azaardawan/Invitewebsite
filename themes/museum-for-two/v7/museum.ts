import { COLOURS, DANCES, FRIENDS_DANCES, FRIENDS_GIFTS, FRIENDS_POSES, GIANTS, GIFTS, LIGHTS, PAPERS, POSES, SHAKES, SHAPES, SCARVES, SKINS, TITLES, TONES, dinosaurPlate, initials, letterOf, lightWord, pairOf, skyLines, type ColourKey, type DanceKey, type Friend, type GiftKey, type Museum, type PoseKey, type ScarfKey, type ToneKey, type SkinKey } from './engine/data';
import type { PictureKey } from './pictures';
import { between } from './friends-words';
import { BEARDS, MEN_HAIR, WOMEN_HAIR } from './texts';

/** One of `keys`, or the first when the answer isn't one of them. */
const oneOf = <T extends string>(keys: readonly T[], value: string | undefined): T => keys.find((k) => k === value) ?? keys[0]!;
const colour = (value: string | undefined, fallback: ColourKey): ColourKey => (value && value in COLOURS ? (value as ColourKey) : fallback);

/** The visit's data from the order's answers (`word(key)`: the wording line's text), the names and the date in words. */
export function museumOf(written: (key: string) => string, names: { you: string; guest: string }, date: string, dir: 'rtl' | 'ltr'): Museum {
  const two = written('mode').trim() === 'friends';
  const word = (key: string) => (two ? between(key, written(key)) : written(key));
  const w = (key: string) => word(key).trim();
  const pair = Math.max(0, Object.keys(LIGHTS).indexOf(w('lights')));
  const a = colour(w('colourA'), 'ivory');
  const b = colour(w('colourB'), 'emerald');
  // The colours follow the characters: the man's top and the woman's dress, whichever of the two is the customer.
  const swapped = w('personA') === 'woman' && w('personB') === 'man';
  const [him, her] = swapped ? ['B', 'A'] : ['A', 'B'];
  const skin = (side: string) => SKINS[w(`skin${side}`) as SkinKey]?.[1] ?? null;
  const tone = (side: string) => TONES[w(`tone${side}`) as ToneKey]?.[1] ?? null;
  // The sweater and evening dress until the customer chooses the Kurdish clothes (owner, 2026-12-28: not Kurdish by
  // default). «Everyday» and «Formal», the words of the first drafts, are these too.
  const outfit = (side: string) => (w(`wear${side}`) === 'kurdish' ? 'kurdish' : 'classic');
  const gift = w('gift');
  const friend = (side: 'A' | 'B'): Friend => {
    const is = w(`person${side}`) === (side === 'A' ? 'woman' : 'man') ? (side === 'A' ? 'woman' : 'man') : side === 'A' ? 'man' : 'woman';
    return {
      is,
      hair: is === 'man' ? oneOf(MEN_HAIR, w(`hairMan${side}`)) : oneOf(WOMEN_HAIR, w(`hairWoman${side}`)),
      beard: oneOf(BEARDS, w(`beard${side}`)),
      scarf: SCARVES[w(`scarf${side}`) as ScarfKey] ?? SCARVES.rose,
      skin: skin(side),
      tone: tone(side),
      glasses: w(`glasses${side}`) === 'yes',
      colour: side === 'A' ? a : b,
      outfit: outfit(side),
    };
  };
  const friends = two ? { you: friend('A'), guest: friend('B'), giant: oneOf(GIANTS, w('giant')), shape: oneOf(SHAPES, w('shape')), paper: oneOf(PAPERS, w('paper')), title: oneOf(TITLES, w('title')), shake: oneOf(SHAKES, w('shake')) } : null;
  return {
    friends,
    you: names.you.trim(),
    guest: names.guest.trim(),
    date,
    line: w('line'),
    coat: swapped ? b : a,
    dress: swapped ? a : b,
    looks: {
      man: oneOf(MEN_HAIR, w(`hairMan${him}`)),
      woman: oneOf(WOMEN_HAIR, w(`hairWoman${her}`)),
      beard: oneOf(BEARDS, w(`beard${him}`)),
      scarf: SCARVES[w(`scarf${her}`) as ScarfKey] ?? SCARVES.rose,
      skin: { man: skin(him!), woman: skin(her!) },
      tone: { man: tone(him!), woman: tone(her!) },
      glasses: { man: w(`glasses${him}`) === 'yes', woman: w(`glasses${her}`) === 'yes' },
    },
    outfits: { man: outfit(him!), woman: outfit(her!) },
    guestIs: swapped && !friends ? 'man' : 'woman',
    portrait: w('portrait'),
    plinth: w('plinth'),
    plinthNames: w('plinthNames'),
    pose: oneOf<PoseKey>(friends ? FRIENDS_POSES : POSES, w('pose')),
    city: w('city'),
    joke: w('joke'),
    lights: Object.values(LIGHTS)[pair]!,
    pair,
    glow: w('glow'),
    word: w('word'),
    letter: word('letter').trim(),
    dreams: [w('dreamHome'), w('dreamJourney'), w('dreamCompanion')],
    sky: w('sky'),
    garden: w('garden'),
    dance: oneOf<DanceKey>(friends ? FRIENDS_DANCES : DANCES, w('dance')),
    gift: gift === 'guest' ? null : oneOf<GiftKey>(friends ? FRIENDS_GIFTS : GIFTS, gift),
    closing: w('closing'),
    question: w('question'),
    dir,
  };
}

/** The picture of a room (1 to 14) and what is written on its plate; a line for each plate when it has more than one. */
export function roomPicture(room: number, m: Museum, gift: GiftKey): { key: PictureKey; text: string } {
  const { friends } = m;
  const named = (key: GiftKey) => (key === 'pizza' ? [m.you, m.guest].filter(Boolean).join(' & ') : key === 'bracelets' ? initials(m).split(/\s*[+&]\s*/).join('\n') : m.guest);
  switch (room) {
    case 2:
      return { key: 'portrait', text: m.portrait };
    case 3:
      return { key: `statue-${m.pose}`, text: m.plinthNames ? `\n${m.plinthNames}\n${m.plinth}` : m.plinth };
    case 4:
      return { key: friends && friends.giant !== 'dinosaur' ? `giant-${friends.giant}` : 'dino', text: dinosaurPlate(m) };
    case 5:
      return { key: 'crest', text: [pairOf(m).woman, pairOf(m).man].map(letterOf).join('\n') };
    case 6:
      return { key: `globe${m.pair}` as PictureKey, text: '' };
    case 7:
      return { key: `${friends?.shape ?? 'lights'}${m.pair}` as PictureKey, text: lightWord(m) };
    case 8:
      return { key: friends ? `letter-${friends.paper}` : 'letter', text: '' };
    case 9:
      return { key: 'dreams', text: '' };
    case 10:
      return { key: friends ? 'sky-friends' : 'sky', text: skyLines(m).join('\n') };
    case 11:
      return { key: friends ? 'garden-friends' : 'garden', text: m.garden };
    case 12:
      return { key: (friends ? `friends-${m.dance}` : `dance-${m.dance}`) as PictureKey, text: '' };
    case 13:
      return { key: `gift-${gift}`, text: named(gift) };
    case 14:
      return { key: `end-${gift}`, text: gift === 'bracelets' ? '' : named(gift) };
    default:
      return { key: 'ticket', text: [m.you, m.guest].filter(Boolean).join('  &  ') };
  }
}

/** Where each dream stands in the dreams picture: its share of the width from the left, [start, width]. */
export const DREAM_SPANS = [
  [0, 33.4],
  [33.4, 33.2],
  [66.6, 33.4],
] as const;
