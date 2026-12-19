import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

const OUT = process.env.SHOTS_DIR;

/** Admin → Cards (owner, 2026-12-19): every card shows its paragraph's limit, and the ready paragraphs count their characters. */
test('cards show the paragraph limit and the ready paragraphs their characters', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/admin/cards');
  await expect(page.locator('[data-admin-card-limit]').first()).toContainText('350');
  const en = page.locator('textarea[name="p.en"]').first();
  await en.fill(`${'a'.repeat(120)}\n\n${'b'.repeat(360)}`);
  const counts = page.locator('[data-admin-paragraph-counts="en"] li');
  await expect(counts).toHaveText([/1: 120 \/ 350/, /2: 360 \/ 350/]);
  await expect(counts.nth(1)).toHaveClass(/text-danger/);
  if (OUT) {
    await page.locator('[data-admin-cards]').screenshot({ path: `${OUT}/cards-list.png` });
    await page.locator('textarea[name="p.en"]').first().locator('xpath=ancestor::form').screenshot({ path: `${OUT}/cards-paragraphs.png` });
  }
  await page.locator('[data-admin-cards] a').first().click();
  await page.waitForURL(/\/admin\/cards\/[^/]+$/);
  await expect(page.locator('[data-admin-card-limit]')).toContainText('350');
  if (OUT) await page.locator('header').first().screenshot({ path: `${OUT}/card-page.png` });
});
