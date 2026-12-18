import { describe, expect, it } from 'vitest';
import { occasionLines, welcomeWords } from '@/catalog/card-styles';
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

describe("The references' fixed words follow the occasion (owner, 2026-12-18)", () => {
  it('blue sprig: «invite you to celebrate their wedding», by occasion', () => {
    expect(occasionLines('invite', 'en', 'wedding', null)).toEqual(['invite you to celebrate', 'their wedding']);
    expect(occasionLines('invite', 'en', 'engagement', null)[1]).toBe('their engagement');
    expect(occasionLines('invite', 'en', 'wedding', occasionEventWords('wedding', 'henna', null, 'en'))).toEqual(['invite you to celebrate', 'their henna night']);
    expect(occasionLines('invite', 'ar', 'wedding', null)).toEqual(['يتشرّفون بدعوتكم لحضور', 'حفل زفافهما']);
  });

  it('«The wedding of», «We invite you to the wedding of», «We invite you to our wedding»', () => {
    expect(occasionLines('of', 'en', 'wedding', null)).toEqual(['The', 'wedding of']);
    expect(occasionLines('of', 'en', 'wedding', occasionEventWords('wedding', 'henna', null, 'en'))).toEqual(['The', 'henna night of']);
    expect(occasionLines('of', 'ar', 'newborn', null)).toEqual(['حفل قدوم']);
    expect(occasionLines('we-invite-of', 'en', 'engagement', null)).toEqual(['We invite you to', 'the engagement of']);
    expect(occasionLines('we-invite-of', 'ar', 'wedding', null)).toEqual(['ندعوكم لحضور', 'حفل زفاف']);
    expect(occasionLines('ours', 'en', 'wedding', null)).toEqual(['We invite you', 'to our wedding']);
    expect(occasionLines('ours', 'ar', 'wedding', null)).toEqual(['ندعوكم', 'لحضور حفل زفافنا']);
    expect(occasionLines('ours', 'en', 'wedding', occasionEventWords('wedding', 'custom', 'Jegr & Rand’s night', 'en'))).toEqual(['We invite you', 'to Jegr & Rand’s night']);
  });

  it('has every language for every occasion and kind', () => {
    for (const k of ['invite', 'of', 'we-invite-of', 'ours'] as const)
      for (const o of ['wedding', 'engagement', 'graduation', 'birthday', 'newborn', 'couples'])
        for (const l of ['ar', 'en', 'ckb', 'bdn'] as const) expect(occasionLines(k, l, o, null).length).toBeGreaterThan(0);
  });
});

describe("the card styles' other fixed lines (owner, 2026-12-18)", () => {
  it('follow the names, the occasion and the QR code', async () => {
    const { cardLines } = await import('@/catalog/card-styles');
    const w = cardLines('en', 'wedding', { couple: true, qr: true });
    expect(w.rsvp).toBe('Kindly RSVP');
    expect(w.joined).toBe('with');
    expect(cardLines('en', 'birthday', { couple: false, qr: true }).joined).toBeNull();
    expect(cardLines('en', 'newborn', { couple: true, qr: true }).rsvp).toBeNull();
    expect(cardLines('ar', 'wedding', { couple: true, qr: false }).confirm).toBeNull();
    expect(cardLines('ckb', 'wedding', { couple: true, qr: true }).confirm).toBe('دووپاتکردنەوەی ئامادەبوون ←');
  });
});
