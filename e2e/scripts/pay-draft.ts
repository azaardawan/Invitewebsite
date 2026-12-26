/** E2E fixture: orders the draft of PREVIEW_TOKEN and pays it. Prints { receiptToken, path }. */
import { eq } from 'drizzle-orm';
import { closeDb, db } from '../../src/server/db/client';
import { invitations, orders } from '../../src/server/db/schema';
import { invitationPath } from '../../src/lib/ids';
import { randomToken } from '../../src/lib/crypto';
import { createOrder } from '../../src/server/orders/checkout';
import { markOrderPaid } from '../../src/server/orders/payment';

try {
  const o = await createOrder(
    db(),
    { previewToken: process.env.PREVIEW_TOKEN!, customer: { name: 'E2E', phone: '07701234567', email: 'e2e@example.com' }, acceptedTerms: true, idempotencyKey: randomToken(18) },
    { ipHash: randomToken(8), userAgent: 'e2e' },
  );
  await markOrderPaid(db(), o.orderId, { kind: 'WAYL' });
  const [row] = await db().select({ inv: invitations }).from(orders).innerJoin(invitations, eq(invitations.id, orders.invitationId)).where(eq(orders.id, o.orderId));
  console.log(JSON.stringify({ receiptToken: o.receiptToken, path: invitationPath(row!.inv.slug, row!.inv.publicId) }));
} finally {
  await closeDb();
}
