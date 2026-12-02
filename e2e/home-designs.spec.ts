import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { E2E_DATABASE_URL } from './helpers';

/** Puts the demo wedding design on sale (with a cover), like the order-extras test. */
function designOnSale() {
  execFileSync('pnpm', ['exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-extras-theme.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
  });
}

// A phone, but run with the desktop project: it puts the demo design on sale, which the desktop catalog test
// (run before this file) needs still unconfigured; the phone projects all run before the desktop one.
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const offset = (page: Page) =>
  page.locator('[data-design-row] > div').evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);

test('the homepage designs drift on their own in an endless row, pause while swiped and open on a tap', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(90_000);
  designOnSale();
  await page.goto('/');
  const row = page.locator('[data-design-row]');
  await row.scrollIntoViewIfNeeded();
  await expect(row.locator('[data-carousel-card]').first()).toBeVisible();
  await expect(page.getByText('اسحبوا لتتصفحوا التصاميم')).toBeVisible();
  // The cards fill the row on screen.
  const onScreen = () =>
    row.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('a')].filter((a) => {
        const r = a.getBoundingClientRect();
        return r.right > box.left && r.left < box.right;
      }).length;
    });
  expect(await onScreen()).toBeGreaterThanOrEqual(2);

  // It moves by itself, to the right in Arabic (new designs come in from the left).
  const a = await offset(page);
  await page.waitForTimeout(1500);
  const b = await offset(page);
  expect(b).not.toBe(a);
  await testInfo.attach('designs-row.png', { body: await row.screenshot(), contentType: 'image/png' });

  // A swipe moves it and pauses the drift…
  const box = (await row.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.7, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width * 0.7 - i * 15, y);
  await page.waitForTimeout(150); // a pause before letting go: no fling
  await page.mouse.up();
  const held = await offset(page);
  await page.waitForTimeout(1200);
  expect(Math.abs((await offset(page)) - held)).toBeLessThan(1);
  // …and it drifts again a moment later.
  await page.waitForTimeout(2500);
  expect(Math.abs((await offset(page)) - held)).toBeGreaterThan(1);

  // A tap on a card opens its design.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4);
  await expect(page).toHaveURL(/\/themes\/[\w-]+$/);
});

test('no drift for visitors who asked for less motion', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('[data-design-row]').scrollIntoViewIfNeeded();
  const a = await offset(page);
  await page.waitForTimeout(1200);
  expect(await offset(page)).toBe(a);
  await context.close();
});

test('«Quick look» shows a whole design and what comes with it, from the carousel and the design list (owner, 2026-12-02)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(90_000);
  designOnSale();
  await page.goto('/', { waitUntil: 'networkidle' });
  const row = page.locator('[data-design-row]');
  await row.scrollIntoViewIfNeeded();
  // A tap on the button opens the window over the page, without leaving it.
  // The row drifts: tap where the button is, as a visitor does.
  // The row loops, so take a button fully on screen (any copy), as a visitor would.
  const width = page.viewportSize()!.width;
  const boxes = await row.locator('[data-quick-look]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  const box = boxes.find((b) => b.left > 40 && b.right < width - 40)!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('link', { name: 'اختيار باقة' })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  // The real invitation, in the fullest package, and the packages with their prices.
  await expect(dialog.locator('iframe')).toHaveAttribute('src', /^\/t\/ar\/[\w-]+\?pkg=/);
  await expect(dialog.getByText('الباقات')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.goto('/themes', { waitUntil: 'networkidle' });
  await page.locator('[data-quick-look]').first().click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'اختيار باقة' })).toBeVisible();
  await page.getByRole('dialog').getByRole('link', { name: 'اختيار باقة' }).click();
  await expect(page).toHaveURL(/\/themes\/[\w-]+$/);
});
