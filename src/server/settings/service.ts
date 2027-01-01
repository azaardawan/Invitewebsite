import 'server-only';
import type { z } from 'zod';
import { and, eq, inArray } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { themes, websiteSettings } from '@/server/db/schema';
import { CatalogError } from '@/server/catalog/common';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import {
  contactSettings,
  adsSettings,
  type AdsSettings,
  addonSectionSettings,
  type AddonSectionSettings,
  featuredSettings,
  currencySettings,
  paymentSettings,
  guestPhotoSettings,
  signatureBoardSettings,
  extraCardSettings,
  referralSettings,
  type ReferralSettings,
  settingsData,
  type ContactSettings,
  type FeaturedSettings,
  type CurrencySettings,
  type PaymentSettings,
  type SignatureBoardSettings,
  type SettingsData,
} from './schema';

/** Current settings with defaults for anything never set. */
export async function getSettings(db: DbOrTx): Promise<SettingsData> {
  const [row] = await db.select().from(websiteSettings).where(eq(websiteSettings.id, 1));
  const parsed = settingsData.safeParse(row?.data ?? {});
  return parsed.success ? parsed.data : settingsData.parse({});
}

export async function updateCurrencySettings(db: DbOrTx, input: CurrencySettings, actor: Actor) {
  const next = currencySettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, currency: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'settings.currency_updated',
      objectType: 'website_settings',
      objectId: '1',
      before: before.currency,
      after: next,
    });
    return data;
  });
}

export async function updatePaymentSettings(db: DbOrTx, input: PaymentSettings, actor: Actor) {
  const next = paymentSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, payment: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'settings.payment_updated',
      objectType: 'website_settings',
      objectId: '1',
      before: before.payment,
      after: next,
    });
    return data;
  });
}

export async function updateContactSettings(db: DbOrTx, input: ContactSettings, actor: Actor) {
  const next = contactSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, contact: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'settings.contact_updated',
      objectType: 'website_settings',
      objectId: '1',
      before: before.contact,
      after: next,
    });
    return data;
  });
}


/**
 * Sets the owner's top 3 themes (best first; fewer is fine, empty clears them). Each must be on sale and listed
 * once. Audited.
 */
export async function updateFeaturedThemes(db: DbOrTx, input: FeaturedSettings, actor: Actor) {
  const next = featuredSettings.parse(input);
  if (new Set(next.themeIds).size !== next.themeIds.length) throw new CatalogError('duplicateFeatured');
  return db.transaction(async (tx) => {
    if (next.themeIds.length) {
      const live = await tx.select({ id: themes.id }).from(themes).where(and(inArray(themes.id, next.themeIds), eq(themes.status, 'ACTIVE')));
      if (live.length !== next.themeIds.length) throw new CatalogError('featuredNotActive');
    }
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, featured: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'settings.featured_updated',
      objectType: 'website_settings',
      objectId: '1',
      before: before.featured,
      after: next,
    });
    return data;
  });
}

/** Guest photo sharing prices (Admin → Settings): the basic price, the rate per 50 photos more, the highest total. */
export async function updateGuestPhotoSettings(db: DbOrTx, input: z.input<typeof guestPhotoSettings>, actor: Actor) {
  const next = guestPhotoSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, guestPhotos: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.guest_photos_updated', objectType: 'website_settings', objectId: '1', before: before.guestPhotos, after: next });
    return data;
  });
}

/** The signature board (Admin → Settings): offered or not, its price, and how many people go on one board. */
export async function updateSignatureBoardSettings(db: DbOrTx, input: SignatureBoardSettings, actor: Actor) {
  const next = signatureBoardSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, signatureBoard: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.signature_board_updated', objectType: 'website_settings', objectId: '1', before: before.signatureBoard, after: next });
    return data;
  });
}

/** Referrals and rewards (Admin → Referrals): on or off, the guest's discount, the reward per referral, and the most off one order. */
export async function updateReferralSettings(db: DbOrTx, input: ReferralSettings, actor: Actor) {
  const next = referralSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, referrals: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.referrals_updated', objectType: 'website_settings', objectId: '1', before: before.referrals, after: next });
    return data;
  });
}

export async function updateExtraCardSettings(db: DbOrTx, input: z.input<typeof extraCardSettings>, actor: Actor) {
  const next = extraCardSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, extraCards: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.extra_cards_updated', objectType: 'website_settings', objectId: '1', before: before.extraCards, after: next });
    return data;
  });
}

/** Add ons by section: the sections where the separate card / the photo QR code is not offered. Audited. */
export async function updateAddonSectionSettings(db: DbOrTx, input: AddonSectionSettings, actor: Actor) {
  const parsed = addonSectionSettings.parse(input);
  const next = { cardOff: [...new Set(parsed.cardOff)].sort(), photoQrOff: [...new Set(parsed.photoQrOff)].sort() };
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, addonSections: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.addon_sections_updated', objectType: 'website_settings', objectId: '1', before: before.addonSections, after: next });
    return data;
  });
}

/** The ad pixels' ids (Meta, TikTok; null = off). Audited. */
export async function updateAdsSettings(db: DbOrTx, input: AdsSettings, actor: Actor) {
  const next = adsSettings.parse(input);
  return db.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    const data: SettingsData = { ...before, ads: next };
    await tx.update(websiteSettings).set({ data, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'settings.ads_updated', objectType: 'website_settings', objectId: '1', before: before.ads, after: next });
    return data;
  });
}
