/**
 * Which picture sits under the dress code (owner's design: guests in black tie, or couples in Kurdish or Iraqi
 * traditional dress). Read from the customer's dress-code line in any language, so their own words work too.
 */
export type Attire = 'formal' | 'kurdish' | 'iraqi';

export function attireOf(line: string | undefined): Attire {
  const s = (line ?? '').toLowerCase();
  if (/كرد|کورد|kurd/.test(s)) return 'kurdish';
  if (/عراق|عێراق|عیراق|iraq/.test(s)) return 'iraqi';
  return 'formal';
}
