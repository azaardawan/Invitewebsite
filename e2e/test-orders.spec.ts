import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

// Admin → the design → Test orders (owner, 2026-12-03): one click makes a real paid order of the design (here the
// smallest, in Arabic), opened as the customer sees it; it is not listed among the customers' orders.
test('the owner makes a test order of a design and opens it as the customer sees it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  const out = execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-test-orders.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, THEMES: 'embroidered-garden', VERSION: '4', LEVELS: 'none' },
  })
    .toString()
    .trim()
    .split('\n');
  const { themeId } = JSON.parse(out.at(-1)!) as { themeId: string };
  await signInAsNewOwner(page);
  await page.goto(`/admin/themes/${themeId}`);
  await page.locator('[data-test-level="small"]').click();
  await page.locator('[data-test-lang="ar"]').click();
  await page.locator('[data-test-make]').click();
  const receipt = page.locator('[data-test-open="receipt"]');
  await expect(receipt).toBeVisible({ timeout: 90_000 });

  // The receipt: paid, with its files; the invitation is live.
  const href = (await receipt.getAttribute('href'))!;
  await page.goto(href);
  await expect(page.locator('body')).toContainText(/TEST-/);
  const inv = await page.request.get((await page.goto(`/admin/themes/${themeId}`), await page.locator('[data-test-open="invitation"]').getAttribute('href'))!);
  expect(inv.status()).toBe(200);

  // Not among the customers' orders.
  await page.goto('/admin/orders');
  await expect(page.locator('body')).not.toContainText('Bahja test');
});
