'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { markOrderPaid, markOrderRefunded } from '@/server/orders/payment';
import { reissueCustomerLinks } from '@/server/orders/access';
import { requestContext } from '@/server/auth/request-context';
import { OrderError } from '@/server/orders/common';
import { verifyLatestForOrder } from '@/server/payments/service';
import { WaylError } from '@/server/payments/wayl';
import type { ActionState } from './state';

const id = z.uuid();

/** Asks WAYL for the order's latest payment right now (same verification as webhooks). */
export async function checkPaymentAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin({ permission: 'payments.view' });
  const orderId = id.safeParse(form.get('orderId'));
  if (!orderId.success) return { error: 'orders.errors.invalid' };
  try {
    const result = await verifyLatestForOrder(db(), orderId.data);
    revalidatePath('/admin/orders');
    return { ok: true, message: `orders.check.${result}`, nonce: Date.now() };
  } catch (e) {
    if (e instanceof WaylError) return { error: 'orders.errors.wayl' };
    throw e;
  }
}

/**
 * Records a payment received outside WAYL and publishes the invitation.
 * Requires a reason; audited; never changes WAYL payment records.
 */
export async function markPaidManuallyAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'payments.override' });
  const orderId = id.safeParse(form.get('orderId'));
  const reason = String(form.get('reason') ?? '').trim();
  if (!orderId.success) return { error: 'orders.errors.invalid' };
  if (reason.length < 5 || reason.length > 500) return { error: 'orders.errors.reason' };
  try {
    const r = await markOrderPaid(db(), orderId.data, { kind: 'MANUAL', adminId: user.id, reason });
    revalidatePath('/admin/orders');
    return { ok: true, message: r.alreadyPaid ? 'orders.alreadyPaid' : 'orders.markedPaid', nonce: Date.now() };
  } catch (e) {
    if (e instanceof OrderError) return { error: `orders.errors.${e.code === 'refunded' ? 'refunded' : 'invalid'}` };
    throw e;
  }
}

/**
 * The money for a paid order was given back: the order is marked refunded (invitation offline, a referral reward it
 * earned taken back, rewards it used returned). Requires a reason; audited.
 */
export async function markRefundedAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'payments.override' });
  const orderId = id.safeParse(form.get('orderId'));
  const reason = String(form.get('reason') ?? '').trim();
  if (!orderId.success) return { error: 'orders.errors.invalid' };
  if (reason.length < 5 || reason.length > 500) return { error: 'orders.errors.reason' };
  try {
    const r = await markOrderRefunded(db(), orderId.data, { adminId: user.id, ipHash: (await requestContext()).ipHash }, reason);
    revalidatePath('/admin/orders');
    revalidatePath('/admin/referrals');
    return { ok: true, message: r.alreadyRefunded ? 'orders.alreadyRefunded' : 'orders.markedRefunded', nonce: Date.now() };
  } catch (e) {
    if (e instanceof OrderError) return { error: 'orders.errors.invalid' };
    throw e;
  }
}

/** Replaces an order's receipt link and invitation number (the old ones stop working). Owner-level; audited. */
export async function reissueLinksAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'payments.override' });
  const orderId = id.safeParse(form.get('orderId'));
  if (!orderId.success) return { error: 'orders.errors.invalid' };
  try {
    await reissueCustomerLinks(db(), orderId.data, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch (e) {
    if (e instanceof OrderError) return { error: 'orders.errors.invalid' };
    throw e;
  }
  revalidatePath('/admin/orders');
  revalidatePath('/admin/invitations');
  return { ok: true, message: 'orders.linksReissued', nonce: Date.now() };
}
