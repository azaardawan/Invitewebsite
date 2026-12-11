import { expect, test } from '@playwright/test';
import { signInAsNewOwner } from './helpers';

/**
 * #32 Golden Stitch (owner, 2026-11-25/26): no Open button, the film plays by itself; a guest's tap turns the sound on
 * without stopping it; swipes during the film never scroll the invitation; the film's last frame (the card with the names)
 * then stays as the invitation's first page, with the families page below it.
 */
test('the film plays through and the invitation starts at the families page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'stateful flow runs once');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.goto('/admin/preview/en/theme/golden-stitch?v=1&state=2&names=short');
  await expect(page.getByRole('button', { name: 'Open invitation' })).toHaveCount(0);
  const video = page.locator('video');
  await expect(video).toHaveCount(1);
  await page.waitForTimeout(1000);
  // The guest taps for sound and swipes while the film plays.
  for (let i = 0; i < 4; i++) {
    await page.touchscreen.tap(200, 400);
    await page.mouse.wheel(0, 2000);
    await page.evaluate(() => window.scrollBy(0, 3000));
    await page.waitForTimeout(300);
  }
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Still playing (a refused tap for sound must not freeze it)…
  const t0 = await video.evaluate((v: HTMLVideoElement) => v.currentTime);
  await page.waitForTimeout(1500);
  expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(t0);
  // …to the end, which stays as the invitation's first page (its last frame), the families page right after it.
  await expect(page.locator('[data-stage="pages"]').first()).toBeAttached({ timeout: 25_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const end = await video.evaluate((v: HTMLVideoElement) => [v.paused, v.duration - v.currentTime]);
  expect(end[0]).toBe(true);
  expect(end[1]).toBeLessThan(0.3);
  const box = await video.boundingBox();
  expect(box!.y).toBeLessThan(5);
  // Scrolling down from it reaches the families page.
  await page.getByText('Together with their families').scrollIntoViewIfNeeded();
  await expect(page.getByText('Together with their families')).toBeInViewport();
});

/**
 * v5 (owner, 2026-12-11): a phone that won't start any video by itself (iPhone Low Power Mode, some battery savers) used
 * to skip the film and land on the last frame. Now the film waits on its first frame with "Tap to open"; the tap plays it.
 */
test('when the phone refuses to autoplay, the film waits for "Tap to open"', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'stateful flow runs once');
  test.setTimeout(120_000);
  // Low Power Mode: every play() before the guest's own tap on this page is refused, muted or not. (Counted from a tap on
  // the page itself: the browser's own "user activation" can carry over from the sign-in click just before.)
  await page.addInitScript(() => {
    let tapped = false;
    window.addEventListener('click', (e) => { if (e.isTrusted) tapped = true; }, true);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (!tapped) return Promise.reject(new DOMException('Low Power Mode', 'NotAllowedError'));
      return play.call(this);
    };
  });
  await signInAsNewOwner(page);
  await page.goto('/admin/preview/en/theme/golden-stitch?v=5&state=2&names=short');
  const video = page.locator('video');
  const tap = page.getByRole('button', { name: 'Tap to open' });
  await expect(tap).toBeVisible();
  // It waits (no jump to the pages, even after the usual 25-second limit would have passed for a playing film).
  await page.waitForTimeout(1500);
  await expect(page.locator('[data-stage="film"]').first()).toBeAttached();
  expect(await video.evaluate((v: HTMLVideoElement) => [v.paused, v.currentTime])).toEqual([true, 0]);
  await page.screenshot({ path: testInfo.outputPath('golden-stitch-tap-to-open.png') });
  // The guest's tap plays the film, with sound, and the button goes.
  await tap.tap();
  await expect(tap).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await video.evaluate((v: HTMLVideoElement) => [v.paused, v.muted, v.currentTime > 0.5])).toEqual([false, false, true]);
  await page.screenshot({ path: testInfo.outputPath('golden-stitch-after-tap.png') });
  // …through to the end, which stays as the first page.
  await expect(page.locator('[data-stage="pages"]').first()).toBeAttached({ timeout: 25_000 });
  await expect(page.getByText('Together with their families')).toBeAttached();
});

test('v5 still opens straight into the film when the phone allows it', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'stateful flow runs once');
  test.setTimeout(60_000);
  await signInAsNewOwner(page);
  await page.goto('/admin/preview/en/theme/golden-stitch?v=5&state=2&names=short');
  const video = page.locator('video');
  await page.waitForTimeout(1500);
  await expect(page.getByRole('button', { name: 'Tap to open' })).toHaveCount(0);
  expect(await video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.3)).toBe(true);
});

/**
 * v5 (owner, 2026-12-11): many Android battery savers switch on reduced motion, which opens the invitation on the names
 * page without the film. That page now offers "Play the film"; only the guest's tap starts it.
 */
test('with reduced motion (Android battery saver) the names page offers "Play the film"', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'stateful flow runs once');
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await signInAsNewOwner(page);
  await page.goto('/admin/preview/en/theme/golden-stitch?v=5&state=2&names=short');
  const video = page.locator('video');
  const play = page.getByRole('button', { name: 'Play the film' });
  // The invitation shows at once, the film doesn't start by itself.
  await expect(page.locator('[data-stage="pages"]').first()).toBeAttached({ timeout: 1_000 });
  await expect(play).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('golden-stitch-play-film.png') });
  // The guest's tap plays it from the start, then the names page again.
  await play.tap();
  await expect(play).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.5 && v.currentTime < 4)).toBe(true);
  await expect(page.locator('img[data-gs-last-frame]')).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath('golden-stitch-playing.png') });
  await expect(page.locator('[data-stage="pages"]').first()).toBeAttached({ timeout: 25_000 });
  await expect(page.locator('img[data-gs-last-frame]')).toBeVisible();
});
