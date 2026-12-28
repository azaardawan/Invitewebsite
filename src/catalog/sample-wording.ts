/**
 * What a design's sample shows in place of its own first choice, per design (the customer's form keeps its first choice).
 * Museum for Two (owner, 2026-12-28): the characters in the sample wear the sweater and the evening dress, not the
 * Kurdish clothes. A choice a version of the design doesn't have is left out.
 */
import type { WordingLine } from '@/theme-sdk/manifest';

const CLASSIC = { wearA: 'classic', wearB: 'classic' };
const SAMPLE_WORDING: Record<string, Record<string, string>> = { 'museum-for-two': CLASSIC, 'christmas-museum': CLASSIC };

export function sampleWording(themeKey: string, lines: readonly WordingLine[]): Record<string, string> {
  return Object.fromEntries(Object.entries(SAMPLE_WORDING[themeKey] ?? {}).filter(([key, value]) => lines.some((l) => l.key === key && l.options?.includes(value))));
}
