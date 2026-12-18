import { expect, test } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL, pieceGrip, signInAsNewOwner } from './helpers';

// Admin → the design → Move decorations (owner, 2026-12-02): the owner drags a decoration on a card side, saves, and
// the card shows it moved; "Reset all" puts it back.
test('the owner moves a decoration on a printable card and saves it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/bluebird-garden?side=front&v=8';
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  // A picture decoration (lines and frames, `l.`, are pieces too, drawn under the others).
  const piece = page.locator('[data-asset-arranger] [data-piece-kind="deco"]:not([data-piece^="l."])').first();
  await expect(piece).toBeVisible();
  const key = (await piece.getAttribute('data-piece'))!;
  const before = (await piece.boundingBox())!;
  // Drag it 40px up and 20px right (by a part of it no smaller piece covers).
  const grip = await pieceGrip(page, piece);
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  await page.mouse.move(grip.x + 20, grip.y - 40, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  await page.keyboard.press('Shift+ArrowUp');
  const moved = page.locator(`[data-asset-arranger] [data-piece="${key}"]`);
  await expect.poll(async () => before.y - (await moved.boundingBox())!.y).toBeGreaterThan(40);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // The card itself (no editor) shows the piece where the owner put it.
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-moved]').first()).toBeAttached();

  // Put everything back.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-moved]')).toHaveCount(0);
});

// "It only lets me edit the preview of the theme, not the contents" (owner, 2026-12-03): the owner opens the invitation
// from the editor («Use the page»), moves a piece of the opened page, and the cover's piece of the same style stays put.
test('the owner opens the invitation in the editor and moves a piece inside it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/theme/embroidered-garden?v=4';
  await page.setViewportSize({ width: 420, height: 1400 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const cover = page.locator('[data-asset-arranger] [data-piece^="t:name~"]');
  await expect(cover).toHaveCount(1);
  const coverKey = (await cover.getAttribute('data-piece'))!;

  // The cover's button is under an outline: «Use the page» lets it be pressed.
  await page.locator('[data-arranger-use]').click();
  await expect(page.locator('[data-asset-arranger] [data-piece]')).toHaveCount(0);
  // (At this width the editor's toolbar covers the bottom of the page.)
  await page.getByRole('button', { name: 'Open invitation' }).dispatchEvent('click');
  await page.waitForTimeout(3500);
  await page.locator('[data-arranger-use]').click();

  // An opened page's name that shows (the editor's own toolbar covers the bottom of the page at this width).
  const names = page.locator('[data-asset-arranger] [data-piece^="t:name~"]');
  await expect(names.first()).toBeVisible();
  let key = '';
  for (const one of await names.all()) {
    const k = (await one.getAttribute('data-piece'))!;
    if (k === coverKey) continue;
    let g = await pieceGrip(page, one);
    for (let i = 0; i < 10 && !g.free; i++) {
      await page.waitForTimeout(300);
      g = await pieceGrip(page, one);
    }
    if (!g.free) continue;
    key = k;
    await page.mouse.click(g.x, g.y);
    break;
  }
  expect(key).not.toBe('');
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  await page.keyboard.press('Shift+ArrowRight');
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // The invitation itself: the cover's name is where the design put it; inside, the name is moved.
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  // (The opened page is already there behind the cover, hidden: only its name is moved.)
  const moved = page.locator('[data-asset-moved]');
  await expect(moved).toHaveCount(1);
  await expect(moved).toBeHidden();
  await page.getByRole('button', { name: 'Open invitation' }).click();
  await expect(moved).toBeVisible();

  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
});

// Owner, 2026-12-11 («some pieces are frozen»): smaller pieces sit on top of larger ones, and clicking the piece already
// picked picks the one under it.
test('the owner picks a piece that lies under another by clicking again', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 700, height: 1400 });
  await page.goto('/admin/preview/en/card/bluebird-garden?side=front&v=8&arrange=1', { waitUntil: 'networkidle' });
  const qr = page.locator('[data-asset-arranger] [data-piece="qr:0"]');
  await expect(qr).toBeVisible();
  // The QR code lies partly on the family group: where they overlap, the code is on top.
  const a = (await qr.boundingBox())!;
  const b = (await page.locator('[data-asset-arranger] [data-piece="family#0"]').boundingBox())!;
  const left = Math.max(a.x, b.x), right = Math.min(a.x + a.width, b.x + b.width);
  const top = Math.max(a.y, b.y), bottom = Math.min(a.y + a.height, b.y + b.height);
  expect(right - left).toBeGreaterThan(4);
  expect(bottom - top).toBeGreaterThan(4);
  const g = { x: (left + right) / 2, y: (top + bottom) / 2 };
  await page.mouse.click(g.x, g.y);
  const selected = page.locator('[data-arranger-selected]');
  await expect(selected).toHaveAttribute('data-arranger-selected', 'qr:0');
  await page.mouse.click(g.x, g.y);
  await expect(selected).toHaveAttribute('data-arranger-selected', 'family#0');
  // And round again.
  await page.mouse.click(g.x, g.y);
  await expect(selected).toHaveAttribute('data-arranger-selected', 'qr:0');
});

// Owner, 2026-12-11: the editor's panel can be hidden (it sometimes covers what is under it); pieces still move.
test('the owner hides the editor and still moves a piece', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto('/admin/preview/en/card/bluebird-garden?side=front&v=8&arrange=1', { waitUntil: 'networkidle' });
  const panel = page.getByRole('toolbar');
  await expect(panel).toBeVisible();
  if (process.env.HIDE_SHOTS) await page.screenshot({ path: `${process.env.HIDE_SHOTS}/editor-shown.png` });
  await page.locator('[data-arranger-hide]').click();
  await expect(panel).toHaveCount(0);
  const show = page.locator('[data-arranger-show]');
  await expect(show).toBeVisible();
  // The piece that was under the panel can be picked and moved.
  const qr = page.locator('[data-asset-arranger] [data-piece="qr:0"]');
  const g = await pieceGrip(page, qr);
  expect(g.free).toBe(true);
  const before = (await qr.boundingBox())!;
  await page.mouse.click(g.x, g.y);
  await page.keyboard.press('Shift+ArrowUp');
  await expect.poll(async () => before.y - (await qr.boundingBox())!.y).toBeGreaterThan(5);
  if (process.env.HIDE_SHOTS) await page.screenshot({ path: `${process.env.HIDE_SHOTS}/editor-hidden.png` });
  // H brings it back (and folds it again).
  await page.keyboard.press('h');
  await expect(panel).toBeVisible();
  await page.keyboard.press('h');
  await expect(show).toBeVisible();
  await show.click();
  await expect(panel).toBeVisible();
});

// Owner, 2026-12-04: pieces snap to the page's middle (a pink guide shows), and texts' letters change size.
test('the owner snaps a text to the middle and changes its letters', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/bluebird-garden?side=front&v=8&arrange=1';
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto(base, { waitUntil: 'load' });
  // (The thanks line: nothing else has an edge near its edges, so the middle is the nearest line.)
  const text = page.locator('[data-asset-arranger] [data-piece="t:thanks#0"]');
  await expect(text).toBeVisible({ timeout: 20_000 });
  const key = (await text.getAttribute('data-piece'))!;
  const side = (await page.locator('[data-asset-surface="card:front"]').first().boundingBox())!;
  const box = (await text.boundingBox())!;
  const middle = side.x + side.width / 2;
  // Drag its centre to 4px right of the middle: it snaps onto the middle, with the guide showing.
  const grip = await pieceGrip(page, text);
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  const to = { x: middle + 4 + (grip.x - (box.x + box.width / 2)), y: grip.y + 30 };
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await expect(page.locator('[data-arranger-guide="x"]')).toBeVisible();
  await page.mouse.up();
  await expect(page.locator('[data-arranger-guide]')).toHaveCount(0);
  const placed = page.locator(`[data-asset-arranger] [data-piece="${key}"]`);
  await expect.poll(async () => {
    const b = (await placed.boundingBox())!;
    return Math.abs(b.x + b.width / 2 - middle);
  }).toBeLessThan(1.5);

  // Bigger letters: the text keeps its width, its letters grow.
  await page.locator('[data-arranger-letters-up]').click();
  await page.locator('[data-arranger-letters-up]').click();
  await expect(page.locator('[data-arranger-letters-value]')).toHaveValue('110');
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ|تم/);

  // Clean up.
  await page.getByRole('button', { name: /Reset all|إرجاع الكل/ }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ|تم/);
});

// Owner, 2026-12-05: the editor shows each text's area (the room it takes with every text at its limit, measured in
// «Longest texts», its first view); a text never grows past it on a customer's card: its letters get smaller.
test('the owner sees each text’s area, and a longer text stays inside it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/bluebird-garden?side=front&v=8';
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-arranger] [data-piece^="t:"]').first()).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => page.locator('[data-text-area]').count()).toBeGreaterThan(0);
  await expect(page.locator('[data-arranger-area-note]')).toContainText(/Longest texts|أطول النصوص/);
  // The areas are measured here; saving keeps them.
  const save = page.locator('[data-arranger-save]');
  if (await save.isEnabled()) {
    await save.click();
    await expect(page.getByRole('status')).toContainText(/Saved|حُفظ|تم/);
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/areas-longest.png` });

  // With the sample's own texts the frames still show, and nothing is made smaller.
  await page.getByRole('link', { name: /Usual texts|النصوص العادية/ }).click();
  await page.waitForURL(/texts=usual/);
  await expect.poll(() => page.locator('[data-text-area]').count()).toBeGreaterThan(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/areas-usual.png` });
  await page.goto(base, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-surface="card:front"] [data-asset-fitted]')).toHaveCount(0);

  // Names far longer (and wider) than the longest sample: their letters get smaller, so they stay in their areas.
  const long = 'WMWMWMWMWM WMWMWMWMWM WMWMWMWMWM';
  await page.goto(`${base}&try=${encodeURIComponent(JSON.stringify({ values: { person_1_name: long, person_2_name: long, baby_name: long } }))}`, { waitUntil: 'load' });
  await expect.poll(() => page.locator('[data-asset-surface="card:front"] [data-asset-fitted]').count(), { timeout: 15_000 }).toBeGreaterThan(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/areas-fitted.png` });
});

// Owner, 2026-12-05: a QR code's caption changes size with «Letters»; the code itself keeps its size.
test('the owner changes the size of a QR code’s words only', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1000, height: 1300 });
  await page.goto('/admin/preview/en/card/blush-floral?side=back&photos=1&arrange=1', { waitUntil: 'load' });
  const qr = page.locator('[data-asset-arranger] [data-piece="qr:1"]');
  await expect(qr).toBeVisible({ timeout: 20_000 });
  const img = page.locator('[data-bahja-extra-qr]:not([hidden]) img');
  const before = (await img.boundingBox())!;
  await qr.dispatchEvent('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
  await expect(page.locator('[data-arranger-letters-up]')).toBeEnabled();
  await page.locator('[data-arranger-letters-up]').click();
  await page.locator('[data-arranger-letters-up]').click();
  await expect(page.locator('[data-bahja-extra-qr]:not([hidden]) figcaption')).toHaveCSS('zoom', '1.1');
  const after = (await img.boundingBox())!;
  expect(Math.abs(after.width - before.width)).toBeLessThan(0.5);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/qr-letters.png` });
});

// Owner, 2026-12-07: two QR codes aligned with every text at its longest came apart on a real card: the design's QR sits
// below the texts and moved up with shorter ones while the platform's second QR stayed, and the platform's QR is drawn on
// the right in Arabic but on the left in English. A card's QR codes are now held where the owner placed them.
test('a card’s two QR codes stay where the owner placed them, whatever the texts’ length and the language', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(240_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1000, height: 1300 });
  // Blush Floral (#22) prints both QR codes on the back.
  const base = (lang: string) => `/admin/preview/${lang}/card/blush-floral?side=back&photos=1`;
  const places = () =>
    page.evaluate(() => {
      const back = Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface="card:back"]')).find((s) => !s.closest('[data-asset-offpage]'))!;
      const s = back.getBoundingClientRect();
      const at = (i: Element | null) => {
        const r = i!.getBoundingClientRect();
        return [(r.left + r.width / 2 - s.left) / s.width, (r.top + r.height / 2 - s.top) / s.width];
      };
      const own = Array.from(back.querySelectorAll('img')).find((i) => i.src.startsWith('data:image/png') && !i.closest('[data-bahja-extra-qr]'))!;
      return { own: at(own), photos: at(back.querySelector('[data-bahja-extra-qr]:not([hidden]) img')) };
    });
  const short = (lang: string) =>
    encodeURIComponent(JSON.stringify(lang === 'en' ? { title: 'With love', message: 'Welcome' } : { title: 'بكل حب', message: 'أهلاً بكم' }));

  // Placed with every text at its longest, in Arabic: the places are recorded with the arrangement, saved.
  await page.goto(`${base('ar')}&arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-arranger] [data-piece="qr:1"]')).toBeAttached({ timeout: 20_000 });
  const save = page.locator('[data-arranger-save]');
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ|تم/);
  const placed = await places();

  // A customer's short texts, in Arabic and in Sorani (which follows the Arabic arrangement; English is arranged on its
  // own): both QR codes exactly where they were placed.
  for (const lang of ['ar', 'ckb']) {
    await page.goto(`${base(lang)}&try=${short(lang)}`, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-bahja-extra-qr]:not([hidden]) img')).toBeVisible();
    await expect
      .poll(async () => {
        const now = await places();
        return Math.max(...(['own', 'photos'] as const).flatMap((k) => [0, 1].map((i) => Math.abs(now[k][i]! - placed[k][i]!))));
      })
      .toBeLessThan(0.004);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/qr-held-${lang}.png` });
  }
});

// Owner, 2026-12-08: the online invitation has a phone arrangement, made in a phone-sized frame; guests on a phone see
// it, guests on a computer keep the computer one.
test('the owner arranges the invitation for phones separately', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(150_000);
  await signInAsNewOwner(page);
  await page.context().addCookies([{ name: 'bahja_admin_locale', value: 'en', domain: 'localhost', path: '/admin' }]);
  const base = '/admin/preview/en/theme/swan-garden';
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}?arrange=1&screen=phone`, { waitUntil: 'networkidle' });
  // The switch, with Phone chosen; the invitation in the phone frame, at a phone's width.
  await expect(page.getByRole('link', { name: 'Phone' })).toHaveAttribute('aria-current', 'page');
  const frame = page.frameLocator('[data-phone-frame]');
  expect(await page.locator('[data-phone-frame]').evaluate((f: HTMLIFrameElement) => f.contentWindow!.innerWidth)).toBe(390);
  const piece = frame.locator('[data-asset-arranger] [data-piece]').first();
  await expect(piece).toBeVisible();
  const key = (await piece.getAttribute('data-piece'))!;
  await piece.dispatchEvent('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
  await piece.dispatchEvent('pointerup', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', key);
  // The toolbar (on the page around the frame) moves it.
  for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'Up', exact: true }).click();
  if (process.env.ARRANGER_SHOTS) await page.screenshot({ path: `${process.env.ARRANGER_SHOTS}/phone-editor.png` });
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText('Saved');

  // A guest's phone shows it moved; a computer doesn't.
  const moved = async (width: number) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    return page.locator('[data-asset-moved]').count();
  };
  expect(await moved(390)).toBeGreaterThan(0);
  expect(await moved(1280)).toBe(0);

  // Put it back.
  await page.goto(`${base}?arrange=1&screen=phone`, { waitUntil: 'networkidle' });
  await expect(frame.locator('[data-asset-arranger] [data-piece]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Reset all' }).click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText('Saved');
  expect(await moved(390)).toBe(0);
});

// Owner, 2026-12-08: arrangements by language. Arabic is the main one; Sorani and Badini follow it until the owner
// changes something in them, then they have their own. English is separate from the start.
test('Sorani and Badini follow the Arabic arrangement until changed; English is separate', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  await page.context().addCookies([{ name: 'bahja_admin_locale', value: 'en', domain: 'localhost', path: '/admin' }]);
  await page.setViewportSize({ width: 1280, height: 900 });
  const at = (l: string) => `/admin/preview/${l}/theme/rosebird-garden`;
  const moveFirst = async (button: 'Up' | 'Down') => {
    const piece = page.locator('[data-asset-arranger] [data-piece]').first();
    await expect(piece).toBeVisible();
    await piece.dispatchEvent('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    await piece.dispatchEvent('pointerup', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    for (let i = 0; i < 8; i++) await page.getByRole('button', { name: button, exact: true }).click();
  };
  const save = async () => {
    await page.locator('[data-arranger-save]').click();
    await expect(page.getByRole('status')).toContainText('Saved');
  };
  const moved = async (l: string) => {
    await page.goto(at(l), { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    return page.locator('[data-asset-moved]').count();
  };
  const reset = async (l: string) => {
    await page.goto(`${at(l)}?arrange=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-asset-arranger] [data-piece]').first()).toBeVisible();
    await page.getByRole('button', { name: 'Reset all' }).click();
    await save();
  };

  // Arabic, the main arrangement: Sorani follows it, English doesn't.
  await page.goto(`${at('ar')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-note]')).toContainText('Arabic is the main arrangement');
  await moveFirst('Up');
  await save();
  expect(await moved('ckb')).toBeGreaterThan(0);
  expect(await moved('en')).toBe(0);

  // English: its own.
  await page.goto(`${at('en')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-note]')).toContainText('English has its own arrangement');
  await moveFirst('Down');
  await save();
  expect(await moved('en')).toBeGreaterThan(0);

  // Sorani changed: now its own (✎), and Arabic put back no longer reaches it; Badini still follows Arabic.
  await page.goto(`${at('ckb')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-note]')).toContainText('follows the Arabic arrangement');
  await moveFirst('Up');
  await save();
  await page.goto(`${at('ckb')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: 'سۆرانی ✎' })).toBeVisible();
  await reset('ar');
  expect(await moved('bdn')).toBe(0);
  expect(await moved('ckb')).toBeGreaterThan(0);
  expect(await moved('en')).toBeGreaterThan(0);

  await reset('ckb');
  await reset('en');
  expect(await moved('ckb')).toBe(0);
  expect(await moved('en')).toBe(0);
});

// «If I want to remove them I will have an option in admin» (owner, 2026-12-18): the owner hides a piece (the styled card's
// «Kindly RSVP» line), saves, and the card no longer shows it (its room kept); in the editor it stays, faded, to show again.
test('the owner hides a piece and shows it again', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1000, height: 1400 });
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const [card] = await sql<{ id: string }[]>`select id from extra_cards where style = 'blue-sprig'`;
  await sql.end();
  const base = `/admin/preview/en/xcard/${card!.id}?qr=2&side=front`;
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const piece = page.locator('[data-asset-arranger] [data-piece="t:xc-rsvp#0"]');
  const grip = await pieceGrip(page, piece);
  await page.mouse.click(grip.x, grip.y);
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', 't:xc-rsvp#0');
  await page.locator('[data-arranger-hide-piece]').click();
  await expect(page.locator('.xc-rsvp')).toHaveAttribute('data-asset-hidden', '1');
  // Still in sight in the editor, faded.
  await expect(page.locator('.xc-rsvp')).toBeVisible();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('.xc-rsvp')).toHaveAttribute('data-asset-hidden', '1');
  await expect(page.locator('.xc-rsvp')).toBeHidden();
  await expect(page.locator('.xc-rsvp-how')).toBeVisible();

  // Shown again.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const again = await pieceGrip(page, piece);
  await page.mouse.click(again.x, again.y);
  await page.locator('[data-arranger-hide-piece]').click();
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  await page.goto(base, { waitUntil: 'networkidle' });
  await expect(page.locator('.xc-rsvp')).toBeVisible();
});
