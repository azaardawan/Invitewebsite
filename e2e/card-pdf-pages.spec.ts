import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { signInAsNewOwner } from './helpers';

/**
 * Each side of a printed card is exactly one page: the PDF joins the sides, so a side that printed a second, empty
 * page put a blank page between the front and the back (shaped cards, owner 2026-12-16).
 */
test('every card side, shaped or not, prints as one page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'print layout, once');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  const urls = [
    '/admin/preview/ar/card/burgundy-lace?shape=arch-cut',
    '/admin/preview/ar/card/burgundy-lace?shape=arch-corners&cut=1&photos=1&msg=1',
    '/admin/preview/en/card/blush-floral?shape=arch-poster',
    '/admin/preview/ar/card/burgundy-lace?photos=1&msg=1',
  ];
  for (const url of urls)
    for (const side of ['front', 'back']) {
      await page.goto(`${url}&side=${side}`);
      await page.evaluate(() => document.fonts.ready);
      const pdf = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
      expect(pdf.getPageCount(), `${url} ${side}`).toBe(1);
    }
});
