import { describe, expect, it } from 'vitest';
import { cleanLongText } from '@/lib/long-text';
import { manifestSchema, missingWording, wordingStart, type WordingLine } from '@/theme-sdk/manifest';
import museum from '../../themes/museum-for-two/v1/manifest';
import { COPY, dateWords } from '../../themes/museum-for-two/v1/copy';
import { GUIDE_COPY } from '../../themes/museum-for-two/v1/guide-copy';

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

  it('a date that is not a date is left out', () => {
    expect(dateWords('2024-02-14', 'en', String)).toBe('14 February 2024');
    expect(dateWords('some words', 'en', String)).toBe('');
    expect(dateWords(undefined, 'ar', String)).toBe('');
  });

  it('the visit and the form are written in full in the four languages', () => {
    const shape = (v: unknown): unknown => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v === 'string' ? (v ? '' : 'empty') + (v.match(/\{\w+\}/g) ?? []).sort().join() : typeof v);
    for (const all of [COPY, GUIDE_COPY] as Record<string, unknown>[]) for (const l of ['ar', 'ckb', 'bdn']) expect(shape(all[l]), l).toEqual(shape(all.en));
  });
});
