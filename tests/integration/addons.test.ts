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
import { createExtraCard, setExtraCardStatus, updateExtraCardSide } from '@/server/extra-cards/cards';
import { createDraft } from '@/server/orders/drafts';
import { createOrder } from '@/server/orders/checkout';
import { markOrderPaid } from '@/server/orders/payment';
import { uploadWindow } from '@/server/guest-photos/service';
import { getSettings } from '@/server/settings/service';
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

  it('sells the photo QR alone at its own price, for the basic total, open from payment for the owner’s days', async () => {
    const v = visitor();
    await expect(createDraft(db(), { themeKey: 'addons', packageId: pkg('qr'), locale: 'ar', values: { person_1_name: 'سارة' }, extras: { guestPhotos: { on: true, cap: BASE_CAP + 50, perGuest: 5 } } }, v)).rejects.toMatchObject({ code: 'invalidFields' });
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
