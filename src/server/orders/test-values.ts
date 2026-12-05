import 'server-only';
import { sampleValues } from '@/server/invitation/theme-props';
import { INITIALS_MAX, STANDARD_FIELDS } from '@/catalog/fields';
import { SHORT_NAMES, TEST_WORDS, textOfLength, textUpTo, type TestLevel } from '@/catalog/test-orders';
import type { Locale } from '@/i18n/config';
import type { fieldDefs } from './common';

const NAME_KEYS = new Set(['person_1_name', 'person_2_name', 'baby_name', 'mother_name', 'father_name', 'person_1_family', 'person_2_family']);

export type Defs = Awaited<ReturnType<typeof fieldDefs>>;

/**
 * The customer's details at a test order's level (small / medium / max). `max` (every text at the most the design takes)
 * is also the design editor's «Longest texts» view, where each text's area is measured.
 */
export function testValues(level: TestLevel, locale: Locale, fieldKeys: readonly string[], defs: Defs, opts: { seed: number; girl: boolean }): Record<string, string> {
  const words = TEST_WORDS[locale];
  const sentence = words.text.split(' ');
  const sample = sampleValues(locale, 'short', { seed: opts.seed, babyGender: opts.girl ? 'girl' : 'boy' });
  const short = SHORT_NAMES[locale];
  const out: Record<string, string> = {};
  for (const key of fieldKeys) {
    const def = defs.get(key);
    const type = def?.type ?? STANDARD_FIELDS[key as keyof typeof STANDARD_FIELDS]?.type ?? 'text';
    const cap = def?.maxLength ?? (type === 'longtext' ? 500 : 80);
    if (level === 'small' && def?.optional) continue;
    switch (type) {
      case 'text':
      case 'longtext': {
        if (level === 'max') out[key] = textOfLength(NAME_KEYS.has(key) ? words.names : sentence, cap);
        else if (level === 'medium') out[key] = sample[key] && sample[key]!.length <= cap ? sample[key]! : textUpTo(NAME_KEYS.has(key) ? words.names : sentence, Math.min(cap, type === 'longtext' ? 120 : 30));
        else {
          const name =
            key === 'baby_name' ? (opts.girl ? short.girl : short.boy) : key === 'person_2_name' || key === 'mother_name' ? short.woman : key.endsWith('_name') || key.endsWith('_family') ? short.man : null;
          out[key] = (name ?? (key === 'venue_name' ? short.place : words.tiny)).slice(0, cap);
        }
        break;
      }
      case 'initials': {
        const letters = (s: string, n: number) => Array.from(s).slice(0, n).join('');
        const n = level === 'max' ? INITIALS_MAX : 1;
        out[key] = `${letters(words.names[0]!, n)}|${letters(words.names[1]!, n)}`;
        break;
      }
      case 'choice':
        out[key] = key === 'baby_gender' ? (opts.girl ? 'girl' : 'boy') : (STANDARD_FIELDS[key as keyof typeof STANDARD_FIELDS] as { options?: readonly string[] })?.options?.[0] ?? '';
        break;
      case 'phone':
        out[key] = '07701234567';
        break;
      default:
        // Dates, the time and the map link: the sample's (always valid).
        if (sample[key]) out[key] = sample[key]!;
    }
  }
  return out;
}

