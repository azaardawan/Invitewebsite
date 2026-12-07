import { describe, expect, it } from 'vitest';
import { TEST_WORDS, testLine, testWishes, textOfLength, textUpTo } from '@/catalog/test-orders';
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
    // Owner, 2026-12-07: «يسرنا أن أن» — never the same word twice in a row, at any cap.
    for (const locale of locales) {
      const words = TEST_WORDS[locale].text.split(' ');
      for (let cap = 1; cap <= 60; cap++) {
        const t = textOfLength(words, cap).split(' ');
        for (let i = 1; i < t.length; i++) expect(t[i]).not.toBe(t[i - 1]);
      }
    }
    expect(textOfLength(TEST_WORDS.ar.text.split(' '), 11)).not.toContain('أن أن');
    expect(textUpTo(['ab', 'cd'], 7)).toBe('ab cd');
  });

  it('writes a design’s «son of» line as a customer would, within its limit', () => {
    expect(testLine('sonOf', 'ar', false, 11)).toBe('المبارك نجل');
    expect(testLine('sonOf', 'ar', true, 11)).toBe('ابنة السيد');
    expect(testLine('sonOf', 'en', false, 12)).toBe('dear son of');
    for (const locale of locales) for (const girl of [false, true]) for (const cap of [4, 8, 11, 30]) expect(testLine('sonOf', locale, girl, cap)!.length).toBeLessThanOrEqual(cap);
    expect(testLine('order', 'ar', false, 30)).toBeNull();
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
