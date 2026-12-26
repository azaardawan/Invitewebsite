import 'server-only';
import { DEFAULT_PER_GUEST, addonPhotoPricing, guestPhotoPrice } from '@/catalog/guest-photos';
import { ADDONS_KEY, addonKindOf } from '@/catalog/addons';
import { listPhotos, photoSpec } from '@/server/photos/photos';
import { and, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import type { DbOrTx } from '@/server/db/client';
import { customers, invitations, orderStatusHistory, orders, sections, themes, type I18nContent } from '@/server/db/schema';
import { cardOnSale } from '@/server/extra-cards/cards';
import { placeOptionalIn } from '@/server/catalog/occasions';
import { recordAudit } from '@/server/audit/audit';
import type { RequestContext } from '@/server/auth/request-context';
import { consumeRateLimit } from '@/server/rate-limit';
import { getSettings } from '@/server/settings/service';
import { normalizePhone } from '@/lib/phone';
import { orderNumber } from '@/lib/ids';
import { OrderError, loadPurchasable, sameSet } from './common';
import { acceptedVersions } from '@/server/legal/policies';
import { trackEvent } from '@/server/analytics/events';
import { missingWording, type ThemeManifest } from '@/theme-sdk/manifest';
import { redeemCoupon } from './coupons';
import { checkoutDiscount, recordCheckoutDiscount } from '@/server/referrals/referrals';
import { markOrderPaid } from './payment';
import { findByPreviewToken } from './drafts';
import { accessCodeFor, accessCodeHash, receiptTokenFor, receiptTokenHash } from './tokens';
import { validateFieldValues } from './validation';
import type { TestLevel } from '@/catalog/test-orders';

const customerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(30),
  email: z.email().max(254).transform((e) => e.toLowerCase()),
});

export type CheckoutInput = {
  previewToken: string;
  customer: { name: string; phone: string; email: string };
  acceptedTerms: boolean;
  /** Generated once per checkout screen; resubmits (double tap, refresh) reuse it. */
  idempotencyKey: string;
  /** Optional discount code: one from Admin → Coupons, or a friend's referral code. */
  couponCode?: string;
  /** Use the customer's own rewards instead (never with a code), with the proof of their phone check. */
  useRewards?: boolean;
  rewardsProof?: string | null;
};

export type CheckoutResult = { orderId: string; orderNumber: string; receiptToken: string; amountIqd: number; reused: boolean };

/**
 * Step 2 of buying: turns a draft into an order with an immutable snapshot of
 * exactly what is being bought and at what price. Payment (WAYL) comes next (M6).
 * Safe to call repeatedly: the same checkout never creates two orders.
 */
/** `test`: the owner's test order at that level (src/server/orders/test-orders.ts): marked, not counted in analytics. */
export async function createOrder(db: DbOrTx, input: CheckoutInput, ctx: RequestContext, now = new Date(), opts: { test?: TestLevel | 'view' } = {}): Promise<CheckoutResult> {
  if (!input.acceptedTerms) throw new OrderError('termsRequired');
  const c = customerSchema.safeParse(input.customer);
  const phone = c.success ? normalizePhone(c.data.phone) : null;
  if (!c.success || !phone) throw new OrderError('invalidCustomer', phone ? {} : { phone: 'invalidPhone' });
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(input.idempotencyKey)) throw new OrderError('invalidCustomer');

  const reuse = (order: typeof orders.$inferSelect): CheckoutResult => ({
    orderId: order.id,
    orderNumber: order.orderNumber,
    receiptToken: receiptTokenFor(order),
    amountIqd: order.amountIqd,
    reused: true,
  });

  const [existing] = await db.select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey));
  if (existing) return reuse(existing);
  if (ctx.ipHash && !(await consumeRateLimit(db, `checkout:${ctx.ipHash}`, 10, 3600, now))) throw new OrderError('rateLimited');

  return db.transaction(async (tx) => {
    const draft = await findByPreviewToken(tx, input.previewToken, now);
    if (!draft) throw new OrderError('previewExpired');
    const [inv] = await tx.select().from(invitations).where(eq(invitations.id, draft.id)).for('update');

    // The order already exists (a double tap returns it above, by its idempotency key). Never hand its
    // receipt link to someone who only holds the preview link: that link may have been shared.
    const [active] = await tx
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.invitationId, inv!.id), inArray(orders.status, ['PENDING', 'AWAITING_PAYMENT', 'PAID'])));
    if (active) throw new OrderError('alreadyOrdered');
    if (inv!.status !== 'DRAFT') throw new OrderError('locked');

    // Re-check availability and price now (the theme may have been archived or re-priced since the draft).
    const [themeRow] = await tx.select({ key: themes.key }).from(themes).where(eq(themes.id, inv!.themeId));
    const p = await loadPurchasable(tx, themeRow!.key, inv!.packageId, { test: Boolean(opts.test) });
    if (p.version.id !== inv!.themeVersionId || !sameSet(p.pkg.fieldKeys, inv!.fieldKeys) || !sameSet(p.pkg.featureKeys, inv!.featureKeys)) {
      throw new OrderError('packageChanged');
    }
    const fields = validateFieldValues(inv!.fieldValues, inv!.fieldKeys, p.defs, now, { optionalPlace: await placeOptionalIn(tx, inv!.sectionId) });
    if (!fields.ok) throw new OrderError('invalidFields', fields.errors);
    // A design that needs photos (manifest `photos.min`) is not ordered without them.
    const photos = await photoSpec(tx, inv!);
    if (photos && photos.min > 0 && (await listPhotos(tx, inv!.id)).length < photos.min) throw new OrderError('photosMissing');
    // A guided design's own required texts (e.g. the museum's letter).
    if (missingWording((p.version.manifest as ThemeManifest).wording ?? [], inv!.wording).length) throw new OrderError('textsMissing');
    // Like the price, the online time is the package's at checkout (the owner may have changed it since the draft).
    // So are its photo and video counts and its colour sets.
    if (
      inv!.lifetime !== p.pkg.lifetime ||
      inv!.photoLimit !== p.pkg.photoLimit ||
      inv!.videoLimit !== p.pkg.videoLimit ||
      JSON.stringify(inv!.paletteIds ?? null) !== JSON.stringify(p.pkg.paletteIds ?? null)
    ) {
      await tx
        .update(invitations)
        .set({ lifetime: p.pkg.lifetime, photoLimit: p.pkg.photoLimit, videoLimit: p.pkg.videoLimit, paletteIds: p.pkg.paletteIds })
        .where(eq(invitations.id, inv!.id));
    }

    const [customer] = await tx
      .insert(customers)
      .values({ name: c.data.name, phoneE164: phone, email: c.data.email })
      .returning();
    const { currency, guestPhotos: photoPricing, signatureBoard: boardPricing } = await getSettings(tx);
    // Guest photo sharing (add-on): priced from its total at today's rates.
    // From Add ons: the photo QR at its own price, alone or with a card (src/catalog/addons.ts); and one of the two.
    const addonKind = p.theme.key === ADDONS_KEY ? addonKindOf(p.pkg.fieldKeys) : null;
    if (addonKind === 'card' && !inv!.extraCard) throw new OrderError('invalidFields', { extraCard: 'required' });
    if (addonKind === 'qr' && !inv!.guestPhotosCap) throw new OrderError('invalidFields', { guestPhotos: 'required' });
    const photoPrice = addonKind ? addonPhotoPricing(photoPricing, addonKind === 'card') : photoPricing;
    const addOn = inv!.guestPhotosCap ? { cap: inv!.guestPhotosCap, perGuest: inv!.guestPhotosPerGuest ?? DEFAULT_PER_GUEST, priceIqd: guestPhotoPrice(inv!.guestPhotosCap, photoPrice) } : null;
    // The signature board (add-on): the owner's price today.
    const boardAddOn = inv!.signatureBoard ? { priceIqd: boardPricing.priceIqd, perBoard: boardPricing.perBoard } : null;
    // A separate card (add-on): its price today, only while it is still on sale.
    const card = inv!.extraCard ? await cardOnSale(tx, inv!.extraCard.cardId) : null;
    if (inv!.extraCard && !card) throw new OrderError('invalidFields', { extraCard: 'unavailable' });
    const cardAddOn = card ? { id: card.id, number: card.number, name: card.name, priceIqd: card.priceIqd } : null;
    const snapshot = {
      theme: { id: p.theme.id, key: p.theme.key, name: p.theme.name },
      themeVersion: { id: p.version.id, codeRef: p.version.codeRef },
      section: p.section ? { id: p.section.id, key: p.section.key, name: p.section.name } : null,
      package: {
        id: p.pkg.id,
        name: p.pkg.name,
        description: p.pkg.description,
        priceIqd: p.pkg.priceIqd,
        fieldKeys: p.pkg.fieldKeys,
        featureKeys: p.pkg.featureKeys,
        lifetime: p.pkg.lifetime,
      },
      customer: { name: c.data.name, phone, email: c.data.email },
      invitation: { publicId: inv!.publicId, locale: inv!.locale, fieldValues: fields.values },
      pricing: { amountIqd: p.pkg.priceIqd, currency: 'IQD', displayUsdRateIqd: currency.usdRateIqd } as {
        amountIqd: number;
        currency: 'IQD';
        displayUsdRateIqd: number | null;
        listPriceIqd?: number;
        discountIqd?: number;
        couponCode?: string | null;
        /** Which discount the order took (one only): a coupon, a referral code, or the customer's rewards. */
        discountKind?: 'coupon' | 'referral' | 'rewards' | null;
        discountPercent?: number | null;
        guestPhotos?: { cap: number; perGuest: number; priceIqd: number } | null;
        signatureBoard?: { priceIqd: number; perBoard: number } | null;
        extraCard?: { id: string; number: number; name: I18nContent; priceIqd: number } | null;
      },
      createdAt: now.toISOString(),
    };

    // One discount (owner, 2026-12-02): a coupon, a friend's referral code, or the customer's own rewards, checked
    // (and a coupon counted) inside this transaction; 100% off leaves nothing to pay.
    // It is taken off the whole price, the add-ons included (owner, 2026-11-26).
    const subtotalIqd = p.pkg.priceIqd + (addOn?.priceIqd ?? 0) + (boardAddOn?.priceIqd ?? 0) + (cardAddOn?.priceIqd ?? 0);
    const discount = await checkoutDiscount(
      tx,
      { code: input.couponCode, useRewards: input.useRewards, rewardsProof: input.rewardsProof, phoneE164: phone, subtotalIqd, themeId: p.theme.id, now },
      redeemCoupon,
    );
    const discountIqd = discount?.discountIqd ?? 0;
    const coupon = discount?.kind === 'coupon' ? discount : null;
    const amountIqd = subtotalIqd - discountIqd;
    snapshot.pricing = {
      ...snapshot.pricing,
      amountIqd,
      listPriceIqd: subtotalIqd,
      discountIqd,
      couponCode: discount?.kind === 'coupon' || discount?.kind === 'referral' ? discount.code : null,
      discountKind: discount?.kind ?? null,
      discountPercent: discount?.kind === 'referral' ? discount.guestPercent : discount?.kind === 'rewards' ? discount.percent : null,
      guestPhotos: addOn,
      signatureBoard: boardAddOn,
      extraCard: cardAddOn,
    };

    // Newborn invitations accept their own terms (once the owner has published them).
    const [section] = inv!.sectionId ? await tx.select({ key: sections.key }).from(sections).where(eq(sections.id, inv!.sectionId)) : [];
    const legal = await acceptedVersions(tx, section?.key);
    let order: typeof orders.$inferSelect | undefined;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      [order] = await tx
        .insert(orders)
        .values({
          orderNumber: orderNumber(),
          customerId: customer!.id,
          invitationId: inv!.id,
          amountIqd,
          couponId: coupon?.couponId ?? null,
          discountIqd,
          snapshot,
          legalAcceptance: { ...legal, acceptedAt: now.toISOString(), ipHash: ctx.ipHash, userAgent: ctx.userAgent },
          receiptTokenHash: 'pending',
          idempotencyKey: input.idempotencyKey,
          testLevel: opts.test ?? null,
        })
        .onConflictDoNothing({ target: orders.orderNumber })
        .returning();
    }
    if (!order) throw new Error('Could not allocate an order number');
    const receiptToken = receiptTokenFor(order);
    await tx
      .update(orders)
      .set({ receiptTokenHash: receiptTokenHash(receiptToken), accessCodeHash: accessCodeHash(accessCodeFor(order)) })
      .where(eq(orders.id, order.id));
    await tx
      .update(invitations)
      .set({ status: 'AWAITING_PAYMENT', fieldValues: fields.values, musicTrackId: p.theme.musicTrackId })
      .where(eq(invitations.id, inv!.id));
    await recordCheckoutDiscount(tx, discount, order.id, phone);
    await tx.insert(orderStatusHistory).values({ orderId: order.id, fromStatus: null, toStatus: 'PENDING', actorType: 'CUSTOMER' });
    await recordAudit(tx, {
      actorType: 'CUSTOMER',
      action: 'order.created',
      objectType: 'order',
      objectId: order.id,
      after: {
        orderNumber: order.orderNumber,
        amountIqd: order.amountIqd,
        theme: p.theme.key,
        package: p.pkg.id,
        coupon: coupon?.code ?? null,
        discountIqd,
        discount: discount ? { kind: discount.kind, ...(discount.kind === 'referral' ? { code: discount.code } : discount.kind === 'rewards' ? { percent: discount.percent, rewards: discount.referralIds.length } : {}) } : null,
      },
      ipHash: ctx.ipHash,
    });
    if (!opts.test) await trackEvent(tx, { name: 'order_placed', locale: inv!.locale, themeId: p.theme.id, packageId: p.pkg.id, invitationId: inv!.id, orderId: order.id, occurredAt: now });
    if (amountIqd === 0 && !opts.test) await markOrderPaid(tx, order.id, { kind: 'COUPON', code: discount?.kind === 'rewards' ? 'REWARDS' : (discount as { code: string }).code }, now);
    return { orderId: order.id, orderNumber: order.orderNumber, receiptToken, amountIqd: order.amountIqd, reused: false };
  });
}
