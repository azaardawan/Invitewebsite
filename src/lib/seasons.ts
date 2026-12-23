/**
 * Seasonal editions of the home page (owner, 2026-12-23, the designer's «Bahja · New Year 2027»): a layer of decoration
 * over the page (the year over the title, fireworks, the stars' fringe, the watch in the wax seal, the closing greeting),
 * separate from Website looks (which change colours, fonts and pictures). Admin → Website looks → Seasonal edition:
 * `auto` shows a season while Baghdad's dates cover today, `classic` never, a season's key always.
 */
export const SEASONS = [{ key: 'new-year', year: 2027, from: '2026-12-15T00:00:00+03:00', to: '2027-01-08T00:00:00+03:00' }] as const;

export type SeasonKey = (typeof SEASONS)[number]['key'];
export type SeasonChoice = 'auto' | 'classic' | SeasonKey;
export const SEASON_CHOICES: readonly SeasonChoice[] = ['auto', 'classic', ...SEASONS.map((s) => s.key)];

export const isSeasonChoice = (v: unknown): v is SeasonChoice => typeof v === 'string' && (SEASON_CHOICES as readonly string[]).includes(v);

/** The season shown for a choice at a moment (null = the classic page). */
export function activeSeason(choice: SeasonChoice, now: Date): (typeof SEASONS)[number] | null {
  if (choice === 'classic') return null;
  if (choice !== 'auto') return SEASONS.find((s) => s.key === choice) ?? null;
  const t = now.getTime();
  return SEASONS.find((s) => Date.parse(s.from) <= t && t < Date.parse(s.to)) ?? null;
}
