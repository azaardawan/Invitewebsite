import { sql } from 'drizzle-orm';
import { check, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { orders } from './orders';

/**
 * Referrals and rewards (owner, 2026-12-02), without customer accounts: a customer is their phone number.
 *
 * - Every customer who pays gets one referral code (`referral_codes`), made from their first paid order. It is shown at
 *   the foot of their published invitation: a guest who orders with it gets the guest discount on their first order.
 * - Each order placed with a code is a `referrals` row. It earns the code's owner a reward only once that order is paid
 *   (EARNED); an order left unpaid, cancelled or expired never does (VOID), and a refund takes the reward back
 *   (REVOKED). A phone can be referred successfully once (its first order), and never by its own code.
 * - Rewards add up per referral (Settings, 20% each) to at most 100% off one later order. Using them is a
 *   `reward_redemptions` row for that order, which takes the oldest unused EARNED referrals; if that order is not paid,
 *   they are freed again. An order takes one discount: a coupon, a referral code, or the customer's rewards.
 */
export const referralCodes = pgTable(
  'referral_codes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** What guests type (e.g. `BAHJA-K7M2Q`); never the same as a coupon code. */
    code: text('code').notNull().unique(),
    /** The customer it belongs to: their phone (E.164). One code per phone. */
    phoneE164: text('phone_e164').notNull().unique(),
    /** The paid order it was made from. */
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'restrict' }),
    /** The owner can stop a code (Admin → Referrals); a stopped code gives no discount and earns nothing new. */
    stoppedAt: timestamp('stopped_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('referral_codes_order_idx').on(t.orderId)],
);

export const referralStatus = pgEnum('referral_status', ['PENDING', 'EARNED', 'VOID', 'REVOKED']);

export const referrals = pgTable(
  'referrals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    codeId: uuid('code_id')
      .notNull()
      .references(() => referralCodes.id, { onDelete: 'restrict' }),
    /** The order placed with the code: one referral per order. */
    orderId: uuid('order_id')
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: 'restrict' }),
    /** Who referred and who was referred (phones, E.164), as at checkout. */
    referrerPhone: text('referrer_phone').notNull(),
    referredPhone: text('referred_phone').notNull(),
    status: referralStatus('status').notNull().default('PENDING'),
    /** The guest's discount on this order, and the reward it earns the referrer (percent, from Settings at checkout). */
    guestPercent: integer('guest_percent').notNull(),
    rewardPercent: integer('reward_percent').notNull(),
    /** Why it was voided or revoked (cancelled, expired, refunded, …). */
    reason: text('reason'),
    /** When the referred order was paid (the reward is earned), and when that stopped counting. */
    earnedAt: timestamp('earned_at', { withTimezone: true }),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    /** The referrer's later order that used this reward (null = not used yet). */
    redeemedOrderId: uuid('redeemed_order_id').references(() => orders.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('referrals_code_idx').on(t.codeId),
    index('referrals_referrer_idx').on(t.referrerPhone, t.status),
    index('referrals_redeemed_idx').on(t.redeemedOrderId),
    // A phone is referred successfully once: one open or earned referral per referred phone.
    uniqueIndex('referrals_one_per_referred_phone').on(t.referredPhone).where(sql`${t.status} in ('PENDING', 'EARNED')`),
    check('referrals_not_self', sql`${t.referrerPhone} <> ${t.referredPhone}`),
    check('referrals_percents', sql`${t.guestPercent} between 1 and 100 and ${t.rewardPercent} between 1 and 100`),
  ],
);

export const redemptionStatus = pgEnum('reward_redemption_status', ['PENDING', 'USED', 'RELEASED']);

/** A customer's rewards used on one of their orders: PENDING until it is paid (USED), RELEASED if it never is. */
export const rewardRedemptions = pgTable(
  'reward_redemptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: 'restrict' }),
    phoneE164: text('phone_e164').notNull(),
    /** The discount taken (sum of the rewards used, at most 100) and how many referrals it used. */
    percent: integer('percent').notNull(),
    referralCount: integer('referral_count').notNull(),
    status: redemptionStatus('status').notNull().default('PENDING'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (t) => [index('reward_redemptions_phone_idx').on(t.phoneE164), check('reward_redemptions_percent', sql`${t.percent} between 1 and 100`)],
);

/**
 * Phone checks for rewards (no accounts): a 6-digit code sent on WhatsApp, or the customer's invitation number from an
 * earlier paid order when WhatsApp messages aren't set up. Only hashes are kept; a check expires in 10 minutes and
 * allows 5 tries.
 */
export const phoneChecks = pgTable(
  'phone_checks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phoneE164: text('phone_e164').notNull(),
    codeHash: text('code_hash').notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('phone_checks_phone_idx').on(t.phoneE164, t.createdAt)],
);
