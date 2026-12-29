/**
 * Ad pixel events from the website's pages (owner, 2026-12-29). Only a design's key ever goes with them: `AdPixels`
 * hands them to the pixels' own page (`/ads/frame`), which checks them again.
 */
export type AdEventName = 'ViewContent' | 'InitiateCheckout';
/** What the pixels are told of a payment: no name, phone, invitation detail or link. */
export type AdPurchaseReport = { value: number; currency: 'IQD'; eventId: string; design: string };
export type AdMessage = { event: 'PageView' | AdEventName; design?: string };

type Box = Window & { __bahjaAds?: AdMessage[] };

/** Queued on the window, so an event of a page that comes before `AdPixels` listens is kept for it. */
export function trackAd(message: AdMessage) {
  const box = window as Box;
  (box.__bahjaAds ??= []).push(message);
  window.dispatchEvent(new Event('bahja:ad'));
}

export function takeAds(): AdMessage[] {
  const box = window as Box;
  const list = box.__bahjaAds ?? [];
  box.__bahjaAds = [];
  return list;
}

/** The ad click ids (Meta's `fbclid`, TikTok's `ttclid`) a visitor arrived with, kept a week so the pixels can credit the ad. */
const CLICKS = 'bahja.ad-clicks';
const WEEK = 7 * 24 * 3600 * 1000;

export function rememberClicks() {
  try {
    const q = new URLSearchParams(location.search);
    const fbclid = q.get('fbclid'), ttclid = q.get('ttclid');
    if (!fbclid && !ttclid) return;
    const before = JSON.parse(localStorage.getItem(CLICKS) ?? '{}') as Record<string, string>;
    const next = { ...before, ...(fbclid ? { fbclid } : {}), ...(ttclid ? { ttclid } : {}), at: String(Date.now()) };
    localStorage.setItem(CLICKS, JSON.stringify(next));
  } catch {}
}

/** `?fbclid=…&ttclid=…` for the pixels' page (only ids of the last week, only those two, and only safe characters). */
export function clickQuery(): string {
  try {
    const saved = JSON.parse(localStorage.getItem(CLICKS) ?? '{}') as Record<string, string>;
    if (!saved.at || Date.now() - Number(saved.at) > WEEK) return '';
    const q = new URLSearchParams();
    for (const k of ['fbclid', 'ttclid'] as const) if (saved[k] && /^[\w.-]{1,500}$/.test(saved[k])) q.set(k, saved[k]);
    return q.size ? `&${q}` : '';
  } catch {
    return '';
  }
}
