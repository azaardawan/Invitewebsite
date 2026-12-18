import { expect, test, type Page } from '@playwright/test';
import postgres from 'postgres';
import { generatedManifests } from '../src/theme-registry/generated';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

/**
 * Everything on a printed card can be moved in the editor (owner, 2026-12-18: «every single thing is editable, every
 * line too»): on the newest version of every design's card and shapes, and on every separate card, each visible text,
 * picture, drawing (`<svg>`) and line or colour sits inside a piece the editor offers. The page itself (its artwork
 * over almost the whole side), customers' photos and the editor's own parts are not pieces.
 *
 * `EDITABLE_THEMES=<key,…>` checks only those designs.
 */
const only = process.env.EDITABLE_THEMES?.split(',').filter(Boolean);
const latest = new Map<string, (typeof generatedManifests)[number]>();
for (const m of generatedManifests) if (!m.internal && !m.key.startsWith('demo-') && (latest.get(m.key)?.version ?? 0) < m.version) latest.set(m.key, m);
const manifests = [...latest.values()].filter((m) => m.features.includes('print_card') && (!only || only.includes(m.key)));

/** What on the page's card sides the editor can't move, as `<side>: <what>`. */
async function stuck(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const pieces = Array.from(document.querySelectorAll<HTMLElement>('[data-piece]')).map((b) => b.getBoundingClientRect());
    // The editor's box over a piece: the piece's own box (a tiny one's is at least 12px, around its middle).
    const same = (a: DOMRect, b: DOMRect) =>
      Math.abs(a.left + a.width / 2 - (b.left + b.width / 2)) < 2 &&
      Math.abs(a.top + a.height / 2 - (b.top + b.height / 2)) < 2 &&
      Math.abs(a.width - Math.max(b.width, 12)) < 4 &&
      Math.abs(a.height - Math.max(b.height, 12)) < 4;
    const shown = (el: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
      }
      return true;
    };
    const draws = (el: Element) => {
      const cs = getComputedStyle(el);
      const line = (w: string, st: string) => parseFloat(w) > 0 && st !== 'none' && st !== 'hidden';
      return (
        line(cs.borderTopWidth, cs.borderTopStyle) ||
        line(cs.borderBottomWidth, cs.borderBottomStyle) ||
        line(cs.borderLeftWidth, cs.borderLeftStyle) ||
        line(cs.borderRightWidth, cs.borderRightStyle) ||
        !/rgba\([^)]*,\s*0\)|transparent/.test(cs.backgroundColor) ||
        (cs.backgroundImage !== 'none' && !cs.backgroundImage.startsWith('url("data:'))
      );
    };
    const ownText = (el: Element) => Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
    const skip = '[data-bahja-referral], [data-bahja-signature-pad], [data-bahja-photo], [data-watermark], [role="note"], [data-asset-clone], [data-bahja-extra-qr], button, a, input, select, textarea, label';
    const out: string[] = [];
    for (const surface of Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface^="card:"], [data-asset-surface^="shape:"]'))) {
      if (surface.closest('[data-asset-offpage]')) continue;
      const sr = surface.getBoundingClientRect();
      const area = sr.width * sr.height;
      for (const el of Array.from(surface.querySelectorAll('*'))) {
        if (el.closest(skip) || (el.parentElement?.closest('svg') && !(el instanceof SVGSVGElement))) continue;
        const thing = el instanceof HTMLImageElement ? !/\/media\/(photos|uploads|videos)\//.test(el.currentSrc || el.src) : el instanceof SVGSVGElement || ownText(el) || (!el.textContent?.trim() && draws(el));
        if (!thing || !shown(el)) continue;
        const r = el.getBoundingClientRect();
        if (Math.max(r.width, r.height) < 4 || Math.min(r.width, r.height) < 0.5 || r.width * r.height > 0.85 * area) continue;
        let ok = false;
        for (let e: Element | null = el; e && e !== surface && !ok; e = e.parentElement) {
          const er = e.getBoundingClientRect();
          ok = pieces.some((p) => same(p, er));
        }
        if (!ok) {
          const what = `${el.tagName.toLowerCase()}${el.getAttribute('class') ? `.${el.getAttribute('class')!.split(' ')[0]}` : ''} «${(el.textContent ?? '').trim().slice(0, 24)}»`;
          out.push(`${surface.dataset.assetSurface}: ${what}`);
        }
      }
    }
    return out;
  });
}

async function check(page: Page, url: string) {
  const res = await page.goto(url);
  expect(res?.status(), url).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  await page.waitForSelector('[data-piece]');
  await page.waitForTimeout(400);
  return stuck(page);
}

test.describe.configure({ mode: 'parallel' });

test('every piece of every separate card can be moved', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(5 * 60_000);
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const cards = await sql<{ id: string }[]>`select id from extra_cards order by sort_order`;
  await sql.end();
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1600, height: 4000 });
  const missing: string[] = [];
  for (const card of cards)
    for (const lang of ['ar', 'en'] as const)
      for (const qr of ['1', '2']) for (const x of await check(page, `/admin/preview/${lang}/xcard/${card.id}?qr=${qr}&arrange=1&texts=usual`)) missing.push(`#${card.id.slice(0, 8)} ${lang} ${qr} QR ${x}`);
  expect(missing, 'not movable in the editor').toEqual([]);
});

for (const m of manifests) {
  test(`every piece of the printed cards can be moved: ${m.key}@${m.version}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'runs once');
    test.setTimeout(5 * 60_000);
    await signInAsNewOwner(page);
    await page.setViewportSize({ width: 1600, height: 4000 });
    const missing: string[] = [];
    for (const lang of ['ar', 'en'] as const)
      for (const shape of [null, ...(m.print?.shapes ?? []).map((s) => s.key)]) {
        const q = new URLSearchParams({ v: String(m.version), arrange: '1', texts: 'usual', photos: '1' });
        if (shape) q.set('shape', shape);
        for (const x of await check(page, `/admin/preview/${lang}/card/${m.key}?${q}`)) missing.push(`${lang} ${shape ?? 'card'} ${x}`);
      }
    expect(missing, 'not movable in the editor').toEqual([]);
  });
}
