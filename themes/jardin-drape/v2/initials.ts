import { splitInitials } from '@/theme-sdk';

/**
 * The letters on the scalloped seal ("C&A" in the owner's design): each from the customer's own box (`seal_initials`)
 * or, when it is empty, the first letter of that person's name; joined by the symbol the customer chose
 * (`wording.sealJoin`). A value typed before the field had two boxes is printed as it was typed.
 */
function firstLetter(name: string | undefined): string {
  return (Array.from((name ?? '').trim())[0] ?? '').toLocaleUpperCase();
}

/** `gap`: a space around the symbol, as on the printed cards («C & A»). */
export function sealLetters(fields: Partial<Record<string, string>>, join: string, gap = ''): string {
  const own = splitInitials(fields.seal_initials?.trim());
  if (own.whole) return own.first;
  const first = own.first.trim() || firstLetter(fields.person_1_name);
  const second = own.second.trim() || firstLetter(fields.person_2_name);
  // A text-style heart, not the red emoji phones would draw.
  const symbol = join === '♥' ? '♥︎' : join;
  return first && second ? `${first}${gap}${symbol}${gap}${second}` : first || second;
}
