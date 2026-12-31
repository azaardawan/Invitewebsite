import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

const script = <T>(name: string, env: Record<string, string> = {}): T =>
  JSON.parse(
    execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', `e2e/scripts/${name}.ts`], { env: { ...process.env, ...env, DATABASE_URL: E2E_DATABASE_URL } })
      .toString()
      .trim()
      .split('\n')
      .at(-1)!,
  ) as T;

const order = () => (script('make-museum-for-two-order'), script<{ invitationId: string }>('make-paid-museum-order').invitationId);

/** Owner, 2026-12-31: any room straight away in Admin. */
test('the owner goes straight to any room', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(420_000);
  // Without a graphics card every pixel is drawn by the processor: a smaller window, the whole of each room's way in.
  await page.setViewportSize({ width: 896, height: 504 });
  await signInAsNewOwner(page);
  await page.goto(`/admin/invitations/${order()}`);
  const link = (await page.locator('[data-rooms-open]').getAttribute('href'))!;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // Rooms in any order, forwards and back, each really there.
  await page.goto(link);
  const strip = page.locator('[data-museum-rooms] button');
  const panel = page.locator('[data-museum-room]');
  await expect(strip).toHaveCount(14);
  for (const n of [3, 14, 1, 13, 2, 12, 4, 11, 5, 10, 6, 9, 7, 8]) {
    await strip.nth(n - 1).click({ timeout: 60_000 });
    await expect(panel).toHaveAttribute('data-museum-room', String(n));
    await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 60_000 });
    await expect(page.locator('[data-museum-roaming]')).toHaveAttribute('data-museum-roaming', 'true');
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath(`room-${String(n).padStart(2, '0')}.png`) });
  }
  expect(errors).toEqual([]);
});

/** Owner, 2026-12-31: the visitor's own language at the doors; a song in the museum. */
test('the guest chooses the language at the doors and hears the song', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(300_000);
  await signInAsNewOwner(page);
  const invitationId = order();
  script('make-museum-song', { INVITATION: invitationId });
  await page.goto(`/admin/invitations/${invitationId}`);
  const live = (await page.locator('[data-statue]').locator('xpath=ancestor::main').locator('iframe').getAttribute('src'))!;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const panel = page.locator('[data-museum-room]');

  // No strip of rooms; the language is chosen at the doors and kept.
  await page.goto(live);
  await expect(page.locator('[data-museum-rooms] button')).toHaveCount(0);
  const ticket = page.locator('[data-museum-ticket]');
  const root = page.locator('[data-bahja-theme] > [lang]').first();
  const names = await page.locator('[data-museum-language]').locator('option').allInnerTexts();
  expect(names).toEqual(['العربية', 'English', 'کوردی - سۆرانی', 'کوردی - بادینی']);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: info.outputPath('doors-ar.png') });
  for (const [k, dir] of [['ckb', 'rtl'], ['bdn', 'rtl'], ['en', 'ltr']] as const) {
    await page.locator('[data-museum-language]').selectOption(k);
    await expect(root).toHaveAttribute('dir', dir);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: info.outputPath(`doors-${k}.png`) });
  }
  await expect(ticket).toContainText('Yes');
  await page.reload();
  await expect(root).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-museum-language]')).toHaveValue('en');

  // «Yes» begins the song; its button stops it.
  await ticket.getByRole('button').filter({ hasText: /yes/i }).first().click();
  await expect(panel).toHaveAttribute('data-museum-room', '1', { timeout: 60_000 });
  const song = page.getByRole('button', { name: 'Stop the music' });
  await expect(song).toBeVisible();
  await page.screenshot({ path: info.outputPath('song.png') });
  await song.click();
  await expect(page.getByRole('button', { name: 'Play the music' })).toBeVisible();
  expect(errors).toEqual([]);
});
