import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { E2E_DATABASE_URL, pieceGrip, signInAsNewOwner } from './helpers';

// Owner, 2026-12-12, on #12 Burgundy Lace: the guests' photo QR moved in the editor printed somewhere else on the
// customer's card (the editor and the files drew its corner in opposite directions); the little «—◇—» between two
// texts (drawn by the design's styles, not a picture) could not be picked; and a change on the one-QR card should show
// on the two-QR card unless the two-QR card moved that piece itself.
const run = (args: string[], env: Record<string, string> = {}) =>
  execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', ...args], { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, ...env } })
    .toString()
    .trim()
    .split('\n');

async function drag(page: Page, key: string, dx: number, dy: number) {
  const piece = page.locator(`[data-asset-arranger] [data-piece="${key}"]`);
  await expect(piece).toBeVisible();
  const g = await pieceGrip(page, piece);
  expect(g.free).toBe(true);
  const from = (await piece.boundingBox())!;
  await page.mouse.move(g.x, g.y);
  await page.mouse.down();
  await page.mouse.move(g.x + dx, g.y + dy, { steps: 8 });
  await page.mouse.up();
  // (The editor's panel is hidden here, so the piece's own box shows the move.)
  await expect.poll(async () => {
    const to = (await piece.boundingBox())!;
    return Math.hypot(to.x - from.x, to.y - from.y);
  }).toBeGreaterThan(Math.hypot(dx, dy) / 2);
}

async function save(page: Page) {
  // (Unfold the editor's panel first when it is hidden.)
  if (await page.locator('[data-arranger-show]').count()) await page.locator('[data-arranger-show]').click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
}

/** Where a piece sits on its side, as shares of the side's width (so the editor and the files compare). */
async function placeOf(page: Page, selector: string, side: string) {
  return page.evaluate(
    ([sel, s]) => {
      const surface = document.querySelector(`[data-asset-surface="${s}"]`)!.getBoundingClientRect();
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - surface.left) / surface.width, y: (r.top + r.height / 2 - surface.top) / surface.width };
    },
    [selector, side] as const,
  );
}

test('Burgundy Lace: the photo QR prints where the owner put it, the «—◇—» moves, and the two-QR card follows the one-QR card', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(240_000);
  const out = run(['e2e/scripts/make-test-orders.ts'], { THEMES: 'burgundy-lace', LEVELS: 'max', LANGS: 'ar' });
  const order = out.map((l) => (l.startsWith('{') ? JSON.parse(l) : {})).find((o) => o.invitationId) as { invitationId: string };
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1200, height: 1500 });
  const base = '/admin/preview/ar/card/burgundy-lace?side=front&texts=usual&arrange=1';

  // 1. The photo QR, moved on the two-QR card, is where the editor showed it on the customer's printed back.
  await page.goto(`${base}&photos=1`, { waitUntil: 'networkidle' });
  await page.keyboard.press('h');
  await drag(page, 'qr:1', -250, -100);
  await save(page);
  const inEditor = await placeOf(page, '[data-asset-surface="card:back"] [data-bahja-extra-qr] img', 'card:back');
  const token = run(['e2e/scripts/print-token.ts', 'card', order.invitationId]).at(-1)!;
  await page.goto(`/print/${token}?view=back&png=1`, { waitUntil: 'networkidle' });
  const printed = page.locator('[data-asset-surface="card:back"] [data-bahja-extra-qr] img');
  await expect(printed).toBeVisible();
  const inFile = await placeOf(page, '[data-asset-surface="card:back"] [data-bahja-extra-qr] img', 'card:back');
  expect(Math.abs(inFile.x - inEditor.x)).toBeLessThan(0.01);
  expect(Math.abs(inFile.y - inEditor.y)).toBeLessThan(0.01);

  // 2. The «—◇—» on the back is a piece: it moves.
  await page.goto(`${base}&photos=1`, { waitUntil: 'networkidle' });
  await page.keyboard.press('h');
  const rule = page.locator('[data-asset-arranger] [data-piece="c.rule#0"]');
  const before = (await rule.boundingBox())!;
  await drag(page, 'c.rule#0', 0, 60);
  await expect.poll(async () => (await rule.boundingBox())!.y - before.y).toBeGreaterThan(40);

  // 3. A move on the one-QR card shows on the two-QR card…
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.keyboard.press('h');
  await drag(page, 't:backTitle#0', 0, 40);
  await save(page);
  const oneQr = await placeOf(page, '[data-asset-surface="card:back"] [class*="backTitle"]', 'card:back');
  await page.goto(`${base}&photos=1`, { waitUntil: 'networkidle' });
  const twoQr = await placeOf(page, '[data-asset-surface="card:back"] [class*="backTitle"]', 'card:back');
  expect(Math.abs(twoQr.y - oneQr.y)).toBeLessThan(0.005);
  // …until the two-QR card moves it itself.
  await page.keyboard.press('h');
  await drag(page, 't:backTitle#0', 0, -80);
  await save(page);
  const own = await placeOf(page, '[data-asset-surface="card:back"] [class*="backTitle"]', 'card:back');
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.keyboard.press('h');
  await drag(page, 't:backTitle#0', 0, 30);
  await save(page);
  await page.goto(`${base}&photos=1`, { waitUntil: 'networkidle' });
  const still = await placeOf(page, '[data-asset-surface="card:back"] [class*="backTitle"]', 'card:back');
  expect(Math.abs(still.y - own.y)).toBeLessThan(0.005);

  // Clean up: both cards back where the design draws them.
  for (const url of [base, `${base}&photos=1`]) {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
    await save(page);
  }
});
