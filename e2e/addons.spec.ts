import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

/**
 * Separate cards and Add ons (owner, 2026-12-06): the owner adds a card in Admin → Cards and puts it on sale; the
 * home page's «Add ons» sells it alone (names, date, place, a paragraph, the photo QR at the add-on price) and the
 * photo QR alone; a design's order form offers it as an extra card. `ADDON_SHOTS=<folder>` saves pictures of the screens.
 */
const shots = process.env.ADDON_SHOTS;
const shot = async (page: Page, name: string, full = true) => {
  if (!shots) return;
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: full });
};

async function artwork(width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#f6e3dc"/><rect x="${width * 0.06}" y="${height * 0.05}" width="${width * 0.88}" height="${height * 0.9}" rx="${width * 0.03}" fill="none" stroke="#b5838d" stroke-width="${width * 0.01}"/><circle cx="${width / 2}" cy="${height * 0.12}" r="${width * 0.05}" fill="#e5989b"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

test('the owner sells a separate card; customers buy it alone, or the photo QR alone, or with a design', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(240_000);
  await signInAsNewOwner(page);

  // Admin → Cards: a new card, its front artwork, on sale.
  await page.goto('/admin/cards');
  const form = page.locator('form', { has: page.locator('input[name="name.ar"]') });
  for (const [l, v] of [['ar', 'وردي'], ['en', 'Blush'], ['ckb', 'پەمەیی'], ['bdn', 'پەمبەیی']]) await form.locator(`input[name="name.${l}"]`).fill(v!);
  await form.locator('input[name=priceIqd]').fill('6000');
  await form.getByRole('button', { name: 'إضافة بطاقة' }).click();
  await expect(page).toHaveURL(/\/admin\/cards\/[\w-]+$/);
  const front = page.locator('details[data-card-side=front]');
  if (!(await front.evaluate((el) => (el as HTMLDetailsElement).open))) await front.locator('summary').click();
  await front.locator('input[type=file]').setInputFiles({ name: 'front.png', mimeType: 'image/png', buffer: await artwork(600, 850) });
  await expect(front.locator('img').first()).toBeVisible();
  await front.getByRole('button', { name: 'حفظ هذا الوجه' }).click();
  await expect(front.locator('summary')).toContainText('تصميمك');
  await page.getByRole('button', { name: 'اعرضها للبيع' }).click();
  await expect(page.getByRole('button', { name: /إخفاء/ })).toBeVisible();
  await shot(page, '1-admin-card');
  await page.goto('/admin/cards');
  // This card, besides the seven styled cards the seed adds (hidden until the owner prices them).
  await expect(page.locator('[data-admin-cards] li')).toHaveCount(8);
  await expect(page.locator('[data-admin-cards]').getByRole('link', { name: /· وردي$/ })).toHaveCount(1);
  await shot(page, '2-admin-cards');

  // The home page: «Add ons» below the designs, a card and the photo QR.
  await page.goto('/en');
  const addons = page.locator('[data-home-addons]');
  await expect(addons).toContainText('You only want separate features? Choose below.');
  await expect(addons.locator('[data-addon-tile]')).toHaveCount(2);
  await addons.scrollIntoViewIfNeeded();
  await addons.screenshot({ path: shots ? `${shots}/3-home-addons.png` : testInfo.outputPath('addons.png') });

  // A card alone: names, date, place; the card opens in place, a ready paragraph, the photo QR at the add-on price.
  await addons.locator('[data-addon-tile=card]').click();
  await expect(page).toHaveURL(/\/add-ons\/card/);
  const date = new Date(Date.now() + 40 * 86400_000).toISOString().slice(0, 10);
  await page.locator('#f-person_1_name').fill('Sara');
  await page.locator('#f-event_date').fill(date);
  const card = page.locator('[data-extra-card-addon]');
  await expect(card.locator('[data-extra-card-open]')).toBeVisible();
  await card.locator('[data-extra-card-option]').first().click();
  // No online invitation here: only the photo QR can be on the card, once bought.
  await expect(card.getByText('The online invitation’s QR code')).toHaveCount(0);
  await page.locator('[data-guest-photos]').getByRole('checkbox').check();
  await expect(card.locator('[data-extra-card-preview] iframe').first()).toBeVisible();
  await card.locator('[data-extra-card-preview]').scrollIntoViewIfNeeded();
  await expect(card.frameLocator('[data-extra-card-preview] iframe').first().locator('[data-asset-surface]').first()).toBeVisible({ timeout: 20_000 });
  // The customer's own name, not the sample's.
  await expect(card.frameLocator('[data-extra-card-preview] iframe').first().locator('body')).toContainText('Sara', { timeout: 20_000 });
  await page.waitForLoadState('networkidle');
  await shot(page, '4-card-alone');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/\/order\/[\w-]+$/);
  await expect(page.getByRole('heading', { name: 'Review your order' })).toBeVisible();
  await expect(page.frameLocator('[data-addon-review=card] iframe').first().locator('body')).toContainText('Sara', { timeout: 20_000 });
  await page.waitForLoadState('networkidle');
  await shot(page, '5-card-review');

  // The photo QR alone, at its own price.
  await page.goto('/en/add-ons/photo-qr');
  await expect(page.locator('[data-addon-order=qr]')).toBeVisible();
  await expect(page.locator('[data-extra-card-addon]')).toHaveCount(0);
  // The total is a choice too: more photos at the usual rate per 50.
  const qr = page.locator('[data-guest-photos]');
  await expect(qr).toContainText('10,000');
  await qr.getByRole('button', { name: 'More photos' }).click();
  await expect(qr.locator('output')).toHaveText('800');
  await expect(qr).toContainText('15,000');
  await shot(page, '6-qr-alone');

  // The photos in the basic price are the owner's to change (Settings), and the order form starts there.
  const settings = async (base: string) => {
    await page.goto('/admin/settings');
    const box = page.locator('form', { has: page.locator('input[name=baseCap]') });
    await box.locator('input[name=baseCap]').fill(base);
    await box.getByRole('button', { name: 'حفظ' }).click();
    await expect(box.getByText('تم الحفظ.')).toBeVisible();
    return box;
  };
  const box = await settings('500');
  await box.scrollIntoViewIfNeeded();
  await box.screenshot({ path: shots ? `${shots}/9-settings.png` : testInfo.outputPath('settings.png') });
  await page.goto('/en/add-ons/photo-qr');
  await expect(page.locator('[data-guest-photos] output')).toHaveText('500');
  await expect(page.locator('[data-guest-photos]')).toContainText('Up to 500 photos');
  await settings('750');
  await page.goto('/en/add-ons/photo-qr');
  await page.locator('#f-person_1_name').fill('Sara & Omar');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/\/order\/[\w-]+$/);
  await shot(page, '7-qr-review');

  // A design's order form (the demo design, put on sale by the order script): the separate card opens in place.
  execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-order.ts'], { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL } });
  await page.goto('/en/themes/demo-minimal#packages');
  await page.locator('#packages a[href*="/themes/demo-minimal/order?pkg="]').first().click();
  const extra = page.locator('[data-extra-card-addon]');
  await expect(extra.locator('[data-extra-card-open]')).toHaveCount(0);
  await extra.getByRole('checkbox').check();
  await expect(extra.locator('[data-extra-card-open]')).toBeVisible();
  await expect(extra).toContainText('6,000');
  await extra.scrollIntoViewIfNeeded();
  await shot(page, '8-design-order-form');
});
