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

// Owner, 2026-12-11 («some pieces are frozen»): smaller pieces sit on top of larger ones; the one under is picked from
// «Which piece?» (owner, 2026-12-28; it replaced clicking again).
test('the owner picks a piece that lies under another from «Which piece?»', async ({ page }, info) => {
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
  const menu = page.locator('[data-arranger-menu]');
  await expect(menu.locator('[data-piece-row]').first()).toHaveAttribute('data-piece-row', 'qr:0');
  await menu.locator('[data-piece-row="family#0"]').click();
  await expect(selected).toHaveAttribute('data-arranger-selected', 'family#0');
  await expect(menu).toBeHidden();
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

// Owner, 2026-12-19: no «Longest texts» any more: the owner types in the card's own texts to see how they move, each
// text showing its count and limit; the design's fixed words can't be typed in; a text longer than its frame gets
// smaller letters as it is typed.
test('the owner types in a card’s texts, up to each one’s limit, and sees the card change', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  const base = '/admin/preview/en/card/bluebird-garden?side=front&v=8';
  await page.setViewportSize({ width: 900, height: 1100 });
  await page.goto(`${base}&arrange=1`, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-arranger] [data-piece^="t:"]').first()).toBeVisible({ timeout: 20_000 });
  // Each text the customer writes shows its count and limit; frames show each text's room.
  const counts = page.locator('[data-live-count]');
  await expect.poll(() => counts.count(), { timeout: 15_000 }).toBeGreaterThan(0);
  await expect(counts.first()).toHaveText(/^\d+\/\d+$/);
  await expect.poll(() => page.locator('[data-text-area]').count()).toBeGreaterThan(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/live-counts.png` });

  // A text (the baby's name), typed longer: the card is drawn again with it, never past its limit.
  // The front's first one (the back's title and message lie under the editor's toolbar at this size).
  const key = (await counts.evaluateAll((els) => els.map((e) => e.getAttribute('data-live-count')!).find((k) => !k.startsWith('@'))))!;
  const name = page.locator(`[data-live-count="${key}"]`);
  await name.click();
  const input = page.locator('[data-live-input]');
  await expect(input).toBeVisible();
  const max = Number(await input.getAttribute('maxlength'));
  expect(max).toBeGreaterThan(0);
  await input.fill('');
  await input.pressSequentially('WMWMWMWMWM WMWMWMWMWM WMWMWMWMWM WMWMWMWMWM', { delay: 5 });
  expect((await input.inputValue()).length).toBeLessThanOrEqual(max);
  await page.waitForURL(/try=/, { timeout: 15_000 });
  const typed = await input.inputValue();
  expect(typed).toBe('WMWMWMWMWM WMWMWMWMWM WMWMWMWMWM WMWMWMWMWM'.slice(0, max));
  await expect(page.locator('[data-asset-surface="card:front"]').first()).toContainText(typed.trim());
  await expect(name).toHaveText(`${(await input.inputValue()).length}/${max}`);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/live-typed.png` });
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

  // Placed in Arabic: the places are recorded with the arrangement, saved.
  await page.goto(`${base('ar')}&arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-arranger] [data-piece="qr:1"]')).toBeAttached({ timeout: 20_000 });
  const save = page.locator('[data-arranger-save]');
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ|تم/);
  const placed = await places();

  // A customer's short texts, in Arabic and in Sorani (which follows the Arabic arrangement): both QR codes exactly
  // where they were placed.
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
// Since 2026-12-29 only designs outside weddings, newborns… (`ONE_LAYOUT_SECTIONS`): a birthday design here.
test('the owner arranges the invitation for phones separately', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(150_000);
  await signInAsNewOwner(page);
  await page.context().addCookies([{ name: 'bahja_admin_locale', value: 'en', domain: 'localhost', path: '/admin' }]);
  const base = '/admin/preview/en/theme/cherry-confetti-party';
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

// Owner, 2026-12-19: arrangements by language are a hierarchy, piece by piece: English applies to all, Arabic to
// Arabic, Sorani and Badini, Sorani to Sorani and Badini, Badini to itself.
test('a move in English reaches every language; a move in Sorani reaches Sorani and Badini only', async ({ page }, info) => {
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

  // English, the top: every language moves with it.
  await page.goto(`${at('en')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-note]')).toContainText('a change here applies to every language');
  await moveFirst('Up');
  await save();
  for (const l of ['en', 'ar', 'ckb', 'bdn']) expect(await moved(l), l).toBeGreaterThan(0);

  // Sorani: its own move of that piece (✎), which Badini follows; English put back doesn't reach either.
  await page.goto(`${at('ckb')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.locator('[data-arranger-note]')).toContainText('applies to Sorani and Badini');
  await moveFirst('Up');
  await save();
  await page.goto(`${at('ckb')}?arrange=1`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: 'سۆرانی ✎' })).toBeVisible();
  await reset('en');
  expect(await moved('en')).toBe(0);
  expect(await moved('ar')).toBe(0);
  expect(await moved('ckb')).toBeGreaterThan(0);
  expect(await moved('bdn')).toBeGreaterThan(0);

  await reset('ckb');
  expect(await moved('ckb')).toBe(0);
  expect(await moved('bdn')).toBe(0);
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

// «Copy asset» (owner, 2026-12-22): the owner copies a piece, moves the copy, sends it to the other side, saves; the card
// shows the original where it was and the copy where it was put; «Delete copy» removes it.
test('the owner copies a piece, moves the copy to the other side, and deletes it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(150_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1600, height: 1200 });
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const [card] = await sql<{ id: string }[]>`select id from extra_cards where style = 'rose-arch'`;
  await sql.end();
  const base = `/admin/preview/en/xcard/${card!.id}?qr=1`;
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const front = page.locator('[data-asset-surface="card:front"]').first();
  // The first text on the front.
  const keys = await page.locator('[data-asset-arranger] [data-piece^="t:"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-piece')!));
  const fb = (await front.boundingBox())!;
  let key = '';
  for (const k of keys) {
    const b = (await page.locator(`[data-asset-arranger] [data-piece="${k}"]`).boundingBox())!;
    if (b.x >= fb.x && b.x <= fb.x + fb.width) {
      key = k;
      break;
    }
  }
  expect(key).not.toBe('');
  const grip = await pieceGrip(page, page.locator(`[data-asset-arranger] [data-piece="${key}"]`));
  await page.mouse.click(grip.x, grip.y);
  await page.locator('[data-arranger-copy]').click();
  const copy = `${key}*1`;
  await expect(page.locator('[data-arranger-selected]')).toHaveAttribute('data-arranger-selected', copy);
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toBeVisible();
  // Then to the back.
  await page.locator('[data-arranger-flip]').click();
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toBeVisible();
  // It arrives there with the editor's next redraw. Both are measured in one go: every redraw draws the copies anew, so a
  // copy found in one step and measured in the next may be the one just replaced.
  const fromBack = () =>
    page.evaluate((k) => {
      const [back, copied] = ['[data-asset-surface="card:back"]', `[data-asset-clone="card:front|${k}"]`].map((q) => document.querySelector(q)!.getBoundingClientRect().x);
      return copied! - back!;
    }, copy);
  await expect.poll(fromBack).toBeGreaterThanOrEqual(-1);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);

  // The card: the original still on the front, the copy on the back; printing the back alone has it too.
  await page.goto(`${base}&side=back`, { waitUntil: 'networkidle' });
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toBeVisible();
  await page.goto(`${base}&side=front`, { waitUntil: 'networkidle' });
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toHaveCount(0);

  // Deleted.
  await page.goto(`${base}&arrange=1`, { waitUntil: 'networkidle' });
  const again = await pieceGrip(page, page.locator(`[data-asset-arranger] [data-piece="${copy}"]`));
  await page.mouse.click(again.x, again.y);
  await page.locator('[data-arranger-delete-copy]').click();
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toHaveCount(0);
  await page.locator('[data-arranger-save]').click();
  await expect(page.getByRole('status')).toContainText(/Saved|حُفظ/);
  await page.goto(`${base}&side=back`, { waitUntil: 'networkidle' });
  await expect(page.locator(`[data-asset-clone="card:front|${copy}"]`)).toHaveCount(0);
});
