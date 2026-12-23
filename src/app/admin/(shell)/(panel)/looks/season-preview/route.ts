import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/server/env';
import { requireAdmin } from '@/server/auth/guard';
import { SEASON_PREVIEW_COOKIE, seasonPreviewValue } from '@/server/looks/season';
import { isSeasonChoice } from '@/lib/seasons';

/**
 * Preview a seasonal edition of the home page (Admin → Website looks → Seasonal edition): `?season=new-year|classic|auto`
 * sets a signed one-hour cookie for this browser only; `?end=1` ends it. Customers never see a preview.
 */
export async function GET(req: NextRequest) {
  await requireAdmin({ permission: 'settings.manage' });
  const base = env().APP_URL.replace(/\/$/, '');
  if (req.nextUrl.searchParams.get('end')) {
    const res = NextResponse.redirect(`${base}/admin/looks`);
    res.cookies.delete({ name: SEASON_PREVIEW_COOKIE, path: '/' });
    return res;
  }
  const season = req.nextUrl.searchParams.get('season');
  if (!isSeasonChoice(season)) return new NextResponse(null, { status: 404 });
  const lang = req.nextUrl.searchParams.get('lang');
  const res = NextResponse.redirect(`${base}/${lang && /^(en|ckb|bdn)$/.test(lang) ? lang : ''}`);
  res.cookies.set(SEASON_PREVIEW_COOKIE, seasonPreviewValue(season), { httpOnly: true, secure: base.startsWith('https://'), sameSite: 'lax', path: '/', maxAge: 3600 });
  return res;
}
