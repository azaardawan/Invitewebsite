import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/server/db/client';
import { env } from '@/server/env';
import { requireAdmin } from '@/server/auth/guard';
import { getLook } from '@/server/looks/looks';
import { LOOK_PREVIEW_COOKIE } from '@/server/looks/request';

/**
 * Preview a website look (Admin → Website looks → Preview): sets a one-hour cookie that only this browser carries, so
 * the customer pages show the look to the owner before it is live; `?end=1` ends the preview. Customers never see it.
 */
export async function GET(req: NextRequest, ctx: RouteContext<'/admin/looks/[id]/preview'>) {
  await requireAdmin({ permission: 'settings.manage' });
  const { id } = await ctx.params;
  const base = env().APP_URL.replace(/\/$/, '');
  if (req.nextUrl.searchParams.get('end')) {
    const res = NextResponse.redirect(`${base}/admin/looks${/^[0-9a-f-]{36}$/i.test(id) ? `/${id}` : ''}`);
    res.cookies.delete({ name: LOOK_PREVIEW_COOKIE, path: '/' });
    return res;
  }
  const look = /^[0-9a-f-]{36}$/i.test(id) ? await getLook(db(), id) : null;
  if (!look) return new NextResponse(null, { status: 404 });
  const lang = req.nextUrl.searchParams.get('lang');
  const res = NextResponse.redirect(`${base}/${lang && /^(en|ckb|bdn)$/.test(lang) ? lang : ''}`);
  res.cookies.set(LOOK_PREVIEW_COOKIE, `${look.id}.${look.previewKey}`, {
    httpOnly: true,
    secure: base.startsWith('https://'),
    sameSite: 'lax',
    path: '/',
    maxAge: 3600,
  });
  return res;
}
