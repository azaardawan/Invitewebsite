import type { FieldKey } from './fields';

/**
 * Platform features a package can include or remove. Each carries platform
 * logic (music player, guest form storage, PDF generation…), so the list is
 * defined in code; packages choose from it in Admin.
 */
export const FEATURES = {
  music: { requires: [], requiresFields: [] },
  /** The customer uploads their own song (or a video, whose sound is used); the first 2 minutes replace the design's song. */
  custom_music: { requires: ['music'], requiresFields: [] },
  countdown: { requires: [], requiresFields: ['event_date'] },
  map: { requires: [], requiresFields: ['venue_map_url'] },
  /** Guest form: name + attending / not attending. */
  rsvp: { requires: [], requiresFields: [] },
  /** Adds a message to the couple in the guest form. */
  congratulations: { requires: ['rsvp'], requiresFields: [] },
  /** Theme-styled PDF of guest messages. */
  keepsake_pdf: { requires: ['congratulations'], requiresFields: [] },
  /** Printable invitation card PDF for the customer. */
  print_card: { requires: [], requiresFields: [] },
  /** The customer may choose the design's leaf-shaped card instead of the card. */
  card_leaf: { requires: ['print_card'], requiresFields: [] },
  /** The customer may choose the design's heart-shaped card instead of the card. */
  card_heart: { requires: ['print_card'], requiresFields: [] },
  /** The customer may choose the design's tall shaped card (an arch, or the design's own frame such as a cartouche) instead of the card. */
  card_arch: { requires: ['print_card'], requiresFields: [] },
  /** The customer can change their invitation's details themselves after publishing (a few times). */
  self_edit: { requires: [], requiresFields: [] },
  /** The customer draws their own signature when ordering; the theme shows it where its designer placed it. */
  signature: { requires: [], requiresFields: [] },
  /** The customer adds their own photos (as many as the design holds, manifest `photos`); the design shows them. */
  photos: { requires: [], requiresFields: [] },
  /** The customer picks one of the colour sets the owner made for the theme (themes declare colour slots). */
  color_choice: { requires: [], requiresFields: [] },
  /** An Instagram story picture (1080 × 1920 PNG) on the owner's story artwork. */
  story: { requires: [], requiresFields: [] },
  /** Chocolate stickers, round or square (the customer chooses): a print-ready A4 sheet (PDF) and one sticker (PNG). */
  sticker: { requires: [], requiresFields: [] },
  /** A label that wraps around a water bottle: a print-ready A4 sheet (PDF) and one label (PNG). */
  bottle_label: { requires: [], requiresFields: [] },
  /** Photo collage, A3 poster with three of the customer's photos (src/catalog/collages.ts). */
  collage_polaroids: { requires: [], requiresFields: [] },
  /** Photo collage, an Instagram story with four of the customer's photos. */
  collage_story: { requires: [], requiresFields: [] },
  /** Photo collage, a photo wall (4 × 6 print) with nine of the customer's photos. */
  collage_wall: { requires: [], requiresFields: [] },
  /** The customer adds one short video of their own (up to a minute, converted for phones); the design plays it at the top. */
  video: { requires: [], requiresFields: [] },
  /** The customer records or uploads a voice note (up to a minute); the design plays it when the guest taps. */
  voice_note: { requires: [], requiresFields: [] },
  /** The design's printable posters (landscape and portrait, A3), with the customer's photo and the shop's contact details. */
  couple_poster: { requires: [], requiresFields: [] },
  // The two posters sold separately (src/catalog/posters.ts); `couple_poster` above is both, from before the split.
  couple_poster_landscape: { requires: [], requiresFields: [] },
  couple_poster_portrait: { requires: [], requiresFields: [] },
} as const satisfies Record<string, { requires: readonly string[]; requiresFields: readonly FieldKey[] }>;

/**
 * Features handled entirely by the platform: any theme can be sold with them,
 * so they are never listed in a theme's manifest.
 */
export const PLATFORM_FEATURES = ['self_edit', 'custom_music', 'story', 'sticker', 'bottle_label', 'collage_polaroids', 'collage_story', 'collage_wall'] as const satisfies readonly (keyof typeof FEATURES)[];
export function isPlatformFeature(key: string) {
  return (PLATFORM_FEATURES as readonly string[]).includes(key);
}

export type FeatureKey = keyof typeof FEATURES;

/**
 * Shaped printed cards: each kind of shape a design can offer (manifest `print.shapes[].key`) and the feature that sells
 * it, so a package can include the leaf, the heart, both or neither. A design may offer several frames of one kind as
 * `<kind>-<name>` (e.g. `arch-oval`, `arch-plaque`): the kind's feature sells them all and the customer picks.
 */
export const CARD_SHAPE_FEATURES = { leaf: 'card_leaf', heart: 'card_heart', arch: 'card_arch' } as const satisfies Record<string, FeatureKey>;
export type CardShapeKey = keyof typeof CARD_SHAPE_FEATURES;

/** The feature that sells a shape (`arch` and `arch-oval` → `card_arch`), or null for an unknown key. */
export function shapeFeature(key: string): FeatureKey | null {
  const kind = key.split('-')[0]!;
  return Object.hasOwn(CARD_SHAPE_FEATURES, kind) ? CARD_SHAPE_FEATURES[kind as CardShapeKey] : null;
}

export function isCardShapeKey(value: string): boolean {
  return shapeFeature(value) !== null;
}

/** Whether a package's features include the given shape (an unknown shape is never included). */
export function shapeIncluded(featureKeys: readonly string[], shape: string | null | undefined): boolean {
  const feature = shape ? shapeFeature(shape) : null;
  return !!feature && featureKeys.includes(feature);
}

/** The regular (A5) card among the cards a customer picks; a design's shapes never use this key. */
export const MAIN_CARD = 'a5';

/**
 * The printed cards an invitation gets: the ones the customer ticked (the A5 card and/or the design's shapes) that the
 * package includes, in a fixed order (the card first, then the shapes in the design's order). Never empty: with
 * nothing valid ticked, the A5 card.
 */
export function chosenCards(featureKeys: readonly string[], choices: readonly string[] | null | undefined, shapeOrder: readonly string[]): string[] {
  const picked = new Set(choices ?? []);
  const list = [MAIN_CARD, ...shapeOrder.filter((k) => k !== MAIN_CARD)].filter((k) => picked.has(k) && (k === MAIN_CARD || shapeIncluded(featureKeys, k)));
  return list.length ? list : [MAIN_CARD];
}
export const FEATURE_KEYS = Object.keys(FEATURES) as FeatureKey[];

export function isFeatureKey(value: string): value is FeatureKey {
  return Object.hasOwn(FEATURES, value);
}

/** Problems with a feature/field combination (missing dependencies), as readable codes. */
export function featureDependencyProblems(features: readonly FeatureKey[], fields: readonly FieldKey[]): string[] {
  const problems: string[] = [];
  const f = new Set(features);
  const d = new Set(fields);
  for (const key of features) {
    for (const req of FEATURES[key].requires as readonly FeatureKey[]) {
      if (!f.has(req)) problems.push(`${key} requires feature ${req}`);
    }
    for (const req of FEATURES[key].requiresFields as readonly FieldKey[]) {
      if (!d.has(req)) problems.push(`${key} requires field ${req}`);
    }
  }
  return problems;
}
