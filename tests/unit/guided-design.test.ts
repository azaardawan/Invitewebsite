import { describe, expect, it } from 'vitest';
import { cleanLongText } from '@/lib/long-text';
import { manifestSchema, missingWording, wordingStart, type WordingLine } from '@/theme-sdk/manifest';
import museum from '../../themes/museum-for-two/v6/manifest';
import { COPY, dateWords } from '../../themes/museum-for-two/v6/copy';
import { GUIDE_COPY } from '../../themes/museum-for-two/v6/guide-copy';
import { SCARVES, SKINS, plinthRows } from '../../themes/museum-for-two/v6/engine/data';
import { museumOf } from '../../themes/museum-for-two/v6/museum';

const line = (key: string): WordingLine => museum.wording!.find((w) => w.key === key)!;

describe('guided designs (manifest `guide`)', () => {
  it('Museum for Two is a well-formed manifest; long and empty lines need `guide`', () => {
    expect(manifestSchema.safeParse(museum).success).toBe(true);
    expect(manifestSchema.safeParse({ ...museum, guide: undefined }).success).toBe(false);
    expect(manifestSchema.safeParse({ ...museum, editor: undefined }).success).toBe(false);
  });

  it('a line the customer must write starts empty; the others say the design’s words', () => {
    expect(wordingStart(line('letter'), 'en')).toBe('');
    expect(wordingStart(line('question'), 'ar')).toBe('');
    expect(wordingStart(line('plinth'), 'en')).toMatch(/\w/);
  });

  it('the letter and one dream are needed, not every dream', () => {
    expect(missingWording(museum.wording!, null)).toEqual(['letter', 'dreamHome', 'dreamJourney', 'dreamCompanion']);
    expect(missingWording(museum.wording!, { letter: 'x', dreamJourney: 'The sea' })).toEqual([]);
    expect(missingWording(museum.wording!, { letter: '  ', dreamHome: 'x' })).toEqual(['letter']);
  });

  it('a letter keeps its lines', () => {
    expect(cleanLongText('  My love,\r\n\r\n\r\n\r\nThank you\u0000.  \nYours\t ')).toBe('My love,\n\nThank you.\nYours');
  });

  it('the names have a line of their own above the statue’s words, and an order without them looks as before', () => {
    expect(plinthRows({ plinthNames: '', plinth: 'The two of us' })).toEqual(['The two of us']);
    expect(plinthRows({ plinthNames: '', plinth: 'Statue of my soul’s princess' })).toEqual(['Statue of my', 'soul’s princess']);
    expect(plinthRows({ plinthNames: 'آرام ونور', plinth: 'Statue of my soul’s princess' })).toEqual(['آرام ونور', 'Statue of my soul’s princess']);
    expect(plinthRows({ plinthNames: 'Aram & Noor', plinth: 'The princess of my soul and of all my days' })).toHaveLength(3);
    expect(museumOf((k) => wordingStart(line(k), 'en'), { you: 'A', guest: 'B' }, '', 'ltr').plinthNames).toBe('');
  });

  it('a date that is not a date is left out', () => {
    expect(dateWords('2024-02-14', 'en', String)).toBe('14 February 2024');
    expect(dateWords('some words', 'en', String)).toBe('');
    expect(dateWords(undefined, 'ar', String)).toBe('');
  });

  it('the characters look as each person chose, whichever of the two is the customer', () => {
    const looks = (chosen: Record<string, string>) => museumOf((k) => chosen[k] ?? wordingStart(line(k), 'en'), { you: 'A', guest: 'B' }, '', 'ltr').looks;
    expect(looks({})).toEqual({ man: 'swept', woman: 'wavy', beard: 'full', scarf: SCARVES.rose, skin: { man: null, woman: null }, tone: { man: null, woman: null }, glasses: { man: false, woman: false } });
    expect(looks({ hairManA: 'fade', beardA: 'none', skinA: 'brown', hairWomanB: 'scarf', scarfB: 'navy' })).toMatchObject({ man: 'fade', woman: 'scarf', beard: 'none', scarf: SCARVES.navy, skin: { man: SKINS.brown[1], woman: null } });
    expect(looks({ personA: 'woman', personB: 'man', hairWomanA: 'bun', skinA: 'fair', hairManB: 'buzz', beardB: 'short' })).toMatchObject({ man: 'buzz', woman: 'bun', beard: 'short', skin: { man: null, woman: SKINS.fair[1] } });
    expect(looks({ hairManA: 'toString', skinA: 'nothing' })).toMatchObject({ man: 'swept', skin: { man: null } });
  });

  it('the visit and the form are written in full in the four languages', () => {
    const shape = (v: unknown): unknown => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v === 'string' ? (v ? '' : 'empty') + (v.match(/\{\w+\}/g) ?? []).sort().join() : typeof v);
    for (const all of [COPY, GUIDE_COPY] as Record<string, unknown>[]) for (const l of ['ar', 'ckb', 'bdn']) expect(shape(all[l]), l).toEqual(shape(all.en));
  });
});
