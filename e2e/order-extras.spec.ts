import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL } from './helpers';

function extrasTheme(): { packageId: string; paletteId: string } {
  const out = execFileSync('pnpm', ['exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-extras-theme.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
  }).toString();
  return JSON.parse(out.trim().split('\n').at(-1)!);
}

test('the customer signs, picks colours and writes the back of the card when ordering', async ({ page }, testInfo) => {
  // Desktop, after e2e/catalog.spec.ts has set up the demo theme from scratch (it puts the same theme on sale).
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(120_000);
  const { packageId } = extrasTheme();
  await page.goto(`/themes/demo-wedding/order?pkg=${packageId}`);

  const date = new Date(Date.now() + 40 * 86400_000).toISOString().slice(0, 10);
  await page.locator('#f-person_1_name').fill('علي');
  await page.locator('#f-person_2_name').fill('نور');
  await page.locator('#f-event_date').fill(date);
  await page.locator('#f-event_time').fill('19:30');
  await page.locator('#f-venue_name').fill('قاعة الياسمين');

  // Colours: the owner's set instead of the original colours.
  await page.getByText('وردي').click();

  // Signatures: two (both of the couple); the first is cleared and signed again.
  await page.getByText('توقيعان', { exact: true }).click();
  const sign = async (name: string) => {
    const pad = page.getByRole('img', { name });
    await pad.scrollIntoViewIfNeeded();
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + box.height * 0.7);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + 20 + i * (box.width - 40) / 12, box.y + box.height * (0.6 - 0.3 * Math.sin(i / 2)));
    await page.mouse.up();
  };
  await sign('التوقيع الأول');
  await page.getByRole('button', { name: 'مسح والمحاولة من جديد' }).first().click();
  await sign('التوقيع الأول');
  await sign('التوقيع الثاني');
  // How each was drawn goes with it, so the invitation can draw it again.
  await expect(page.locator('input[name=signatureStrokes]')).toHaveCount(1);
  await expect(page.locator('input[name=signature2Strokes]')).toHaveCount(1);

  // Back of the printed card.
  await page.getByLabel('العنوان الكبير').fill('شكراً لكم');
  await page.getByLabel('رسالتكم').fill('سعدنا بمشاركتكم فرحتنا');

  await page.getByRole('button', { name: 'اعرض المعاينة' }).click();
  await expect(page).toHaveURL(/\/order\/[\w-]+$/);

  // The preview shows the signature and the chosen colours.
  const frame = page.frameLocator('iframe');
  // Tapped again until it opens: a tap before the page's code has arrived does nothing.
  const cover = frame.getByRole('button', { name: 'افتح الدعوة' });
  await expect(async () => {
    if (await cover.count()) await cover.click({ timeout: 2000 });
    await expect(frame.locator('[data-bahja-signature] img')).toHaveCount(2, { timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  // Each signature draws itself (as the customer drew it) once it is on screen, then stays.
  await frame.locator('[data-bahja-signature]').scrollIntoViewIfNeeded();
  await expect(frame.locator('[data-bahja-signature-drawing="done"]')).toHaveCount(2, { timeout: 15_000 });
  await expect(frame.locator('[data-bahja-signature-drawing] svg')).toHaveCount(0);
  const bg = await frame.locator('[data-bahja-theme]').evaluate((el) => getComputedStyle(el).getPropertyValue('--bahja-color-background').trim());
  expect(bg).toBe('#6e1f33');

  // Editing keeps everything: current signature, colour set and card back.
  await page.getByRole('link', { name: 'تعديل التفاصيل' }).click();
  await expect(page.getByRole('img', { name: 'توقيعكم' })).toHaveCount(2);
  await expect(page.getByLabel('العنوان الكبير')).toHaveValue('شكراً لكم');
  await expect(page.locator('input[name=palette]:checked')).not.toHaveValue('');
  await testInfo.attach('order-form.png', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
});

test('a package is always chosen by the customer, who is told they preview before paying', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once');
  const { packageId } = extrasTheme();
  // The order form without a package sends the customer to the packages.
  await page.goto('/themes/demo-wedding/order');
  await expect(page).toHaveURL(/\/themes\/demo-wedding#packages$/);
  const packages = page.locator('#packages');
  await expect(packages.locator('[data-preview-before-pay]')).toContainText('عاينوا دعوتكم قبل الدفع');
  // Nothing is chosen for them: no package is marked until they pick one.
  await expect(packages.locator('[data-selected=true]')).toHaveCount(0);
  await packages.locator(`a[href*="pkg=${packageId}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/themes/demo-wedding/order\\?pkg=${packageId}`));
});
