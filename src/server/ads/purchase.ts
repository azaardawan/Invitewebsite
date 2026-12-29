import 'server-only';
import { createHash } from 'node:crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import type { AdPurchaseReport } from '@/components/ads/track';

/** How long after payment the receipt may still report it (an old receipt opened again reports nothing). */
export const REPORT_WITHIN_MS = 7 * 24 * 3600 * 1000;

export type AdPurchase = AdPurchaseReport;

/** The event's id: the same for both pixels (so a repeat is recognised), and not the order's own id or number. */
export const purchaseEventId = (orderId: string) => createHash('sha256').update(`bahja-ad:${orderId}`).digest('hex').slice(0, 24);

/**
 * Claims the order's one purchase report (owner, 2026-12-29): only a customer's paid order (never a test order), paid in
 * the last week, and only the first time (`orders.ad_reported_at`, set in the same statement). Null otherwise.
 */
export async function claimAdPurchase(db: DbOrTx, orderId: string, design: string, now = new Date()): Promise<AdPurchase | null> {
  const [row] = await db
    .update(orders)
    .set({ adReportedAt: now })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.status, 'PAID'),
        isNull(orders.testLevel),
        isNull(orders.adReportedAt),
        gt(orders.paidAt, new Date(now.getTime() - REPORT_WITHIN_MS)),
      ),
    )
    .returning({ amount: orders.amountIqd });
  return row ? { value: row.amount, currency: 'IQD', eventId: purchaseEventId(orderId), design } : null;
}
