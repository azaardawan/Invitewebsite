import { execFileSync } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import sharp from 'sharp';
import { E2E_DATABASE_URL, makeMp3 } from './helpers';

/**
 * Museum for Two (owner, 2026-12-24): a guided design. The customer fills it in the design's own form, a step a room,
 * then the guest walks fourteen rooms, a stamp for each, and leaves with keepsakes.
 */

function script<T>(name: string, env: Record<string, string> = {}): T {
  const out = execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', `e2e/scripts/${name}.ts`], {
    env: { ...process.env, ...env, DATABASE_URL: E2E_DATABASE_URL },
  }).toString();
  return JSON.parse(out.trim().split('\n').at(-1)!) as T;
}
const draft = () => script<{ previewToken: string }>('make-museum-for-two-order').previewToken;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}
const photo = () => sharp({ create: { width: 1200, height: 900, channels: 3, background: '#b98a62' } }).jpeg().toBuffer();
const saved = (page: Page) => expect(page.locator('[data-guide-saving="saved"]')).toBeVisible();
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

/** Everything the order needs, saved straight through the form's own addresses. */
async function fill(page: Page, token: string, texts: Record<string, string>) {
  for (const [key, value] of Object.entries(texts)) {
    const res = await page.request.patch(`/p/${token}/text`, { data: { key, value } });
    expect(res.ok(), key).toBe(true);
  }
  const res = await page.request.post(`/p/${token}/photos/0`, { multipart: { file: { name: 'us.jpg', mimeType: 'image/jpeg', buffer: await photo() } } });
  expect(res.ok()).toBe(true);
}

/** Walks the whole museum by the panel's own buttons; returns the rooms seen. */
async function walk(page: Page, shot: (room: number, screen: number) => Promise<void>) {
  const panel = page.locator('[data-museum-room]');
  const rooms = new Set<string>();
  const screens: Record<string, number> = {};
  for (let i = 0; i < 90; i++) {
    await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 30_000 });
    const room = (await panel.getAttribute('data-museum-room'))!;
    rooms.add(room);
    screens[room] = (screens[room] ?? 0) + 1;
    await shot(Number(room), screens[room]);
    const dialog = page.getByRole('dialog');
    if (await dialog.count()) {
      if (await dialog.locator('a[download]').count()) return rooms;
      await dialog.locator('button').nth(1).click();
    } else {
      const button = panel.locator('button:not([aria-pressed])').first();
      // Walked freely, the way on is a button for the keyboard only: it shows once it has the focus (the room may only now be opening).
      await button.focus();
      await button.click();
    }
  }
  throw new Error('the visit never ended');
}

test('the customer fills the museum step by step; it is saved, checked and leads to the order', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'stateful flow runs once, widths set here');
  test.setTimeout(150_000);
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/en/order/${draft()}`);
  const form = page.locator('[data-guide-step]');
  const next = page.locator('[data-guide-next]');
  // The first thing asked: for a couple, or for friends.
  await expect(form).toHaveAttribute('data-guide-step', '0');
  await page.screenshot({ path: info.outputPath('for-whom.png') });
  await page.locator('[data-choice="couples"]').click();
  await expect(form).toHaveAttribute('data-guide-step', '1');
  await expect(form).toContainText('4 steps still need you');
  await page.getByLabel('Your name').fill('Aram');
  await page.getByLabel('Your guest’s name').fill('Noor');
  await saved(page);
  await noOverflow(page);
  await page.screenshot({ path: info.outputPath('step-1.png') });

  // The museum's language: its ready words follow, the customer's own stay.
  await page.getByRole('button', { name: 'کوردی - سۆرانی' }).click();
  await expect(page.getByLabel('The question on the ticket')).not.toHaveValue(/[a-z]/i);
  await page.getByRole('button', { name: 'English', exact: true }).last().click();
  await expect(page.getByLabel('The question on the ticket')).toHaveValue(/[a-z]/i);

  await next.click();
  await expect(form).toHaveAttribute('data-guide-step', '2');
  // The mirror: the two of them in 3D, dressed as they are chosen; one at a time, the face from near, and turned.
  const mirror = page.locator('[data-mirror]');
  await expect(mirror).toHaveAttribute('data-mirror', 'here', { timeout: 60_000 });
  await page.locator('[data-choice="classic"]').click();
  await expect(page.locator('[data-choice="classic"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-choice="kurdish"]').click();
  await page.locator('[data-choice="chestnut"]').click();
  await expect(page.locator('[data-choice="chestnut"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-mirror-view="face"]').click();
  await expect(mirror).toContainText('Aram');
  await mirror.getByRole('button', { name: 'Turn' }).click();
  await page.locator('[data-choice="curly"]').click();
  await expect(page.locator('[data-choice="curly"]')).toHaveAttribute('aria-pressed', 'true');
  // The character's own skin is marked until another is chosen.
  await expect(page.getByRole('button', { name: 'Tan', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Golden', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Golden', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: info.outputPath('step-2.png'), fullPage: true });
  // A hijab has its colour; other hair doesn't ask for one.
  const olive = page.getByRole('button', { name: 'Olive', exact: true });
  await expect(olive).toHaveCount(0);
  await page.getByRole('button', { name: /^Your guest/ }).click();
  await page.locator('[data-choice="scarf"]').click();
  await olive.click();
  await expect(olive).toHaveAttribute('aria-pressed', 'true');
  await saved(page);
  await noOverflow(page);
  await page.screenshot({ path: info.outputPath('step-2-hijab.png'), fullPage: true });

  await next.click();
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles({ name: 'us.jpg', mimeType: 'image/jpeg', buffer: await photo() });
  await expect(page.locator('[data-room-picture="portrait"] img').nth(1)).toBeVisible();
  await page.locator('input[type="file"][accept^="audio"]').setInputFiles({ name: 'voice.mp3', mimeType: 'audio/mpeg', buffer: makeMp3(3) });
  await expect(page.locator('audio')).toBeVisible();
  await page.getByLabel('Zoom in').fill('2');
  await saved(page);
  await page.screenshot({ path: info.outputPath('step-3.png'), fullPage: true });

  // A line emptied goes back to the design's words.
  const title = page.getByLabel('Name of the painting');
  const start = await title.inputValue();
  await title.fill('');
  await title.blur();
  await expect(title).toHaveValue(start);

  for (let step = 4; step <= 6; step++) {
    await next.click();
    await expect(form).toHaveAttribute('data-guide-step', String(step));
    await noOverflow(page);
    await page.screenshot({ path: info.outputPath(`step-${step}.png`), fullPage: true });
  }
  await next.click();
  await page.getByRole('textbox', { name: 'Your letter' }).fill('My love,\n\nThank you for every day.');
  await next.click();
  await page.getByLabel('A home').fill('A house with a lemon tree');
  await saved(page);
  // A photo of their own behind a curtain, instead of the little cottage: added, framed, changed, and taken away again.
  const home = page.locator('[data-guide-dream="1"]');
  await expect(page.locator('[data-guide-dream="2"] input[type="file"]')).toHaveCount(0);
  await home.locator('input[type="file"]').setInputFiles({ name: 'home.jpg', mimeType: 'image/jpeg', buffer: await photo() });
  await home.getByLabel('Zoom in').fill('1.5');
  await expect(page.locator('[data-room-picture="dreams"] span img')).toHaveCount(1);
  await saved(page);
  await noOverflow(page);
  await page.screenshot({ path: info.outputPath('step-8-photo.png'), fullPage: true });
  await home.getByRole('button', { name: 'Remove the photo' }).click();
  await expect(page.locator('[data-room-picture="dreams"] span img')).toHaveCount(0);
  await home.locator('input[type="file"]').setInputFiles({ name: 'home.jpg', mimeType: 'image/jpeg', buffer: await photo() });
  await expect(home.getByRole('button', { name: 'Remove the photo' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('step-8.png'), fullPage: true });
  for (let step = 9; step <= 13; step++) {
    await next.click();
    await expect(form).toHaveAttribute('data-guide-step', String(step));
    await noOverflow(page);
    await page.screenshot({ path: info.outputPath(`step-${step}.png`), fullPage: true });
  }
  await expect(form).toContainText('Everything needed is in');

  // Everything was stored: a reload shows it, and the browser's Back button goes a step back.
  await page.reload();
  await expect(form).toHaveAttribute('data-guide-step', '13');
  await expect(form).toContainText('Aram & Noor');
  // Their link opened again another day: at the step where they stopped.
  const again = await page.context().newPage();
  await again.goto(page.url().split('#')[0]!);
  await expect(again.locator('[data-guide-step]')).toHaveAttribute('data-guide-step', '13');
  await again.close();
  await page.goBack();
  await expect(form).toHaveAttribute('data-guide-step', '12');
  await page.evaluate(() => (window.location.hash = 'step-7'));
  await expect(page.getByRole('textbox', { name: 'Your letter' })).toHaveValue('My love,\n\nThank you for every day.');
  await page.evaluate(() => (window.location.hash = 'step-13'));
  await next.click();
  await expect(page.locator('#checkout')).toBeVisible();
  await page.screenshot({ path: info.outputPath('checkout.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('the guest walks the fourteen rooms in 3D and leaves with keepsakes', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(400_000);
  const token = draft();
  await fill(page, token, { 'field:person_1_name': 'Aram', 'field:person_2_name': 'Noor', 'wording:letter': 'My love,\n\nThank you for every day.', 'wording:dreamHome': 'A house with a lemon tree', 'wording:dreamCompanion': 'A cat called Tuesday', 'wording:question': 'Dinner on Friday?', 'wording:date': '2024-02-14', 'wording:plinthNames': 'Aram & Noor', 'wording:plinth': 'Statue of my soul’s princess',
    // The couple as they made themselves: the characters wear it in every room.
    'wording:hairManA': 'fade', 'wording:beardA': 'stubble', 'wording:skinA': 'brown', 'wording:hairWomanB': 'scarf', 'wording:scarfB': 'burgundy', 'wording:skinB': 'fair',
  });
  const own = await page.request.post(`/p/${token}/photos/50`, { multipart: { file: { name: 'home.jpg', mimeType: 'image/jpeg', buffer: await photo() } } });
  expect(own.ok()).toBe(true);
  const errors = watchErrors(page);
  const models: string[] = [];
  page.on('request', (r) => /\.glb/.test(r.url()) && models.push(r.url().split('/').pop()!));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/p/${token}`);
  // The ticket is there at once, with their names.
  await expect(page.locator('[data-museum-ticket]')).toContainText('Aram & Noor');
  await page.screenshot({ path: info.outputPath('cover.png') });
  // The first two rooms arrive while the ticket is read; the others follow as they walk, each model once.
  await expect.poll(() => models.filter((m) => /^0\d\./.test(m)).map((m) => m.slice(0, 2)), { timeout: 60_000 }).toEqual(['01', '02']);
  let letters = 0;
  const rooms = await walk(page, async (room, screen) => {
    // Every room is walked freely, with the joystick; the ticket is only answered.
    await expect(page.locator('[data-museum-roaming]')).toHaveAttribute('data-museum-roaming', String(room > 0));
    // (Put away only while the letter is before their eyes.)
    const reading = (await page.getByRole('button', { name: 'Fold the letter' }).count()) > 0;
    if (reading) await expect(page.locator('[data-museum-room]')).toContainText('Thank you for every day.');
    letters += Number(reading);
    await expect(page.locator('[data-pad-side]')).toHaveCount(room > 0 && !reading ? 1 : 0);
    await page.screenshot({ path: info.outputPath(`room-${String(room).padStart(2, '0')}-${screen}.png`) });
  });
  expect(rooms.size).toBe(15);
  // The letter was read on its own paper, never in a window over the museum.
  expect(letters).toBeGreaterThan(0);
  // The gift is asked for in both of the last rooms (the browser has it by then).
  const rooms3d = models.filter((m) => /^\d\d[.-]/.test(m));
  expect([rooms3d.length, new Set(rooms3d).size]).toEqual([14, 14]);
  await expect(page.locator('[data-museum-count]')).toHaveAttribute('data-museum-count', '14');
  await expect(page.getByRole('dialog').locator('a[download]')).toHaveCount(6);
  await page.getByRole('dialog').screenshot({ path: info.outputPath('keepsakes.png') });
  // The stamps are kept on this device.
  await page.reload();
  await expect(page.locator('[data-museum-count]')).toHaveAttribute('data-museum-count', '14');
  // So is the photograph, never the answer to the customer's question (it goes to their receipt).
  await expect(page.locator('[data-museum-count]')).toBeEnabled({ timeout: 60_000 });
  await page.locator('[data-museum-count]').click();
  await page.getByRole('button', { name: 'Open your keepsakes' }).click();
  await expect(page.getByRole('dialog').locator('a[download]')).toHaveCount(6);
  expect(await page.evaluate(() => Object.values(localStorage).join())).not.toContain('Friday');
  expect(errors).toEqual([]);
});

/** Owner, 2027-01-02: the same museum for two friends, their own choices in every room, on a phone held sideways. */
test('two friends walk the fourteen rooms, fill their meter and keep a picture each', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(400_000);
  const token = draft();
  await fill(page, token, {
    'wording:mode': 'friends', 'field:person_1_name': 'عبدالرحمن', 'field:person_2_name': 'Maximilian', 'wording:letter': 'My friend,\n\nThank you for always being there.', 'wording:dreamJourney': 'A road trip to the sea',
    'wording:personA': 'man', 'wording:personB': 'man', 'wording:hairManB': 'curly', 'wording:shake': 'orbit', 'wording:pose': 'heroes', 'wording:giant': 'capybara', 'wording:shape': 'infinity', 'wording:dance': 'freestyle', 'wording:title': 'crime',
  });
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/p/${token}`);
  await expect(page.locator('[data-museum-ticket]')).toContainText('Maximilian');
  const rooms = await walk(page, async (room, screen) => {
    await noOverflow(page);
    await page.screenshot({ path: info.outputPath(`room-${String(room).padStart(2, '0')}-${screen}.png`) });
  });
  expect(rooms.size).toBe(15);
  // A couple's six keepsakes, and a matching picture for each of the two.
  const keepsakes = page.getByRole('dialog');
  await expect(keepsakes).toContainText('Partners in crime');
  await expect(keepsakes.locator('a[download]')).toHaveCount(8);
  await keepsakes.screenshot({ path: info.outputPath('keepsakes.png') });
  expect(errors).toEqual([]);
});

test('the letter is read page by page on its paper, and they walk from its room into the next without a cut', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(420_000);
  const token = draft();
  const lines = Array.from({ length: 14 }, (_, i) => `Day ${i + 1}: I would choose you again, and the lemon tree, and the rain that kept us in.`);
  await fill(page, token, { 'field:person_1_name': 'Aram', 'field:person_2_name': 'Noor', 'wording:letter': lines.join('\n\n'), 'wording:dreamHome': 'A house with a lemon tree' });
  const errors = watchErrors(page);
  // Small: every step is drawn by the computer itself here.
  await page.setViewportSize({ width: 560, height: 315 });
  await page.addInitScript((key) => localStorage.setItem(key, JSON.stringify({ count: 7, gift: 'bear' })), `mft:/p/${token}`);
  await page.goto(`/p/${token}`);
  const panel = page.locator('[data-museum-room]');
  const press = async (name: string) => {
    const button = panel.getByRole('button', { name });
    await expect(button).toBeAttached({ timeout: 90_000 });
    await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 90_000 });
    await button.focus();
    await button.click();
  };
  await press('Carry on from room 8');
  // Led to the desk by the first press; there a card waits with the button.
  const glass = panel.getByRole('button', { name: 'Lift the glass' });
  await press('Lift the glass');
  await expect(async () => {
    // (A slow computer draws a picture a second: a tap needs a few of them to land.)
    if (await glass.count()) await glass.click({ timeout: 20_000 });
    await expect(panel.getByRole('button', { name: 'Break the seal' })).toBeAttached({ timeout: 15_000 });
  }).toPass({ timeout: 120_000 });
  await press('Break the seal');
  await press('Next page');
  await expect(panel.getByRole('button', { name: 'Previous page' })).toBeAttached({ timeout: 90_000 });
  await expect(panel).toContainText('Day 14');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('second-page.png') });
  await press('Fold the letter');
  await press('Collect the stamp');
  // Which rooms are drawn, and whether the picture was ever taken away.
  await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 90_000 });
  await page.evaluate(() => {
    const seen = new Set<string>();
    (window as unknown as { roaming: Set<string> }).roaming = seen;
    const scene = document.querySelector('[data-museum-roaming]')!;
    new MutationObserver(() => seen.add(scene.getAttribute('data-museum-roaming')!)).observe(scene, { attributes: true });
  });
  // To the lift, up in it, and through its doors.
  await press('Walk on');
  await press('Ride the lift');
  await expect(panel).toHaveAttribute('data-museum-room', '9', { timeout: 120_000 });
  expect(await page.evaluate(() => [...(window as unknown as { roaming: Set<string> }).roaming])).not.toContain('false');
  await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 90_000 });
  await page.screenshot({ path: info.outputPath('next-room.png') });
  expect(errors).toEqual([]);
});

test('closed in the middle of a room, the visit goes on from that room', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(180_000);
  const token = draft();
  await fill(page, token, { 'field:person_1_name': 'Aram', 'field:person_2_name': 'Noor', 'wording:letter': 'My love' });
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  const panel = page.locator('[data-museum-room]');
  const idle = () => expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 60_000 });
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem(`mft:${location.pathname}`) ?? 'null') as { count: number; room: number } | null);
  await page.goto(`/p/${token}`);
  await idle();
  await expect(page.getByRole('button', { name: 'Start from the first room' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Yes, let’s go' }).click();
  await expect(panel).toHaveAttribute('data-museum-room', '1', { timeout: 60_000 });
  // The first room, before its stamp.
  await expect.poll(kept).toMatchObject({ count: 0, room: 1 });
  await page.evaluate(() => localStorage.setItem(`mft:${location.pathname}`, JSON.stringify({ count: 4, gift: 'bear', room: 5 })));
  await page.reload();
  await idle();
  await expect(panel).toContainText('Welcome back');
  await expect(page.getByRole('button', { name: 'No', exact: true })).toBeHidden();
  const on = page.getByRole('button', { name: 'Carry on from room 5' });
  for (const [name, width, height] of [['sideways', 844, 390], ['upright', 390, 844], ['desktop', 1280, 720]] as const) {
    await page.setViewportSize({ width, height });
    await expect(on, name).toBeInViewport({ ratio: 1 });
    await noOverflow(page);
    await page.screenshot({ path: info.outputPath(`back-${name}.png`) });
  }
  await on.click();
  await expect(panel).toHaveAttribute('data-museum-room', '5', { timeout: 60_000 });
  await idle();
  await page.reload();
  await idle();
  await expect(on).toBeVisible();
  // Or from the beginning; the stamps stay.
  await page.getByRole('button', { name: 'Start from the first room' }).click();
  await expect(panel).toHaveAttribute('data-museum-room', '1', { timeout: 60_000 });
  await expect(page.locator('[data-museum-count]')).toHaveAttribute('data-museum-count', '4');
  await expect.poll(kept).toMatchObject({ count: 4, room: 1 });
  expect(errors).toEqual([]);
});

test('on a phone the museum is walked sideways: held upright, it asks to turn the phone', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(150_000);
  const token = draft();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await fill(page, token, { 'field:person_1_name': 'Aram', 'field:person_2_name': 'Noor', 'wording:letter': 'My love' });
  const errors = watchErrors(page);
  await page.goto(`/p/${token}`);
  // The ticket is read either way; the museum asks for the turn.
  await expect(page.locator('[data-museum-turn]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Yes, let’s go' }).click();
  await expect(page.locator('[data-museum-turn]')).toContainText('Turn your phone sideways');
  await page.screenshot({ path: info.outputPath('upright.png') });
  // Entering asked for the full screen, to be locked sideways where the browser allows it.
  expect(await page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await page.evaluate(() => document.exitFullscreen());
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator('[data-museum-turn]')).toHaveCount(0);
  const panel = page.locator('[data-museum-room]');
  await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 60_000 });
  await expect(panel).toHaveAttribute('data-museum-room', '1', { timeout: 60_000 });
  // The joystick is on the screen, not under its edge.
  await expect(page.locator('[data-pad-side]')).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: info.outputPath('sideways.png') });
  expect(errors).toEqual([]);
  await context.close();
});

/** A phone without 3D, in Sorani: the museum in pictures. */
async function flatPhone(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    } as typeof original;
  });
  return page;
}
test('without 3D the museum is walked in pictures, right to left on a phone', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(150_000);
  const token = draft();
  const page = await flatPhone(browser);
  await fill(page, token, { language: 'ckb', 'field:person_1_name': 'ئارام', 'field:person_2_name': 'نور', 'wording:letter': 'خۆشەویستەکەم', 'wording:dreamJourney': 'گەشتێک بۆ دەریا', 'wording:gift': 'flowers', 'wording:question': 'هەینی نانی ئێوارە؟' });
  const { receiptToken, path } = script<{ receiptToken: string; path: string }>('pay-draft', { PREVIEW_TOKEN: token });
  const errors = watchErrors(page);
  // The first answer doesn't get through: the guest is asked again, and may carry on.
  let lost = 0;
  await page.route(`**${path}`, (route) => (route.request().method() === 'POST' && !lost++ ? route.abort() : route.fallback()));
  await page.goto(path);
  const rooms = await walk(page, async (room, screen) => {
    await noOverflow(page);
    await page.screenshot({ path: info.outputPath(`flat-${String(room).padStart(2, '0')}-${screen}.png`) });
  });
  expect(rooms.size).toBe(15);
  expect(lost).toBe(2);
  expect(errors.filter((e) => !e.includes('ERR_FAILED'))).toEqual([]);
  // The customer reads the answer on their receipt, once.
  await page.goto(`/r/${receiptToken}`);
  const answers = page.locator('#answers');
  await expect(answers).toContainText('هەینی نانی ئێوارە؟');
  await expect(answers.locator('[data-guest-answer]')).toHaveCount(1);
  await expect(answers.locator('[data-guest-answer="YES"]')).toContainText('بەڵێ');
  await noOverflow(page);
  await answers.screenshot({ path: info.outputPath('receipt-answers.png') });
  await page.context().close();
});

/** The museum's doors, open for the customer's own draft. */
async function atTheDoors(page: Page) {
  const token = draft();
  await fill(page, token, { 'field:person_1_name': 'Aram', 'field:person_2_name': 'Noor', 'wording:line': 'Will you come to the museum with me?', 'wording:date': '2027-02-14' });
  const errors = watchErrors(page);
  await page.goto(`/p/${token}`);
  const panel = page.locator('[data-museum-room]');
  await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 60_000 });
  const yes = page.getByRole('button', { name: 'Yes, let’s go' });
  return { errors, panel, yes };
}

test('at the doors the whole ticket is in view on every screen', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(120_000);
  const { errors, yes } = await atTheDoors(page);
  // The whole ticket on every screen, a phone held either way too: nothing to scroll for the answers.
  for (const [name, width, height] of [['desktop', 1280, 720], ['sideways', 844, 390], ['upright', 390, 844], ['small', 360, 640]] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath(`doors-${name}.png`) });
    for (const button of [yes, page.getByRole('button', { name: 'Maybe later' })]) await expect(button, name).toBeInViewport({ ratio: 1 });
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('at the doors «No» runs away, whoever asks pleads, and «Yes» tears the ticket', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  // Twelve flights, then into the museum in 3D: about two minutes on CI's slowest machines.
  test.setTimeout(180_000);
  const { errors, panel, yes } = await atTheDoors(page);
  const words = ['No', 'Wait…', 'Seriously?', 'Catch me!', 'Duck!', 'Please?', 'Oh, come on!', 'Not again!', 'I need you!', 'My hair!', 'Over here!', 'One date?', 'I give up…'];
  await page.setViewportSize({ width: 844, height: 390 });
  let last = '';
  for (let i = 0; i < 12; i++) {
    // It is tapped where it is now, also far from the ticket.
    await page.getByRole('button', { name: words[i]!, exact: true }).click();
    const button = page.getByRole('button', { name: words[i + 1]!, exact: true });
    await button.evaluate((b) => Promise.all(b.getAnimations().map((a) => a.finished)));
    await expect(button, words[i + 1]).toBeInViewport({ ratio: 1 });
    const box = (await button.boundingBox())!;
    const y = (await yes.boundingBox())!;
    // Never over the «Yes».
    expect(box.x + box.width <= y.x || box.x >= y.x + y.width || box.y + box.height <= y.y || box.y >= y.y + y.height, words[i + 1]).toBe(true);
    // Somewhere else each time.
    const place = `${Math.round(box.x)},${Math.round(box.y)}`;
    expect(place).not.toBe(last);
    last = place;
    if (i % 3 === 2) await page.screenshot({ path: info.outputPath(`no-${i + 1}.png`) });
  }
  await page.getByRole('button', { name: 'Maybe later' }).click();
  await expect(yes).toBeHidden();
  await expect(panel).toContainText('Your ticket will be here');
  await page.getByRole('button', { name: 'Open my ticket' }).click();
  await yes.click();
  await expect(page.locator('[data-museum-ticket]')).toHaveAttribute('data-museum-ticket', 'torn');
  await page.waitForTimeout(450);
  await page.screenshot({ path: info.outputPath('yes.png') });
  await expect(panel).toHaveAttribute('data-museum-room', '1', { timeout: 30_000 });
  await expect(panel).toHaveAttribute('data-museum-busy', 'false', { timeout: 60_000 });
  await page.screenshot({ path: info.outputPath('inside.png') });
  expect(errors).toEqual([]);
});
