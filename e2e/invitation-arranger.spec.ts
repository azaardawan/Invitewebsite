import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

// Admin → the invitation → Move pieces on this invitation only (owner, 2026-12-03): a piece moved for one customer
// shows on their invitation, never on another invitation of the same design; «Put everything back» undoes it.
test('the owner moves a piece on one customer’s invitation only', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(360_000);
  const made = execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-test-orders.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, THEMES: 'bluebird-garden', LEVELS: 'small,medium', LANGS: 'en' },
  })
    .toString()
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l) as { level?: string; path?: string; invitationId?: string });
  const [mine, other] = [made.find((m) => m.level === 'small')!, made.find((m) => m.level === 'medium')!];
  expect(mine.invitationId && other.invitationId).toBeTruthy();

  await signInAsNewOwner(page);
  await page.goto(`/admin/invitations/${mine.invitationId}`);
  await expect(page.locator('[data-move-count]')).toHaveAttribute('data-move-count', '0');
  await expect(page.locator('[data-move-open^="card:"]').first()).toBeVisible();
  const href = (await page.locator('[data-move-open="invitation"]').getAttribute('href'))!;

  await page.setViewportSize({ width: 420, height: 900 });
  await page.goto(href, { waitUntil: 'load' });
  const piece = page.locator('[data-asset-arranger] [data-piece]').first();
  await expect(piece).toBeVisible({ timeout: 20_000 });
  const key = (await piece.getAttribute('data-piece'))!;
  // Picked directly (the editor's toolbar may cover the piece's middle).
  await piece.dispatchEvent('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  await page.keyboard.press('Shift+ArrowRight');
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/this invitation|هذه الدعوة/);

  // This customer's invitation shows it; the other invitation of the same design doesn't.
  await page.goto(mine.path!, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-moved]').first()).toBeAttached();
  await page.goto(other.path!, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await expect(page.locator('[data-asset-moved]')).toHaveCount(0);

  // The card editor opens with this customer's card.
  await page.goto(`/admin/invitations/${mine.invitationId}`);
  await expect(page.locator('[data-move-count]')).not.toHaveAttribute('data-move-count', '0');
  const card = (await page.locator('[data-move-open^="card:"]').first().getAttribute('href'))!;
  await page.goto(card, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-arranger] [data-piece]').first()).toBeVisible({ timeout: 20_000 });

  // Everything back as the design.
  await page.goto(`/admin/invitations/${mine.invitationId}`);
  await page.getByRole('button', { name: /Put everything back|إعادة كل شيء/ }).click();
  await expect(page.locator('[data-move-count]')).toHaveAttribute('data-move-count', '0');
  await page.goto(mine.path!, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await expect(page.locator('[data-asset-moved]')).toHaveCount(0);
});
