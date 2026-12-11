import { execFileSync } from 'node:child_process';
import { expect, type Locator, type Page } from '@playwright/test';
import { authenticator } from 'otplib';

export const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://bahja:bahja@localhost:5432/bahja_e2e_test';

export function totp(secret: string, offsetSteps = 0) {
  return authenticator.clone({ ...authenticator.options, epoch: Date.now() + offsetSteps * 30_000 }).generate(secret);
}

/** Creates a fresh OWNER via the real CLI and completes first sign-in (2FA + password change) in the browser. */
export async function signInAsNewOwner(page: Page) {
  const email = `owner.${Date.now()}@bahja.test`;
  const out = execFileSync('pnpm', ['-s', 'admin:create', '--email', email, '--name', 'Owner'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
  }).toString();
  const temp = out.match(/shown once\): (\S+)/)![1]!;
  await page.goto('/admin/login');
  await page.getByLabel('البريد الإلكتروني').fill(email);
  await page.getByLabel('كلمة المرور').fill(temp);
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page).toHaveURL(/two-factor/);
  const secret = (await page.locator('code').first().innerText()).trim();
  await page.getByLabel('الرمز من التطبيق').fill(totp(secret));
  await page.getByRole('button', { name: 'تفعيل' }).click();
  await page.getByRole('link', { name: 'حفظت الرموز، متابعة' }).click();
  await page.getByLabel('كلمة المرور الحالية').fill(temp);
  await page.getByLabel('كلمة المرور الجديدة', { exact: true }).fill('Jasmine river gate 2026');
  await page.getByLabel('تأكيد كلمة المرور الجديدة').fill('Jasmine river gate 2026');
  await page.getByRole('button', { name: 'حفظ' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  return { email, password: 'Jasmine river gate 2026', secret };
}

/** Valid silent MP3 (MPEG-1 Layer III frames). */
export function makeMp3(seconds = 3): Buffer {
  const header = Buffer.from([0xff, 0xfb, 0x90, 0x64]);
  const frame = Buffer.concat([header, Buffer.alloc(417 - 4)]);
  return Buffer.concat(Array.from({ length: Math.ceil((seconds * 44100) / 1152) }, () => frame));
}

/** Opens a customer's personal preview (`/p/<token>`) and taps "Open invitation", as a guest would. */
export async function openPreview(page: Page, previewToken: string) {
  await page.goto(`/p/${previewToken}`);
  // «Open invitation», or a design's own words (e.g. «Open the museum», «Enter the house»).
  const open = page.getByRole('button', { name: /افتح الدعوة|Open invitation|افتح المتحف|Open the museum|ادخل البيت|Enter the house/ });
  await open.click();
  await expect(open).toHaveCount(0, { timeout: 6_000 });
}

/**
 * Opens a design's order form the way a customer must: from the design page, choosing a package (the first one,
 * or the one whose link `pkg` matches). `query` keeps e.g. `occasion=engagement`.
 */
export async function openOrderForm(page: Page, themeKey: string, query = '', pkg?: string) {
  await page.goto(`/themes/${themeKey}${query ? `?${query}` : ''}#packages`);
  const links = page.locator(`#packages a[href*="/themes/${themeKey}/order?pkg=${pkg ?? ''}"]`);
  await links.first().click();
  await expect(page).toHaveURL(new RegExp(`/themes/${themeKey}/order\\?pkg=`));
}

/**
 * A point on an editor piece's box that nothing smaller covers (the editor puts smaller pieces on top of larger ones),
 * for dragging or clicking that piece (`free`: false when every part of it is covered).
 */
export async function pieceGrip(page: Page, piece: Locator): Promise<{ x: number; y: number; free: boolean }> {
  const handle = await piece.elementHandle();
  const at = await page.evaluate((el) => {
    const r = el!.getBoundingClientRect();
    for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) {
      for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85, 0.05, 0.95]) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        const top = document.elementFromPoint(x, y);
        if (top && (top === el || el!.contains(top))) return { x, y, free: true };
      }
    }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, free: false };
  }, handle);
  return at;
}
