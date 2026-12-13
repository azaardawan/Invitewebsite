import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL } from './helpers';

// Owner, 2026-12-13: on a dark card the two QR codes looked reversed: the design's own sat on a light panel (dark code
// on light), the platform's photo QR had no panel, so its dark edges ran into the card. Now it copies the design's box.
const run = (args: string[], env: Record<string, string> = {}) =>
  execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', ...args], { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, ...env } })
    .toString()
    .trim()
    .split('\n');

test("the photo QR is drawn in the same box as the design's own QR", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(120_000);
  const order = run(['e2e/scripts/make-test-orders.ts'], { THEMES: 'cherry-confetti-party', LEVELS: 'max', LANGS: 'ar' })
    .filter((l) => l.startsWith('{'))
    .map((l) => JSON.parse(l))
    .find((o) => o.invitationId);
  const token = run(['e2e/scripts/print-token.ts', 'card', order.invitationId]).at(-1)!;
  await page.goto(`/print/${token}?view=back&png=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-bahja-fit-pending]')).toHaveCount(0);
  const look = (sel: string) =>
    page.locator(sel).first().evaluate((img) => {
      const cs = getComputedStyle(img);
      const r = img.getBoundingClientRect();
      return { bg: cs.backgroundColor, pad: cs.paddingTop, radius: cs.borderTopLeftRadius, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, side: Math.round(r.width) };
    });
  const extra = await look('[data-bahja-extra-qr]:not([hidden]) img');
  const own = await look('img[src^="data:image/png"]:not([data-bahja-extra-qr] img)');
  expect(own.bg).not.toBe('rgba(0, 0, 0, 0)');
  expect(extra).toEqual(own);
});
