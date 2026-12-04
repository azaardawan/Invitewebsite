import 'server-only';
import { TEST_WORDS, textOfLength } from '@/catalog/test-orders';
import type { Locale } from '@/i18n/config';
import { NAME_KEYS, nameLimits } from './asset-edits';

/**
 * The names the editor shows in its long-names state (owner, 2026-12-04): each at the most the design takes, so the
 * owner arranges for the most crowded case (whole words, as a customer would write them).
 */
export async function longSampleNames(codeRef: string, locale: Locale): Promise<Record<string, string>> {
  const limits = await nameLimits(codeRef);
  const words = TEST_WORDS[locale].names;
  return Object.fromEntries(NAME_KEYS.map((k, i) => [k, textOfLength([...words.slice(i * 3), ...words], limits[k]!)]));
}
