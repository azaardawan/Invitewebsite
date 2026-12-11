import { describe, expect, it } from 'vitest';
import { LONG_SUGGESTED_PARAGRAPHS, SUGGESTED_PARAGRAPHS, suggestedParagraphs } from '@/catalog/suggested-paragraphs';

const LANGS = ['ar', 'en', 'ckb', 'bdn'] as const;

describe('suggested paragraphs', () => {
  it('are a little less than the boxes’ usual 300 letters, and the short ones fit every design at its own size', () => {
    for (const kind of ['general', 'newborn'] as const)
      for (const box of ['invitation', 'card'] as const)
        for (const lang of LANGS) {
          const long = LONG_SUGGESTED_PARAGRAPHS[kind][box][lang];
          expect(long).toHaveLength(kind === 'general' ? 3 : 2);
          expect(SUGGESTED_PARAGRAPHS[kind][box][lang]).toHaveLength(long.length);
          for (const p of long) {
            expect(p.length).toBeGreaterThan(200);
            expect(p.length).toBeLessThanOrEqual(285);
          }
          for (const p of SUGGESTED_PARAGRAPHS[kind][box][lang]) expect(p.length).toBeLessThanOrEqual(116);
        }
  });

  it('gives the long version where it fits, else the same suggestion’s short one', () => {
    expect(suggestedParagraphs('weddings', 'invitation', 'en', 300)).toEqual(LONG_SUGGESTED_PARAGRAPHS.general.invitation.en);
    expect(suggestedParagraphs('newborn', 'card', 'ar', 124)).toEqual(SUGGESTED_PARAGRAPHS.newborn.card.ar);
    expect(suggestedParagraphs('nishan', 'card', 'xx')).toEqual(LONG_SUGGESTED_PARAGRAPHS.general.card.ar);
  });
});
