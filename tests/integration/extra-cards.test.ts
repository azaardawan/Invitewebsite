import { describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { db } from '@/server/db/client';
import { auditLogs } from '@/server/db/schema';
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
import { DEFAULT_READY_PARAGRAPHS, parseParagraphs } from '@/catalog/extra-cards';
import { makeAdmin } from '../helpers';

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

  it('offers the general ready paragraphs plus the card’s own, or only its own', async () => {
    const actor = { adminId: (await makeAdmin()).id, ipHash: null };
    const card = await createExtraCard(db(), { name, priceIqd: 5000 }, actor);
    expect(await cardParagraphs(db(), card, 'en')).toEqual(DEFAULT_READY_PARAGRAPHS.en);
    await updateExtraCardParagraphs(db(), card.id, { replace: false, list: { en: ['Our own words.'] } }, actor);
    const added = (await getExtraCard(db(), card.id))!;
    expect(await cardParagraphs(db(), added, 'en')).toEqual([...DEFAULT_READY_PARAGRAPHS.en, 'Our own words.']);
    expect(await cardParagraphs(db(), added, 'ar')).toEqual(DEFAULT_READY_PARAGRAPHS.ar);
    await updateExtraCardParagraphs(db(), card.id, { replace: true, list: { en: ['Only this.'] } }, actor);
    expect(await cardParagraphs(db(), (await getExtraCard(db(), card.id))!, 'en')).toEqual(['Only this.']);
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
