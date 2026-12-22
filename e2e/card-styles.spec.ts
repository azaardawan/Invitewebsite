import { expect, test } from '@playwright/test';
import postgres from 'postgres';
import { PDFDocument } from 'pdf-lib';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

/**
 * The styled separate cards from the owner's references (owner, 2026-12-16; src/catalog/card-styles.ts), added by the
 * seed: in every language and with every text at its limit (typed in the editor to try, `try`), the front has no QR code,
 * the back has both; every text stays on the card, inside the artwork's frame, and the back's paragraph and names end
 * above the QR codes. Each side prints as one page.
 */
test('the styled separate cards hold the longest texts in every language', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'print layout, once');
  test.setTimeout(300_000);
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const cards = await sql<{ id: string; style: string }[]>`select id, style from extra_cards where style is not null order by sort_order`;
  await sql.end();
  expect(cards.map((c) => c.style)).toEqual(['blue-sprig', 'plum-gold', 'ivory-poppy', 'rose-arch', 'cornflower-slim', 'cornflower-frame', 'white-roses']);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1400, height: 2400 });
  for (const card of cards)
    for (const lang of ['ar', 'en', 'ckb', 'bdn']) {
      await page.goto(`/admin/preview/${lang}/xcard/${card.id}?qr=2&arrange=1&ek=custom&ew=${encodeURIComponent(upTo(lang, 40))}&try=${longest(lang)}`);
      await page.evaluate(() => document.fonts.ready);
      const report = await page.evaluate(() => {
        const out: string[] = [];
        const sides = Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface^="card:"]'));
        // The card's own QR codes (the platform's spare photo QR stays hidden: these cards print theirs).
        const qrs = (s: Element) => Array.from(s.querySelectorAll('img')).filter((i) => i.getAttribute('src')?.startsWith('data:image') && !i.closest('[data-bahja-extra-qr]'));
        for (const side of sides) {
          const name = side.dataset.assetSurface!;
          const box = side.getBoundingClientRect();
          const codes = qrs(side);
          if (name === 'card:front' && codes.length) out.push('front has a QR code');
          if (name === 'card:back' && codes.length !== 2) out.push(`back has ${codes.length} QR codes`);
          const qrTop = Math.min(...codes.map((c) => c.getBoundingClientRect().top));
          for (const el of Array.from(side.querySelectorAll<HTMLElement>('[class^="xc-"]'))) {
            const r = el.getBoundingClientRect();
            // The words themselves (a centred block is wider than its letters).
            const range = document.createRange();
            range.selectNodeContents(el);
            const ink = range.getBoundingClientRect();
            const w = ink.width ? ink : r;
            const margin = box.width * 0.06;
            if (w.left < box.left + margin || w.right > box.right - margin || w.top < box.top + margin || w.bottom > box.bottom - margin)
              out.push(`${name} ${el.className} leaves the artwork's frame`);
            if (name === 'card:back' && codes.length && w.bottom > qrTop - 2) out.push(`${name} ${el.className} runs into the QR codes`);
          }
        }
        return out;
      });
      expect(report, `${card.style} ${lang}`).toEqual([]);
    }
  // Each side on one page of its own size (the slim card 118 × 210 mm, the back upright).
  for (const card of cards)
    for (const side of ['front', 'back']) {
      await page.goto(`/admin/preview/ar/xcard/${card.id}?qr=2&side=${side}`);
      await page.evaluate(() => document.fonts.ready);
      const pdf = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
      expect(pdf.getPageCount(), `${card.style} ${side}`).toBe(1);
      const { width, height } = pdf.getPage(0).getSize();
      expect(Math.round((width / 72) * 25.4), `${card.style} ${side} width`).toBe(card.style === 'cornflower-slim' ? 118 : 148);
      expect(Math.round((height / 72) * 25.4)).toBe(210);
    }
});

const upTo = (lang: string, n: number) => {
  const words = lang === 'en' ? ['Alexandra', 'Montgomery', 'celebrate', 'together'] : ['عبدالرحمن', 'المحترمين', 'بمناسبة', 'السعيدة'];
  let s = '';
  for (let i = 0; ; i++) {
    const next = (s ? `${s} ` : '') + words[i % words.length];
    if (next.length > n) return s;
    s = next;
  }
};

/** Every text the customer writes on a separate card at (about) its limit: names 30, venue 80, paragraph 350. */
const longest = (lang: string) =>
  encodeURIComponent(JSON.stringify({ values: { person_1_name: upTo(lang, 30), person_2_name: upTo(lang, 30), venue_name: upTo(lang, 80) }, message: upTo(lang, 350) }));
