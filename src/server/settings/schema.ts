import { z } from 'zod';

/**
 * Exchange rate used only to *display* approximate USD prices.
 * All payments are charged in IQD (owner decision N). Null hides the USD option.
 */
export const currencySettings = z.object({
  usdRateIqd: z.number().int().min(100).max(100_000).nullable(),
});

const i18nText = z.object({ ar: z.string(), en: z.string(), ckb: z.string().nullish(), bdn: z.string().nullish() });

/**
 * How customers pay while online payment (WAYL) isn't switched on: the
 * business WhatsApp number and owner-written payment instructions shown on the
 * private receipt.
 */
export const paymentSettings = z.object({
  /** E.164, e.g. +9647701234567. */
  whatsapp: z.string().regex(/^\+\d{8,15}$/).nullable(),
  manualInstructions: i18nText.nullable(),
});

const handle = z
  .string()
  .regex(/^[A-Za-z0-9._]{1,60}$/)
  .nullable();

/**
 * Public contact details shown in the footer and on the contact page. The
 * WhatsApp number is shared with payment settings (one business number).
 */
export const contactSettings = z.object({
  /** E.164 phone for calls, e.g. +9647701234567. */
  phone: z.string().regex(/^\+\d{8,15}$/).nullable(),
  email: z.email().max(254).nullable(),
  /** Usernames only (no @, no URL). */
  instagram: handle,
  facebook: handle,
  tiktok: handle,
  address: i18nText.nullable(),
  hours: i18nText.nullable(),
});

/**
 * The owner's top 3 themes, best first: shown together on the homepage, the first marked "Best seller" and the
 * other two "Top pick" wherever themes are listed.
 */
export const featuredSettings = z.object({
  themeIds: z.array(z.uuid()).max(3),
});

/**
 * Guest photo sharing (src/catalog/guest-photos.ts): offered at the end of the order form when `enabled`. The basic
 * price covers `baseCap` photos (750 until the owner changes it); each 50 more cost `stepPriceIqd`, up to `maxCap` in total.
 */
export const guestPhotoSettings = z.object({
  enabled: z.boolean(),
  basePriceIqd: z.number().int().min(0).max(100_000_000),
  stepPriceIqd: z.number().int().min(0).max(100_000_000),
  maxCap: z.number().int().min(50).max(20_000),
  /** Photos in total the basic price covers, the least a customer buys (owner, 2026-12-06), in steps of 50. */
  baseCap: z.number().int().min(50).max(20_000).multipleOf(50).default(750),
  /**
   * How long guests can upload (owner, 2026-12-06), for every customer (one customer's own times: Admin → the
   * invitation): with an event date, from `daysBefore` days before it to `daysAfter` days after (Baghdad days).
   */
  daysBefore: z.number().int().min(0).max(365).default(2),
  daysAfter: z.number().int().min(0).max(365).default(2),
  /** The photo QR code bought on its own (Add ons): open this many days from payment, at this price. */
  aloneDays: z.number().int().min(1).max(3650).default(7),
  alonePriceIqd: z.number().int().min(0).max(100_000_000).default(10_000),
  /** The photo QR code added to a separate card bought on its own (Add ons → Cards). */
  withCardPriceIqd: z.number().int().min(0).max(100_000_000).default(10_000),
});

/**
 * The signature board (src/catalog/signature-board.ts): offered at the end of the order form when `enabled`, on
 * designs with board artwork; `perBoard` people on each board, the next ones on another board.
 */
export const signatureBoardSettings = z.object({
  enabled: z.boolean(),
  priceIqd: z.number().int().min(0).max(100_000_000),
  perBoard: z.number().int().min(6).max(120),
});

/**
 * Referrals and rewards (src/server/referrals/referrals.ts, owner 2026-12-02): a paying customer's code gives a guest
 * `guestPercent` off their first order and earns the customer `rewardPercent` off a later order per paid referral, up to
 * `maxPercent` on one order. Off = no codes shown or accepted, and no new rewards; rewards already earned stay usable.
 */
export const referralSettings = z
  .object({
    enabled: z.boolean(),
    guestPercent: z.number().int().min(1).max(100),
    rewardPercent: z.number().int().min(1).max(100),
    maxPercent: z.number().int().min(1).max(100),
  })
  .refine((s) => s.rewardPercent <= s.maxPercent, { path: ['rewardPercent'] });

/**
 * Separate printable cards (src/catalog/extra-cards.ts): `enabled` offers them (with designs and in Add ons); the general
 * ready paragraphs per language (null = the platform's own, `DEFAULT_READY_PARAGRAPHS`).
 */
// 400, not PARAGRAPH_MAX: paragraphs saved before the 350 limit (owner, 2026-12-13) still read; Admin saves new ones at 350.
const paragraphList = z.array(z.string().min(1).max(400)).max(30);
export const extraCardSettings = z.object({
  enabled: z.boolean(),
  paragraphs: z.object({ ar: paragraphList.nullish(), en: paragraphList.nullish(), ckb: paragraphList.nullish(), bdn: paragraphList.nullish() }),
});

/**
 * Website looks (owner, 2026-12-12; src/server/looks/looks.ts): `auto` shows a look whose dates cover today (else the
 * normal look), `default` the normal look whatever the dates, or a look's id: that look now, whatever its dates.
 */
export const lookSettings = z.object({ choice: z.union([z.enum(['auto', 'default']), z.uuid()]) });
/** The home page's seasonal edition (`src/lib/seasons.ts`): `auto` = by its dates. */
export const seasonSettings = z.object({ choice: z.enum(['auto', 'classic', 'new-year']) });

/**
 * Ad pixels (owner, 2026-12-29; `src/components/ads/*`): the Meta (Facebook / Instagram) pixel's number and the TikTok
 * pixel's code, from each one's Events Manager. Null = that pixel is off. Public ids, not secrets.
 */
export const adsSettings = z.object({
  metaPixelId: z.string().regex(/^\d{8,20}$/).nullable(),
  tiktokPixelId: z.string().regex(/^[A-Z0-9]{8,32}$/).nullable(),
});

/** Add ons by section (`src/catalog/addons.ts`, owner 2026-12-31): the sections where each add-on is NOT offered. */
const sectionKeys = z.array(z.string().regex(/^[a-z0-9_-]{1,40}$/)).max(200);
export const addonSectionSettings = z.object({ cardOff: sectionKeys, photoQrOff: sectionKeys });

export const settingsData = z.object({
  currency: currencySettings.default({ usdRateIqd: null }),
  payment: paymentSettings.default({ whatsapp: null, manualInstructions: null }),
  contact: contactSettings.default({ phone: null, email: null, instagram: null, facebook: null, tiktok: null, address: null, hours: null }),
  featured: featuredSettings.default({ themeIds: [] }),
  guestPhotos: guestPhotoSettings.default({ enabled: true, basePriceIqd: 15_000, stepPriceIqd: 5_000, maxCap: 3_000, baseCap: 750, daysBefore: 2, daysAfter: 2, aloneDays: 7, alonePriceIqd: 10_000, withCardPriceIqd: 10_000 }),
  signatureBoard: signatureBoardSettings.default({ enabled: true, priceIqd: 25_000, perBoard: 30 }),
  extraCards: extraCardSettings.default({ enabled: true, paragraphs: {} }),
  referrals: referralSettings.default({ enabled: true, guestPercent: 20, rewardPercent: 20, maxPercent: 100 }),
  looks: lookSettings.default({ choice: 'auto' }),
  season: seasonSettings.default({ choice: 'auto' }),
  ads: adsSettings.default({ metaPixelId: null, tiktokPixelId: null }),
  addonSections: addonSectionSettings.default({ cardOff: [], photoQrOff: [] }),
});

export type SettingsData = z.infer<typeof settingsData>;
export type CurrencySettings = z.infer<typeof currencySettings>;
export type AdsSettings = z.infer<typeof adsSettings>;
export type AddonSectionSettings = z.infer<typeof addonSectionSettings>;
export type PaymentSettings = z.infer<typeof paymentSettings>;
export type ContactSettings = z.infer<typeof contactSettings>;
export type FeaturedSettings = z.infer<typeof featuredSettings>;
export type GuestPhotoSettings = z.infer<typeof guestPhotoSettings>;
export type SignatureBoardSettings = z.infer<typeof signatureBoardSettings>;
export type ExtraCardSettings = z.infer<typeof extraCardSettings>;
export type ReferralSettings = z.infer<typeof referralSettings>;
export type LookSettings = z.infer<typeof lookSettings>;
export type SeasonSettings = z.infer<typeof seasonSettings>;
