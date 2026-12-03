import 'server-only';
import { trackEvent } from '@/server/analytics/events';
import { eq, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { invitations, invoiceCounters, orderStatusHistory, orders } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { notifyOwner, paidOrderMessage } from '@/server/notify/owner';
import { deliverSoon } from '@/server/scheduler';
import { themeNumber } from '@/theme-registry';
import { lifetimeExpiry } from '@/catalog/lifetime';
import { OrderError } from './common';
import type { OrderSnapshot } from './receipt';
import { onOrderPaid, onOrderRefunded } from '@/server/referrals/referrals';

/** Next gap-free invoice number for the (Baghdad) year: INV-2026-00001. Must run inside the PAID transaction. */
async function nextInvoiceNumber(tx: DbOrTx, now: Date) {
  const year = new Date(now.getTime() + 3 * 3600_000).getUTCFullYear();
  const [row] = await tx
    .insert(invoiceCounters)
    .values({ year, last: 1 })
    .onConflictDoUpdate({ target: invoiceCounters.year, set: { last: sql`${invoiceCounters.last} + 1` } })
    .returning({ last: invoiceCounters.last });
  return `INV-${year}-${String(row!.last).padStart(5, '0')}`;
}

/** Publishes an invitation for its package's online time (30/60/365 days or forever) from now. Idempotent: an already-published invitation keeps its dates. */
export async function publishInvitation(tx: DbOrTx, invitationId: string, now: Date) {
  const [inv] = await tx.select().from(invitations).where(eq(invitations.id, invitationId)).for('update');
  if (!inv) throw new OrderError('notFound');
  if (inv.publishedAt) return { published: false, publishedAt: inv.publishedAt, expiresAt: inv.expiresAt! };
  const expiresAt = lifetimeExpiry(now, inv.lifetime);
  await tx
    .update(invitations)
    .set({ status: 'PUBLISHED', publishedAt: now, expiresAt, previewTokenHash: null, previewExpiresAt: null })
    .where(eq(invitations.id, invitationId));
  return { published: true, publishedAt: now, expiresAt };
}

/** COUPON: a 100% coupon left nothing to pay, so the order is paid when it is placed. */
/** `TEST`: the owner's test order (src/server/orders/test-orders.ts): no invoice number from the year's series, nothing sent, nothing counted. */
export type PaymentSource = { kind: 'WAYL' } | { kind: 'MANUAL'; adminId: string; reason: string } | { kind: 'COUPON'; code: string } | { kind: 'TEST'; adminId: string };

/**
 * Marks an order paid and publishes its invitation, in one transaction.
 * Idempotent and race-safe (row lock): duplicate webhooks, a delayed webhook
 * after a manual publish, or two admins at once all end in one PAID order,
 * one invoice number and one publication.
 */
export async function markOrderPaid(db: DbOrTx, orderId: string, source: PaymentSource, now = new Date()) {
  let notice = null as string | null;
  const result = await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for('update');
    if (!order) throw new OrderError('notFound');
    if (order.status === 'PAID') return { alreadyPaid: true, invoiceNumber: order.invoiceNumber! };
    if (order.status === 'REFUNDED') throw new OrderError('refunded');

    const test = source.kind === 'TEST';
    if (test !== Boolean(order.testLevel)) throw new OrderError('notFound');
    // A test order never takes a number from the year's gap-free series (and is marked as delivered: nothing is sent).
    const invoiceNumber = test ? `TEST-${order.orderNumber}` : await nextInvoiceNumber(tx, now);
    await tx.update(orders).set({ status: 'PAID', paidAt: now, invoiceNumber, ...(test ? { deliveredAt: now } : {}) }).where(eq(orders.id, orderId));
    const actorType = source.kind === 'WAYL' ? 'WEBHOOK' : source.kind === 'COUPON' ? 'CUSTOMER' : 'ADMIN';
    const actorAdminId = source.kind === 'MANUAL' || source.kind === 'TEST' ? source.adminId : null;
    const reason = source.kind === 'MANUAL' ? source.reason : null;
    await tx.insert(orderStatusHistory).values({ orderId, fromStatus: order.status, toStatus: 'PAID', actorType, actorAdminId, reason });
    await tx.update(invitations).set({ status: 'PAID' }).where(eq(invitations.id, order.invitationId));
    const pub = await publishInvitation(tx, order.invitationId, now);
    // Referrals: this order's referral earns its reward, rewards it used are spent, and its customer gets a code.
    if (!test) await onOrderPaid(tx, order, now);

    await recordAudit(tx, {
      actorType,
      actorAdminId,
      action: source.kind === 'MANUAL' ? 'order.marked_paid_manually' : source.kind === 'COUPON' ? 'order.paid_by_coupon' : test ? 'order.test_made' : 'order.paid',
      objectType: 'order',
      objectId: orderId,
      before: { status: order.status },
      after: { status: 'PAID', invoiceNumber, ...(source.kind === 'COUPON' ? { coupon: source.code } : {}) },
      reason,
    });
    if (pub.published) {
      await recordAudit(tx, {
        actorType,
        actorAdminId,
        action: 'invitation.published',
        objectType: 'invitation',
        objectId: order.invitationId,
        after: { publishedAt: pub.publishedAt, expiresAt: pub.expiresAt },
      });
    }
    const [inv] = await tx.select({ themeId: invitations.themeId, packageId: invitations.packageId, locale: invitations.locale }).from(invitations).where(eq(invitations.id, order.invitationId));
    if (test) return { alreadyPaid: false, invoiceNumber, test: true };
    await trackEvent(tx, { name: 'order_paid', locale: inv?.locale, themeId: inv?.themeId, packageId: inv?.packageId, invitationId: order.invitationId, orderId, occurredAt: now });
    const snap = order.snapshot as OrderSnapshot;
    notice = paidOrderMessage({ orderNumber: order.orderNumber, amountIqd: order.amountIqd, theme: `${themeNumber(snap.theme.key) ? `#${themeNumber(snap.theme.key)} ` : ''}${snap.theme.name.ar}`, pkg: snap.package.name.ar, via: source.kind as 'WAYL' | 'COUPON' | 'MANUAL' });
    return { alreadyPaid: false, invoiceNumber };
  });
  // The owner's WhatsApp notice, sent after the payment is saved; it never holds up or breaks the order.
  if (notice) void notifyOwner(notice);
  // The customer's links on WhatsApp and the link-preview picture, right away (src/server/notify/customer.ts).
  if (!result.alreadyPaid && !('test' in result)) deliverSoon();
  return result;
}

/**
 * Admin: a paid order whose money was given back (outside the site). The order becomes REFUNDED, its invitation goes
 * offline, the referral reward it earned someone is taken back and rewards it used are returned (owner, 2026-12-02).
 * Audited with the reason. Idempotent.
 */
export async function markOrderRefunded(db: DbOrTx, orderId: string, admin: { adminId: string; ipHash: string | null }, reason: string, now = new Date()) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for('update');
    if (!order) throw new OrderError('notFound');
    if (order.status === 'REFUNDED') return { alreadyRefunded: true };
    if (order.status !== 'PAID') throw new OrderError('locked');
    await tx.update(orders).set({ status: 'REFUNDED' }).where(eq(orders.id, orderId));
    await tx.insert(orderStatusHistory).values({ orderId, fromStatus: 'PAID', toStatus: 'REFUNDED', actorType: 'ADMIN', actorAdminId: admin.adminId, reason });
    await tx.update(invitations).set({ status: 'UNPUBLISHED' }).where(eq(invitations.id, order.invitationId));
    const effect = await onOrderRefunded(tx, order, now);
    await recordAudit(tx, {
      actorType: 'ADMIN',
      actorAdminId: admin.adminId,
      action: 'order.refunded',
      objectType: 'order',
      objectId: orderId,
      before: { status: 'PAID' },
      after: { status: 'REFUNDED', referralRevoked: effect.revoked?.id ?? null, rewardsReturned: effect.rewardsReturned },
      reason,
      ipHash: admin.ipHash,
    });
    return { alreadyRefunded: false };
  });
}

/** Whether a published invitation is currently visible to guests (expiry is derived, never a stored flag). */
export function isLive(inv: { status: string; expiresAt: Date | null }, now = new Date()) {
  return inv.status === 'PUBLISHED' && inv.expiresAt !== null && inv.expiresAt > now;
}
