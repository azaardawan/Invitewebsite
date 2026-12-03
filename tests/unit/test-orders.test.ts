import { describe, expect, it } from 'vitest';
import { TEST_WORDS, testWishes, textOfLength, textUpTo } from '@/catalog/test-orders';
import { locales } from '@/i18n/config';

describe('test orders’ sample texts (owner, 2026-12-03)', () => {
  it('fills a text to its cap with whole words, never past it', () => {
    for (const locale of locales) {
      const words = TEST_WORDS[locale].text.split(' ');
      for (const cap of [12, 30, 40, 80, 300]) {
        const t = textOfLength(words, cap);
        expect(t.length).toBeLessThanOrEqual(cap);
        expect(t.length).toBeGreaterThanOrEqual(cap - 2);
        for (const w of t.split(' ')) expect(words).toContain(w);
      }
    }
    expect(textOfLength(['abcdef'], 3)).toBe('abc');
    expect(textUpTo(['ab', 'cd'], 7)).toBe('ab cd');
  });

  it('gives each level its guests’ messages, within what a guest may write', () => {
    for (const locale of locales) {
      expect(testWishes(locale, 'small')).toHaveLength(2);
      expect(testWishes(locale, 'medium')).toHaveLength(20);
      const max = testWishes(locale, 'max');
      expect(max.length).toBeGreaterThanOrEqual(20);
      expect(Math.max(...max.map((w) => w.message.length))).toBeGreaterThan(450);
      for (const w of max) {
        expect(w.message.length).toBeLessThanOrEqual(500);
        expect(w.name.length).toBeLessThanOrEqual(46);
      }
    }
  });
});
