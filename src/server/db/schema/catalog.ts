import type { CoverFocus } from '../../../lib/cover-focus';
import type { BoardArea, BoardInkSet, BoardKeepOut, BoardNoteStyle } from '../../../catalog/signature-board';
import { PACKAGE_LIFETIMES } from '../../../catalog/lifetime';
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';

/** Owner-entered content in the four website languages; Kurdish may be empty (falls back to Arabic). */
export type I18nContent = { ar: string; en: string; ckb?: string | null; bdn?: string | null };

export const sectionStatus = pgEnum('section_status', ['ACTIVE', 'ARCHIVED']);
export const experienceType = pgEnum('experience_type', ['INVITATION']);
export const themeStatus = pgEnum('theme_status', ['DEVELOPMENT', 'READY_FOR_REVIEW', 'ACTIVE', 'ARCHIVED']);
export const packageStatus = pgEnum('package_status', ['ACTIVE', 'ARCHIVED']);
export const musicStatus = pgEnum('music_status', ['ACTIVE', 'ARCHIVED']);
/** MODEL: a 3D model (.glb), e.g. a café's virtual tour. */
export const assetKind = pgEnum('asset_kind', ['IMAGE', 'AUDIO', 'VIDEO', 'MODEL', 'FONT']);

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/** Files in object storage. Binary data never lives in the database. */
export const assets = pgTable('assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  kind: assetKind('kind').notNull(),
  storageKey: text('storage_key').notNull().unique(),
  mime: text('mime').notNull(),
  bytes: integer('bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  durationSeconds: integer('duration_seconds'),
  sha256: text('sha256').notNull(),
  originalFilename: text('original_filename'),
  uploadedBy: uuid('uploaded_by').references(() => adminUsers.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sections = pgTable(
  'sections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Stable, URL-safe identifier (e.g. `wedding`). Never changes once created. */
    key: text('key').notNull().unique(),
    name: jsonb('name_i18n').$type<I18nContent>().notNull(),
    description: jsonb('description_i18n').$type<I18nContent>(),
    imageAssetId: uuid('image_asset_id').references(() => assets.id, { onDelete: 'restrict' }),
    status: sectionStatus('status').notNull().default('ACTIVE'),
    experienceType: experienceType('experience_type').notNull().default('INVITATION'),
    sortOrder: integer('sort_order').notNull().default(0),
    /** Features every package in this section must include (e.g. `print_card` for weddings — owner decision M). */
    requiredFeatures: text('required_features').array().notNull().default(sql`'{}'::text[]`),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index('sections_order_idx').on(t.status, t.sortOrder),
    check('sections_key_format', sql`${t.key} ~ '^[a-z][a-z0-9-]{1,39}$'`),
  ],
);

/**
 * Groups inside a section (e.g. Wedding → Classic, Modern, Kurdish style) so the catalog stays organized
 * as themes grow. Owner-managed in Admin; a theme can belong to one subsection of its own section.
 */
export const subsections = pgTable(
  'subsections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sectionId: uuid('section_id')
      .notNull()
      .references(() => sections.id, { onDelete: 'cascade' }),
    /** URL-safe identifier within its section (e.g. `classic`), used in storefront filters. */
    key: text('key').notNull(),
    name: jsonb('name_i18n').$type<I18nContent>().notNull(),
    description: jsonb('description_i18n').$type<I18nContent>(),
    status: sectionStatus('status').notNull().default('ACTIVE'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [
    unique('subsections_section_key').on(t.sectionId, t.key),
    index('subsections_order_idx').on(t.sectionId, t.status, t.sortOrder),
    check('subsections_key_format', sql`${t.key} ~ '^[a-z][a-z0-9-]{1,39}$'`),
  ],
);

/** Admin-editable settings for the code-defined Field Library (src/catalog/fields.ts). */
export const fieldDefinitions = pgTable('field_definitions', {
  key: text('key').primaryKey(),
  type: text('type').notNull(),
  label: jsonb('label_i18n').$type<I18nContent>().notNull(),
  maxLength: integer('max_length'),
  ...timestamps,
});

export const sectionDefaultFields = pgTable(
  'section_default_fields',
  {
    sectionId: uuid('section_id')
      .notNull()
      .references(() => sections.id, { onDelete: 'cascade' }),
    fieldKey: text('field_key')
      .notNull()
      .references(() => fieldDefinitions.key, { onDelete: 'restrict' }),
    sortOrder: integer('sort_order').notNull().default(0),
    label: jsonb('label_i18n').$type<I18nContent>(),
  },
  (t) => [primaryKey({ columns: [t.sectionId, t.fieldKey] })],
);

export const musicTracks = pgTable('music_tracks', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  assetId: uuid('asset_id')
    .notNull()
    .references(() => assets.id, { onDelete: 'restrict' }),
  status: musicStatus('status').notNull().default('ACTIVE'),
  ...timestamps,
});

/**
 * The owner's own artwork for one side of the printable card (Admin → Themes → Printable card design):
 * a full-page background image without text, and how the platform writes the invitation's text on it.
 */
export type CardSideDesign = {
  /** The background artwork; null (extras only) = drawn on the design's shared look without a picture. */
  assetId: string | null;
  /** Main text colour and the colour of the names / big title. */
  ink: string;
  accent: string;
  /** Font of the names / big title, and of the rest of the text. */
  headingFont: CardFont;
  bodyFont: CardFont;
  /** Where the text block sits on the artwork. */
  align: 'top' | 'center' | 'bottom';
  /** Empty space kept from the page edges (mm), so the text stays inside the artwork's frame. */
  insetMm: number;
  /** Text size, 100 = normal. */
  scale: number;
  /** Extras only: which of the item's layouts (see PRODUCT_LAYOUTS). */
  layout?: string;
  /** Extras only: which details to print (the name is always shown). */
  show?: { gender?: boolean; date?: boolean; parents?: boolean; quote?: boolean };
  /** Extras only: true = use the colours and fonts set here; otherwise the design's shared look. */
  ownLook?: boolean;
  /** Extras only, with `ownLook`: the paper colour behind the text (when there is no artwork). */
  paper?: string;
};
/**
 * The look every newborn extra (and the platform's simple card) shares for one design, so the story,
 * stickers, bottle label and card read as one set. Null = taken from the design's colours (and the
 * customer's chosen colour set).
 */
export type ExtrasLook = {
  paper: string;
  ink: string;
  accent: string;
  headingFont: CardFont;
  bodyFont: CardFont;
  /** Tint the paper and accent pink for a girl and blue for a boy. */
  babyColours: boolean;
};
export type CardFont = 'ruqaa' | 'sans' | 'vazir';
/**
 * The owner's artwork per printed/shared item. Card sides: null = the theme's own design (or the platform's
 * simple one). Story, sticker, bottle label (newborn extras): null = the platform's simple design.
 */
export type CardDesign = {
  front?: CardSideDesign | null;
  back?: CardSideDesign | null;
  story?: CardSideDesign | null;
  sticker?: CardSideDesign | null;
  bottle?: CardSideDesign | null;
  look?: ExtrasLook | null;
  /** The signature board's artwork (src/catalog/signature-board.ts); the board is only sold once this exists. */
  board?: BoardDesign | null;
};

/** The owner's signature board artwork for a design and how the platform writes the messages on it. */
export type BoardDesign = {
  assetId: string;
  /** The printed size (mm). */
  widthMm: number;
  heightMm: number;
  /** Where the messages go (share of the board from each edge). */
  area: BoardArea;
  /** Dark inks for a light board, light inks for a dark one. */
  inks: BoardInkSet;
  /** Write the names and the heading in the band above the messages; their colour and font. */
  title: boolean;
  titleColor: string;
  titleFont: CardFont;
  /** The messages' font. */
  font: CardFont;
  /** Where the artwork is decorated (found when saved): no message goes there. Absent on artwork saved before. */
  keepOut?: BoardKeepOut | null;
  /**
   * How messages are written (owner, 2026-11-28): `loose` (the default) in each guest's own ink, or `framed`, each in
   * its own bordered card (`frameColor`) sized to its message, straight and never touching another, in the names'
   * colour and font. Absent on artwork saved before: loose.
   */
  notes?: BoardNoteStyle;
  frameColor?: string;
};

export const themes = pgTable(
  'themes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Matches the code folder `themes/<key>/`. */
    key: text('key').notNull().unique(),
    sectionId: uuid('section_id').references(() => sections.id, { onDelete: 'restrict' }),
    /** Optional group inside the theme's section (Admin → Sections). */
    subsectionId: uuid('subsection_id').references((): AnyPgColumn => subsections.id, { onDelete: 'set null' }),
    name: jsonb('name_i18n').$type<I18nContent>().notNull(),
    description: jsonb('description_i18n').$type<I18nContent>(),
    status: themeStatus('status').notNull().default('DEVELOPMENT'),
    sortOrder: integer('sort_order').notNull().default(0),
    coverAssetId: uuid('cover_asset_id').references(() => assets.id, { onDelete: 'restrict' }),
    /** How the cover sits in the storefront's frames (Admin → the design → cover); null = centred. */
    coverFocus: jsonb('cover_focus').$type<CoverFocus>(),
    musicTrackId: uuid('music_track_id').references(() => musicTracks.id, { onDelete: 'restrict' }),
    /** The version sold to new customers. Existing invitations keep their own version. */
    currentVersionId: uuid('current_version_id').references((): AnyPgColumn => themeVersions.id, { onDelete: 'restrict' }),
    /** Owner's replacement border artwork (invitation, card and keepsake); null = the theme's own. */
    borderAssetId: uuid('border_asset_id').references(() => assets.id, { onDelete: 'restrict' }),
    /** How the replacement border is laid out (`strips` or `corners`, size in px on a phone). */
    borderStyle: jsonb('border_style').$type<{ kind: 'strips' | 'corners'; size: number }>(),
    /** The home page's background set behind this design (`src/catalog/album-scenes.ts`); null = chosen by its colours. */
    sceneSet: text('scene_set'),
    /** The owner's own picture for that background (Admin → the design → Website background); null = the set's. */
    sceneAssetId: uuid('scene_asset_id').references(() => assets.id, { onDelete: 'restrict' }),
    /** The owner's artwork for the front and/or back of the printable card; null = the theme's own. */
    cardDesign: jsonb('card_design').$type<CardDesign>(),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index('themes_section_order_idx').on(t.sectionId, t.status, t.sortOrder)],
);

/**
 * Other occasions a design is also sold in (besides its main one, `themes.section_id`), e.g. a design for both
 * weddings and engagements. It shows on each occasion's page and once in combined lists; the customer's
 * invitation records which occasion it is for.
 */
export const themeExtraSections = pgTable(
  'theme_extra_sections',
  {
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'cascade' }),
    sectionId: uuid('section_id')
      .notNull()
      .references(() => sections.id, { onDelete: 'restrict' }),
  },
  (t) => [primaryKey({ columns: [t.themeId, t.sectionId] }), index('theme_extra_sections_section_idx').on(t.sectionId)],
);

export const themeVersions = pgTable(
  'theme_versions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'restrict' }),
    version: integer('version').notNull(),
    /** `<key>@<version>`; how the platform finds the code for this version. */
    codeRef: text('code_ref').notNull().unique(),
    manifest: jsonb('manifest').notNull(),
    manifestHash: text('manifest_hash').notNull(),
    /** Set when the version is first activated; afterwards its manifest must never change. */
    frozenAt: timestamp('frozen_at', { withTimezone: true }),
    /** False if the code for this version is no longer in the deployed build. */
    inBuild: boolean('in_build').notNull().default(true),
    /**
     * The owner's placement of this version's decorations (Admin → the design → Move decorations, owner 2026-12-02):
     * by surface and piece (src/lib/asset-edits.ts). Data, not the design's code, so a version on sale can be adjusted.
     */
    assetEdits: jsonb('asset_edits').$type<Record<string, Record<string, { x: number; y: number; s: number; r: number }>>>().notNull().default({}),
    registeredAt: timestamp('registered_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique('theme_versions_theme_version_uq').on(t.themeId, t.version)],
);

export const themeFields = pgTable(
  'theme_fields',
  {
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'cascade' }),
    fieldKey: text('field_key')
      .notNull()
      .references(() => fieldDefinitions.key, { onDelete: 'restrict' }),
    sortOrder: integer('sort_order').notNull().default(0),
    label: jsonb('label_i18n').$type<I18nContent>(),
    /**
     * The owner's choice for this design (Admin → the design → Fields; owner, 2026-11-11): `true` the customer must fill
     * it, `false` they may leave it empty (the design then leaves that part out). Null: as the Field Library and the
     * design say (`fieldIsOptional`).
     */
    required: boolean('required'),
  },
  (t) => [primaryKey({ columns: [t.themeId, t.fieldKey] })],
);

export const packages = pgTable(
  'packages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'restrict' }),
    name: jsonb('name_i18n').$type<I18nContent>().notNull(),
    description: jsonb('description_i18n').$type<I18nContent>(),
    /** Whole Iraqi dinars. */
    priceIqd: bigint('price_iqd', { mode: 'number' }).notNull(),
    /** How long the invitation stays online after publishing: days, or `forever` (src/catalog/lifetime.ts). */
    lifetime: text('lifetime', { enum: PACKAGE_LIFETIMES }).notNull().default('30'),
    /**
     * How many of their own photos the customer may add (packages with `photos`), at most the design's `photos.max`;
     * null = as many as the design holds. The customer may add fewer (owner, 2026-10-31).
     */
    photoLimit: integer('photo_limit'),
    /** How many videos (packages with `video`, designs with several screens: manifest `videos.max`); null = the design's. */
    videoLimit: integer('video_limit'),
    /** The design's colour sets this package offers (packages with `color_choice`); null = all of them. */
    paletteIds: uuid('palette_ids').array(),
    sortOrder: integer('sort_order').notNull().default(0),
    status: packageStatus('status').notNull().default('ACTIVE'),
    ...timestamps,
  },
  (t) => [
    index('packages_theme_idx').on(t.themeId, t.status, t.sortOrder),
    check('packages_price_range', sql`${t.priceIqd} >= 0 and ${t.priceIqd} <= 100000000`),
    check('packages_photo_limit_range', sql`${t.photoLimit} is null or (${t.photoLimit} >= 1 and ${t.photoLimit} <= 50)`),
    check('packages_video_limit_range', sql`${t.videoLimit} is null or (${t.videoLimit} >= 1 and ${t.videoLimit} <= 3)`),
  ],
);

export const packageFields = pgTable(
  'package_fields',
  {
    packageId: uuid('package_id')
      .notNull()
      .references(() => packages.id, { onDelete: 'cascade' }),
    fieldKey: text('field_key')
      .notNull()
      .references(() => fieldDefinitions.key, { onDelete: 'restrict' }),
  },
  (t) => [primaryKey({ columns: [t.packageId, t.fieldKey] })],
);

export const packageFeatures = pgTable(
  'package_features',
  {
    packageId: uuid('package_id')
      .notNull()
      .references(() => packages.id, { onDelete: 'cascade' }),
    featureKey: text('feature_key').notNull(),
  },
  (t) => [primaryKey({ columns: [t.packageId, t.featureKey] })],
);

/**
 * Colour sets the owner makes for a theme that declares colour slots (manifest `colors`). Customers whose
 * package includes `color_choice` pick one; the invitation keeps a copy, so later edits never change it.
 */
export const themePalettes = pgTable(
  'theme_palettes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'cascade' }),
    name: jsonb('name_i18n').$type<I18nContent>().notNull(),
    /** Slot key → `#rrggbb`. Slots left out use the theme's default. */
    colors: jsonb('colors').$type<Record<string, string>>().notNull(),
    status: packageStatus('status').notNull().default('ACTIVE'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [index('theme_palettes_theme_idx').on(t.themeId, t.status, t.sortOrder)],
);
