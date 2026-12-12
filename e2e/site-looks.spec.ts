import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { signInAsNewOwner } from './helpers';

/** A see-through PNG: a garland of hanging lights (the top decoration) or the brand's name (the logo). */
async function art(kind: 'garland' | 'logo') {
  const svg =
    kind === 'garland'
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="200"><path d="M0 30 Q200 140 400 30 T800 30 T1200 30 T1600 30" stroke="#2d4a6b" stroke-width="4" fill="none"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${50 + i * 100}" cy="${30 + 70 * Math.abs(Math.sin(((50 + i * 100) / 400) * Math.PI))}" r="12" fill="${['#f2c14e', '#e8eef6', '#9cc3e6'][i % 3]}"/>`).join('')}</svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="220"><text x="300" y="150" font-size="120" text-anchor="middle" fill="#1f4e79" font-family="serif">Bahja</text><circle cx="520" cy="60" r="22" fill="#f2c14e"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function upload(page: Page, name: string, kind: 'garland' | 'logo') {
  const box = page.locator(`input[name="${name}"]`).locator('xpath=..');
  await box.locator('input[type=file]').setInputFiles({ name: `${kind}.png`, mimeType: 'image/png', buffer: await art(kind) });
  await expect(box.locator('img')).toBeVisible();
}

/** The home page's entrance animations are over (for the owner's pictures). */
async function settled(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => (a as CSSAnimation).animationName?.startsWith('bh-rise'))
        .map((a) => a.finished),
    ),
  );
}

/** Whether a page (in a fresh browser: a customer) wears a look. */
async function customerSees(page: Page, shot?: string) {
  const ctx = await page.context().browser()!.newContext();
  const visitor = await ctx.newPage();
  await visitor.goto('/');
  if (shot) {
    await settled(visitor);
    await visitor.screenshot({ path: shot });
  }
  const look = await visitor.locator('style[data-site-look]').count();
  const accent = await visitor.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim());
  await ctx.close();
  return { look: look > 0, accent };
}

test('the owner saves a seasonal look, previews it, switches it on and back to the normal look', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);

  await page.goto('/admin/looks');
  await expect(page.getByTestId('look-now')).toBeVisible();
  const before = await customerSees(page, testInfo.outputPath('looks-normal-home.png'));
  expect(before.look).toBe(false);
  expect(before.accent).toBe('#6e1f33');

  // A new look: colours, the logo, a garland across the top, snow.
  await page.locator('input[name="name"]').fill('Winter');
  await page.locator('input[name="color.accent"]').fill('#1f4e79');
  await page.locator('input[name="color.canvas"]').fill('#eef3f8');
  await page.locator('input[name="color.heading"]').fill('#16324f');
  await page.locator('input[name="color.blush"]').fill('#dbe7f3');
  await upload(page, 'art.logo', 'logo');
  await upload(page, 'art.header', 'garland');
  await page.locator('select[name="effect.kind"]').selectOption('snow');
  await page.locator('select[name="effect.amount"]').selectOption('many');
  await page.locator('input[name="effect.phones"]').check();
  await page.screenshot({ path: testInfo.outputPath('looks-admin-form.png'), fullPage: true });
  await page.locator('form', { has: page.locator('input[name="name"]') }).locator('button[type=submit]').click();
  await page.waitForURL(/\/admin\/looks\/[0-9a-f-]{36}$/);
  const id = page.url().split('/').pop()!;
  await expect(page.locator('input[type=color][name="color.accent"]')).toHaveValue('#1f4e79');

  // Saved, not live: customers still see the normal look.
  expect((await customerSees(page)).look).toBe(false);

  // Preview: only this browser sees it, with a bar saying so.
  await page.goto(`/admin/looks/${id}/preview`);
  await page.waitForURL((u) => !u.pathname.startsWith('/admin'));
  await expect(page.locator('[data-look-preview]')).toBeVisible();
  await expect(page.locator('[data-look-logo]')).toBeVisible();
  await expect(page.locator('[data-look-header] img')).toBeVisible();
  await expect(page.locator('[data-look-effect="snow"] span')).toHaveCount(44);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim())).toBe('#1f4e79');
  await settled(page);
  await page.screenshot({ path: testInfo.outputPath('looks-preview-home.png') });
  expect((await customerSees(page)).look).toBe(false);
  await page.locator('[data-look-preview] a').click();
  await page.waitForURL(new RegExp(`/admin/looks/${id}$`));

  // «Use now»: every customer sees it, Admin doesn't change.
  await page.locator('form', { has: page.locator(`input[name="choice"][value="${id}"]`) }).locator('button').click();
  await expect(page.locator('input[name="choice"][value="auto"]')).toBeAttached();
  const live = await customerSees(page);
  expect(live).toEqual({ look: true, accent: '#1f4e79' });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim())).not.toBe('#1f4e79');
  await page.goto('/admin/looks');
  await expect(page.getByTestId('look-now')).toContainText('Winter');
  await page.screenshot({ path: testInfo.outputPath('looks-admin-list.png'), fullPage: true });

  // Phones and the order pages wear it too.
  const ctx = await page.context().browser()!.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const phone = await ctx.newPage();
  await phone.goto('/');
  await expect(phone.locator('[data-look-effect="snow"]')).toBeVisible();
  await settled(phone);
  await phone.screenshot({ path: testInfo.outputPath('looks-phone-home.png') });
  await phone.goto('/themes');
  await phone.screenshot({ path: testInfo.outputPath('looks-phone-themes.png') });
  await ctx.close();

  // «Normal look now», then back to the dates (none: the normal look).
  await page.locator('form', { has: page.locator('input[name="choice"][value="default"]') }).locator('button').click();
  await expect(page.getByTestId('look-now')).not.toContainText('Winter');
  expect((await customerSees(page)).look).toBe(false);
  await page.locator('form', { has: page.locator('input[name="choice"][value="auto"]') }).locator('button').click();
  await expect(page.locator('form', { has: page.locator('input[name="choice"][value="default"]') })).toBeVisible();
  expect((await customerSees(page)).look).toBe(false);

  // Clean up: the look is deleted.
  await page.goto(`/admin/looks/${id}`);
  page.once('dialog', (d) => d.accept());
  await page.locator('form', { has: page.locator('input[name="id"]') }).filter({ hasNot: page.locator('input[name="name"]') }).locator('button').click();
  await page.waitForURL(/\/admin\/looks$/);
});
