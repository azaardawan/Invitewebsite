import { describe, expect, it } from 'vitest';
import { skyLines } from '../../themes/museum-for-two/v1/engine/data';
import { SWAN, WIRE } from '../../themes/museum-for-two/v1/engine/sky';
import { inRoom, MOMENTS } from '../../themes/museum-for-two/v1/engine/swans';
import { WORDING } from '../../themes/museum-for-two/v1/texts';

describe('Museum for Two: the sky and the garden’s words', () => {
  const names = { you: 'Aram', guest: 'Noor' };
  it('says the date, or their initials, and then the dedication', () => {
    expect(skyLines({ ...names, date: '14 February 2027', sky: 'Wherever we go' })).toEqual(['14 February 2027', 'Wherever we go']);
    expect(skyLines({ ...names, date: '', sky: '' })).toEqual(['A + N', '']);
  });
  it('the dedication and the garden’s message may be left empty, and are as long as the owner allows', () => {
    const line = (key: string) => WORDING.find((l) => l.key === key)!;
    expect([line('sky').empty, line('sky').maxLength]).toEqual(['optional', 64]);
    expect([line('garden').empty, line('garden').maxLength]).toEqual(['optional', 66]);
    for (const key of ['sky', 'garden'])
      for (const text of [line(key).ar, ...Object.values(line(key).versions ?? {})]) expect(text!.length, text).toBeLessThanOrEqual(line(key).maxLength!);
  });
  it('every star of a swan is on the wire, and all of it is drawn before the words', () => {
    expect(new Set(WIRE.flat()).size).toBe(SWAN.length);
    expect(MOMENTS.trace + (WIRE.length - 1) * MOMENTS.step + MOMENTS.drawn).toBeLessThanOrEqual(MOMENTS.all);
    // Under the dome (6.03 m round 1.43 m up).
    for (const [x, y] of SWAN) expect(inRoom(x, y).sub({ x: 0, y: 1.43, z: 0 }).length()).toBeLessThan(6);
  });
});
