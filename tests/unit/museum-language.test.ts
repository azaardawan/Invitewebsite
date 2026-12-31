import { describe, expect, it } from 'vitest';
import { inTongue, TONGUES } from '../../themes/museum-for-two/v6/language';
import { JOKES, LETTER, TEXTS } from '../../themes/museum-for-two/v6/texts';
import { localeMeta, locales } from '@/i18n/config';

describe('the museum in the visitor’s language (owner, 2026-12-31)', () => {
  it('our own lines are said in it, from any language to any other', () => {
    for (const line of [...TEXTS.map((t) => t.text), ...JOKES, LETTER]) for (const a of locales) for (const b of locales) expect(inTongue(line[a], a, b)).toBe(line[b]);
  });
  it('what the customer wrote stays as they wrote it', () => {
    expect(inTongue('أحبك يا نور', 'ar', 'en')).toBe('أحبك يا نور');
    expect(inTongue('', 'ar', 'en')).toBe('');
  });
  it('the four languages are the website’s, by their own names', () => {
    for (const l of locales) expect(TONGUES[l]).toEqual({ name: localeMeta[l].autonym, dir: localeMeta[l].dir, lang: localeMeta[l].htmlLang });
  });
});
