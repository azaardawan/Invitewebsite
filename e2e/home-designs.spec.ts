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

/** The opening's centre design (the album home page, owner 2026-12-18). */
const centre = (page: Page) => page.locator('.hero .showcase-card[aria-current="true"]').getAttribute('aria-label');
/** The scenes' opacities behind the covers. */
const scenes = (page: Page) => page.locator('.hero .backdrops img').evaluateAll((els) => els.map((el) => Number((el as HTMLElement).style.opacity || 0)));

test('the album home page: the opening turns, its scenes dissolve, and a design opens its real invitation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(90_000);
  designOnSale();
  await page.goto('/', { waitUntil: 'networkidle' });
  const covers = page.locator('.hero .showcase-card');
  await expect(covers.first()).toBeVisible();
  // Every cover is a design's own cover from the catalogue.
  await expect(covers.first().locator('img')).toHaveAttribute('src', /\/media\//);
  const first = await centre(page);

  // The arrow turns the strip; the next scene takes over without a hard swap.
  if ((await covers.count()) > 1) {
    await page.locator('.hero [data-step="1"]').click();
    await expect.poll(() => centre(page)).not.toBe(first);
    await expect.poll(async () => (await scenes(page)).filter((o) => o > 0.99).length).toBeGreaterThanOrEqual(1);
  }
  await testInfo.attach('opening.png', { body: await page.locator('.hero').screenshot(), contentType: 'image/png' });

  // «Preview the invitation» opens the design's real invitation, over the page.
  await page.locator('.preview-current').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('iframe')).toHaveAttribute('src', /^\/t\/ar\/[\w-]+$/);
  await expect(page).toHaveURL(/\/$/);
  await expect(dialog.getByRole('link', { name: 'صمّم دعوتك' })).toHaveAttribute('href', /\/themes\/[\w-]+\/order$/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // An occasion stamp filters the collection; the album's page goes to the design's order form.
  await page.locator('#occasions .occasion-button').first().click();
  await expect(page.locator('#occasions .occasion-button').first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#album .edit-design')).toHaveAttribute('href', /\/themes\/[\w-]+\/order$/);

  // Favourites stay in this browser.
  await page.locator('#album .book-actions .favorite').click();
  await page.getByRole('button', { name: 'المفضّلة', exact: true }).click();
  await expect(page.locator('.result-count')).toHaveText('تصميم واحد');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('no autoplay for visitors who asked for less motion', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.hero')).toHaveClass(/still/);
  const a = await centre(page);
  await page.waitForTimeout(7500);
  expect(await centre(page)).toBe(a);
  await context.close();
});

test('«Quick look» shows a whole design and what comes with it, from the design list (owner, 2026-12-02)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  test.setTimeout(90_000);
  designOnSale();
  await page.goto('/themes', { waitUntil: 'networkidle' });
  await page.locator('[data-quick-look]').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('link', { name: 'اختيار باقة' })).toBeVisible();
  // The real invitation, in the fullest package, and the packages with their prices.
  await expect(dialog.locator('iframe')).toHaveAttribute('src', /^\/t\/ar\/[\w-]+\?pkg=/);
  await expect(dialog.getByText('الباقات')).toBeVisible();
  await dialog.getByRole('link', { name: 'اختيار باقة' }).click();
  await expect(page).toHaveURL(/\/themes\/[\w-]+$/);
});
