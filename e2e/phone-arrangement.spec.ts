import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test, type Browser } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL } from './helpers';

// One arrangement of the invitation for every screen (owner, 2026-12-29: «they all should follow phones, no difference in
// spacing or text size at all»). The owner's real arrangement of #11 Royal Olive Crest v6: every computer width shows each
// text at the same size and place, and a phone the same page drawn smaller with the design. (Before, moves were shares of
// the window: texts shrank to a fifth on phones, and the crests' initials slid about from 1024 to 1440 to 1920.)
type Row = { t: string; cx: number; fs: number };

async function measure(browser: Browser, path: string, width: number) {
  const ctx = await browser.newContext(width < 768 ? { viewport: { width, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(path, { waitUntil: 'load' });
  await expect(page.locator('[data-asset-moved]').first()).toBeAttached({ timeout: 20_000 });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(() => {
    type Z = HTMLElement & { currentCSSZoom?: number };
    const rows: { t: string; cx: number; fs: number }[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface="invitation"] *'))) {
      const t = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join(' ').trim();
      const r = el.getBoundingClientRect();
      if (t && r.width) rows.push({ t: t.slice(0, 30), cx: r.left + r.width / 2 - innerWidth / 2, fs: parseFloat(getComputedStyle(el).fontSize) * ((el as Z).currentCSSZoom ?? 1) });
    }
    // The crests' initials (their letters, not their boxes): their middle against the page's, where the shields are.
    const initials = Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface="invitation"] [class*="Initials"]')).map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      return r.left + r.width / 2 - innerWidth / 2;
    });
    return { rows, initials };
  });
  await ctx.close();
  return out;
}

test('every screen shows the same arrangement of the invitation', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(300_000);
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  const sold = await sql`select 1 from packages where status = 'ACTIVE' and theme_id = (select id from themes where key = 'royal-olive-crest')`;
  const made = execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/make-test-orders.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL, THEMES: 'royal-olive-crest', VERSION: '6', LEVELS: 'small', LANGS: 'en' },
  })
    .toString()
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l) as { level?: string; path?: string });
  const path = made.find((m) => m.level === 'small')!.path!;
  const [row] = await sql<{ id: string; edits: unknown }[]>`select tv.id, tv.asset_edits as edits from themes t join theme_versions tv on tv.id = t.current_version_id where t.key = 'royal-olive-crest'`;
  const edits = JSON.parse(readFileSync('e2e/fixtures/royal-olive-crest-v6-edits.json', 'utf8'));
  await sql`update theme_versions set asset_edits = ${sql.json(edits)} where id = ${row!.id}`;
  try {
    const [phone, w1024, w1440, w1920] = [await measure(browser, path, 390), await measure(browser, path, 1024), await measure(browser, path, 1440), await measure(browser, path, 1920)];
    expect(w1024.rows.length).toBeGreaterThan(15);
    // Computers: the same size and place, whatever the window.
    for (const other of [w1440, w1920]) {
      expect(other.rows.length).toBe(w1024.rows.length);
      w1024.rows.forEach((r: Row, i) => {
        expect(other.rows[i]!.fs, r.t).toBeCloseTo(r.fs, 0);
        expect(Math.abs(other.rows[i]!.cx - r.cx), r.t).toBeLessThan(2);
      });
    }
    // The crests' initials: in the same place on every computer (the owner set them in the shields' middle).
    expect(w1440.initials.length).toBe(4);
    w1024.initials.forEach((at, i) => expect(Math.abs(at - w1440.initials[i]!)).toBeLessThan(1));
    w1920.initials.forEach((at, i) => expect(Math.abs(at - w1440.initials[i]!)).toBeLessThan(1));
    // A phone: the same page, smaller with the design; no text shrunk on its own.
    // Paired by place on the page (the same words come more than once).
    expect(phone.rows.length).toBe(w1024.rows.length);
    const ratios = phone.rows.map((r, i) => r.fs / w1024.rows[i]!.fs);
    const k = [...ratios].sort((x, y) => x - y)[Math.floor(ratios.length / 2)]!;
    expect(k).toBeGreaterThan(0.6);
    phone.initials.forEach((at, i) => expect(Math.abs(at - w1440.initials[i]! * k)).toBeLessThan(4));
    const shrunk = phone.rows.flatMap((r, i) => (ratios[i]! < k * 0.85 ? [`${r.t} ${ratios[i]!.toFixed(2)}`] : []));
    expect(shrunk, 'texts smaller on a phone than the design').toEqual([]);
  } finally {
    await sql`update theme_versions set asset_edits = ${sql.json(row!.edits as postgres.JSONValue)} where id = ${row!.id}`;
    // The package made for this order goes too: the design's own tests put their packages on sale (royal-olive-crest.spec.ts).
    if (!sold.length) await sql`update packages set status = 'ARCHIVED' where theme_id = (select id from themes where key = 'royal-olive-crest')`;
    await sql.end();
  }
});
