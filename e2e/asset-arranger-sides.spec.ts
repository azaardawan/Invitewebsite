import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

// Move decorations, texts and QR codes (owner, 2026-12-03): the owner sends the card's QR code to its back, arranges
// the two-QR card (guest photo sharing) on its own, and the printed sides follow.
test('the owner sends the QR code to the back of the card, and arranges the two-QR card separately', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/royal-rose-crest?v=4';
  await page.setViewportSize({ width: 1000, height: 1100 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  // Texts and the QR code are pieces too.
  await expect(page.locator('[data-asset-arranger] [data-piece-kind="text"]').first()).toBeAttached();
  const qr = page.locator('[data-asset-arranger] [data-piece="qr:0"]');
  await qr.scrollIntoViewIfNeeded();
  await qr.click();
  await page.locator('[data-arranger-flip]').click();
  // Drawn on the back now, hidden on the front.
  await expect(page.locator('[data-asset-surface="card:back"] [data-asset-clone="card:front|qr:0"]')).toBeAttached();
  // Its caption goes with it: none left behind on the front (owner, 2026-12-28), and the copy keeps its own.
  const leftBehind = () =>
    page.evaluate(() => Array.from(document.querySelectorAll('[data-asset-surface="card:front"] [data-asset-sent] figcaption, [data-asset-surface="card:front"] figure[data-asset-sent] ~ figcaption')).filter((c) => getComputedStyle(c).visibility !== 'hidden').length);
  expect(await leftBehind()).toBe(0);
  await expect(page.locator('[data-asset-clone="card:front|qr:0"] figcaption, [data-asset-clone="card:front|qr:0"]:is(figure) > figcaption').first()).toBeVisible();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  await page.screenshot({ path: info.outputPath('arrange-sent.png'), fullPage: true });

  // The printed back has it (copied from the front kept off the page), the printed front doesn't show it.
  await page.goto(`${base}&side=back`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-card-side="back"] [data-asset-clone="card:front|qr:0"]')).toBeVisible();
  await page.goto(`${base}&side=front`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-surface="card:front"] [data-asset-sent="card:back"]')).toBeAttached();
  expect(await leftBehind()).toBe(0);

  // The two-QR card starts from the one-QR arrangement, and is saved on its own.
  await page.goto(`${base}&arrange=1&photos=1`, { waitUntil: 'networkidle' });
  // This design doesn't print the guests' photo QR itself: the platform adds it on the back, and it is a piece too.
  await page.locator('[data-asset-surface="card:back"]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-bahja-extra-qr] figure')).toBeVisible();
  await expect(page.locator('[data-asset-arranger] [data-piece="qr:1"]')).toBeAttached();
  await expect(page.locator('[data-asset-surface="card:back"] [data-asset-clone="card:front|qr:0"]')).toBeAttached();
  // Picked as the editor picks it (the sticky toolbar can sit over the copy on the back).
  await page.locator('[data-asset-arranger] [data-piece="qr:0"]').dispatchEvent('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
  await page.locator('[data-arranger-flip]').click();
  await expect(page.locator('[data-asset-clone="card:front|qr:0"]')).toHaveCount(0);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  // One QR: still on the back. Two QR codes: on the front.
  await page.goto(`${base}&side=back`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-clone="card:front|qr:0"]')).toBeVisible();
  await page.goto(`${base}&side=back&photos=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-clone]')).toHaveCount(0);

  // Put everything back, in both states.
  for (const q of ['', '&photos=1']) {
    await page.goto(`${base}&arrange=1${q}`, { waitUntil: 'networkidle' });
    const reset = page.getByRole('button', { name: /Reset all|إرجاع الكل/ });
    // (The two-QR card has nothing moved left.)
    if (await reset.isDisabled()) continue;
    await reset.click();
    await page.locator('[data-arranger-save]').click();
    await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  }
  await page.goto(`${base}&side=back`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-clone]')).toHaveCount(0);
});
