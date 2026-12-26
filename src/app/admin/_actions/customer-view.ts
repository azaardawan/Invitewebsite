'use server';

import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { themes } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { startCustomerView } from '@/server/storefront/customer-view';
import { getPathname } from '@/i18n/navigation';
import { isLocale } from '@/i18n/config';

/** Admin → the design → «Go to customer view»: this browser sees the design's customer pages, then its design page. */
export async function goToCustomerViewAction(form: FormData) {
  const { user } = await requireAdmin({ permission: 'themes.manage' });
  const id = String(form.get('id') ?? '');
  const lang = String(form.get('locale') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const [theme] = await db().select({ key: themes.key, status: themes.status }).from(themes).where(eq(themes.id, id));
  if (!theme || theme.status === 'ARCHIVED') return;
  await startCustomerView(id, user.id);
  redirect(getPathname({ locale: isLocale(lang) ? lang : 'ar', href: `/themes/${theme.key}` }));
}
