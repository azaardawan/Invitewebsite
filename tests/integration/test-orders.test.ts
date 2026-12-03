import { describe, expect, it } from 'vitest';
import { count, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { guestResponses, invitations, orders } from '@/server/db/schema';
import { makeTestOrder, testOrdersOf } from '@/server/orders/test-orders';
import { markOrderPaid } from '@/server/orders/payment';
import { listOrders } from '@/server/orders/admin';
import { listCustomers } from '@/server/customers/admin';
import { fieldDefs } from '@/server/orders/common';
import { activeTheme } from '../fixtures';

describe('the owner’s test orders (owner, 2026-12-03)', () => {
  it('makes a paid order of the biggest package, filled at the level, counted nowhere', async () => {
    const { theme, full, admin } = await activeTheme();
    const made = await makeTestOrder(db(), { themeId: theme.id, level: 'max', locale: 'en' }, { adminId: admin.id, ipHash: null });
    const [order] = await db().select().from(orders).where(eq(orders.id, made.orderId));
    expect(order).toMatchObject({ status: 'PAID', testLevel: 'max' });
    // The package's price and its add-ons' (guest photo sharing), as the customer would pay.
    expect(order!.amountIqd).toBeGreaterThan(full.priceIqd);
    expect(order!.invoiceNumber).toMatch(/^TEST-/);
    // Nothing to send to anyone.
    expect(order!.deliveredAt).not.toBeNull();

    const [inv] = await db().select().from(invitations).where(eq(invitations.id, made.invitationId));
    expect(inv!.packageId).toBe(full.id);
    expect(inv!.status).toBe('PUBLISHED');
    // Every text at its cap (as the Field Library and the design set it now), in whole words.
    const defs = await fieldDefs(db(), inv!.fieldKeys, inv!.themeVersionId);
    for (const key of ['person_1_name', 'venue_name']) expect(inv!.fieldValues[key]!.length).toBeGreaterThanOrEqual(defs.get(key)!.maxLength! - 2);
    const [replies] = await db().select({ n: count() }).from(guestResponses).where(eq(guestResponses.invitationId, inv!.id));
    expect(replies!.n).toBe(36);

    // Not among customers' orders or customers; listed with its design.
    expect((await listOrders(db(), { limit: 500 })).some((o) => o.order.id === order!.id)).toBe(false);
    expect((await listCustomers(db(), { q: 'Bahja test', limit: 500 })).length).toBe(0);
    expect((await testOrdersOf(db(), theme.id)).get('max:en')?.orderId).toBe(order!.id);

    // A test order is never paid as a real one (nor a real one as a test).
    await expect(markOrderPaid(db(), order!.id, { kind: 'WAYL' })).resolves.toMatchObject({ alreadyPaid: true });
  });

  it('makes the smallest with the shortest texts', async () => {
    const { theme, admin } = await activeTheme();
    const made = await makeTestOrder(db(), { themeId: theme.id, level: 'small', locale: 'ar' }, { adminId: admin.id, ipHash: null });
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, made.invitationId));
    expect(inv!.fieldValues.person_1_name).toBe('علي');
    const [replies] = await db().select({ n: count() }).from(guestResponses).where(eq(guestResponses.invitationId, inv!.id));
    expect(replies!.n).toBe(2);
  });
});
