import { expect, test, type Page } from '@playwright/test';
import { generatedManifests } from '../src/theme-registry/generated';
import { signInAsNewOwner } from './helpers';

/**
 * Every QR code printed on a card has its caption under it (owner, 2026-12-10: the leaf card of #11 had none). For the
 * newest version of every design with a printed card: the card and each of its shapes, both sides, with the invitation's
 * QR code alone and with the guests' photo QR code too, in Arabic and English. A QR code passes when a visible text sits
 * right next to it (under it, above it or beside it), the way a caption does.
 *
 * `QR_THEMES=<key,…>` checks only those designs.
 */
const only = process.env.QR_THEMES?.split(',').filter(Boolean);
const latest = new Map<string, (typeof generatedManifests)[number]>();
for (const m of generatedManifests) if (!m.internal && !m.key.startsWith('demo-') && (latest.get(m.key)?.version ?? 0) < m.version) latest.set(m.key, m);
const manifests = [...latest.values()].filter((m) => m.features.includes('print_card') && (!only || only.includes(m.key)));

/** The QR codes on the page without a caption beside them, as `<surface> qr <n>`. */
async function uncaptioned(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const shown = (el: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const out: string[] = [];
    for (const surface of Array.from(document.querySelectorAll('[data-asset-surface]'))) {
      const texts = Array.from(surface.querySelectorAll<HTMLElement>('*')).filter(
        (el) => Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim().length > 1) && shown(el),
      );
      // QR codes are drawn into square pictures (a signature is a picture too, but never square).
      const square = (img: HTMLImageElement) => {
        const r = img.getBoundingClientRect();
        return Math.abs(r.width - r.height) <= r.width * 0.08;
      };
      const qrs = Array.from(surface.querySelectorAll<HTMLImageElement>('img')).filter((img) => (img.currentSrc || img.src).startsWith('data:image') && shown(img) && square(img));
      qrs.forEach((img, n) => {
        const q = img.getBoundingClientRect();
        const near = q.width * 0.7;
        const ok = texts.some((t) => {
          const r = t.getBoundingClientRect();
          const gapX = Math.max(0, r.left - q.right, q.left - r.right);
          const gapY = Math.max(0, r.top - q.bottom, q.top - r.bottom);
          return gapX <= near && gapY <= near && r.height < q.height * 1.5;
        });
        if (!ok) out.push(`${surface.getAttribute('data-asset-surface')} qr ${n}`);
      });
    }
    return out;
  });
}

test.describe.configure({ mode: 'parallel' });

for (const m of manifests) {
  test(`every QR code on the printed cards has its caption: ${m.key}@${m.version}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'runs once');
    test.setTimeout(5 * 60_000);
    await signInAsNewOwner(page);
    const cards = [null, ...(m.print?.shapes ?? []).map((s) => s.key)];
    const missing: string[] = [];
    for (const lang of ['ar', 'en'] as const) {
      for (const shape of cards) {
        for (const photos of [false, true]) {
          for (const side of ['front', 'back'] as const) {
            const q = new URLSearchParams({ side, v: String(m.version) });
            if (shape) q.set('shape', shape);
            if (photos) q.set('photos', '1');
            const res = await page.goto(`/admin/preview/${lang}/card/${m.key}?${q}`);
            expect(res?.status(), `${lang} ${shape ?? 'card'} ${side}`).toBe(200);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForLoadState('networkidle');
            for (const x of await uncaptioned(page)) missing.push(`${lang} ${shape ?? 'card'}${photos ? ' (2 QR)' : ''} ${side}: ${x}`);
          }
        }
      }
    }
    expect(missing, 'QR codes without a caption').toEqual([]);
  });
}
