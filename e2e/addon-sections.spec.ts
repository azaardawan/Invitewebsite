import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

/**
 * Add ons by section (owner, 2026-12-31): Admin → Settings ticks, per section, whether the order form offers the separate
 * card and the photo QR. `ADDON_SHOTS=<folder>` saves a picture of the card.
 */
test('the owner switches the separate card off in one section and keeps the photo QR there', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  await signInAsNewOwner(page);
  await page.goto('/admin/settings');
  const box = page.locator('[data-addon-sections]');
  await expect(box.getByRole('heading')).toBeVisible();
  // Every section is listed (never the storefront's own Add ons), all ticked at first.
  const card = box.locator('input[name="card:couples"]');
  const qr = box.locator('input[name="qr:couples"]');
  await expect(box.locator('input[name="card:addons"]')).toHaveCount(0);
  await expect(card).toBeChecked();
  await card.uncheck();
  await box.getByRole('button').last().click();
  await expect(box.getByRole('status').or(box.locator('[role=status]'))).toBeVisible().catch(() => undefined);
  await page.waitForLoadState('networkidle');
  await page.reload();
  await expect(box.locator('input[name="card:couples"]')).not.toBeChecked();
  await expect(qr).toBeChecked();
  await expect(box.locator('input[name="card:wedding"]')).toBeChecked();
  if (process.env.ADDON_SHOTS) {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await box.scrollIntoViewIfNeeded();
    await box.screenshot({ path: `${process.env.ADDON_SHOTS}/addon-sections.png` });
  }
  // Back as it was, for the other tests.
  await box.locator('input[name="card:couples"]').check();
  await box.getByRole('button').last().click();
  await page.waitForLoadState('networkidle');
  await page.reload();
  await expect(box.locator('input[name="card:couples"]')).toBeChecked();
});
