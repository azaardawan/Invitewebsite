import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

test('the owner picks a top 3; the homepage opens on them with the best seller first', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(180_000);
  for (const theme of ['olive-ring-box', 'zaxo-watercolor']) {
    execFileSync('pnpm', ['exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-card-order.ts'], {
      env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, THEME_KEY: theme },
    });
  }
  execFileSync('pnpm', ['exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-extras-theme.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
  });
  await signInAsNewOwner(page);
  await page.goto('/admin/themes');
  await page.getByLabel('الأول: الأكثر مبيعاً').selectOption({ label: '#2 زاخو بالألوان المائية' });
  await page.getByLabel('الثاني: اختيار مميز').selectOption({ label: '#1 علبة الخاتم الزيتونية' });
  await page.getByLabel('الثالث: اختيار مميز').selectOption({ index: 1 });
  const firstSave = page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/admin/themes');
  await page.getByRole('button', { name: 'حفظ أفضل 3' }).click();
  await firstSave;
  await expect(page.getByText('الأكثر مبيعاً', { exact: true }).first()).toBeVisible();

  // The home page's opening starts with the top picks, the best seller in the middle, with their badges.
  await page.goto('/');
  const covers = page.locator('.hero .showcase-card');
  await expect(covers.first()).toContainText('زاخو');
  await expect(covers.first().locator('[data-rank="1"]')).toHaveText('الأكثر مبيعاً');
  await expect(covers.nth(1).locator('[data-rank="2"]')).toHaveText('اختيار مميز');
  await expect(covers.first()).toHaveAttribute('aria-current', 'true');
  await page.waitForTimeout(800);
  await page.locator('.hero').screenshot({ path: testInfo.outputPath('top-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.locator('.hero').screenshot({ path: testInfo.outputPath('top-phone.png') });

  // The catalog lists the best seller first, with its badge.
  await page.goto('/themes');
  await expect(page.locator('main li').first()).toContainText('زاخو');
  await expect(page.locator('main li').first().locator('[data-rank="1"]')).toBeVisible();

  // Clearing the top 3 removes the badges.
  await page.goto('/admin/themes');
  await page.getByLabel('الأول: الأكثر مبيعاً').selectOption('');
  await page.getByLabel('الثاني: اختيار مميز').selectOption('');
  await page.getByLabel('الثالث: اختيار مميز').selectOption('');
  // Wait for the save itself: leaving the page earlier cancels it (the selects already show the new values).
  const saved = page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/admin/themes');
  await page.getByRole('button', { name: 'حفظ أفضل 3' }).click();
  await saved;
  await expect(page.getByLabel('الأول: الأكثر مبيعاً')).toHaveValue('');
  await page.goto('/');
  await expect(page.locator('.hero .showcase-card').first()).toBeAttached();
  await expect(page.locator('.hero [data-rank]')).toHaveCount(0);
});
