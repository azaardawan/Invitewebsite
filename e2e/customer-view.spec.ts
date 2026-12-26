import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

// «Go to customer view» (owner, 2026-12-26): a design not on sale is hidden from customers; the owner opens it from
// Admin, goes through the design page, the order form and the preview as a customer, and paying makes a test order,
// paid at once (no payment page), shown on the receipt; leaving puts the browser back to the website as it is.
test('the owner goes through a design not on sale in customer view, ending on a paid test order', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  execFileSync('pnpm', ['exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-order.ts'], { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL } });
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const [theme] = await sql<{ id: string }[]>`select id from themes where key = 'demo-minimal'`;
  await sql`update themes set status = 'DEVELOPMENT' where id = ${theme!.id}`;
  try {
    // Not on sale: customers don't find it.
    expect((await page.goto('/themes/demo-minimal'))!.status()).toBe(404);

    await signInAsNewOwner(page);
    await page.goto(`/admin/themes/${theme!.id}`);
    await page.locator('[data-customer-view-start] button').click();
    await expect(page).toHaveURL(/\/themes\/demo-minimal$/);
    await expect(page.locator('[data-customer-view]')).toBeVisible();
    await expect(page.frameLocator('iframe').getByRole('note')).toBeVisible();

    await page.getByRole('link', { name: 'اختر هذه الباقة' }).first().click();
    await expect(page.locator('[data-customer-view]')).toBeVisible();
    const date = new Date(Date.now() + 40 * 86400_000).toISOString().slice(0, 10);
    await page.locator('#f-person_1_name').fill('سارة');
    await page.locator('#f-event_date').fill(date);
    await page.locator('#f-event_time').fill('19:30');
    await page.getByRole('button', { name: 'اعرض المعاينة' }).click();
    await expect(page).toHaveURL(/\/order\/[\w-]+$/);
    await expect(page.frameLocator('iframe').getByRole('heading', { name: 'سارة' })).toBeVisible();

    await page.locator('#c-name').fill('المالك');
    await page.locator('#c-phone').fill('07701234567');
    await page.locator('#c-email').fill('owner@bahja.test');
    await page.locator('input[name=terms]').check();
    await page.getByRole('button', { name: 'تأكيد الطلب' }).click();
    // No payment page: paid at once, as a test order.
    await expect(page).toHaveURL(/\/r\/[\w-]+$/);
    await expect(page.getByRole('heading', { name: 'تم الدفع بنجاح' })).toBeVisible();
    await expect(page.locator('[data-customer-view]')).toBeVisible();
    const [order] = await sql<{ test_level: string; status: string; invoice_number: string }[]>`
      select o.test_level, o.status, o.invoice_number from orders o join invitations i on i.id = o.invitation_id
      where i.theme_id = ${theme!.id} order by o.created_at desc limit 1`;
    expect(order).toMatchObject({ test_level: 'view', status: 'PAID' });
    expect(order!.invoice_number).toMatch(/^TEST-/);

    // Leaving: back to Admin, and the design is hidden again in this browser.
    await page.locator('[data-customer-view] button').click();
    await expect(page).toHaveURL(/\/admin/);
    expect((await page.goto('/themes/demo-minimal'))!.status()).toBe(404);
  } finally {
    await sql`update themes set status = 'ACTIVE' where id = ${theme!.id}`;
    await sql.end();
  }
});
