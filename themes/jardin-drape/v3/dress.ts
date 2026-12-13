/**
 * Which picture sits under the dress code (owner's design: guests in black tie, or couples in Kurdish or Arabic
 * traditional dress). Read from the customer's dress-code line in any language, so their own words work too; «Iraqi»
 * (the option's name before v3) still shows the Arabic picture.
 */
export type Attire = 'formal' | 'kurdish' | 'arabic';

export function attireOf(line: string | undefined): Attire {
  const s = (line ?? '').toLowerCase();
  if (/كرد|کورد|kurd/.test(s)) return 'kurdish';
  if (/عرب|عەرەب|arab|عراق|عێراق|عیراق|iraq/.test(s)) return 'arabic';
  return 'formal';
}
