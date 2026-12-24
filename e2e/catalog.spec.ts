import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { makeMp3, signInAsNewOwner } from './helpers';

// Stateful owner journey; runs once, on desktop.
test('owner configures a theme end to end: music → cover → package → review → on sale', async ({ page, browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(90_000);
  await signInAsNewOwner(page);

  // Upload a song to the music library.
  await page.goto('/admin/music');
  await page.getByLabel('اسم الأغنية').fill('أغنية تجريبية');
  await page.getByLabel('ملف MP3').setInputFiles({ name: 'song.mp3', mimeType: 'audio/mpeg', buffer: makeMp3(4) });
  await page.getByRole('button', { name: 'إضافة أغنية' }).click();
  await expect(page.getByText('أغنية تجريبية').first()).toBeVisible();

  // A wrong file type is rejected with a clear message.
  await page.getByLabel('اسم الأغنية').fill('ملف خاطئ');
  await page.getByLabel('ملف MP3').setInputFiles({ name: 'fake.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('not really an mp3 file at all') });
  await page.getByRole('button', { name: 'إضافة أغنية' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'الملف ليس MP3 صالحاً.' })).toBeVisible();

  // The demo theme was registered from code at deploy (db:seed).
  await page.goto('/admin/themes');
  await page.getByRole('link', { name: 'تصميم تجريبي' }).click();
  await expect(page.getByText('لا توجد صورة غلاف.')).toBeVisible();

  // Live preview (isolated iframe) renders the theme with sample content.
  const frame = page.frameLocator('iframe[title="المعاينة"]');
  await expect(frame.getByRole('button', { name: 'افتح الدعوة' })).toBeVisible();
  await page.getByLabel('لغة الدعوة').selectOption('en');
  await expect(frame.getByRole('button', { name: 'Open invitation' })).toBeVisible();

  // Settings: cover image + song.
  const cover = await sharp({ create: { width: 600, height: 900, channels: 3, background: '#b08d57' } }).png().toBuffer();
  await page.locator('input[type=file]').first().setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: cover });
  // Place the cover yourself: zoom in, then drag it right-to-left inside the arch; the small frames follow.
  const editor = page.locator('[data-cover-editor]');
  await expect(editor.locator('img')).toBeVisible();
  await page.getByRole('slider', { name: 'تكبير' }).fill('2');
  await editor.scrollIntoViewIfNeeded();
  const box = (await editor.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 50, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const placed = await editor.locator('img').getAttribute('style');
  expect(placed).toContain('scale(2)');
  expect(Number(/object-position: ([\d.]+)%/.exec(placed!)![1])).toBeGreaterThan(60);
  for (const f of ['grid', 'top', 'home']) await expect(page.locator(`[data-cover-preview=${f}] img`)).toHaveAttribute('style', /scale\(2\)/);
  await page.locator('[data-cover-cropper]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('cover-cropper.png') });
  await page.getByLabel('الأغنية').selectOption({ label: 'أغنية تجريبية' });
  // Every language is required, so Kurdish visitors never see another language.
  await page.getByLabel('الكردية السورانية').first().fill('دیزاینی تاقیکاری');
  await page.getByLabel('الكردية البادينية').first().fill('دیزاینێ تاقیکرنێ');
  await page.getByRole('button', { name: 'حفظ' }).first().click();
  await expect(page.getByRole('status').filter({ hasText: 'تم الحفظ.' }).first()).toBeVisible();

  // Add the top (complete) package.
  const add = page.locator('details', { hasText: 'إضافة باقة' });
  await add.getByLabel('العربية').first().fill('باقة ذهبية');
  await add.getByLabel('الإنجليزية').first().fill('Gold');
  await add.getByLabel('الكردية السورانية').first().fill('پاکێجی زێڕین');
  await add.getByLabel('الكردية البادينية').first().fill('پاکێجا زێڕین');
  await add.getByLabel('السعر (دينار عراقي)').fill('75000');
  // How long it stays online: one of four choices (30 days is picked to start with).
  const lifetimes = add.locator('[data-package-lifetimes]');
  await expect(lifetimes.getByRole('radio')).toHaveCount(4);
  await expect(lifetimes.getByRole('radio', { name: '٣٠ يوماً' })).toBeChecked();
  await lifetimes.getByRole('radio', { name: 'للأبد' }).check();
  await add.getByRole('button', { name: 'إنشاء' }).click();
  await expect(page.getByText('التصميم مستوفٍ لكل الشروط.')).toBeVisible();
  await expect(page.locator('[data-package-lifetime=forever]')).toContainText('باقة ذهبية');

  // Lifecycle: review → on sale.
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'إرسال للمراجعة' }).click();
  await expect(page.getByText('جاهز للمراجعة').first()).toBeVisible();
  await page.getByRole('button', { name: 'تفعيل وعرض للبيع' }).click();
  await expect(page.getByText('معروض للبيع').first()).toBeVisible();
  // The website's cards use the position chosen above.
  const shopper = await browser.newPage({ baseURL: testInfo.project.use.baseURL });
  await shopper.goto('/themes');
  await expect(shopper.locator('img[style*="scale(2)"]').first()).toBeVisible();
  // The package says how long the invitation stays online.
  await shopper.goto('/themes/demo-wedding');
  await expect(shopper.getByText('متاحة للأبد').first()).toBeVisible();
  await shopper.close();
  await expect(page.getByText('مُجمّد (لا يمكن تعديله)')).toBeVisible();

  // The song can't be archived while a live theme uses it.
  await page.goto('/admin/music');
  await page.getByText('تعديل').first().click();
  await page.getByRole('button', { name: 'أرشفة' }).first().click();
  await expect(page.getByRole('alert').filter({ hasText: 'الأغنية مستخدمة في تصاميم' })).toBeVisible();

  // Everything is in the audit history.
  await page.goto('/admin/audit');
  for (const action of ['music.created', 'theme.settings_updated', 'package.created', 'theme.status_changed']) {
    await expect(page.getByText(action).first()).toBeVisible();
  }

  // Exchange rate → visitors can switch prices to USD next to the language choice.
  await page.goto('/admin/settings');
  const rateForm = page.locator('form', { has: page.getByLabel('سعر الدولار (دينار لكل ١ دولار)') });
  await rateForm.getByLabel('سعر الدولار (دينار لكل ١ دولار)').fill('1310');
  await rateForm.getByRole('button', { name: 'حفظ' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'تم الحفظ.' })).toBeVisible();
  await expect(page.getByText('≈')).toBeVisible();
  const visitorContext = await browser.newContext({ baseURL: testInfo.project.use.baseURL });
  const visitor = await visitorContext.newPage();
  await visitor.goto('/');
  // The header's currency choice (its list opens on a tap).
  const choice = visitor.locator('.bh-header .choice.currency');
  await choice.getByRole('button').first().click();
  await choice.getByRole('button', { name: 'دولار' }).click();
  await expect(choice.getByRole('button').first()).toHaveText('USD');
  await visitor.reload();
  await expect(choice.getByRole('button').first()).toHaveText('USD');
  await visitorContext.close();
});
