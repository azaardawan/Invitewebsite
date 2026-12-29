import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL } from './helpers';

// Phones show the computer arrangement of an invitation until the owner arranges it for phones (owner, 2026-12-29): its
// moves, frames and text areas are shares of a computer window's width, so as shares of a phone's they shrank every text
// to a fifth (#11 Royal Olive Crest, Burgundy Lace). The owner's real arrangement of #11 v6 (saved on a computer): on a
// phone, texts keep their letters' size; the crest's initials are still fitted into the owner's frame.
test('a phone shows the computer arrangement without shrinking the texts', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(300_000);
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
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
    const sizes = async (width: number) => {
      const page = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
      await page.goto(path, { waitUntil: 'load' });
      await expect(page.locator('[data-asset-moved]').first()).toBeAttached({ timeout: 20_000 });
      await page.waitForTimeout(1500);
      const out = await page.evaluate(() => {
        type Z = HTMLElement & { currentCSSZoom?: number };
        const rows: Record<string, number> = {};
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-asset-surface="invitation"] *'))) {
          const t = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join(' ').trim();
          if (t.length > 1 && el.offsetWidth) rows[t.slice(0, 30)] = (el as Z).currentCSSZoom ?? 1;
        }
        const initials = document.querySelector<HTMLElement>('[data-asset-surface="invitation"] [class*="heroInitials"]');
        return { rows, initials: initials ? ((initials as Z).currentCSSZoom ?? 1) : null };
      });
      await page.context().close();
      return out;
    };
    const phone = await sizes(390);
    const computer = await sizes(1280);
    const small = Object.entries(phone.rows).filter(([, z]) => z < 0.6);
    expect(small, 'texts shrunk on a phone').toEqual([]);
    expect(Object.keys(phone.rows).length).toBeGreaterThan(15);
    // The crest's initials: fitted into the owner's frame on both, at about the same size.
    expect(computer.initials).toBeLessThan(0.95);
    expect(phone.initials).toBeLessThan(0.95);
    expect(Math.abs(phone.initials! - computer.initials!)).toBeLessThan(0.15);
  } finally {
    await sql`update theme_versions set asset_edits = ${sql.json(row!.edits as postgres.JSONValue)} where id = ${row!.id}`;
    await sql.end();
  }
});
