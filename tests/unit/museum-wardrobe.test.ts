import { describe, expect, it } from 'vitest';
import { sampleWording } from '@/catalog/sample-wording';
import christmas from '../../themes/christmas-museum/v4/manifest';
import first from '../../themes/museum-for-two/v1/manifest';
import manifest from '../../themes/museum-for-two/v7/manifest';
import { TONES } from '../../themes/museum-for-two/v7/engine/data';
import { museumOf } from '../../themes/museum-for-two/v7/museum';
import { CHOICES } from '../../themes/museum-for-two/v7/texts';

const museum = (words: Record<string, string>) => museumOf((k) => words[k] ?? '', { you: 'Aram', guest: 'Noor' }, '', 'ltr');

describe('what the couple wears in the museum', () => {
  it('starts in the sweater and evening dress (not Kurdish, owner 2026-12-28), their own hair colour and no glasses', () => {
    const m = museum({});
    expect(m.outfits).toEqual({ man: 'classic', woman: 'classic' });
    expect(m.looks.tone).toEqual({ man: null, woman: null });
    expect(m.looks.glasses).toEqual({ man: false, woman: false });
  });

  it('follows each character, whichever of the two is the customer', () => {
    const words = { wearA: 'classic', toneA: 'honey', glassesA: 'yes', wearB: 'kurdish', toneB: 'silver' };
    const m = museum(words);
    expect([m.outfits.man, m.looks.tone.man, m.looks.glasses.man]).toEqual(['classic', TONES.honey[1], true]);
    expect([m.outfits.woman, m.looks.tone.woman, m.looks.glasses.woman]).toEqual(['kurdish', TONES.silver[1], false]);
    const swapped = museum({ ...words, personA: 'woman', personB: 'man' });
    expect([swapped.outfits.woman, swapped.looks.tone.woman, swapped.looks.glasses.woman]).toEqual(['classic', TONES.honey[1], true]);
    expect([swapped.outfits.man, swapped.looks.tone.man]).toEqual(['kurdish', TONES.silver[1]]);
  });

  it('keeps an older draft in the sweater and the evening dress', () => {
    expect(museum({ wearA: 'everyday', wearB: 'formal' }).outfits).toEqual({ man: 'classic', woman: 'classic' });
  });

  it('asks for the clothes and the hair colour of both', () => {
    const keys = CHOICES.map((c) => c.key);
    for (const key of ['wearA', 'wearB', 'toneA', 'toneB']) expect(keys).toContain(key);
  });

  it('the website’s sample wears the sweater and the evening dress; a version without that choice is left as it is', () => {
    const classic = { wearA: 'classic', wearB: 'classic' };
    for (const m of [manifest, christmas]) {
      expect(sampleWording(m.key, m.wording!)).toEqual(classic);
      expect(museum(sampleWording(m.key, m.wording!)).outfits).toEqual({ man: 'classic', woman: 'classic' });
    }
    expect(sampleWording(first.key, first.wording!)).toEqual({});
    expect(sampleWording('rose-garden', manifest.wording!)).toEqual({});
  });
});
