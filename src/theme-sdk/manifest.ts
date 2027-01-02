import { z } from 'zod';
import { CARD_SHAPE_FEATURES, FEATURE_KEYS, featureDependencyProblems, isCardShapeKey, isPlatformFeature, shapeFeature, type FeatureKey } from '@/catalog/features';
import { FIELD_KEYS, isOptionalField, type FieldKey } from '@/catalog/fields';

/** A shaped printed card a design offers (manifest `print.shapes`). */
/** A design's own text in Arabic and English, plus the owner-approved Kurdish when there is one (else Arabic shows). */
export type ThemeText = { ar: string; en: string; ckb?: string; bdn?: string };

export type CardShape = {
  key: string;
  label: ThemeText;
  widthMm: number;
  heightMm: number;
  outline: string;
  /** The back is read with the card turned a quarter (a landscape design on a portrait card, like the A5 card's back). */
  backSideways?: boolean;
};

/**
 * A theme version's manifest: what the theme supports and which package
 * combinations it was designed for. See docs/THEME_GUIDE.md and
 * docs/ARCHITECTURE_PROPOSAL.md §6.
 */
export type ThemeManifest = {
  /** Stable identifier, lowercase-kebab. Must match the folder name. */
  key: string;
  /** Integer version. Must match the `v<N>` folder name. */
  version: number;
  /** Working title shown in Admin until the owner sets the display name. */
  title: ThemeText;
  /** Experience format (see §13 of the architecture). V1: invitations only. */
  experience: 'INVITATION';
  /** Section keys this theme was designed for (e.g. `wedding`); first is the default. */
  sections: string[];
  /** Every field the complete theme renders. */
  fields: FieldKey[];
  /**
   * Fields the customer may leave empty in this design (besides the Field Library's optional ones), e.g. the venue of a
   * birthday that is not held anywhere in particular. The design must look right without them.
   */
  optionalFields?: FieldKey[];
  /** Every feature the complete theme supports. */
  features: FeatureKey[];
  /**
   * Example package states the designer drew (shown in previews and tested
   * automatically). The owner may build packages from any combination of the
   * theme's features and fields, so a theme must look right with any subset.
   * The complete theme (all fields and features) must be one of them.
   */
  validStates: { features: FeatureKey[]; fields: FieldKey[] }[];
  /** Print companions, required when `print_card` / `keepsake_pdf` are supported. */
  print?: {
    /**
     * `qrColors`: the QR code in the design's colours instead of black on white (`dark` must contrast strongly
     * with `light` and with the paper under a transparent `light`, e.g. '#00000000').
     */
    card?: {
      size: 'A5' | '5x7';
      bleedMm: number;
      qr: boolean;
      qrColors?: { dark: string; light: string };
      /**
       * How the back is printed and shown: `landscape` (default, the card turned sideways, 210 × 148 mm for A5) or
       * `portrait` (the same way up as the front, 148 × 210 mm), when the design's back is drawn upright.
       */
      back?: 'landscape' | 'portrait';
    };
    keepsake?: { size: 'A4' };
    /**
     * Shaped printed cards (features `card_leaf`, `card_heart`, `card_arch`; one per shape key `leaf`, `heart`, `arch`): the customer may choose one of these instead of the
     * card. `outline` is the cut line, an SVG path in millimetres (origin top-left of a `widthMm` ×
     * `heightMm` box), traced from the front. The back is the same shape mirrored (the card turned over), or with
     * `backSideways` the card turned over and a quarter turn (its box is then `heightMm` × `widthMm`).
     * `print/Shape.tsx` draws both sides.
     */
    shapes?: CardShape[];
  };
  /**
   * Colours the theme takes from the platform (CSS variables `--bahja-color-<key>`), each with the
   * theme's own default. Required for `color_choice`: the owner makes colour sets for these slots in
   * Admin and the customer picks one. Without it the theme keeps its fixed colours.
   */
  colors?: { slots: { key: string; label: { ar: string; en: string }; default: string }[] };
  /**
   * `false`: the design has no online invitation page; customers buy only its files (the printable card
   * and newborn extras such as the story, stickers and bottle label). No public link, no QR code, nothing
   * to share; `Theme.tsx` is used only for previews. Default `true`.
   */
  onlineInvitation?: boolean;
  /**
   * `true`: the design opens with a film made for each couple by the invite renderer (renderer/): their names,
   * initials and date stitched on linen. The platform asks for it once the order is paid and again whenever the names
   * or the date change (src/server/film/film.ts), and gives it to the design as `props.film` when it is ready (about
   * ten minutes). Samples and previews have none: the design shows its own sample film.
   */
  film?: boolean;
  /**
   * `'auto'` (owner, 2026-11-25, #32 Golden Stitch): the invitation opens on its own, with no Open button, straight into
   * its opening (a film that starts muted until the guest taps). Every other design starts closed and opens on the
   * guest's tap (the default, `'tap'`).
   */
  opening?: 'tap' | 'auto';
  /**
   * The platform's words around a design that is not an invitation (e.g. a museum of the couple's photos), replacing
   * "Open invitation" on the button (`labels.openInvitation`), the text under the link when it is shared, and the page
   * shown once the link has ended. Each is optional (the invitation's words otherwise).
   */
  pageTexts?: PageTexts;
  /**
   * The public sample on the storefront (the design with example names). `locale`: the language it shows in
   * whatever the storefront's language, except on the English storefront, which keeps English. `names: 'kurdish'`:
   * Kurdish example names in every language (Latin letters in English). E.g. a Zakho design shown in Badini.
   */
  sample?: { locale?: 'ar' | 'en' | 'ckb' | 'bdn'; names?: 'kurdish' };
  /**
   * Lines of the design's own wording the customer may change on the order form (never Quran or du'a):
   * the Arabic is the default (except in the languages listed in `defaultIn`, which default to their
   * version); `versions` are offered as a choice for orders in that language; or the customer writes their
   * own (up to `maxLength`). A line with `options` offers those fixed alternatives too, and `custom: false`
   * takes away the customer's own text. The theme reads `props.wording[key]`.
   */
  wording?: WordingLine[];
  /**
   * Yes/no choices for the customer on the order form (e.g. "show the father's name on the stickers"),
   * each with its default. The theme reads `props.switches[key]`.
   */
  switches?: DesignSwitch[];
  /**
   * The customer's own photos (feature `photos`): the design holds up to `max` (1–50) and needs at least `min`
   * before the order can be paid (default 0). `aspect` is the frame the design shows them in (width ÷ height, e.g. 0.75
   * for 3:4; default 0.75): the customer places each photo in that frame. `labels` names the first photos on the order
   * form ("The couple", "Engagement"…). For a collage whose places have different shapes, `frames` gives each place
   * its own frame (`frames[i].aspect`, the rest use `aspect`), so the customer places each photo in exactly that shape.
   * Photos fill the places in order (no gaps), each `set` on its own when the design has sets: find place i's photo by its
   * `index` (`props.photos.find((p) => p.index === i)`). The theme reads `props.photos`.
   */
  photos?: PhotoSpec;
  /**
   * Designs with more than one screen for the customer's videos (feature `video`): how many (2 or 3; one without it) and
   * each screen's name, shown in the editor. Packages sell 1…max (Admin); the design gets `props.videos`, by place.
   */
  videos?: VideoSpec;
  /**
   * `template`: the customer fills the design in place (owner, 2026-10-31): after choosing a package they get the design
   * itself, empty, and tap each text to type it and each frame to add its photo or video; no order form. The design draws
   * its texts with `<EditableText>`, its photos with `<Photo>` (empty frames with `<PhotoSlot>`) and its video with
   * `<VideoSlot>`, which become editable there (see docs/THEME_CONTRACT.md, "Template designs").
   */
  editor?: 'template';
  /**
   * With `editor: 'template'`: instead of tapping the design's texts, the customer fills it step by step in the design's
   * own form, `Guide.tsx` next to `Theme.tsx` (see docs/THEME_CONTRACT.md, "Guided designs"; #35 Museum for Two).
   */
  guide?: true;
  /**
   * The wording line that is a question to the guest, answered Yes, No or Later (`useGuestAnswer`). Every answer is shown to
   * the customer on their receipt; the design must tell the guest so before they answer.
   */
  asks?: string;
  /** The design has a statue the owner can replace, for one order, with a model made for that customer (`props.statue`). */
  statue?: true;
  /** So can its dinosaur (the museums' room 4), with any model (`props.beast`). */
  beast?: true;
  /** The design is walked room by room, this many: in Admin the owner goes straight to any of them (`props.inspect`). */
  rooms?: number;
  /**
   * Couple posters (features `couple_poster_landscape` / `couple_poster_portrait`): what the customer can change on each
   * poster at the poster step. `frames`: the big picture's frame (width ÷ height) on each poster, for framing their own
   * picture. `texts`: every text printed on the posters, each with its name on the poster step, the posters it is on
   * (`on`), where it starts from (`from`: a wording line `wording:<key>`, a field `field:<key>`, or `couple`, the two names
   * joined) or else its `default`, and its length. The customer's own words for a poster replace it there only.
   */
  posters?: PosterSpec;
  /** Internal/demo themes can never be activated for sale. */
  internal?: boolean;
};

/**
 * `set`: the places come in sets of this many (a row of the design, for example). Each set fills in order on its own: a
 * customer can fill the third set and leave the second empty, and a package sells whole sets (Admin).
 */
export type PosterText = {
  key: string;
  label: ThemeText;
  on: readonly ('landscape' | 'portrait')[];
  from?: `wording:${string}` | `field:${string}` | 'couple';
  default?: ThemeText;
  maxLength: number;
  multiline?: boolean;
};
export type PosterSpec = { frames: { landscape: number; portrait: number }; texts: PosterText[] };

export type PhotoSpec = {
  max: number;
  min?: number;
  aspect?: number;
  labels?: ThemeText[];
  frames?: { aspect: number }[];
  set?: number;
  /**
   * Photos that belong to something in the design rather than to its photo places (e.g. one in each drawer): this many
   * more places, from ATTACHED_PHOTO_PLACE, each optional and on its own (no sets), not counted in a package's photos.
   */
  attached?: number;
};

export { ATTACHED_PHOTO_PLACE } from './places';

export type VideoSpec = { max: number; labels?: ThemeText[] };

/** The most videos a design may hold. */
export const MAX_VIDEOS = 3;

/** The most photos a design may hold. */
export const MAX_PHOTOS = 50;
/** The frame photos are placed in when a design does not say (3:4, portrait). */
export const DEFAULT_PHOTO_ASPECT = 0.75;

export type WordingLine = {
  key: string;
  /** What the line is, shown on the order form. */
  label: ThemeText;
  /** The default text, in every language. */
  ar: string;
  /** The same line in other languages, offered as a choice. */
  versions?: Partial<Record<'en' | 'ckb' | 'bdn', string>>;
  /** Languages whose version is the default instead of the Arabic. */
  defaultIn?: readonly ('en' | 'ckb' | 'bdn')[];
  /** Fixed alternatives offered besides `ar` (which stays the first and default), e.g. «أوّل / ثاني / ثالث». */
  options?: readonly string[];
  /** `false`: the customer cannot write their own text for this line (only the offered choices). */
  custom?: boolean;
  /** A longer text: its line breaks are kept, and it may be up to 4000 letters (120 otherwise). */
  multiline?: boolean;
  /**
   * The customer starts with nothing here (guided designs): `ar` / `versions` are only the example shown in samples.
   * `optional`: the design leaves its place out while it is empty. `required`: the order can't be placed without it;
   * lines with the same `group` need just one of them.
   */
  empty?: 'optional' | 'required';
  group?: string;
  maxLength: number;
};

/** The longest a `multiline` wording line may be. */
export const LONG_TEXT_MAX = 4000;

export type DesignSwitch = {
  key: string;
  /** The question, shown next to the tick box on the order form. */
  label: { ar: string; en: string };
  default: boolean;
};

/** A line's default text for an invitation language: its version where `defaultIn` lists the language, else the Arabic. */
export type PageTexts = {
  open?: ThemeText;
  share?: ThemeText;
  endedTitle?: ThemeText;
  endedBody?: ThemeText;
  /**
   * A short note for customers of this design, shown on its order form and on the receipt (e.g. Golden Stitch: the
   * couple's own film takes about ten minutes to make after payment).
   */
  notice?: ThemeText;
};

/** A design's own page text (`pageTexts[key]`) in `locale` (the Arabic when there is no Kurdish), or null. */
export function pageText(manifest: Pick<ThemeManifest, 'pageTexts'> | null | undefined, key: keyof PageTexts, locale: string): string | null {
  const t = manifest?.pageTexts?.[key];
  return t ? (t[locale as keyof ThemeText] ?? t.ar) : null;
}

/** What a line shows while the customer hasn't written it: its default, or nothing for a line that starts empty. */
export function wordingStart(line: Pick<WordingLine, 'ar' | 'versions' | 'defaultIn' | 'empty'>, locale: string): string {
  return line.empty ? '' : wordingDefault(line, locale);
}

/** The lines (guided designs) the order still needs: each `empty: 'required'` line, or its whole `group`, left empty. */
export function missingWording(lines: readonly WordingLine[], chosen: Record<string, string> | null): string[] {
  const filled = (k: string) => Boolean(chosen?.[k]?.trim());
  return lines.filter((l) => l.empty === 'required' && !filled(l.key) && !(l.group && lines.some((x) => x.group === l.group && filled(x.key)))).map((l) => l.key);
}

export function wordingDefault(line: Pick<WordingLine, 'ar' | 'versions' | 'defaultIn'>, locale: string): string {
  const l = locale as 'en' | 'ckb' | 'bdn';
  return (line.defaultIn?.includes(l) && line.versions?.[l]) || line.ar;
}

export function defineTheme<const T extends ThemeManifest>(manifest: T): T {
  return manifest;
}

const fieldKey = z.enum(FIELD_KEYS as [FieldKey, ...FieldKey[]]);
const featureKey = z.enum(FEATURE_KEYS as [FeatureKey, ...FeatureKey[]]);

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));

const themeText = z.object({ ar: z.string().min(1), en: z.string().min(1), ckb: z.string().min(1).optional(), bdn: z.string().min(1).optional() });

export const manifestSchema = z
  .object({
    key: z.string().regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, 'lowercase-kebab'),
    version: z.number().int().min(1),
    title: themeText,
    experience: z.literal('INVITATION'),
    sections: z.array(z.string().regex(/^[a-z][a-z0-9-]*$/)).min(1),
    fields: z.array(fieldKey).min(1),
    optionalFields: z.array(fieldKey).optional(),
    features: z.array(featureKey),
    validStates: z.array(z.object({ features: z.array(featureKey), fields: z.array(fieldKey).min(1) })).min(1).max(10),
    print: z
      .object({
        card: z
          .object({
            size: z.enum(['A5', '5x7']),
            bleedMm: z.number().min(0).max(10),
            qr: z.boolean(),
            qrColors: z.object({ dark: z.string().regex(/^#[0-9a-fA-F]{6}$/), light: z.string().regex(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/) }).optional(),
            back: z.enum(['landscape', 'portrait']).optional(),
          })
          .optional(),
        keepsake: z.object({ size: z.literal('A4') }).optional(),
        shapes: z
          .array(
            z.object({
              key: z.string().regex(/^[a-z][a-z0-9-]*$/),
              label: themeText,
              widthMm: z.number().min(40).max(300),
              heightMm: z.number().min(40).max(300),
              outline: z.string().regex(/^M[0-9.\s,MLCQZz-]+$/).max(40_000),
              backSideways: z.boolean().optional(),
            }),
          )
          .min(1)
          .max(4)
          .optional(),
      })
      .optional(),
    colors: z
      .object({
        slots: z
          .array(
            z.object({
              key: z.string().regex(/^[a-z][a-z0-9-]*$/),
              label: z.object({ ar: z.string().min(1), en: z.string().min(1) }),
              default: z.string().regex(/^#[0-9a-fA-F]{6}$/),
            }),
          )
          .min(1)
          .max(8),
      })
      .optional(),
    onlineInvitation: z.boolean().optional(),
    film: z.boolean().optional(),
    opening: z.enum(['tap', 'auto']).optional(),
    sample: z.object({ locale: z.enum(['ar', 'en', 'ckb', 'bdn']).optional(), names: z.literal('kurdish').optional() }).optional(),
    wording: z
      .array(
        z.object({
          key: z.string().regex(/^[a-z][a-zA-Z0-9]*$/),
          label: themeText,
          ar: z.string().min(1),
          versions: z.object({ en: z.string().min(1), ckb: z.string().min(1), bdn: z.string().min(1) }).partial().optional(),
          defaultIn: z.array(z.enum(['en', 'ckb', 'bdn'])).optional(),
          options: z.array(z.string().min(1)).max(16).optional(),
          custom: z.boolean().optional(),
          multiline: z.boolean().optional(),
          empty: z.enum(['optional', 'required']).optional(),
          group: z.string().regex(/^[a-z][a-zA-Z0-9]*$/).optional(),
          maxLength: z.number().int().min(1).max(LONG_TEXT_MAX),
        }),
      )
      .max(60)
      .optional(),
    switches: z
      .array(z.object({ key: z.string().regex(/^[a-z][a-zA-Z0-9]*$/), label: z.object({ ar: z.string().min(1), en: z.string().min(1) }), default: z.boolean() }))
      .max(6)
      .optional(),
    photos: z
      .object({
        max: z.number().int().min(1).max(MAX_PHOTOS),
        min: z.number().int().min(0).max(MAX_PHOTOS).optional(),
        aspect: z.number().min(0.4).max(2.5).optional(),
        labels: z.array(themeText).max(MAX_PHOTOS).optional(),
        frames: z.array(z.object({ aspect: z.number().min(0.4).max(2.5) })).max(MAX_PHOTOS).optional(),
        set: z.number().int().min(2).max(MAX_PHOTOS).optional(),
        attached: z.number().int().min(1).max(10).optional(),
      })
      .optional(),
    videos: z.object({ max: z.number().int().min(2).max(MAX_VIDEOS), labels: z.array(themeText).max(MAX_VIDEOS).optional() }).optional(),
    editor: z.literal('template').optional(),
    guide: z.literal(true).optional(),
    asks: z.string().optional(),
    statue: z.literal(true).optional(),
    beast: z.literal(true).optional(),
    rooms: z.number().int().min(2).max(40).optional(),
    posters: z
      .object({
        frames: z.object({ landscape: z.number().min(0.3).max(4), portrait: z.number().min(0.3).max(4) }),
        texts: z
          .array(
            z.object({
              key: z.string().regex(/^[a-z][a-zA-Z0-9]*$/),
              label: themeText,
              on: z.array(z.enum(['landscape', 'portrait'])).min(1),
              from: z.union([z.literal('couple'), z.string().regex(/^(wording|field):[a-zA-Z0-9_]+$/)]).optional(),
              default: themeText.optional(),
              maxLength: z.number().int().min(1).max(600),
              multiline: z.boolean().optional(),
            }),
          )
          .max(20),
      })
      .optional(),
    internal: z.boolean().optional(),
    pageTexts: z.object({ open: themeText.optional(), share: themeText.optional(), endedTitle: themeText.optional(), endedBody: themeText.optional(), notice: themeText.optional() }).optional(),
  })
  .superRefine((m, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: 'custom', message });
    if (new Set(m.fields).size !== m.fields.length) issue('fields contain duplicates');
    if (new Set(m.features).size !== m.features.length) issue('features contain duplicates');
    for (const f of m.optionalFields ?? []) if (!m.fields.includes(f)) issue(`optionalFields lists ${f}, which is not one of fields`);
    for (const [i, s] of m.validStates.entries()) {
      for (const f of s.features) if (!m.features.includes(f)) issue(`validStates[${i}] uses undeclared feature ${f}`);
      for (const f of s.fields) if (!m.fields.includes(f)) issue(`validStates[${i}] uses undeclared field ${f}`);
      for (const p of featureDependencyProblems(s.features, s.fields)) issue(`validStates[${i}]: ${p}`);
      m.validStates.slice(0, i).forEach((prev, j) => {
        if (sameSet(prev.features, s.features) && sameSet(prev.fields, s.fields)) issue(`validStates[${i}] duplicates validStates[${j}]`);
      });
    }
    if (!m.validStates.some((s) => sameSet(s.features, m.features) && sameSet(s.fields, m.fields))) {
      issue('validStates must include the complete theme (all features and fields) as the top package');
    }
    if (m.features.includes('print_card') && !m.print?.card) issue('print_card requires print.card');
    if (m.features.includes('keepsake_pdf') && !m.print?.keepsake) issue('keepsake_pdf requires print.keepsake');
    for (const [shape, feature] of Object.entries(CARD_SHAPE_FEATURES)) {
      const has = m.print?.shapes?.some((x) => shapeFeature(x.key) === feature);
      if (m.features.includes(feature) && !has) issue(`${feature} requires a "${shape}" (or "${shape}-…") shape in print.shapes`);
      if (has && !m.features.includes(feature)) issue(`print.shapes "${shape}" is sold with the ${feature} feature: list it in features`);
    }
    if (m.print?.shapes?.some((x) => !isCardShapeKey(x.key))) issue(`print.shapes keys must be one of: ${Object.keys(CARD_SHAPE_FEATURES).join(', ')} (or one of them followed by "-name")`);
    if (m.print?.shapes && new Set(m.print.shapes.map((x) => x.key)).size !== m.print.shapes.length) issue('print.shapes contain duplicate keys');
    if (m.print?.shapes?.some((x) => x.key === 'a5')) issue('print.shapes: "a5" is the card itself, not a shape');
    if (m.features.includes('photos') && !m.photos) issue('photos requires photos.max (how many photos the design holds)');
    if (m.photos && !m.features.includes('photos')) issue('photos are sold with the photos feature: list it in features');
    if (m.photos && (m.photos.min ?? 0) > m.photos.max) issue('photos.min cannot be more than photos.max');
    if (m.photos?.labels && m.photos.labels.length > m.photos.max) issue('photos.labels: more labels than photos.max');
    if (m.videos && !m.features.includes('video')) issue('videos requires the video feature');
    if (m.videos?.labels && m.videos.labels.length > m.videos.max) issue('videos.labels: more labels than videos.max');
    if (m.photos?.frames && m.photos.frames.length > m.photos.max) issue('photos.frames: more frames than photos.max');
    if (m.photos?.set && m.photos.max % m.photos.set !== 0) issue('photos.max must be a whole number of photos.set');
    if (m.posters) {
      if (new Set(m.posters.texts.map((t) => t.key)).size !== m.posters.texts.length) issue('posters.texts contains duplicate keys');
      for (const t of m.posters.texts) {
        if (!t.from && !t.default) issue(`posters.texts.${t.key}: needs from or default`);
        if (t.from?.startsWith('wording:') && !m.wording?.some((w) => `wording:${w.key}` === t.from)) issue(`posters.texts.${t.key}: ${t.from} is not a wording line`);
        if (t.from?.startsWith('field:') && !m.fields.includes(t.from.slice(6) as FieldKey)) issue(`posters.texts.${t.key}: ${t.from} is not a field`);
      }
    }
    if (m.features.includes('color_choice') && !m.colors) issue('color_choice requires colors.slots');
    if (m.colors && new Set(m.colors.slots.map((c) => c.key)).size !== m.colors.slots.length) issue('colors.slots contain duplicate keys');
    if (m.guide && m.editor !== 'template') issue("guide requires editor: 'template'");
    if (!m.guide && (m.wording?.length ?? 0) > 20) issue('wording: more than 20 lines need a guided form (guide)');
    for (const w of m.wording ?? []) {
      if (w.maxLength > 120 && !w.multiline) issue(`wording.${w.key}: more than 120 letters needs multiline`);
      if ((w.empty || w.multiline) && !m.guide) issue(`wording.${w.key}: empty and multiline lines need a guided form (guide)`);
      if (w.group && w.empty !== 'required') issue(`wording.${w.key}: group is for required lines`);
    }
    if (m.asks && !m.wording?.some((w) => w.key === m.asks)) issue(`asks: ${m.asks} is not a wording line`);
    if (m.wording && new Set(m.wording.map((w) => w.key)).size !== m.wording.length) issue('wording contains duplicate keys');
    if (m.switches && new Set(m.switches.map((w) => w.key)).size !== m.switches.length) issue('switches contain duplicate keys');
    for (const w of m.wording ?? []) {
      for (const l of w.defaultIn ?? []) if (!w.versions?.[l]) issue(`wording.${w.key}: defaultIn ${l} has no version`);
      for (const text of [w.ar, ...Object.values(w.versions ?? {}), ...(w.options ?? [])]) if (text.length > w.maxLength) issue(`wording.${w.key}: "${text}" is longer than maxLength`);
    }
  });

/**
 * Why a package's feature/field combination can't be sold with this theme (empty = fine):
 * anything the theme doesn't support, no fields, or a missing dependency
 * (e.g. guest messages need the guest form, the map needs the map-link field).
 */
export function packageShapeProblems(
  manifest: Pick<ThemeManifest, 'features' | 'fields'>,
  features: readonly string[],
  fields: readonly string[],
): string[] {
  const problems: string[] = [];
  for (const f of features) if (!(manifest.features as string[]).includes(f) && !isPlatformFeature(f)) problems.push(`theme does not support feature ${f}`);
  for (const f of fields) if (!(manifest.fields as string[]).includes(f)) problems.push(`theme does not show field ${f}`);
  if (fields.length === 0) problems.push('at least one field is required');
  problems.push(...featureDependencyProblems(features as FeatureKey[], fields as FieldKey[]));
  return problems;
}

/** True if the exact feature/field combination is one of the manifest's designed states. */
export function matchesValidState(
  manifest: Pick<ThemeManifest, 'validStates'>,
  features: readonly string[],
  fields: readonly string[],
): boolean {
  return manifest.validStates.some((s) => sameSet(s.features, features) && sameSet(s.fields, fields));
}

/** Whether the customer may leave a field empty in this design: the Field Library's optional fields and the design's own. */
export function fieldIsOptional(manifest: Pick<ThemeManifest, 'optionalFields'> | null | undefined, key: string): boolean {
  return isOptionalField(key) || (manifest?.optionalFields ?? []).includes(key as FieldKey);
}

export function codeRef(m: Pick<ThemeManifest, 'key' | 'version'>) {
  return `${m.key}@${m.version}`;
}

/** Whether the design's A5 card back is printed upright like the front (manifest `print.card.back: 'portrait'`). */
export function cardBackPortrait(manifest: Pick<ThemeManifest, 'print'> | null | undefined): boolean {
  return manifest?.print?.card?.back === 'portrait';
}
