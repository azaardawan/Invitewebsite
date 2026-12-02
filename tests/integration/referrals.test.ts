import { beforeAll, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { orders, referralCodes, referrals, rewardRedemptions } from '@/server/db/schema';
import { createDraft } from '@/server/orders/drafts';
import { createOrder } from '@/server/orders/checkout';
import { markOrderPaid, markOrderRefunded } from '@/server/orders/payment';
import { createCoupon } from '@/server/orders/coupons';
import { accessCodeFor } from '@/server/orders/tokens';
import { finishPhoneCheck, onOrderUnpaid, rewardSummary, rewardsProof, rewardsToUse, startPhoneCheck } from '@/server/referrals/referrals';
import { randomToken } from '@/lib/crypto';
import { activeTheme, weddingValues } from '../fixtures';
import { ctx } from '../helpers';

let shop: Awaited<ReturnType<typeof activeTheme>>;
let admin: { adminId: string; ipHash: null };
beforeAll(async () => {
  shop = await activeTheme();
  admin = { adminId: shop.admin.id, ipHash: null };
});

/** A unique Iraqi mobile per test customer. */
const newPhone = () => `0770${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`;
const e164 = (local: string) => `+964${local.slice(1)}`;

async function order(phone: string, discount: { couponCode?: string; useRewards?: boolean; rewardsProof?: string | null } = {}) {
  const visitor = { ...ctx, ipHash: randomToken(8) };
  const d = await createDraft(db(), { themeKey: shop.theme.key, packageId: shop.full.id, locale: 'ar', values: weddingValues() }, visitor);
  const o = await createOrder(db(), { previewToken: d.previewToken, customer: { name: 'زبون', phone, email: 'c@example.com' }, acceptedTerms: true, idempotencyKey: randomToken(18), ...discount }, visitor);
  const [row] = await db().select().from(orders).where(eq(orders.id, o.orderId));
  return row!;
}
const pay = (id: string) => markOrderPaid(db(), id, { kind: 'WAYL' });
const codeOf = async (phone: string) => (await db().select().from(referralCodes).where(eq(referralCodes.phoneE164, e164(phone))))[0]?.code;

describe('referrals and rewards (owner, 2026-12-02)', () => {
  it('gives every paying customer a code; a friend gets 20% off their first order and earns the customer 20%', async () => {
    const alice = newPhone();
    const a = await order(alice);
    expect(await codeOf(alice)).toBeUndefined(); // only once paid
    await pay(a.id);
    const code = (await codeOf(alice))!;
    expect(code).toMatch(/^BAHJA-[A-Z2-9]{5}$/);
    const [codeRow] = await db().select().from(referralCodes).where(eq(referralCodes.code, code));
    expect(codeRow!.orderId).toBe(a.id);

    const bob = newPhone();
    const b = await order(bob, { couponCode: code.toLowerCase() });
    expect(b.discountIqd).toBe(Math.round(shop.full.priceIqd * 0.2));
    expect(b.amountIqd).toBe(shop.full.priceIqd - b.discountIqd);
    let [ref] = await db().select().from(referrals).where(eq(referrals.orderId, b.id));
    expect(ref).toMatchObject({ status: 'PENDING', referrerPhone: e164(alice), referredPhone: e164(bob) });
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(0); // not before Bob pays

    await pay(b.id);
    [ref] = await db().select().from(referrals).where(eq(referrals.orderId, b.id));
    expect(ref!.status).toBe('EARNED');
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(20);
    expect(await codeOf(bob)).toBeTruthy(); // Bob paid: Bob has his own code now
  });

  it('refuses self-referrals, a second referral for the same number, and two discounts at once', async () => {
    const alice = newPhone();
    await pay((await order(alice)).id);
    const code = (await codeOf(alice))!;
    await expect(order(alice, { couponCode: code })).rejects.toMatchObject({ code: 'selfReferral' });

    const bob = newPhone();
    await pay((await order(bob, { couponCode: code })).id);
    // Bob has paid already: a code is for a first order only.
    const carol = newPhone();
    await pay((await order(carol)).id);
    await expect(order(bob, { couponCode: (await codeOf(carol))! })).rejects.toMatchObject({ code: 'referralFirstOrderOnly' });

    // One discount only: a code (promotion or referral) or the rewards, never both.
    const promo = await createCoupon(db(), { code: `T${randomToken(5).replace(/[^A-Za-z0-9]/g, 'X').toUpperCase()}`, kind: 'PERCENT', value: 70 }, admin);
    await expect(order(alice, { couponCode: promo.code, useRewards: true, rewardsProof: rewardsProof(e164(alice)) })).rejects.toMatchObject({ code: 'oneDiscountOnly' });
    // A coupon can never take a referral code's form.
    await expect(createCoupon(db(), { code: 'BAHJA-ZZZZZ', kind: 'PERCENT', value: 10 }, admin)).rejects.toThrow();
  });

  it('adds rewards up to 100% on one order, only with a checked phone, and keeps the rest', async () => {
    const alice = newPhone();
    await pay((await order(alice)).id);
    const code = (await codeOf(alice))!;
    for (let i = 0; i < 6; i++) await pay((await order(newPhone(), { couponCode: code })).id);
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(100);

    await expect(order(alice, { useRewards: true })).rejects.toMatchObject({ code: 'rewardsNotVerified' });
    await expect(order(alice, { useRewards: true, rewardsProof: rewardsProof(e164(newPhone())) })).rejects.toMatchObject({ code: 'rewardsNotVerified' });
    const expired = rewardsProof(e164(alice), new Date(Date.now() - 31 * 60_000));
    await expect(order(alice, { useRewards: true, rewardsProof: expired })).rejects.toMatchObject({ code: 'rewardsNotVerified' });

    const free = await order(alice, { useRewards: true, rewardsProof: rewardsProof(e164(alice)) });
    expect(free.amountIqd).toBe(0);
    expect(free.status).toBe('PAID'); // nothing to pay
    const [red] = await db().select().from(rewardRedemptions).where(eq(rewardRedemptions.orderId, free.id));
    expect(red).toMatchObject({ percent: 100, referralCount: 5, status: 'USED' });
    // The sixth referral is still there for next time.
    const left = await rewardSummary(db(), e164(alice));
    expect([left.availablePercent, left.availableCount]).toEqual([20, 1]);
    // A customer with no rewards.
    const dan = newPhone();
    await expect(order(dan, { useRewards: true, rewardsProof: rewardsProof(e164(dan)) })).rejects.toMatchObject({ code: 'noRewards' });
  });

  it('gives rewards back when their order is never paid, and takes a reward back when its order is refunded', async () => {
    const alice = newPhone();
    await pay((await order(alice)).id);
    const code = (await codeOf(alice))!;
    const bob = await order(newPhone(), { couponCode: code });
    await pay(bob.id);
    const unpaid = await order(newPhone(), { couponCode: code });
    // An order that is never paid earns nothing.
    await db().transaction((tx) => onOrderUnpaid(tx, unpaid.id, 'payment_expired', new Date()));
    expect((await db().select().from(referrals).where(eq(referrals.orderId, unpaid.id)))[0]!.status).toBe('VOID');

    // Alice starts an order with her 20%, then leaves it unpaid: the reward is hers again.
    const pending = await order(alice, { useRewards: true, rewardsProof: rewardsProof(e164(alice)) });
    expect(pending.status).not.toBe('PAID');
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(0);
    await db().transaction((tx) => onOrderUnpaid(tx, pending.id, 'payment_expired', new Date()));
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(20);

    // Bob's money is given back: Alice's reward from him goes, and his invitation goes offline.
    await markOrderRefunded(db(), bob.id, { adminId: shop.admin.id, ipHash: null }, 'customer asked');
    expect((await db().select().from(referrals).where(eq(referrals.orderId, bob.id)))[0]).toMatchObject({ status: 'REVOKED', reason: 'refunded' });
    expect((await rewardSummary(db(), e164(alice))).availablePercent).toBe(0);
    // No duplicate: refunding again changes nothing.
    expect((await markOrderRefunded(db(), bob.id, { adminId: shop.admin.id, ipHash: null }, 'again')).alreadyRefunded).toBe(true);
  });

  it('checks a phone with a WhatsApp code, or with an invitation number of its paid order', async () => {
    const alice = newPhone();
    const paid = await order(alice);
    await pay(paid.id);
    let sent = '';
    const r = await startPhoneCheck(db(), e164(alice), { ipHash: randomToken(8), lang: 'ar', send: async (_to, _lang, c) => ((sent = c), true) });
    expect(r).toEqual({ method: 'whatsapp' });
    expect(await finishPhoneCheck(db(), e164(alice), '000000' === sent ? '111111' : '000000', { ipHash: null })).toEqual({ error: 'wrong' });
    const ok = await finishPhoneCheck(db(), e164(alice), sent, { ipHash: null });
    expect('proof' in ok).toBe(true);
    // A code works once.
    expect(await finishPhoneCheck(db(), e164(alice), sent, { ipHash: null })).toEqual({ error: 'wrong' });

    const number = accessCodeFor(paid);
    expect('proof' in (await finishPhoneCheck(db(), e164(alice), number, { ipHash: null }))).toBe(true);
    // Someone else's number doesn't prove this phone.
    expect(await finishPhoneCheck(db(), e164(newPhone()), number, { ipHash: null })).toEqual({ error: 'wrong' });
  });

  it('takes the oldest rewards that fit under the maximum', () => {
    const r = (p: number) => ({ rewardPercent: p });
    expect(rewardsToUse([r(20), r(20), r(20)], 100).percent).toBe(60);
    expect(rewardsToUse([r(40), r(40), r(40)], 100)).toMatchObject({ percent: 80 });
    expect(rewardsToUse([], 100).used).toEqual([]);
  });

  it('never stores two referrals for one referred number', async () => {
    const alice = newPhone();
    await pay((await order(alice)).id);
    const code = (await codeOf(alice))!;
    const bob = newPhone();
    await order(bob, { couponCode: code });
    // An open order with a code already: a second one is refused too.
    await expect(order(bob, { couponCode: code })).rejects.toMatchObject({ code: 'referralFirstOrderOnly' });
    const open = await db().select().from(referrals).where(and(eq(referrals.referredPhone, e164(bob))));
    expect(open).toHaveLength(1);
  });
});
