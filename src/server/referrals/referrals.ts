import 'server-only';
import { createHmac, randomInt } from 'node:crypto';
import { and, asc, count, desc, eq, gt, inArray, isNull, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { coupons, customers, orders, phoneChecks, referralCodes, referrals, rewardRedemptions } from '@/server/db/schema';
import { getSettings } from '@/server/settings/service';
import { secretKey, env } from '@/server/env';
import { safeEqual, sha256 } from '@/lib/crypto';
import { OrderError } from '@/server/orders/common';
import { normalizeCouponCode } from '@/server/orders/coupons';
import { accessCodeHash, normalizeAccessCode } from '@/server/orders/tokens';
import { consumeRateLimit } from '@/server/rate-limit';
import { recordAudit } from '@/server/audit/audit';

/*
 * Referrals and rewards (owner, 2026-12-02). How it fits together: see src/server/db/schema/referrals.ts.
 * Every check is here, on the server: the order form only sends a code or "use my rewards".
 */

/** Letters and digits that can't be mistaken for each other when read aloud or typed (no 0/O, 1/I/L). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const REFERRAL_PREFIX = 'BAHJA-';

function newCode() {
  let s = REFERRAL_PREFIX;
  for (let i = 0; i < 5; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

/**
 * The customer's referral code (one per phone), made when an order is paid if they have none yet. Never the same as a
 * coupon code. Inside the payment transaction.
 */
export async function ensureReferralCode(tx: DbOrTx, phoneE164: string, orderId: string) {
  const [existing] = await tx.select().from(referralCodes).where(eq(referralCodes.phoneE164, phoneE164));
  if (existing) return existing;
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = newCode();
    const [clash] = await tx.select({ id: coupons.id }).from(coupons).where(eq(coupons.code, code));
    if (clash) continue;
    const [row] = await tx.insert(referralCodes).values({ code, phoneE164, orderId }).onConflictDoNothing().returning();
    if (row) return row;
    // Same phone at the same moment (two orders paid together): use the one that won.
    const [won] = await tx.select().from(referralCodes).where(eq(referralCodes.phoneE164, phoneE164));
    if (won) return won;
  }
  throw new Error('Could not allocate a referral code');
}

/** Whether a phone has a paid order already (a referral code is for a first order only). */
async function hasPaidOrder(tx: DbOrTx, phoneE164: string) {
  const [row] = await tx
    .select({ n: count() })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(and(eq(customers.phoneE164, phoneE164), inArray(orders.status, ['PAID', 'REFUNDED'])));
  return (row?.n ?? 0) > 0;
}

/** A customer's rewards: unused EARNED referrals, oldest first. */
function unusedRewards(tx: DbOrTx, phoneE164: string) {
  return tx
    .select()
    .from(referrals)
    .where(and(eq(referrals.referrerPhone, phoneE164), eq(referrals.status, 'EARNED'), isNull(referrals.redeemedOrderId)))
    .orderBy(asc(referrals.earnedAt), asc(referrals.id));
}

/** Rewards add up to at most `max` percent on one order: the oldest ones that fit. */
export function rewardsToUse<T extends { rewardPercent: number }>(available: T[], max: number) {
  const used: T[] = [];
  let percent = 0;
  for (const r of available) {
    if (percent + r.rewardPercent > max) break;
    used.push(r);
    percent += r.rewardPercent;
  }
  return { used, percent };
}

/** What a phone has: its code, the rewards it can use now (percent off its next order), and its history. */
export async function rewardSummary(db: DbOrTx, phoneE164: string) {
  const { referrals: settings } = await getSettings(db);
  const [code] = await db.select().from(referralCodes).where(eq(referralCodes.phoneE164, phoneE164));
  const available = await unusedRewards(db, phoneE164);
  const next = rewardsToUse(available, settings.maxPercent);
  const history = await db
    .select({ status: referrals.status, rewardPercent: referrals.rewardPercent, createdAt: referrals.createdAt, earnedAt: referrals.earnedAt, redeemed: referrals.redeemedOrderId })
    .from(referrals)
    .where(eq(referrals.referrerPhone, phoneE164))
    .orderBy(desc(referrals.createdAt))
    .limit(50);
  return {
    code: code && !code.stoppedAt ? code.code : null,
    availablePercent: next.percent,
    availableCount: available.length,
    history,
    settings,
  };
}

export type CheckoutDiscount =
  | { kind: 'coupon'; couponId: string; code: string; discountIqd: number }
  | { kind: 'referral'; codeId: string; code: string; referrerPhone: string; guestPercent: number; rewardPercent: number; discountIqd: number }
  | { kind: 'rewards'; referralIds: string[]; percent: number; discountIqd: number };

const percentOff = (price: number, percent: number) => Math.min(price, Math.round((price * percent) / 100));

/**
 * The order's one discount (owner, 2026-12-02: a promotion or a reward, never both), checked inside the checkout
 * transaction. `code` is a coupon or a referral code; `useRewards` is the customer's own rewards, with the proof of
 * their phone check. Locks what it takes, so two orders can't use the same rewards.
 */
export async function checkoutDiscount(
  tx: DbOrTx,
  input: { code?: string | null; useRewards?: boolean; rewardsProof?: string | null; phoneE164: string; subtotalIqd: number; themeId: string; now: Date },
  redeemCoupon: (tx: DbOrTx, code: string, price: number, now: Date, themeId: string) => Promise<{ couponId: string; code: string; discountIqd: number }>,
): Promise<CheckoutDiscount | null> {
  const code = input.code?.trim() ? normalizeCouponCode(input.code) : '';
  if (code && input.useRewards) throw new OrderError('oneDiscountOnly');
  const { referrals: settings } = await getSettings(tx);

  if (input.useRewards) {
    if (!verifyRewardsProof(input.rewardsProof ?? '', input.phoneE164, input.now)) throw new OrderError('rewardsNotVerified');
    // Lock this phone's unused rewards (another order of theirs can't take them at the same time).
    const available = await unusedRewards(tx, input.phoneE164).for('update');
    const { used, percent } = rewardsToUse(available, settings.maxPercent);
    if (!used.length) throw new OrderError('noRewards');
    return { kind: 'rewards', referralIds: used.map((r) => r.id), percent, discountIqd: percentOff(input.subtotalIqd, percent) };
  }
  if (!code) return null;

  const [ref] = await tx.select().from(referralCodes).where(eq(referralCodes.code, code));
  if (!ref) return { kind: 'coupon', ...(await redeemCoupon(tx, code, input.subtotalIqd, input.now, input.themeId)) };
  if (!settings.enabled || ref.stoppedAt) throw new OrderError('invalidCoupon');
  if (ref.phoneE164 === input.phoneE164) throw new OrderError('selfReferral');
  // For a first order only, and a phone is referred once (an earlier order with a code, open or paid).
  if (await hasPaidOrder(tx, input.phoneE164)) throw new OrderError('referralFirstOrderOnly');
  const [open] = await tx
    .select({ id: referrals.id })
    .from(referrals)
    .where(and(eq(referrals.referredPhone, input.phoneE164), inArray(referrals.status, ['PENDING', 'EARNED'])));
  if (open) throw new OrderError('referralFirstOrderOnly');
  return {
    kind: 'referral',
    codeId: ref.id,
    code: ref.code,
    referrerPhone: ref.phoneE164,
    guestPercent: settings.guestPercent,
    rewardPercent: settings.rewardPercent,
    discountIqd: percentOff(input.subtotalIqd, settings.guestPercent),
  };
}

/** Once the order exists: records the referral or the rewards it uses (same transaction as the order). */
export async function recordCheckoutDiscount(tx: DbOrTx, d: CheckoutDiscount | null, orderId: string, phoneE164: string) {
  if (d?.kind === 'referral') {
    await tx.insert(referrals).values({
      codeId: d.codeId,
      orderId,
      referrerPhone: d.referrerPhone,
      referredPhone: phoneE164,
      guestPercent: d.guestPercent,
      rewardPercent: d.rewardPercent,
    });
  } else if (d?.kind === 'rewards') {
    await tx.insert(rewardRedemptions).values({ orderId, phoneE164, percent: d.percent, referralCount: d.referralIds.length });
    await tx.update(referrals).set({ redeemedOrderId: orderId }).where(and(inArray(referrals.id, d.referralIds), isNull(referrals.redeemedOrderId)));
  }
}

/**
 * An order is paid (inside markOrderPaid's transaction): its referral earns the referrer their reward, rewards it used
 * are spent, and the customer gets their own referral code.
 */
export async function onOrderPaid(tx: DbOrTx, order: { id: string; customerId: string }, now: Date) {
  const [ref] = await tx.update(referrals).set({ status: 'EARNED', earnedAt: now }).where(and(eq(referrals.orderId, order.id), eq(referrals.status, 'PENDING'))).returning();
  await tx.update(rewardRedemptions).set({ status: 'USED', endedAt: now }).where(and(eq(rewardRedemptions.orderId, order.id), eq(rewardRedemptions.status, 'PENDING')));
  const [customer] = await tx.select({ phone: customers.phoneE164 }).from(customers).where(eq(customers.id, order.customerId));
  const { referrals: settings } = await getSettings(tx);
  const code = customer && settings.enabled ? await ensureReferralCode(tx, customer.phone, order.id) : null;
  if (ref) {
    await recordAudit(tx, { actorType: 'SYSTEM', action: 'referral.earned', objectType: 'order', objectId: order.id, after: { referralId: ref.id, rewardPercent: ref.rewardPercent } });
  }
  return { code };
}

/**
 * An order will never be paid (its payment expired, or it was cancelled): its referral earns nothing, and rewards it had
 * taken are free again.
 */
export async function onOrderUnpaid(tx: DbOrTx, orderId: string, reason: string, now: Date) {
  await tx.update(referrals).set({ status: 'VOID', reason, endedAt: now }).where(and(eq(referrals.orderId, orderId), eq(referrals.status, 'PENDING')));
  const [released] = await tx
    .update(rewardRedemptions)
    .set({ status: 'RELEASED', endedAt: now })
    .where(and(eq(rewardRedemptions.orderId, orderId), eq(rewardRedemptions.status, 'PENDING')))
    .returning();
  if (released) await tx.update(referrals).set({ redeemedOrderId: null }).where(eq(referrals.redeemedOrderId, orderId));
}

/**
 * A paid order was refunded: the reward it earned someone is taken back (if not used yet; a reward already spent is
 * marked revoked for the record), rewards it used are given back to its customer, and a customer left with no paid
 * order loses their code.
 */
export async function onOrderRefunded(tx: DbOrTx, order: { id: string; customerId: string }, now: Date) {
  const [ref] = await tx
    .update(referrals)
    .set({ status: 'REVOKED', reason: 'refunded', endedAt: now })
    .where(and(eq(referrals.orderId, order.id), inArray(referrals.status, ['PENDING', 'EARNED'])))
    .returning();
  const [used] = await tx
    .update(rewardRedemptions)
    .set({ status: 'RELEASED', endedAt: now })
    .where(and(eq(rewardRedemptions.orderId, order.id), inArray(rewardRedemptions.status, ['PENDING', 'USED'])))
    .returning();
  if (used) await tx.update(referrals).set({ redeemedOrderId: null }).where(and(eq(referrals.redeemedOrderId, order.id), eq(referrals.status, 'EARNED')));
  const [customer] = await tx.select({ phone: customers.phoneE164 }).from(customers).where(eq(customers.id, order.customerId));
  if (customer && !(await hasPaidOrderExcept(tx, customer.phone, order.id))) {
    await tx.update(referralCodes).set({ stoppedAt: now }).where(and(eq(referralCodes.phoneE164, customer.phone), isNull(referralCodes.stoppedAt)));
  }
  return { revoked: ref ?? null, rewardsReturned: used?.referralCount ?? 0 };
}

async function hasPaidOrderExcept(tx: DbOrTx, phoneE164: string, orderId: string) {
  const [row] = await tx
    .select({ n: count() })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(and(eq(customers.phoneE164, phoneE164), eq(orders.status, 'PAID'), sql`${orders.id} <> ${orderId}`));
  return (row?.n ?? 0) > 0;
}

/** The referral code shown at the foot of a paid order's invitation (null: none, stopped, or the programme is off). */
export async function invitationReferral(db: DbOrTx, invitationId: string) {
  const { referrals: settings } = await getSettings(db);
  if (!settings.enabled) return null;
  const [row] = await db
    .select({ code: referralCodes.code, stoppedAt: referralCodes.stoppedAt })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(referralCodes, eq(referralCodes.phoneE164, customers.phoneE164))
    .where(and(eq(orders.invitationId, invitationId), eq(orders.status, 'PAID')));
  if (!row || row.stoppedAt) return null;
  return { code: row.code, percent: settings.guestPercent };
}

// ---------------------------------------------------------------------------------------------- phone checks

const CHECK_TTL_MS = 10 * 60_000;
const MAX_TRIES = 5;
const PROOF_TTL_MS = 30 * 60_000;

/** Whether codes go out on WhatsApp; otherwise the customer proves their phone with an earlier invitation number. */
export function phoneCodesEnabled() {
  const e = env();
  return Boolean(e.WHATSAPP_ACCESS_TOKEN && e.WHATSAPP_PHONE_NUMBER_ID);
}

const checkHash = (phone: string, code: string) => sha256(`phone-check:${phone}:${code}`);

export type CodeSender = (toE164: string, lang: string, code: string) => Promise<boolean>;

/** The approved authentication template: the code in the body and on its copy button (docs/WHATSAPP_SETUP.md). */
export const sendCodeOnWhatsApp: CodeSender = async (toE164, lang, code) => {
  const e = env();
  if (!e.WHATSAPP_ACCESS_TOKEN || !e.WHATSAPP_PHONE_NUMBER_ID) return false;
  try {
    const res = await fetch(`https://graph.facebook.com/${e.WHATSAPP_API_VERSION}/${e.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${e.WHATSAPP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toE164.replace(/^\+/, ''),
        type: 'template',
        template: {
          name: e.WHATSAPP_TEMPLATE_CODE,
          language: { code: lang },
          components: [
            { type: 'body', parameters: [{ type: 'text', text: code }] },
            { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] },
          ],
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) console.error('[rewards] WhatsApp code failed', res.status, (await res.text().catch(() => '')).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error('[rewards] WhatsApp code failed', err);
    return false;
  }
};

/**
 * Step 1 of checking a phone: sends a 6-digit code on WhatsApp (`whatsapp`), or says to type an earlier invitation
 * number (`invitationNumber`) when messages aren't set up or couldn't be sent. Limited per phone and per visitor.
 */
export async function startPhoneCheck(
  db: DbOrTx,
  phoneE164: string,
  ctx: { ipHash: string | null; lang: string; now?: Date; send?: CodeSender },
): Promise<{ method: 'whatsapp' | 'invitationNumber' } | { error: 'rateLimited' }> {
  const now = ctx.now ?? new Date();
  if (!(await consumeRateLimit(db, `phone-check:${phoneE164}`, 5, 3600, now))) return { error: 'rateLimited' };
  if (ctx.ipHash && !(await consumeRateLimit(db, `phone-check-ip:${ctx.ipHash}`, 15, 3600, now))) return { error: 'rateLimited' };
  if (!phoneCodesEnabled() && !ctx.send) return { method: 'invitationNumber' };
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await db.insert(phoneChecks).values({ phoneE164, codeHash: checkHash(phoneE164, code), expiresAt: new Date(now.getTime() + CHECK_TTL_MS) });
  const sent = await (ctx.send ?? sendCodeOnWhatsApp)(phoneE164, ctx.lang === 'en' ? 'en' : 'ar', code);
  return { method: sent ? 'whatsapp' : 'invitationNumber' };
}

/**
 * Step 2: the code from WhatsApp, or an invitation number of one of this phone's paid orders. Right = a proof (signed,
 * 30 minutes) that the browser holds while ordering; wrong answers count towards the limits.
 */
export async function finishPhoneCheck(db: DbOrTx, phoneE164: string, answer: string, ctx: { ipHash: string | null; now?: Date }): Promise<{ proof: string } | { error: 'wrong' | 'rateLimited' }> {
  const now = ctx.now ?? new Date();
  if (!(await consumeRateLimit(db, `phone-answer:${phoneE164}`, 10, 3600, now))) return { error: 'rateLimited' };
  if (ctx.ipHash && !(await consumeRateLimit(db, `phone-answer-ip:${ctx.ipHash}`, 30, 3600, now))) return { error: 'rateLimited' };
  const digits = answer.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/\D/g, '');

  if (digits.length === 6) {
    const ok = await db.transaction(async (tx) => {
      const [check] = await tx
        .select()
        .from(phoneChecks)
        .where(and(eq(phoneChecks.phoneE164, phoneE164), isNull(phoneChecks.verifiedAt), gt(phoneChecks.expiresAt, now)))
        .orderBy(desc(phoneChecks.createdAt))
        .limit(1)
        .for('update');
      if (!check || check.attempts >= MAX_TRIES) return false;
      if (!safeEqual(check.codeHash, checkHash(phoneE164, digits))) {
        await tx.update(phoneChecks).set({ attempts: check.attempts + 1 }).where(eq(phoneChecks.id, check.id));
        return false;
      }
      await tx.update(phoneChecks).set({ verifiedAt: now }).where(eq(phoneChecks.id, check.id));
      return true;
    });
    return ok ? { proof: rewardsProof(phoneE164, now) } : { error: 'wrong' };
  }

  const number = normalizeAccessCode(digits);
  if (number) {
    const [row] = await db
      .select({ id: orders.id })
      .from(orders)
      .innerJoin(customers, eq(customers.id, orders.customerId))
      .where(and(eq(orders.accessCodeHash, accessCodeHash(number)), eq(customers.phoneE164, phoneE164), eq(orders.status, 'PAID')));
    if (row) return { proof: rewardsProof(phoneE164, now) };
  }
  return { error: 'wrong' };
}

const proofSig = (phone: string, exp: number) => createHmac('sha256', secretKey('TOKEN_SECRET')).update(`rewards:${phone}:${exp}`).digest('base64url');

/** A signed "this browser checked this phone" proof, valid for 30 minutes. */
export function rewardsProof(phoneE164: string, now = new Date()) {
  const exp = now.getTime() + PROOF_TTL_MS;
  return `${exp}.${proofSig(phoneE164, exp)}`;
}

export function verifyRewardsProof(proof: string, phoneE164: string, now = new Date()) {
  const [expText, sig] = proof.split('.');
  const exp = Number(expText);
  if (!sig || !Number.isFinite(exp) || exp < now.getTime()) return false;
  return safeEqual(sig, proofSig(phoneE164, exp));
}

// ---------------------------------------------------------------------------------------------- Admin

/** Admin → Referrals: every code with its referrals and rewards, newest first. */
export async function referralOverview(db: DbOrTx) {
  const codes = await db
    .select({
      id: referralCodes.id,
      code: referralCodes.code,
      phone: referralCodes.phoneE164,
      orderId: referralCodes.orderId,
      orderNumber: orders.orderNumber,
      stoppedAt: referralCodes.stoppedAt,
      createdAt: referralCodes.createdAt,
    })
    .from(referralCodes)
    .innerJoin(orders, eq(orders.id, referralCodes.orderId))
    .orderBy(desc(referralCodes.createdAt))
    .limit(500);
  const list = await db
    .select({
      id: referrals.id,
      codeId: referrals.codeId,
      orderId: referrals.orderId,
      orderNumber: orders.orderNumber,
      amountIqd: orders.amountIqd,
      discountIqd: orders.discountIqd,
      orderStatus: orders.status,
      referredPhone: referrals.referredPhone,
      status: referrals.status,
      rewardPercent: referrals.rewardPercent,
      reason: referrals.reason,
      redeemedOrderId: referrals.redeemedOrderId,
      createdAt: referrals.createdAt,
    })
    .from(referrals)
    .innerJoin(orders, eq(orders.id, referrals.orderId))
    .orderBy(desc(referrals.createdAt))
    .limit(2000);
  const redemptions = await db
    .select({
      id: rewardRedemptions.id,
      orderId: rewardRedemptions.orderId,
      orderNumber: orders.orderNumber,
      phone: rewardRedemptions.phoneE164,
      percent: rewardRedemptions.percent,
      referralCount: rewardRedemptions.referralCount,
      discountIqd: orders.discountIqd,
      status: rewardRedemptions.status,
      createdAt: rewardRedemptions.createdAt,
    })
    .from(rewardRedemptions)
    .innerJoin(orders, eq(orders.id, rewardRedemptions.orderId))
    .orderBy(desc(rewardRedemptions.createdAt))
    .limit(500);
  return { codes, referrals: list, redemptions };
}

/** Admin: stop or restart a referral code. Audited. */
export async function setReferralCodeStopped(db: DbOrTx, id: string, stopped: boolean, actor: { adminId: string | null; ipHash: string | null }) {
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(referralCodes).where(eq(referralCodes.id, id)).for('update');
    if (!row) throw new OrderError('notFound');
    if (Boolean(row.stoppedAt) === stopped) return;
    await tx.update(referralCodes).set({ stoppedAt: stopped ? new Date() : null }).where(eq(referralCodes.id, id));
    await recordAudit(tx, {
      actorType: 'ADMIN',
      actorAdminId: actor.adminId,
      action: stopped ? 'referral_code.stopped' : 'referral_code.restarted',
      objectType: 'referral_code',
      objectId: id,
      before: { stopped: Boolean(row.stoppedAt) },
      after: { stopped },
      ipHash: actor.ipHash,
    });
  });
}
