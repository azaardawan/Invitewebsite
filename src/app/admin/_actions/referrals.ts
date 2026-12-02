'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import { updateReferralSettings } from '@/server/settings/service';
import { setReferralCodeStopped } from '@/server/referrals/referrals';
import { OrderError } from '@/server/orders/common';
import type { ActionState } from './state';

const percent = z.coerce.number().int().min(1).max(100);

/** Admin → Referrals: on/off, the guest's discount, the reward per referral and the most off one order. Audited. */
export async function referralSettingsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'coupons.manage' });
  const parsed = z
    .object({ guestPercent: percent, rewardPercent: percent, maxPercent: percent })
    .safeParse({ guestPercent: form.get('guestPercent'), rewardPercent: form.get('rewardPercent'), maxPercent: form.get('maxPercent') });
  if (!parsed.success || parsed.data.rewardPercent > parsed.data.maxPercent) return { error: 'referrals.errors.settings' };
  await updateReferralSettings(db(), { enabled: form.get('enabled') === 'on', ...parsed.data }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath('/admin/referrals');
  return { ok: true, message: 'referrals.saved', nonce: Date.now() };
}

/** Stops (or restarts) one customer's referral code. Audited. */
export async function referralCodeAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'coupons.manage' });
  const id = z.uuid().safeParse(form.get('id'));
  if (!id.success) return { error: 'referrals.errors.notFound' };
  try {
    await setReferralCodeStopped(db(), id.data, form.get('stop') === '1', { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch (e) {
    if (e instanceof OrderError) return { error: 'referrals.errors.notFound' };
    throw e;
  }
  revalidatePath('/admin/referrals');
  return { ok: true, message: 'referrals.saved', nonce: Date.now() };
}
