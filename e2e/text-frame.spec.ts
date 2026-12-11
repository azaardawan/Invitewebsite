import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

// A text's own frame (owner, 2026-12-11: "free form the square a text is in, and within it put the text in the middle
// or left or right"): the owner picks a text, chooses its side in its frame, drags the frame's square to make it
// narrower, saves, and the card itself draws the text in that frame on that side. `FRAME_SHOTS=<folder>`: pictures.
test('the owner changes a text’s frame and its side in it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(150_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/royal-olive-crest?side=back&v=5';
  await page.setViewportSize({ width: 1100, height: 1000 });
  await page.goto(`${base}&arrange=1&texts=usual`, { waitUntil: 'networkidle' });
  const texts = page.locator('[data-asset-arranger] [data-piece-kind="text"]');
  await expect(texts.first()).toBeVisible();
  // The widest text.
  const boxes = await texts.evaluateAll((els) => els.map((e) => [e.getAttribute('data-piece'), e.getBoundingClientRect().width] as const));
  const key = [...boxes].sort((a, b) => b[1] - a[1])[0]![0]!;
  await page.locator(`[data-asset-arranger] [data-piece="${key}"]`).click();
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  if (process.env.FRAME_SHOTS) await page.screenshot({ path: `${process.env.FRAME_SHOTS}/frame-1-picked.png` });

  await page.locator('[data-arranger-align="l"]').click();
  const text = page.locator('[data-asset-align="l"]').first();
  await expect(text).toBeAttached();
  await expect(page.locator('[data-arranger-valign="m"]')).toHaveAttribute('aria-pressed', 'true');
  const frame = page.locator(`[data-text-area$="|${key}"]`).first();
  const before = (await frame.boundingBox())!;
  // The right side's square, 80px towards the middle: a narrower frame, its left side where it was.
  const handle = frame.locator('[data-frame-handle="1,0"]');
  const h = (await handle.boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2 - 80, h.y + h.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => before.width - (await frame.boundingBox())!.width).toBeGreaterThan(70);
  await expect.poll(async () => Math.abs((await frame.boundingBox())!.x - before.x)).toBeLessThan(3);
  // The text is drawn in it: as wide as the frame.
  await expect.poll(async () => Math.abs((await text.boundingBox())!.width - (await frame.boundingBox())!.width)).toBeLessThan(3);
  if (process.env.FRAME_SHOTS) await page.screenshot({ path: `${process.env.FRAME_SHOTS}/frame-2-left.png` });
  await page.locator('[data-arranger-align="r"]').click();
  await expect(page.locator('[data-asset-align="r"]')).toBeAttached();
  await page.locator('[data-arranger-valign="t"]').click();
  if (process.env.FRAME_SHOTS) await page.screenshot({ path: `${process.env.FRAME_SHOTS}/frame-3-right-top.png` });
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // The card itself (the side the text is on).
  const side = (await page.locator(`[data-text-area$="|${key}"]`).first().getAttribute('data-text-area'))!.split('|')[0]!.split(':')[1]!;
  await page.goto(base.replace('side=back', `side=${side}`), { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-align="r"]')).toBeAttached();
  if (process.env.FRAME_SHOTS) await page.locator('[data-asset-surface^="card:"]').first().screenshot({ path: `${process.env.FRAME_SHOTS}/frame-4-card.png` });

  // Back to the design's own frame.
  await page.goto(`${base}&arrange=1&texts=usual`, { waitUntil: 'networkidle' });
  await page.locator(`[data-asset-arranger] [data-piece="${key}"]`).click();
  await page.locator('[data-arranger-frame-reset]').click();
  await expect(page.locator('[data-asset-align]')).toHaveCount(0);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
});
