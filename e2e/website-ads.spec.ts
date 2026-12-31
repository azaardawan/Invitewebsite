import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL, openOrderForm, signInAsNewOwner } from './helpers';

// Runs after catalog.spec.ts (files run by name), which needs the demo designs still untouched; this one puts them on sale.
// Ad pixels (owner, 2026-12-29): Meta and TikTok are told of page views, a design viewed, an order started and each paid
// order (IQD, once, never a test order), from a hidden frame of `/ads/frame` that never sees a page's address, form or
// private link; never on invitations, receipts' details or Admin. Their scripts are stood in for here: each call they
// would send goes out as a picture request, recorded below.
const META = '123456789012345';
const TIKTOK = 'C0TESTPIXEL123';

const FAKE_META = `(function(){var f=window.fbq;function send(a){new Image().src='https://www.facebook.com/tr/?d='+encodeURIComponent(JSON.stringify(Array.prototype.slice.call(a)))}
f.queue.forEach(send);f.callMethod=function(){send(arguments)}})();`;
const FAKE_TIKTOK = `(function(){var t=window.ttq;function send(a){new Image().src='https://analytics.tiktok.com/api/v2/pixel?d='+encodeURIComponent(JSON.stringify(a))}
for(var i=0;i<t.length;i++)send(t[i]);t.length=0;t.push=function(a){send(a)}})();`;

type Call = { to: 'meta' | 'tiktok'; args: unknown[]; url: string };

function run(script: string, extra: Record<string, string> = {}) {
  return execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', script], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, ...extra },
  })
    .toString()
    .trim()
    .split('\n')
    .filter((l) => l.startsWith('{'))
    .map((l) => JSON.parse(l) as Record<string, string>);
}

async function watch(page: Page) {
  const calls: Call[] = [];
  const framesAsked: { url: string; referer?: string }[] = [];
  await page.context().route('https://connect.facebook.net/**', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_META }));
  await page.context().route('https://analytics.tiktok.com/i18n/**', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_TIKTOK }));
  const record = (to: Call['to']) => (r: import('@playwright/test').Route) => {
    const url = r.request().url();
    calls.push({ to, url, args: JSON.parse(new URL(url).searchParams.get('d') ?? '[]') });
    return r.fulfill({ status: 204 });
  };
  await page.context().route('https://www.facebook.com/tr/**', record('meta'));
  await page.context().route('https://analytics.tiktok.com/api/**', record('tiktok'));
  page.on('request', (r) => {
    if (r.url().includes('/ads/frame')) framesAsked.push({ url: r.url(), referer: r.headers().referer });
  });
  return { calls, framesAsked };
}

const events = (calls: Call[], to: Call['to']) => calls.filter((c) => c.to === to).map((c) => c.args);

test('the ad pixels count page views, designs viewed, orders started and paid orders, and nothing private', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(300_000);
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  try {
    // Off by default: no frame at all.
    run('e2e/scripts/make-extras-theme.ts');
    const { calls, framesAsked } = await watch(page);
    await page.goto('/en');
    await page.waitForTimeout(3500);
    await expect(page.locator('[data-ad-frame]')).toHaveCount(0);
    expect(framesAsked).toEqual([]);

    await sql`insert into website_settings (id, data) values (1, ${sql.json({ ads: { metaPixelId: META, tiktokPixelId: TIKTOK } })})
      on conflict (id) do update set data = website_settings.data || excluded.data`;

    // A page view, once the page is in; arriving from an ad keeps its click ids for the pixels.
    await page.goto('/en?fbclid=AbC.123&ttclid=E_x-9');
    await expect(page.locator('[data-ad-frame]')).toHaveCount(1, { timeout: 10_000 });
    await expect(page.locator('[data-ad-frame]')).toHaveAttribute('sandbox', 'allow-scripts');
    await expect.poll(() => events(calls, 'meta')).toContainEqual(['track', 'PageView']);
    await expect.poll(() => events(calls, 'tiktok')).toContainEqual(['page']);
    const meta = events(calls, 'meta');
    expect(meta).toContainEqual(['set', 'autoConfig', false, META]);
    expect(meta).toContainEqual(['init', META]);
    // The pixels' page is asked for without this page's address, and carries only the click ids.
    expect(framesAsked.at(-1)!.referer).toBeUndefined();
    expect(framesAsked.at(-1)!.url).toMatch(/\/ads\/frame\?v=1&fbclid=AbC\.123&ttclid=E_x-9$/);

    // A design viewed, and an order started.
    await page.goto('/en/themes/demo-wedding');
    await expect.poll(() => events(calls, 'meta')).toContainEqual(['track', 'ViewContent', { content_ids: ['demo-wedding'], content_type: 'product' }]);
    await expect
      .poll(() => events(calls, 'tiktok'))
      .toContainEqual(['track', 'ViewContent', { contents: [{ content_id: 'demo-wedding', content_type: 'product' }], content_type: 'product' }]);
    await openOrderForm(page, 'demo-wedding');
    await expect.poll(() => events(calls, 'meta')).toContainEqual(['track', 'InitiateCheckout', { content_ids: ['demo-wedding'], content_type: 'product' }]);

    // A paid order: reported once, with its amount in IQD; opening the receipt again reports nothing more.
    const [paid] = run('e2e/scripts/make-order.ts');
    const [order] = await sql<{ id: string; amount: string }[]>`select id, amount_iqd::text as amount from orders where order_number = ${paid!.orderNumber!}`;
    const purchases = () => events(calls, 'meta').filter((a) => a[1] === 'Purchase');
    await page.goto(`/r/${paid!.paidReceiptToken}`);
    await expect.poll(purchases).toHaveLength(1);
    const [, , values, options] = purchases()[0]!;
    expect(values).toEqual({ content_ids: ['demo-minimal'], content_type: 'product', value: Number(order!.amount), currency: 'IQD' });
    expect((options as { eventID: string }).eventID).toMatch(/^[a-f0-9]{24}$/);
    await expect
      .poll(() => events(calls, 'tiktok').filter((a) => a[1] === 'CompletePayment'))
      .toEqual([['track', 'CompletePayment', { contents: [{ content_id: 'demo-minimal', content_type: 'product' }], content_type: 'product', value: Number(order!.amount), currency: 'IQD' }, { event_id: (options as { eventID: string }).eventID }]]);
    await expect(page.locator('[data-ad-purchase]')).toHaveAttribute('sandbox', 'allow-scripts');
    await page.reload();
    await page.waitForTimeout(2500);
    expect(purchases()).toHaveLength(1);
    const [marked] = await sql`select ad_reported_at from orders where id = ${order!.id}`;
    expect(marked!.ad_reported_at).not.toBeNull();

    // The receipt's private address never went to the pixels' page; its frame is sealed off.
    expect(framesAsked.filter((f) => f.url.includes('purchase=1')).every((f) => f.referer === undefined)).toBe(true);

    // A test order is never reported.
    const [testOrder] = run('e2e/scripts/make-test-orders.ts', { THEMES: 'demo-minimal', LEVELS: 'small', LANGS: 'en' });
    await page.goto(`/r/${testOrder!.receiptToken}`);
    await page.waitForTimeout(3000);
    expect(purchases()).toHaveLength(1);
    await expect(page.locator('[data-ad-purchase]')).toHaveCount(0);

    // No pixels on a guest's invitation or in Admin.
    const before = framesAsked.length;
    await page.goto(paid!.path!);
    await page.waitForTimeout(3500);
    await signInAsNewOwner(page);
    await page.goto('/admin/settings');
    await page.waitForTimeout(3500);
    expect(framesAsked.length).toBe(before);

    // Nothing they were sent holds a name, phone number, private link or a page's address.
    const sent = JSON.stringify(calls);
    for (const secret of [paid!.paidReceiptToken, paid!.previewToken, 'Layan', 'ليان', '0770', 'e2e@bahja.test', '/themes/', '/r/', 'localhost']) expect(sent).not.toContain(secret);
  } finally {
    await sql`update website_settings set data = data - 'ads' where id = 1`;
    await sql.end();
  }
});

test('the owner sets the pixels in Admin → Settings', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  try {
    await signInAsNewOwner(page);
    await page.goto('/admin/settings');
    const card = page.locator('[data-ads-settings]');
    await card.locator('input[name="metaPixelId"]').fill('12ab');
    await card.locator('button[type="submit"]').click();
    await expect(card.getByRole('alert').or(card.locator('[role="status"]'))).toBeVisible();
    await card.locator('input[name="metaPixelId"]').fill(' 1234 5678 9012 ');
    await card.locator('input[name="tiktokPixelId"]').fill('c0abc12345');
    await card.locator('button[type="submit"]').click();
    await expect.poll(async () => (await sql`select data->'ads' as ads from website_settings where id = 1`)[0]?.ads).toEqual({ metaPixelId: '123456789012', tiktokPixelId: 'C0ABC12345' });
    const [audit] = await sql`select action from audit_logs where action = 'settings.ads_updated' order by at desc limit 1`;
    expect(audit?.action).toBe('settings.ads_updated');
  } finally {
    await sql`update website_settings set data = data - 'ads' where id = 1`;
    await sql.end();
  }
});
