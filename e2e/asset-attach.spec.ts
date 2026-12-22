import { expect, test, type Page } from '@playwright/test';
import { pieceGrip, signInAsNewOwner } from './helpers';

// «Attach under…» (owner, 2026-12-16: "this name and this design element are connected to this paragraph. If the
// paragraph is short, the name and the design element fall exactly under it"): on a card's back the owner attaches the
// names under the message; however short the message gets, the names stay exactly their gap under its last line.
const base = '/admin/preview/en/card/burgundy-lace?side=back&v=7';
const BACK = '[data-asset-surface="card:back"]';

/** The gap (screen px) from the message's last line to the names' first, as drawn. */
const gap = (page: Page) =>
  page.evaluate((back) => {
    const surface = Array.from(document.querySelectorAll(back)).find((s) => !s.closest('[data-asset-offpage]'))!;
    const ink = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
      return { top: Math.min(...rects.map((r) => r.top)), bottom: Math.max(...rects.map((r) => r.bottom)) };
    };
    const message = ink(surface.querySelector('[class*="backMessage"]')!);
    const names = ink(surface.querySelector('[class*="backNames"]')!);
    return { gap: names.top - message.bottom, names: names.top, message: message.bottom };
  }, BACK);

async function pick(page: Page, key: string) {
  const piece = page.locator(`[data-asset-arranger] [data-piece="${key}"]`).first();
  const grip = await pieceGrip(page, piece);
  await page.mouse.click(grip.x, grip.y);
}

test('the owner attaches the names under the message; a shorter message brings them up', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1100, height: 2400 });
  // The full toolbar (the editor opens small since 2026-12-22): its line says what the piece is attached under.
  await page.addInitScript(() => localStorage.setItem('bahja.arranger.compact', '0'));
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });

  // The message in its own frame, its text at the top: a shorter text leaves room under it inside the frame.
  await pick(page, 't:backMessage#0');
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', 't:backMessage#0');
  await page.locator('[data-arranger-valign="t"]').click();
  // The names: pushed a little further down, then attached under the message.
  await pick(page, 't:backNames#0');
  const pushed = (await gap(page)).names;
  await page.keyboard.press('Shift+ArrowDown');
  await expect.poll(async () => (await gap(page)).names).toBeGreaterThan(pushed + 3);
  await page.locator('[data-arranger-attach]').click();
  await pick(page, 't:backMessage#0');
  await expect(page.locator('[data-arranger-link]')).toHaveCount(1);
  await expect(page.locator('[data-arranger-selected]')).toContainText(/(attached under|مربوطة تحت) t:backMessage#0/);
  // Attaching moves nothing: the gap is the one the owner left.
  const start = await gap(page);
  expect(Math.abs(start.names - pushed)).toBeGreaterThan(3);

  // A shorter message (smaller letters in the same frame): the names come up with it, the gap kept.
  await pick(page, 't:backMessage#0');
  for (let i = 0; i < 6; i++) await page.locator('[data-arranger-letters-down]').click();
  await expect.poll(async () => (await gap(page)).message).toBeLessThan(start.message - 10);
  await expect.poll(async () => Math.abs((await gap(page)).gap - start.gap)).toBeLessThan(1.5);
  const shorter = await gap(page);
  expect(shorter.names).toBeLessThan(start.names - 10);

  // Up and down on an attached piece change its gap.
  await pick(page, 't:backNames#0');
  await page.keyboard.press('Shift+ArrowDown');
  await expect.poll(async () => (await gap(page)).gap).toBeGreaterThan(shorter.gap + 5);
  const wider = await gap(page);

  // The message under the title too: with no message, the names go under the title.
  await pick(page, 't:backMessage#0');
  await page.locator('[data-arranger-attach]').click();
  await pick(page, 't:backTitle#0');
  await expect(page.locator('[data-arranger-link]')).toHaveCount(2);
  await expect.poll(async () => Math.abs((await gap(page)).gap - wider.gap)).toBeLessThan(1.5);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // Saved: opened again, the names are at that gap.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-link]')).toHaveCount(2);
  await expect.poll(async () => Math.abs((await gap(page)).gap - wider.gap)).toBeLessThan(1.5);
  // The card itself with no message (the sample's): the names go their gap under the title, no hole left.
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator(`${BACK} [class*="backMessage"]`)).toHaveCount(0);
  const underTitle = () =>
    page.evaluate((back) => {
      const surface = Array.from(document.querySelectorAll(back)).find((s) => !s.closest('[data-asset-offpage]'))!;
      const ink = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
        return { top: Math.min(...rects.map((r) => r.top)), bottom: Math.max(...rects.map((r) => r.bottom)) };
      };
      return ink(surface.querySelector('[class*="backNames"]')!).top - ink(surface.querySelector('[class*="backTitle"]')!).bottom;
    }, BACK);
  await expect.poll(async () => Math.abs((await underTitle()) - wider.gap)).toBeLessThan(1.5);

  // Detached: the names stay where they are drawn.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await pick(page, 't:backNames#0');
  const before = await gap(page);
  await page.locator('[data-arranger-detach]').click();
  await expect(page.locator('[data-arranger-link]')).toHaveCount(1);
  await expect.poll(async () => Math.abs((await gap(page)).names - before.names)).toBeLessThan(1.5);

  // Put everything back.
  await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
});

test('a QR code can be neither attached nor attached under', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(60_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1100, height: 2400 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await pick(page, 'qr:0');
  await expect(page.locator('[data-arranger-attach]')).toBeDisabled();
  await pick(page, 't:backNames#0');
  await page.locator('[data-arranger-attach]').click();
  await pick(page, 'qr:0');
  await expect(page.locator('[data-arranger-link]')).toHaveCount(0);
});
