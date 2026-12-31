/** E2E fixture: a paid (test) order of «Museum for Two», put on sale first by make-museum-for-two-order. Prints { invitationId }. */
import { eq } from 'drizzle-orm';
import { closeDb, db } from '../../src/server/db/client';
import { adminUsers, themes } from '../../src/server/db/schema';
import { makeTestOrder } from '../../src/server/orders/test-orders';

try {
  const [t] = await db().select().from(themes).where(eq(themes.key, process.env.MUSEUM ?? 'museum-for-two'));
  const [admin] = await db().select().from(adminUsers).limit(1);
  const made = await makeTestOrder(db(), { themeId: t!.id, level: 'small', locale: 'ar' }, { adminId: admin!.id, ipHash: null });
  console.log(JSON.stringify({ invitationId: made.invitationId }));
} finally {
  await closeDb();
}
