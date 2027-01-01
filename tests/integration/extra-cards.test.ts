import { beforeAll, describe, expect, it } from 'vitest';
import { and, desc, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { db } from '@/server/db/client';
import { auditLogs, extraCards } from '@/server/db/schema';
import { storeImage } from '@/server/media/assets';
import {
  cardOnSale,
  cardParagraphs,
  createExtraCard,
  extraCardEdits,
  getExtraCard,
  listExtraCards,
  saveExtraCardEdits,
  setExtraCardStatus,
  updateExtraCardParagraphs,
  updateExtraCardSide,
} from '@/server/extra-cards/cards';
import { extraCardSample } from '@/server/extra-cards/render';
import { DEFAULT_READY_PARAGRAPHS, PARAGRAPH_MAX, parseParagraphs } from '@/catalog/extra-cards';
import { suggestedParagraphs } from '@/catalog/suggested-paragraphs';
import { makeAdmin, ctx } from '../helpers';
import { activeTheme, weddingValues } from '../fixtures';
import { createDraft } from '@/server/orders/drafts';
import { createOrder } from '@/server/orders/checkout';
import { invitations, orders } from '@/server/db/schema';
import { randomToken } from '@/lib/crypto';
import { extraCardData } from '@/server/extra-cards/render';

let shop: Awaited<ReturnType<typeof activeTheme>>;
beforeAll(async () => {
  shop = await activeTheme();
});

async function cardForSale(priceIqd = 8000) {
  const actor = { adminId: (await makeAdmin()).id, ipHash: null };
  const card = await createExtraCard(db(), { name, priceIqd }, actor);
  const png = await sharp({ create: { width: 300, height: 425, channels: 3, background: '#e8dcc8' } }).png().toBuffer();
  const art = await storeImage(db(), png, { uploadedBy: null });
  await updateExtraCardSide(db(), card.id, 'front', { ...style, assetId: art.id }, actor);
  await setExtraCardStatus(db(), card.id, 'ACTIVE', actor);
  return { card, actor };
}

const style = { ink: '#222222', accent: '#7a1f3d', headingFont: 'ruqaa', bodyFont: 'sans', align: 'center', insetMm: 20, scale: 110 } as const;
const name = { ar: 'وردي', en: 'Blush', ckb: 'پەمەیی', bdn: 'پەمبەیی' };

describe('separate printable cards (owner, 2026-12-06)', () => {
  it('numbers each card for good, sells it only with its front artwork, and audits every change', async () => {
    const actor = { adminId: (await makeAdmin()).id, ipHash: null };
    const a = await createExtraCard(db(), { name, priceIqd: 7000 }, actor);
    const b = await createExtraCard(db(), { name, priceIqd: 9000 }, actor);
    expect(b.number).toBeGreaterThan(a.number);
    expect(a.status).toBe('HIDDEN');
    await expect(setExtraCardStatus(db(), a.id, 'ACTIVE', actor)).rejects.toMatchObject({ code: 'cardNeedsArtwork' });

    const png = await sharp({ create: { width: 600, height: 850, channels: 3, background: '#f4ddd6' } }).png().toBuffer();
    const art = await storeImage(db(), png, { uploadedBy: null });
    await updateExtraCardSide(db(), a.id, 'front', { ...style, assetId: art.id }, actor);
    await setExtraCardStatus(db(), a.id, 'ACTIVE', actor);
    expect((await cardOnSale(db(), a.id))?.front?.src).toBeTruthy();
    expect(await cardOnSale(db(), b.id)).toBeNull();
    expect((await listExtraCards(db(), { onSale: true })).map((c) => c.id)).toContain(a.id);
    // The front can't be taken off a card on sale.
    await expect(updateExtraCardSide(db(), a.id, 'front', { ...style, assetId: null }, actor, { remove: true })).rejects.toMatchObject({ code: 'cardNeedsArtwork' });

    const audits = await db().select().from(auditLogs).where(and(eq(auditLogs.objectType, 'extra_card'), eq(auditLogs.objectId, a.id)));
    expect(audits.map((x) => x.action).sort()).toEqual(['extra_card.created', 'extra_card.side_updated', 'extra_card.status_changed']);
  });

  it('offers the general ready paragraphs plus the card’s own, or only its own, then the suggested ones', async () => {
    const actor = { adminId: (await makeAdmin()).id, ipHash: null };
    const card = await createExtraCard(db(), { name, priceIqd: 5000 }, actor);
    // The owner's suggested paragraphs for a card's back come after (owner, 2026-12-18); a newborn's are its own.
    const tips = (l: 'en' | 'ar', occasion: string | null = null) => suggestedParagraphs(occasion, 'card', l, PARAGRAPH_MAX);
    expect(tips('en').length).toBeGreaterThan(0);
    expect(await cardParagraphs(db(), card, 'en')).toEqual([...DEFAULT_READY_PARAGRAPHS.en, ...tips('en')]);
    expect(await cardParagraphs(db(), card, 'en', 'newborn')).toEqual([...DEFAULT_READY_PARAGRAPHS.en, ...tips('en', 'newborn')]);
    expect(tips('en', 'newborn')).not.toEqual(tips('en'));
    await updateExtraCardParagraphs(db(), card.id, { replace: false, list: { en: ['Our own words.'] } }, actor);
    const added = (await getExtraCard(db(), card.id))!;
    expect(await cardParagraphs(db(), added, 'en')).toEqual([...DEFAULT_READY_PARAGRAPHS.en, 'Our own words.', ...tips('en')]);
    expect(await cardParagraphs(db(), added, 'ar')).toEqual([...DEFAULT_READY_PARAGRAPHS.ar, ...tips('ar')]);
    await updateExtraCardParagraphs(db(), card.id, { replace: true, list: { en: ['Only this.'] } }, actor);
    expect(await cardParagraphs(db(), (await getExtraCard(db(), card.id))!, 'en')).toEqual(['Only this.', ...tips('en')]);
    expect(parseParagraphs('One\nline.\n\n\nTwo.\n\n')).toEqual(['One line.', 'Two.']);
  });

  it('keeps the owner’s placement of its texts, and draws its QR codes as chosen', async () => {
    const actor = { adminId: (await makeAdmin()).id, ipHash: null };
    const card = await createExtraCard(db(), { name, priceIqd: 5000 }, actor);
    await saveExtraCardEdits(db(), card.id, 'card:front', { 'qr:0': { x: 0.1, y: -0.05, s: 1, r: 0 } }, actor);
    await expect(saveExtraCardEdits(db(), card.id, 'invitation', {}, actor)).rejects.toThrow();
    const saved = (await getExtraCard(db(), card.id))!;
    expect(extraCardEdits(saved)['card:front']?.['qr:0']?.x).toBe(0.1);
    const none = await extraCardSample(saved, 'en', { paragraph: 'Hello', qr: { invitation: false, photos: false } });
    expect(none.props.qrDataUrl).toBeNull();
    expect(none.back.message).toBe('Hello');
    const both = await extraCardSample(saved, 'en', { paragraph: 'Hello', qr: { invitation: true, photos: true } });
    expect(both.props.qrDataUrl).toMatch(/^data:image\/png/);
    expect(both.props.photoQrDataUrl).toMatch(/^data:image\/png/);
  });
});

describe('separate card with a design order', () => {
  it('stores the chosen card, paragraph and QR codes, and adds its price at checkout', async () => {
    const { card } = await cardForSale(8000);
    const visitor = { ...ctx, ipHash: randomToken(8) };
    const base = { themeKey: shop.theme.key, packageId: shop.full.id, locale: 'en' as const, values: weddingValues() };
    // A paragraph that isn't offered, and an empty own one, are refused.
    await expect(createDraft(db(), { ...base, extras: { extraCard: { on: true, cardId: card.id, choice: 'ready:99', text: '', qr: { invitation: true, photos: false } } } }, visitor)).rejects.toMatchObject({ code: 'invalidFields' });
    await expect(createDraft(db(), { ...base, extras: { extraCard: { on: true, cardId: card.id, choice: 'own', text: '  ', qr: { invitation: true, photos: false } } } }, visitor)).rejects.toMatchObject({ code: 'invalidFields' });
    const d = await createDraft(db(), { ...base, extras: { extraCard: { on: true, cardId: card.id, choice: 'ready:1', text: '', qr: { invitation: true, photos: true } } } }, visitor);
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
    // The ready paragraph is copied; the photo QR only with guest photo sharing (not bought here).
    expect(inv!.extraCard).toMatchObject({ cardId: card.id, choice: 'ready:1', paragraph: DEFAULT_READY_PARAGRAPHS.en[1], qr: { invitation: true, photos: false } });
    const data = await extraCardData(db(), inv!, (await getExtraCard(db(), card.id))!);
    expect(data.back.message).toBe(DEFAULT_READY_PARAGRAPHS.en[1]);
    expect(data.props.qrDataUrl).toMatch(/^data:image/);
    expect(data.props.photoQrDataUrl).toBeNull();

    const o = await createOrder(db(), { previewToken: d.previewToken, customer: { name: 'Customer', phone: '07701234567', email: 'c@example.com' }, acceptedTerms: true, idempotencyKey: randomToken(18) }, visitor);
    const [order] = await db().select().from(orders).where(eq(orders.id, o.orderId));
    expect(order!.amountIqd).toBe(shop.full.priceIqd + 8000);
    expect((order!.snapshot as { pricing: { extraCard: { priceIqd: number; number: number } } }).pricing.extraCard).toMatchObject({ priceIqd: 8000, number: card.number });
  });

  it('refuses checkout once the chosen card is no longer on sale', async () => {
    const { card, actor } = await cardForSale(5000);
    const visitor = { ...ctx, ipHash: randomToken(8) };
    const d = await createDraft(db(), { themeKey: shop.theme.key, packageId: shop.full.id, locale: 'ar', values: weddingValues(), extras: { extraCard: { on: true, cardId: card.id, choice: 'own', text: 'كلماتنا', qr: { invitation: false, photos: false } } } }, visitor);
    await setExtraCardStatus(db(), card.id, 'HIDDEN', actor);
    await expect(createOrder(db(), { previewToken: d.previewToken, customer: { name: 'زبون', phone: '07701234567', email: 'c@example.com' }, acceptedTerms: true, idempotencyKey: randomToken(18) }, visitor)).rejects.toMatchObject({ code: 'invalidFields' });
  });
});

describe('card styles (owner, 2026-12-16: the six references as separate cards)', () => {
  it('draws a styled card at its own size with an upright back in its style, QR codes in its ink, and audits the style', async () => {
    const { card, actor } = await cardForSale();
    const { updateExtraCard } = await import('@/server/extra-cards/cards');
    await updateExtraCard(db(), card.id, { name, priceIqd: 8000, style: 'cornflower-slim' }, actor);
    const styled = (await getExtraCard(db(), card.id))!;
    expect(styled.style).toBe('cornflower-slim');
    // Its back is in its style even without back artwork (the front's artwork).
    expect(styled.front?.style).toBe('cornflower-slim');
    expect(styled.back).toMatchObject({ style: 'cornflower-slim', src: styled.front!.src });
    const data = await extraCardSample(styled, 'en', { paragraph: 'With love', qr: { invitation: true, photos: true } });
    expect([data.page.width, data.page.height]).toEqual(['118mm', '210mm']);
    expect([data.backPage.width, data.backPage.height]).toEqual(['118mm', '210mm']);
    expect(data.props.photoQrDataUrl).toMatch(/^data:image\/png/);
    const [audit] = await db()
      .select()
      .from(auditLogs)
      .where(and(eq(auditLogs.action, 'extra_card.updated'), eq(auditLogs.objectId, card.id)));
    expect(audit?.after).toMatchObject({ style: 'cornflower-slim' });

    // Leaving the style out keeps it; null goes back to the plain layout (A5, landscape back).
    await updateExtraCard(db(), card.id, { name, priceIqd: 9000 }, actor);
    expect((await getExtraCard(db(), card.id))!.style).toBe('cornflower-slim');
    await updateExtraCard(db(), card.id, { name, priceIqd: 9000, style: null }, actor);
    const plain = (await getExtraCard(db(), card.id))!;
    expect(plain.front?.style).toBeUndefined();
    expect(plain.back).toBeNull();
    const a5 = await extraCardSample(plain, 'en', { paragraph: 'x', qr: { invitation: true, photos: false } });
    expect([a5.backPage.width, a5.backPage.height]).toEqual(['210mm', '148mm']);
    await expect(updateExtraCard(db(), card.id, { name, priceIqd: 9000, style: 'not-a-style' as never }, actor)).rejects.toThrow();
  });

  it('adds each styled card once, hidden at price 0, each with its artwork (C3\'s front its own)', async () => {
    const { applyOwnerCards } = await import('@/server/extra-cards/owner-cards');
    await applyOwnerCards(db());
    expect(await applyOwnerCards(db())).toEqual([]);
    const styled = (await listExtraCards(db())).filter((c) => c.style);
    for (const key of ['blue-sprig', 'plum-gold', 'ivory-poppy', 'rose-arch', 'cornflower-slim', 'cornflower-frame', 'white-roses']) {
      const mine = styled.filter((c) => c.style === key);
      expect(mine.length, key).toBe(1);
      expect(mine[0]).toMatchObject({ status: 'HIDDEN', priceIqd: 0 });
      // Both sides the same artwork, but a style with its front's own (C3's big poppies, owner 2026-12-22).
      if (key === 'ivory-poppy') expect(mine[0]!.stored.front?.assetId).not.toBe(mine[0]!.stored.back?.assetId);
      else expect(mine[0]!.stored.back?.assetId).toBe(mine[0]!.stored.front?.assetId);
    }
  });

  it('gives a card added before its front had its own artwork that artwork, once, unless the owner changed its front', async () => {
    const { applyOwnerCards } = await import('@/server/extra-cards/owner-cards');
    await applyOwnerCards(db());
    const card = (await listExtraCards(db())).find((c) => c.style === 'ivory-poppy')!;
    const back = card.stored.back!;
    // As added on 2026-12-16: the back's artwork on both sides, before the front's own existed.
    await db().update(extraCards).set({ front: back }).where(eq(extraCards.id, card.id));
    await db().delete(auditLogs).where(and(eq(auditLogs.action, 'extra_card.style_front_art'), eq(auditLogs.objectId, card.id)));
    expect((await applyOwnerCards(db())).join()).toContain("front's own artwork");
    const after = (await listExtraCards(db())).find((c) => c.id === card.id)!;
    expect(after.stored.front?.assetId).not.toBe(back.assetId);
    // Once: the owner putting the back's picture on the front again is kept.
    await db().update(extraCards).set({ front: back }).where(eq(extraCards.id, card.id));
    expect(await applyOwnerCards(db())).toEqual([]);
  });
});

// Add ons by section (owner, 2026-12-31): the owner unticks the sections where an add-on isn't offered.
describe('add ons by section', () => {
  it('leaves the card and the photo QR out of the order form and refuses them where the owner switched them off', async () => {
    const { card, actor } = await cardForSale(8000);
    const { updateAddonSectionSettings } = await import('@/server/settings/service');
    const { orderFormExtras } = await import('@/server/storefront/order');
    const visitor = { ...ctx, ipHash: randomToken(8) };
    const base = { themeKey: shop.theme.key, packageId: shop.full.id, locale: 'en' as const, values: weddingValues() };
    const event = { event: { occasion: 'wedding' } };
    const xc = { on: true, cardId: card.id, choice: 'ready:1', text: '', qr: { invitation: true, photos: false } };
    const gp = { on: true, cap: 750, perGuest: 10 };
    const FEATURES = ['music', 'map', 'rsvp', 'print_card'] as const;
    const FIELDS = Object.keys(weddingValues());
    try {
      // The card off in weddings only: the photo QR stays, and a couples-only list changes nothing here.
      await updateAddonSectionSettings(db(), { cardOff: ['wedding'], photoQrOff: ['couples'] }, actor);
      const off = await orderFormExtras('en', shop.theme.id, FEATURES, event, FIELDS);
      expect(off.extraCard).toBeUndefined();
      expect(off.guestPhotos).toBeDefined();
      await expect(createDraft(db(), { ...base, extras: { extraCard: xc } }, visitor)).rejects.toMatchObject({ code: 'invalidFields' });
      await createDraft(db(), { ...base, extras: { guestPhotos: gp } }, visitor);

      // The photo QR off in weddings too; an order already holding the card keeps it.
      await updateAddonSectionSettings(db(), { cardOff: [], photoQrOff: [] }, actor);
      const d = await createDraft(db(), { ...base, extras: { extraCard: xc } }, visitor);
      await updateAddonSectionSettings(db(), { cardOff: ['wedding'], photoQrOff: ['wedding'] }, actor);
      expect((await orderFormExtras('en', shop.theme.id, FEATURES, event, FIELDS)).guestPhotos).toBeUndefined();
      await expect(createDraft(db(), { ...base, extras: { guestPhotos: gp } }, visitor)).rejects.toMatchObject({ code: 'invalidFields' });
      const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
      expect(inv!.extraCard).toMatchObject({ cardId: card.id });
      const kept = await orderFormExtras('en', shop.theme.id, FEATURES, { ...event, extraCard: inv!.extraCard }, FIELDS);
      expect(kept.extraCard).toBeDefined();

      const [log] = await db().select().from(auditLogs).where(eq(auditLogs.action, 'settings.addon_sections_updated')).orderBy(desc(auditLogs.at)).limit(1);
      expect(log!.after).toEqual({ cardOff: ['wedding'], photoQrOff: ['wedding'] });
    } finally {
      await updateAddonSectionSettings(db(), { cardOff: [], photoQrOff: [] }, actor);
    }
  });
});
