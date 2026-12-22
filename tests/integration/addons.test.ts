import { beforeAll, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { db } from '@/server/db/client';
import { invitations, orders } from '@/server/db/schema';
import { seedCatalog } from '@/server/catalog/seed';
import { syncThemesFromRegistry } from '@/server/catalog/themes';
import { addonPackages, ensureAddons } from '@/server/catalog/addons';
import { themeManifests } from '@/theme-registry';
import { storeImage } from '@/server/media/assets';
import { createExtraCard, getExtraCard, setExtraCardStatus, updateExtraCardSide } from '@/server/extra-cards/cards';
import { extraCardData } from '@/server/extra-cards/render';
import { createDraft } from '@/server/orders/drafts';
import { createOrder } from '@/server/orders/checkout';
import { markOrderPaid } from '@/server/orders/payment';
import { uploadWindow } from '@/server/guest-photos/service';
import { getSettings, updateGuestPhotoSettings } from '@/server/settings/service';
import { storefrontSections, storefrontTheme, storefrontThemes } from '@/server/storefront/catalog';
import { addonsOffer } from '@/server/storefront/addons';
import { BASE_CAP } from '@/catalog/guest-photos';
import { randomToken } from '@/lib/crypto';
import { ctx, ensureSeeded, makeAdmin } from '../helpers';

vi.mock('next/server', async (orig) => ({ ...(await orig<typeof import('next/server')>()), connection: async () => {} }));

let card: { id: string };
let pkgs: Awaited<ReturnType<typeof addonPackages>>;
const customer = { name: 'Customer', phone: '07701234567', email: 'c@example.com' };

beforeAll(async () => {
  await ensureSeeded();
  await seedCatalog(db());
  const actor = { adminId: (await makeAdmin()).id, ipHash: null };
  await syncThemesFromRegistry(db(), themeManifests().filter((m) => m.key === 'addons'), actor, { complete: false });
  await ensureAddons(db(), actor);
  // Run twice: nothing more to do.
  expect(await ensureAddons(db(), actor)).toEqual([]);
  pkgs = await addonPackages(db());
  card = await createExtraCard(db(), { name: { ar: 'وردي', en: 'Blush', ckb: 'پەمەیی', bdn: 'پەمبەیی' }, priceIqd: 6000 }, actor);
  const art = await storeImage(db(), await sharp({ create: { width: 300, height: 425, channels: 3, background: '#f4ddd6' } }).png().toBuffer(), { uploadedBy: null });
  await updateExtraCardSide(db(), card.id, 'front', { assetId: art.id, ink: '#222222', accent: '#7a1f3d', headingFont: 'ruqaa', bodyFont: 'sans', align: 'center', insetMm: 20, scale: 100 }, actor);
  await setExtraCardStatus(db(), card.id, 'ACTIVE', actor);
});

const pkg = (kind: 'card' | 'qr') => pkgs.find((p) => p.kind === kind)!.id;
const visitor = () => ({ ...ctx, ipHash: randomToken(8) });
const checkout = (previewToken: string, v: ReturnType<typeof visitor>) => createOrder(db(), { previewToken, customer, acceptedTerms: true, idempotencyKey: randomToken(18) }, v);

describe('Add ons (owner, 2026-12-06)', () => {
  it('is never listed as a design or an occasion, and offers the card and the photo QR', async () => {
    expect((await storefrontThemes()).some((t) => t.key === 'addons')).toBe(false);
    expect((await storefrontSections()).some((s) => s.key === 'addons')).toBe(false);
    expect(await storefrontTheme('addons')).toBeNull();
    const offer = await addonsOffer();
    expect(offer.card).toMatchObject({ packageId: pkg('card') });
    expect(offer.qr).toMatchObject({ packageId: pkg('qr'), priceIqd: (await getSettings(db())).guestPhotos.alonePriceIqd });
  });

  it('sells a card on its own (with the photo QR at the add-on price), and requires the card', async () => {
    const v = visitor();
    const values = { person_1_name: 'Sara', event_date: '2027-05-01' };
    await expect(createDraft(db(), { themeKey: 'addons', packageId: pkg('card'), locale: 'en', values, extras: { extraCard: { on: false, cardId: card.id, choice: 'ready:0', text: '', qr: { invitation: false, photos: false } } } }, v)).rejects.toMatchObject({ code: 'invalidFields' });
    const d = await createDraft(
      db(),
      { themeKey: 'addons', packageId: pkg('card'), locale: 'en', values, extras: { guestPhotos: { on: true, cap: BASE_CAP, perGuest: 5 }, extraCard: { on: true, cardId: card.id, choice: 'ready:0', text: '', qr: { invitation: true, photos: true } } } },
      v,
    );
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
    // No online invitation: only the photo QR can be on the card.
    expect(inv!.extraCard?.qr).toEqual({ invitation: false, photos: true });
    const o = await checkout(d.previewToken, v);
    const [order] = await db().select().from(orders).where(eq(orders.id, o.orderId));
    expect(order!.amountIqd).toBe(6000 + (await getSettings(db())).guestPhotos.withCardPriceIqd);
  });

  it('sells the photo QR alone at its own price, open from payment for the owner’s days', async () => {
    const v = visitor();
    await expect(createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'ar', values: { person_1_name: 'سارة' }, extras: { guestPhotos: { on: false, cap: BASE_CAP, perGuest: 5 } } }, v)).rejects.toMatchObject({ code: 'invalidFields' });
    const d = await createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'ar', values: { person_1_name: 'سارة' }, extras: { guestPhotos: { on: true, cap: BASE_CAP, perGuest: 10 } } }, v);
    const o = await checkout(d.previewToken, v);
    const settings = (await getSettings(db())).guestPhotos;
    const [order] = await db().select().from(orders).where(eq(orders.id, o.orderId));
    expect(order!.amountIqd).toBe(settings.alonePriceIqd);
    await markOrderPaid(db(), o.orderId, { kind: 'WAYL' });
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
    const paidAt = inv!.publishedAt!.getTime();
    expect((await uploadWindow(db(), inv!, new Date(paidAt + 3600_000))).open).toBe(true);
    expect((await uploadWindow(db(), inv!, new Date(paidAt + (settings.aloneDays + 1) * 86400_000))).open).toBe(false);
  });
});

describe('Add ons: more photos (owner, 2026-12-06)', () => {
  it('the photo QR alone takes more photos at the usual rate per 50, up to the usual most', async () => {
    const v = visitor();
    const settings = (await getSettings(db())).guestPhotos;
    const d = await createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'en', values: { person_1_name: 'Sara' }, extras: { guestPhotos: { on: true, cap: BASE_CAP + 100, perGuest: 5 } } }, v);
    const o = await checkout(d.previewToken, v);
    const [order] = await db().select().from(orders).where(eq(orders.id, o.orderId));
    expect(order!.amountIqd).toBe(settings.alonePriceIqd + 2 * settings.stepPriceIqd);
    await expect(
      createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'en', values: { person_1_name: 'Sara' }, extras: { guestPhotos: { on: true, cap: settings.maxCap + 50, perGuest: 5 } } }, visitor()),
    ).rejects.toMatchObject({ code: 'invalidFields' });
  });
});

describe('the photos in the basic price are the owner’s (owner, 2026-12-06)', () => {
  it('a lower minimum in Settings is what customers buy from, priced from there', async () => {
    const actor = { adminId: (await makeAdmin()).id, ipHash: null };
    const before = (await getSettings(db())).guestPhotos;
    await updateGuestPhotoSettings(db(), { ...before, baseCap: 500 }, actor);
    try {
      const values = { person_1_name: 'Sara' };
      const draft = (cap: number) => createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'en', values, extras: { guestPhotos: { on: true, cap, perGuest: 5 } } }, visitor());
      await expect(draft(450)).rejects.toMatchObject({ code: 'invalidFields' });
      const v = visitor();
      const d = await createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'en', values, extras: { guestPhotos: { on: true, cap: 550, perGuest: 5 } } }, v);
      const o = await checkout(d.previewToken, v);
      const [order] = await db().select().from(orders).where(eq(orders.id, o.orderId));
      expect(order!.amountIqd).toBe(before.alonePriceIqd + before.stepPriceIqd);
      await expect(updateGuestPhotoSettings(db(), { ...before, baseCap: 520 }, actor)).rejects.toThrow();
    } finally {
      await updateGuestPhotoSettings(db(), before, actor);
    }
  });
});

describe('signatures on the separate card (owner, 2026-12-22)', () => {
  const sig = async () =>
    `data:image/png;base64,${(await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="200"><path d="M20 150 C 120 20, 220 20, 320 150" stroke="#111" stroke-width="6" fill="none"/></svg>')).png().toBuffer()).toString('base64')}`;
  const cardOn = { on: true, cardId: '', choice: 'ready:0', text: '', qr: { invitation: false, photos: false } };

  it('stores the signatures drawn for the card (no signature pads in the package) and writes them on its back', async () => {
    const values = { person_1_name: 'Sara', person_2_name: 'Omar', event_date: '2027-05-01' };
    const d = await createDraft(db(), { themeKey: 'addons', packageId: pkg('card'), locale: 'en', values, extras: { signature: await sig(), signature2: await sig(), extraCard: { ...cardOn, cardId: card.id } } }, visitor());
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
    expect(inv!.signatureAssetId).not.toBeNull();
    expect(inv!.signature2AssetId).not.toBeNull();
    const data = await extraCardData(db(), inv!, (await getExtraCard(db(), card.id))!);
    expect(data.back.signatures).toHaveLength(2);
  });

  it('leaves the names when nothing is drawn', async () => {
    const d = await createDraft(db(), { themeKey: 'addons', packageId: pkg('card'), locale: 'en', values: { person_1_name: 'Sara', event_date: '2027-05-01' }, extras: { signature: 'none', signature2: 'none', extraCard: { ...cardOn, cardId: card.id } } }, visitor());
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
    expect(inv!.signatureAssetId).toBeNull();
    expect((await extraCardData(db(), inv!, (await getExtraCard(db(), card.id))!)).back.signatures).toEqual([]);
  });
});
