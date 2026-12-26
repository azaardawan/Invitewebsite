/**
 * The album home page (owner's draft, 2026-12-18): each design's cover is paired with a full-screen scene in the opening
 * and a stationery desk behind its pages. The designer supplied eight scene sets; each design uses the one closest to its
 * colours (a design not listed takes its occasion's). Pictures in `public/album/` (scene-<set>.webp, scene-<set>-phone.webp = the half a phone shows, cut at `focal`, desk-<set>.webp).
 */
export const SCENE_SETS = {
  ivory: { shade: '#352438', focal: 6, tone: 'light' },
  burgundy: { shade: '#350711', focal: 1, tone: 'light' },
  forest: { shade: '#152c1c', focal: 2, tone: 'light' },
  rose: { shade: '#5e282d', focal: 93, tone: 'soft' },
  cherry: { shade: '#651320', focal: 3, tone: 'light' },
  graduation: { shade: '#0e271c', focal: 3, tone: 'soft' },
  blue: { shade: '#172f47', focal: 1, tone: 'soft' },
  petal: { shade: '#68283b', focal: 97, tone: 'soft' },
} as const;

export type SceneSet = keyof typeof SCENE_SETS;

const BY_DESIGN: Record<string, SceneSet> = {
  bahjaflix: 'burgundy',
  'bluebird-garden': 'blue',
  'blush-floral': 'petal',
  'burgundy-lace': 'burgundy',
  'cherry-confetti': 'cherry',
  'cherry-confetti-party': 'cherry',
  'delal-bridge': 'blue',
  'embroidered-garden': 'forest',
  'erbil-hewler': 'ivory',
  'espresso-ivory': 'ivory',
  'ever-bloom': 'rose',
  'floral-surprise': 'petal',
  'golden-arch': 'graduation',
  'golden-stitch': 'ivory',
  'jardin-drape': 'ivory',
  'laurel-bloom': 'graduation',
  'memory-museum': 'ivory',
  'olive-ring-box': 'forest',
  'pearl-garden': 'petal',
  'pink-dreamhouse': 'rose',
  'pink-ribbon': 'rose',
  'pink-ribbon-party': 'rose',
  'rosebird-garden': 'petal',
  'royal-olive-crest': 'forest',
  'royal-rose-crest': 'rose',
  'swan-garden': 'petal',
  'vintage-love-letters': 'burgundy',
  'winter-flower': 'blue',
  'zaxo-watercolor': 'ivory',
};

const BY_OCCASION: Record<string, SceneSet> = {
  wedding: 'ivory',
  engagement: 'rose',
  nishan: 'burgundy',
  birthday: 'cherry',
  graduation: 'graduation',
  newborn: 'blue',
  couples: 'rose',
  friends: 'petal',
};

export const isSceneSet = (v: unknown): v is SceneSet => typeof v === 'string' && Object.hasOwn(SCENE_SETS, v);

/** The owner's choice (Admin → the design → Website background) wins; then the design's own set, then its occasion's. */
export function sceneSetFor(designKey: string, occasionKey: string, chosen?: string | null): SceneSet {
  if (isSceneSet(chosen)) return chosen;
  return BY_DESIGN[designKey] ?? BY_OCCASION[occasionKey] ?? 'ivory';
}

/** The designer's photographs for the occasion stamps; other occasions use their own picture. */
export const OCCASION_PHOTOS: Record<string, string> = {
  wedding: '/album/occasion-wedding.webp',
  engagement: '/album/occasion-engagement.webp',
  birthday: '/album/occasion-birthday.webp',
  graduation: '/album/occasion-graduation.webp',
  newborn: '/album/occasion-newborn.webp',
};
