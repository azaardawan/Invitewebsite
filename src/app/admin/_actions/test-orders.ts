'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import { makeTestOrder, TestOrderError } from '@/server/orders/test-orders';
import { isTestLevel } from '@/catalog/test-orders';
import { isLocale } from '@/i18n/config';

export type TestOrderActionResult = { ok: true } | { ok: false; error: 'notInBuild' | 'noPackage' | 'failed' };

/** Admin → the design → Test orders: makes (again) the design's test order at a level, in a language. Audited. */
export async function makeTestOrderAction(themeId: string, level: string, locale: string): Promise<TestOrderActionResult> {
  const { user } = await requireAdmin({ permission: 'themes.manage' });
  if (typeof themeId !== 'string' || !/^[0-9a-f-]{36}$/i.test(themeId) || !isTestLevel(level) || !isLocale(locale)) return { ok: false, error: 'failed' };
  try {
    await makeTestOrder(db(), { themeId, level, locale }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch (e) {
    console.error('test order failed', e);
    return { ok: false, error: e instanceof TestOrderError ? e.code : 'failed' };
  }
  revalidatePath(`/admin/themes/${themeId}`);
  return { ok: true };
}
