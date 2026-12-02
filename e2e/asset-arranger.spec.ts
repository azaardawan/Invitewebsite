import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

// Admin → the design → Move decorations (owner, 2026-12-02): the owner drags a decoration on a card side, saves, and
// the card shows it moved; "Reset all" puts it back.
test('the owner moves a decoration on a printable card and saves it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/bluebird-garden?side=front&v=8';
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const piece = page.locator('[data-asset-arranger] [data-piece]').first();
  await expect(piece).toBeVisible();
  const key = (await piece.getAttribute('data-piece'))!;
  const before = (await piece.boundingBox())!;
  // Drag it 40px up and 20px right.
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width / 2 + 20, before.y + before.height / 2 - 40, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  await page.keyboard.press('Shift+ArrowUp');
  const moved = page.locator(`[data-asset-arranger] [data-piece="${key}"]`);
  await expect.poll(async () => before.y - (await moved.boundingBox())!.y).toBeGreaterThan(40);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // The card itself (no editor) shows the piece where the owner put it.
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-moved]').first()).toBeAttached();

  // Put everything back.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-moved]')).toHaveCount(0);
});
