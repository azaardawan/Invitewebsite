import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL } from './helpers';
import { LONG_SUGGESTED_PARAGRAPHS } from '../src/catalog/suggested-paragraphs';

function onSale(): { packageId: string } {
  const out = execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', 'e2e/scripts/royal-olive-crest-on-sale.ts'], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
  }).toString();
  return JSON.parse(out.trim().split('\n').at(-1)!);
}

// «Suggest a paragraph» (owner, 2026-12-11): each press puts the next ready paragraph in the box, replacing what is
// there, and round again; the invitation's paragraph and the card's back message each have their own.
test('the customer fills the paragraph boxes with suggested paragraphs', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once');
  test.setTimeout(120_000);
  const { packageId } = onSale();
  await page.goto(`/themes/royal-olive-crest/order?pkg=${packageId}`);
  const box = page.locator('textarea[name="f.invitation_message"]');
  await box.fill('My own words');
  const suggest = page.locator('[data-suggest="invitation"]');
  const ar = LONG_SUGGESTED_PARAGRAPHS.general.invitation.ar;
  for (const i of [0, 1, 2, 0]) {
    await suggest.click();
    await expect(box).toHaveValue(ar[i]!);
  }
  const card = page.locator('#cb-message');
  if (await card.count()) {
    await page.locator('[data-suggest="card"]').click();
    await expect(card).toHaveValue(LONG_SUGGESTED_PARAGRAPHS.general.card.ar[0]!);
  }
  if (process.env.SUGGEST_SHOTS) {
    await box.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${process.env.SUGGEST_SHOTS}/suggest-invitation.png` });
    if (await card.count()) {
      await card.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${process.env.SUGGEST_SHOTS}/suggest-card.png` });
    }
  }
});
