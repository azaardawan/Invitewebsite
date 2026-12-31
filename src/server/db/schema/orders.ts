import type { PosterChoices } from '../../../lib/poster-choices';
import type { SignatureStrokes } from '../../../lib/signature-strokes';
import type { BoardArrangement } from '../../../catalog/signature-board';
import { PACKAGE_LIFETIMES } from '../../../catalog/lifetime';
import type { ExtraCardChoice } from './extra-cards';
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  bigserial,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';
import { assets, musicTracks, packages, sections, themeVersions, themes } from './catalog';

/**
 * Admin tweaks to the automatic printable card. `message`: undefined = the invitation's own message,
 * '' = no message, any other text replaces it on the card only. `showQr: false` hides the QR code.
 */
export type CardOptions = {
  message?: string;
  extraLine?: string;
  showQr?: boolean;
  /** The customer's text for the back of the card: a big title and a smaller message. */
  backTitle?: string;
  backMessage?: string;
};

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const invitationStatus = pgEnum('invitation_status', ['DRAFT', 'AWAITING_PAYMENT', 'PAID', 'PUBLISHED', 'UNPUBLISHED']);
export const invitationLocale = pgEnum('invitation_locale', ['ar', 'en', 'ckb', 'bdn']);
export const orderStatus = pgEnum('order_status', ['PENDING', 'AWAITING_PAYMENT', 'PAID', 'CANCELLED', 'PAYMENT_EXPIRED', 'REFUNDED']);
export const historyActor = pgEnum('history_actor', ['CUSTOMER', 'SYSTEM', 'WEBHOOK', 'ADMIN']);

/** One row per order (not merged by phone: without accounts, merging would let anyone overwrite a stranger's record). */
export const customers = pgTable(
  'customers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    phoneE164: text('phone_e164').notNull(),
    email: text('email').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('customers_phone_idx').on(t.phoneE164), index('customers_email_idx').on(t.email)],
);

export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Unguessable public identifier used in `/i/<slug>-<publicId>`; authoritative (the slug is cosmetic). */
    publicId: text('public_id').notNull().unique(),
    slug: text('slug').notNull().default(''),
    themeId: uuid('theme_id')
      .notNull()
      .references(() => themes.id, { onDelete: 'restrict' }),
    /** Exact theme version; never migrated automatically. */
    themeVersionId: uuid('theme_version_id')
      .notNull()
      .references(() => themeVersions.id, { onDelete: 'restrict' }),
    packageId: uuid('package_id')
      .notNull()
      .references(() => packages.id, { onDelete: 'restrict' }),
    sectionId: uuid('section_id').references(() => sections.id, { onDelete: 'restrict' }),
    /** Invitation language (independent of the website language the customer browsed in). */
    locale: invitationLocale('locale').notNull(),
    /** Validated values for the package's fields, keyed by Field Library key. */
    fieldValues: jsonb('field_values').$type<Record<string, string>>().notNull(),
    /** Package fields/features at creation (the package can change later; this invitation can't). */
    fieldKeys: text('field_keys').array().notNull(),
    featureKeys: text('feature_keys').array().notNull(),
    /** Song snapshot (owner decision G): replacing a theme's song doesn't change existing invitations. */
    musicTrackId: uuid('music_track_id').references(() => musicTracks.id, { onDelete: 'restrict' }),
    status: invitationStatus('status').notNull().default('DRAFT'),
    previewTokenHash: text('preview_token_hash').unique(),
    previewExpiresAt: timestamp('preview_expires_at', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    /** When it ends; FOREVER (src/catalog/lifetime.ts) for a package that never ends. */
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    /** The package's online time, copied when the draft is made and again at checkout; used when it is published. */
    lifetime: text('lifetime', { enum: PACKAGE_LIFETIMES }).notNull().default('30'),
    /** The package's photo limit (null = the design's), copied with the online time so a paid order keeps its own. */
    photoLimit: integer('photo_limit'),
    /** The package's video limit and colour sets (null = the design's / all), copied the same way. */
    videoLimit: integer('video_limit'),
    paletteIds: uuid('palette_ids').array(),
    /** Admin tweaks to the automatic printable card (see CardOptions). */
    /** Chocolate stickers (`sticker` feature): the shape the customer chose; `both` = a round and a square set. */
    stickerShape: text('sticker_shape', { enum: ['round', 'square', 'both'] }).notNull().default('round'),
    /**
     * The printed cards the customer wants: `a5` (the card itself) and/or the shaped cards the package sells (`card_leaf` /
     * `card_heart`; keys of the design's manifest `print.shapes`, e.g. `leaf`). One, several or all; read through `chosenCards`.
     */
    cardChoices: text('card_choices').array().notNull().default(sql`'{a5}'::text[]`),
    /** Bottle labels (`bottle_label` feature): the bottle size the customer chose (src/catalog/products.ts). */
    bottleSize: text('bottle_size', { enum: ['250', '330', '500', '600'] }).notNull().default('500'),
    /** Newborn: how the customer wants the date of birth written (src/lib/birth-date-format.ts). */
    birthDateStyle: text('birth_date_style', { enum: ['long', 'numeric', 'hijri', 'both'] }).notNull().default('long'),
    birthDateDigits: text('birth_date_digits', { enum: ['arab', 'latn'] }).notNull().default('arab'),
    /**
     * The language the event's date and time are written in (owner, 2026-11-28): the invitation's own (`invitation`),
     * English everywhere (`en`), or English on the printed cards and files only (`cards`). Changeable later (receipt → edit).
     */
    dateLanguage: text('date_language', { enum: ['invitation', 'en', 'cards'] }).notNull().default('invitation'),
    cardOptions: jsonb('card_options').$type<CardOptions>().notNull().default({}),
    /** The design's changeable lines (manifest `wording`) the customer changed, by key; absent = the Arabic default. */
    wording: jsonb('wording').$type<Record<string, string>>().notNull().default({}),
    /** The design's yes/no choices (manifest `switches`) the customer answered, by key; absent = the default. */
    switches: jsonb('switches').$type<Record<string, boolean>>().notNull().default({}),
    /**
     * Couple posters (`couple_poster`): the customer's choices per poster, by orientation: `main` the big picture (a photo
     * place, or -1 for the video's still) and, on the landscape one, `row` the photo places in its row. Absent = defaults.
     */
    posterChoices: jsonb('poster_choices').$type<PosterChoices>().notNull().default({}),
    /** Customer's choice: guest messages shown under the live invitation for everyone with the link (default: keepsake only). */
    publicGuestbook: boolean('public_guestbook').notNull().default(false),
    /** Customer's choice: how many guests are coming / not coming shown on the live invitation (default: only the customer sees it). */
    publicAttendance: boolean('public_attendance').notNull().default(false),
    /** The customer's drawn signature (packages with `signature`); null = none or not included. */
    signatureAssetId: uuid('signature_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /** A second signature, when the customer chose two (e.g. both of the couple). */
    signature2AssetId: uuid('signature2_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /** How each signature was drawn (src/lib/signature-strokes.ts), so the invitation draws it again; null = appears. */
    signatureStrokes: jsonb('signature_strokes').$type<SignatureStrokes>(),
    signature2Strokes: jsonb('signature2_strokes').$type<SignatureStrokes>(),
    /**
     * The customer's own song (packages with `custom_music`): their upload cut to 2 minutes (src/server/music/custom.ts).
     * While set it plays instead of the design's song; null = the design's song.
     */
    customMusicAssetId: uuid('custom_music_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /** The customer's voice note (packages with `voice_note`): at most a minute (src/server/voice/voice.ts). Personal data: deleted with the photos. */
    voiceAssetId: uuid('voice_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /** The customer's own statue in the museum, made for them and uploaded by the owner, and its size and turn (src/server/statue/statue.ts). Personal data: deleted with the photos. */
    statueAssetId: uuid('statue_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    statueLook: jsonb('statue_look').$type<{ size: number; turn: number; colours?: boolean }>(),
    /** What stands in the museum's room 4 in place of the dinosaur, on this invitation only (owner, 2026-12-31: a huge duck); the same way as the statue. */
    beastAssetId: uuid('beast_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    beastLook: jsonb('beast_look').$type<{ size: number; turn: number; colours?: boolean }>(),
    /**
     * The customer's own video (packages with `video`): their upload converted to a phone-friendly MP4 of at most a
     * minute, and a still from it shown until it plays (src/server/video/video.ts). Personal data: deleted with the photos.
     */
    videoAssetId: uuid('video_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    videoPosterAssetId: uuid('video_poster_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /**
     * The couple's own opening film (designs with manifest `film`, src/server/film/film.ts): the MP4 once made,
     * `film_for` the names/initials/date it shows; while one is being made, the renderer's job and what it is for;
     * `film_tries` failed attempts for the current names (it stops after three). Personal data: deleted with the photos.
     */
    filmAssetId: uuid('film_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    /** The film's last frame (JPEG): its closing page, shown where the film can't play, e.g. WhatsApp's link preview. */
    filmPosterAssetId: uuid('film_poster_asset_id').references(() => assets.id, { onDelete: 'set null' }),
    filmFor: text('film_for'),
    filmJobId: text('film_job_id'),
    filmJobFor: text('film_job_for'),
    filmTries: integer('film_tries').notNull().default(0),
    /** When the film being made should be ready, as the renderer last estimated it (the receipt shows it). */
    filmReadyAt: timestamp('film_ready_at', { withTimezone: true }),
    /**
     * The owner's own changes to any text on this invitation (Admin → the invitation → «Change any text», owner
     * 2026-11-26): each text exactly as shown, and what to show instead. Applied on the online invitation and the
     * printed files of this invitation only. Audited.
     */
    textOverrides: jsonb('text_overrides').$type<{ from: string; to: string }[]>().notNull().default([]),
    /**
     * The owner's own placement of the design's pieces on this invitation only (Admin → the invitation → «Move pieces on
     * this invitation», owner 2026-12-03), over the design's (src/lib/asset-edits.ts `layerEdits`): by surface, the
     * pieces placed otherwise than the design places them. Applied on the online invitation and its printed cards. Audited.
     */
    assetEdits: jsonb('asset_edits').$type<Record<string, Record<string, { x: number; y: number; s: number; r: number; to?: string }>>>().notNull().default({}),
    /** The colour set the customer picked (packages with `color_choice`), copied so later edits never change it. */
    colors: jsonb('colors').$type<Record<string, string>>(),
    /** The customer chose no background music (packages with `music`): the design plays none and shows no sound button. */
    musicOff: boolean('music_off').notNull().default(false),
    /** Edits the customer made themselves after publishing (packages with `self_edit`). */
    selfEdits: integer('self_edits').notNull().default(0),
    /**
     * Guest photo sharing (add-on, src/catalog/guest-photos.ts): the most photos all guests may upload and each guest
     * phone's share, both null when not bought; `guest_photos_token` the unguessable part of the upload page's address
     * (`/g/<token>`), made when it is bought. The price paid is in the order's snapshot.
     */
    guestPhotosCap: integer('guest_photos_cap'),
    guestPhotosPerGuest: integer('guest_photos_per_guest'),
    guestPhotosToken: text('guest_photos_token').unique(),
    /**
     * One customer's own upload times (owner, 2026-12-06: Admin → the invitation), both set or both null; null = the
     * general times in Settings (src/server/guest-photos/service.ts `uploadWindow`).
     */
    guestPhotosOpensAt: timestamp('guest_photos_opens_at', { withTimezone: true }),
    guestPhotosClosesAt: timestamp('guest_photos_closes_at', { withTimezone: true }),
    /**
     * The signature board (add-on, src/catalog/signature-board.ts): bought or not, and how the couple arranged the
     * messages on it (null = laid out automatically). The price paid is in the order's snapshot.
     */
    signatureBoard: boolean('signature_board').notNull().default(false),
    /** A separate printable card (add-on, src/server/extra-cards/*): which card, its paragraph and QR codes; null = none. */
    extraCard: jsonb('extra_card').$type<ExtraCardChoice>(),
    boardArrangement: jsonb('board_arrangement').$type<BoardArrangement>(),
    /**
     * A wedding or engagement held as another event (src/catalog/occasion-wording.ts): `nishani`, `henna` or `custom`
     * (then `event_name`, the customer's own words); null = the section's own event.
     */
    eventKind: text('event_kind', { enum: ['nishani', 'henna', 'custom'] }),
    eventName: text('event_name'),
    /** Storage key of a card PDF the team designed and uploaded; replaces the automatic card while set. */
    cardCustomKey: text('card_custom_key'),
    /** Optimistic locking for concurrent admin edits. */
    version: integer('version').notNull().default(1),
    ...timestamps,
  },
  (t) => [
    index('invitations_status_expires_idx').on(t.status, t.expiresAt),
    check('invitations_published_consistent', sql`(${t.publishedAt} is null) = (${t.expiresAt} is null)`),
  ],
);

export const couponKind = pgEnum('coupon_kind', ['PERCENT', 'AMOUNT']);
export const couponStatus = pgEnum('coupon_status', ['ACTIVE', 'ARCHIVED']);

/** Discount codes created by the owner (e.g. 50% off, 10,000 IQD off, 100% off for the owner's own invitations). */
export const coupons = pgTable(
  'coupons',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** What the customer types; stored upper-case, letters/digits/dashes. */
    code: text('code').notNull().unique(),
    kind: couponKind('kind').notNull(),
    /** PERCENT: 1–100. AMOUNT: whole dinars off. */
    value: integer('value').notNull(),
    /** Total orders that may use it (null = unlimited); counted when an order is placed. */
    maxUses: integer('max_uses'),
    usedCount: integer('used_count').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    status: couponStatus('status').notNull().default('ACTIVE'),
    /** Private note for the team (who it is for). */
    note: text('note'),
    /** The themes it may be used on (owner, 2026-11-06); empty = every theme. */
    themeIds: uuid('theme_ids').array().notNull().default(sql`'{}'::uuid[]`),
    createdBy: uuid('created_by').references(() => adminUsers.id, { onDelete: 'restrict' }),
    ...timestamps,
  },
  (t) => [
    check('coupons_value_range', sql`${t.value} > 0 and (${t.kind} <> 'PERCENT' or ${t.value} <= 100)`),
    check('coupons_uses', sql`${t.usedCount} >= 0 and (${t.maxUses} is null or ${t.maxUses} > 0)`),
  ],
);

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Random reference, created at checkout; used as the WAYL reference (decision C). */
    orderNumber: text('order_number').notNull().unique(),
    /** Gap-free `INV-YYYY-00001`, assigned only when payment is confirmed (decision C). */
    invoiceNumber: text('invoice_number').unique(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => customers.id, { onDelete: 'restrict' }),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'restrict' }),
    status: orderStatus('status').notNull().default('PENDING'),
    /** Amount charged, whole dinars. Payment is always IQD (decision N). */
    amountIqd: bigint('amount_iqd', { mode: 'number' }).notNull(),
    /** Coupon used at checkout (null = none) and what it took off the package price. amountIqd is after it. */
    couponId: uuid('coupon_id').references(() => coupons.id, { onDelete: 'restrict' }),
    discountIqd: bigint('discount_iqd', { mode: 'number' }).notNull().default(0),
    currency: text('currency').notNull().default('IQD'),
    /** Immutable record of what was bought, at what price. Receipts are rendered from this, never from current prices. */
    snapshot: jsonb('snapshot').notNull(),
    /** Terms/refund policy versions accepted, when, from where. */
    legalAcceptance: jsonb('legal_acceptance').notNull(),
    receiptTokenHash: text('receipt_token_hash').notNull().unique(),
    /** Hash of the customer's 10-digit invitation number (see accessCodeFor); null only before backfill. */
    accessCodeHash: text('access_code_hash').unique(),
    /**
     * Which receipt link and invitation number are valid (see receiptTokenFor). Raising it in Admin ("Issue new links")
     * makes the old link and number stop working, e.g. after they reached someone who should not have them.
     */
    receiptKeyVersion: integer('receipt_key_version').notNull().default(0),
    /** Client-generated key: a double-tapped "Pay" returns the same order. */
    idempotencyKey: text('idempotency_key').notNull().unique(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    /**
     * When the after-payment delivery ran (the customer's WhatsApp messages with their page and their invitation
     * link, and the link-preview picture): set once, so a message is never sent twice.
     */
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    /**
     * The owner's test order (Admin → the design → Test orders, owner 2026-12-03): `small`, `medium` or `max`, null for
     * a customer's. Made and paid by the platform for the owner to see a design as a customer does; never counted
     * (revenue, analytics, customers, invoice numbers) and never sent to anyone.
     */
    testLevel: text('test_level'),
    /** When the receipt told the ad pixels (Meta, TikTok) of the payment (owner, 2026-12-29): set once, so a purchase is reported once. */
    adReportedAt: timestamp('ad_reported_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index('orders_status_created_idx').on(t.status, t.createdAt),
    index('orders_test_idx').on(t.testLevel).where(sql`${t.testLevel} is not null`),
    check('orders_test_level', sql`${t.testLevel} is null or ${t.testLevel} in ('small', 'medium', 'max', 'view')`),
    index('orders_invitation_idx').on(t.invitationId),
    // At most one open or paid order per invitation.
    uniqueIndex('orders_one_active_per_invitation')
      .on(t.invitationId)
      .where(sql`${t.status} in ('PENDING', 'AWAITING_PAYMENT', 'PAID')`),
    check('orders_currency_iqd', sql`${t.currency} = 'IQD'`),
    // Zero only for a 100% coupon (paid immediately, nothing to collect).
    check('orders_amount_positive', sql`${t.amountIqd} >= 0 and ${t.discountIqd} >= 0`),
    check('orders_paid_consistent', sql`(${t.status} <> 'PAID') or (${t.paidAt} is not null and ${t.invoiceNumber} is not null)`),
  ],
);

export const orderStatusHistory = pgTable(
  'order_status_history',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'restrict' }),
    fromStatus: orderStatus('from_status'),
    toStatus: orderStatus('to_status').notNull(),
    actorType: historyActor('actor_type').notNull(),
    actorAdminId: uuid('actor_admin_id').references(() => adminUsers.id, { onDelete: 'restrict' }),
    reason: text('reason'),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('order_status_history_order_idx').on(t.orderId, t.at)],
);

/** Gap-free yearly invoice sequence; incremented in the same transaction that marks an order PAID. */
export const invoiceCounters = pgTable('invoice_counters', {
  year: integer('year').primaryKey(),
  last: integer('last').notNull().default(0),
});

/** Generic fixed-window rate limiting for public endpoints (checkout, guest responses…). */
export const rateLimitBuckets = pgTable(
  'rate_limit_buckets',
  {
    key: text('key').notNull(),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    count: integer('count').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);
