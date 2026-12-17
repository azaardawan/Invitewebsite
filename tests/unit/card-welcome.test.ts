import { describe, expect, it } from 'vitest';
import { welcomeWords } from '@/catalog/card-styles';
import { occasionEventWords } from '@/catalog/occasion-wording';

describe('White roses: the welcome follows the occasion (owner, 2026-12-17)', () => {
  it("names each occasion's own event", () => {
    expect(welcomeWords('en', 'wedding', null)).toEqual(['Welcome', 'to our', 'Wedding']);
    expect(welcomeWords('en', 'engagement', null)[2]).toBe('Engagement');
    expect(welcomeWords('ar', 'newborn', null)[2]).toBe('مولودنا');
    expect(welcomeWords('en', 'graduation', null)[1]).toBe('to my');
  });

  it('falls back to a celebration for occasions without their own (and unknown ones)', () => {
    for (const o of ['couples', 'friends', 'addons', null, 'nonsense']) expect(welcomeWords('en', o, null)[2]).toBe('Celebration');
  });

  it('a wedding held as a henna night, a Nishan section, or in own words names that', () => {
    expect(welcomeWords('en', 'wedding', occasionEventWords('wedding', 'henna', null, 'en'))).toEqual(['Welcome', 'to our', 'Henna night']);
    expect(welcomeWords('ar', 'nishan', occasionEventWords('nishan', null, null, 'ar'))).toEqual(['أهلاً وسهلاً', 'بكم في', 'حفل نيشاننا']);
    expect(welcomeWords('en', 'wedding', occasionEventWords('wedding', 'custom', 'Jegr & Rand’s night', 'en'))).toEqual(['Welcome', 'to', 'Jegr & Rand’s night']);
    expect(welcomeWords('ckb', 'engagement', occasionEventWords('engagement', 'nishani', null, 'ckb'))[2]).toBe('ئاهەنگی نیشانیمان');
  });

  it('has every language for every occasion', () => {
    for (const o of ['wedding', 'engagement', 'graduation', 'birthday', 'newborn', 'couples'])
      for (const l of ['ar', 'en', 'ckb', 'bdn'] as const) expect(welcomeWords(l, o, null).every((w) => w.trim().length > 0)).toBe(true);
  });
});
