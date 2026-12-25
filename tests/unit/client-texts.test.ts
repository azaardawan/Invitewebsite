import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pickTexts, SITE_TEXTS, STORE_TEXTS } from '@/i18n/client-texts';

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));

describe('texts sent to the browser on customer pages', () => {
  it('every group a customer component writes with is sent where it is used', () => {
    let uses = 0;
    for (const file of [...files('src/components/storefront'), ...files('src/app/[locale]')]) {
      // The order form and the design preview are wrapped in StoreTexts.
      const sent: readonly string[] = /storefront\/(order|theme)\//.test(file) ? STORE_TEXTS : SITE_TEXTS;
      for (const [, group] of readFileSync(file, 'utf8').matchAll(/useTranslations\(\s*['"]([\w]+)/g)) {
        uses++;
        expect(sent, file).toContain(group);
      }
    }
    expect(uses).toBeGreaterThan(15);
  });

  it('never the Admin or the receipt', () => {
    expect(Object.keys(pickTexts({ admin: { a: 'x' }, receipt: { a: 'x' }, album: { a: 'x' }, store: { a: 'x' } }, STORE_TEXTS))).toEqual(['album', 'store']);
  });
});
