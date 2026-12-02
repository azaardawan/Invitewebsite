import { NextResponse } from 'next/server';
import { REFERRAL_COOKIE, referralCodeFrom } from '@/lib/referral';
import { env } from '@/server/env';

/**
 * The link at the foot of a customer's invitation (owner, 2026-12-02): keeps their referral code for 30 days, so it is
 * already filled in when this visitor orders, and opens the designs. Only a well-formed code is kept; it is checked
 * like any code at checkout.
 */
export async function GET(req: Request, { params }: RouteContext<'/ref/[code]'>) {
  const { code } = await params;
  const lang = new URL(req.url).searchParams.get('lang');
  const prefix = lang === 'en' || lang === 'ckb' || lang === 'bdn' ? `/${lang}` : '';
  const res = NextResponse.redirect(new URL(`${prefix}/`, env().APP_URL), 303);
  const valid = referralCodeFrom(decodeURIComponent(code));
  if (valid) res.cookies.set(REFERRAL_COOKIE, valid, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return res;
}
