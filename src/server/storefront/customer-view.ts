import 'server-only';
import { cache } from 'react';
import { createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { adminUsers, themes } from '@/server/db/schema';
import { findByPreviewToken } from '@/server/orders/drafts';
import { env, secretKey } from '@/server/env';
import { safeEqual } from '@/lib/crypto';

/**
 * «Go to customer view» (owner, 2026-12-26): from Admin → the design, the owner goes through the customer's own pages
 * (design page, order form, preview, checkout, receipt) for a design that isn't on sale, in this browser only. The
 * admin's session cookie stays on `/admin`, so the storefront gets its own cookie, signed by the server and set only by
 * an admin action: `<themeId>.<adminId>.<expires ms>.<signature>`. Orders placed in it are test orders, paid at once.
 */
export const CUSTOMER_VIEW_COOKIE = 'bahja_customer_view';
export const CUSTOMER_VIEW_HOURS = 4;
/** The test level of an order placed in customer view (never counted, nothing sent, like the owner's test orders). */
export const CUSTOMER_VIEW_LEVEL = 'view';

const sign = (body: string) => createHmac('sha256', secretKey('TOKEN_SECRET')).update(`customer-view:${body}`).digest('base64url');

export function customerViewValue(themeId: string, adminId: string, expires: number) {
  const body = `${themeId}.${adminId}.${expires}`;
  return `${body}.${sign(body)}`;
}

/** Reads a cookie value: the design and the admin, while it lasts and its signature holds. */
export function parseCustomerView(raw: string | undefined, now = Date.now()): { themeId: string; adminId: string } | null {
  const parts = (raw ?? '').split('.');
  if (parts.length !== 4) return null;
  const [themeId, adminId, expires, sig] = parts as [string, string, string, string];
  if (!/^[0-9a-f-]{36}$/i.test(themeId) || !/^[0-9a-f-]{36}$/i.test(adminId) || !/^\d{10,16}$/.test(expires)) return null;
  if (Number(expires) < now || Number(expires) > now + CUSTOMER_VIEW_HOURS * 3600_000 + 60_000) return null;
  return safeEqual(sig, sign(`${themeId}.${adminId}.${expires}`)) ? { themeId, adminId } : null;
}

const cookieOptions = () => ({ httpOnly: true, secure: env().APP_URL.startsWith('https://'), sameSite: 'lax' as const, path: '/' });

/** Called only from an admin action (after `requireAdmin`). */
export async function startCustomerView(themeId: string, adminId: string) {
  (await cookies()).set(CUSTOMER_VIEW_COOKIE, customerViewValue(themeId, adminId, Date.now() + CUSTOMER_VIEW_HOURS * 3600_000), { ...cookieOptions(), maxAge: CUSTOMER_VIEW_HOURS * 3600 });
}

export async function endCustomerView() {
  (await cookies()).set(CUSTOMER_VIEW_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
}

/**
 * This browser's customer view, if any: the design (key and name) and the admin, who must still be an active admin.
 * Never throws.
 */
export const customerView = cache(async (): Promise<{ themeId: string; themeKey: string; themeName: Record<string, string>; adminId: string } | null> => {
  try {
    const cv = parseCustomerView((await cookies()).get(CUSTOMER_VIEW_COOKIE)?.value);
    if (!cv) return null;
    const [row] = await db()
      .select({ key: themes.key, name: themes.name, status: themes.status, adminStatus: adminUsers.status })
      .from(themes)
      .innerJoin(adminUsers, eq(adminUsers.id, cv.adminId))
      .where(eq(themes.id, cv.themeId));
    if (!row || row.status === 'ARCHIVED' || row.adminStatus !== 'ACTIVE') return null;
    return { themeId: cv.themeId, themeKey: row.key, themeName: row.name as Record<string, string>, adminId: cv.adminId };
  } catch {
    return null;
  }
});

/** Whether this browser is in customer view of this design. */
export async function inCustomerView(themeKey: string) {
  return (await customerView())?.themeKey === themeKey;
}

/** The admin whose customer view this draft belongs to (its design is the one in view), else null. */
export async function customerViewOfDraft(previewToken: string): Promise<string | null> {
  const cv = await customerView();
  if (!cv) return null;
  const draft = await findByPreviewToken(db(), previewToken);
  return draft?.themeId === cv.themeId ? cv.adminId : null;
}
