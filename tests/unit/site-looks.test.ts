import { describe, expect, it } from 'vitest';
import { activeLook, baghdadDay, effectPieces, lookCss, lookDesign, lookState, onItsDates, onlyChangedColors } from '@/lib/site-looks';
import { fontFormat } from '@/server/media/process';
import { mediaServedHere } from '@/server/storage/served-here';
import { isValidStorageKey } from '@/server/storage';

const look = (id: string, from: string | null, to: string | null) => ({ id, startsAt: from ? baghdadDay(from) : null, endsAt: to ? baghdadDay(to, true) : null });
const at = (iso: string) => new Date(iso);

describe('which website look the customer pages wear', () => {
  const winter = look('winter', '2026-12-01', '2027-01-31');
  const newYear = look('ny', '2026-12-28', '2027-01-02');
  const manual = look('manual', null, null);
  const all = [winter, newYear, manual];

  it('follows the dates (auto), the shorter season inside a longer one first', () => {
    expect(activeLook(all, 'auto', at('2026-11-30T12:00:00Z'))).toBeNull();
    expect(activeLook(all, 'auto', at('2026-12-15T12:00:00Z'))?.id).toBe('winter');
    expect(activeLook(all, 'auto', at('2026-12-30T12:00:00Z'))?.id).toBe('ny');
    expect(activeLook(all, 'auto', at('2027-01-10T12:00:00Z'))?.id).toBe('winter');
  });

  it('uses Baghdad days: on from midnight there, until the end of the last day', () => {
    // 2026-11-30 21:00 UTC = 2026-12-01 00:00 Baghdad
    expect(onItsDates(winter, at('2026-11-30T20:59:00Z'))).toBe(false);
    expect(onItsDates(winter, at('2026-11-30T21:00:00Z'))).toBe(true);
    expect(onItsDates(winter, at('2027-01-31T20:59:00Z'))).toBe(true);
    expect(onItsDates(winter, at('2027-01-31T21:00:00Z'))).toBe(false);
  });

  it('a look without dates never shows by itself; switched on, any look shows whatever the dates', () => {
    expect(onItsDates(manual, at('2026-12-15T12:00:00Z'))).toBe(false);
    expect(activeLook(all, 'manual', at('2026-12-15T12:00:00Z'))?.id).toBe('manual');
    expect(activeLook(all, 'default', at('2026-12-15T12:00:00Z'))).toBeNull();
    expect(activeLook(all, 'deleted-id', at('2026-12-15T12:00:00Z'))).toBeNull();
  });

  it("names each look's state for Admin", () => {
    const now = at('2026-12-15T12:00:00Z');
    expect(lookState(winter, winter, now)).toBe('live');
    expect(lookState(newYear, winter, now)).toBe('scheduled');
    expect(lookState(look('old', '2025-12-01', '2025-12-31'), null, now)).toBe('ended');
    expect(lookState(manual, winter, now)).toBe('manual');
  });
});

describe("a look's design", () => {
  it('keeps only the colours that differ from the normal look', () => {
    expect(onlyChangedColors({ accent: '#6E1F33', canvas: '#ffffff' })).toEqual({ canvas: '#ffffff' });
  });

  it('accepts only real colours, asset ids and known effects', () => {
    expect(lookDesign.safeParse({ colors: { accent: 'red' } }).success).toBe(false);
    expect(lookDesign.safeParse({ colors: { accent: '#123456;}body{' } }).success).toBe(false);
    expect(lookDesign.safeParse({ colors: { evil: '#123456' } }).success).toBe(false);
    expect(lookDesign.safeParse({ art: { logo: '../x' } }).success).toBe(false);
    expect(lookDesign.safeParse({ effect: { kind: 'fireworks', amount: 'some', phones: false } }).success).toBe(false);
    expect(lookDesign.safeParse({ effect: { kind: 'snow', amount: 'many', phones: true }, colors: { accent: '#AABBCC' } }).data?.colors?.accent).toBe('#aabbcc');
  });

  it('writes the CSS: colour and font tokens, the uploaded font, the background', () => {
    const font = '11111111-1111-4111-8111-111111111111';
    const bg = '22222222-2222-4222-8222-222222222222';
    const css = lookCss(
      { colors: { accent: '#123456' }, fonts: { heading: { asset: font }, body: { builtin: 'noto' } }, art: { background: bg, backgroundMode: 'cover', backgroundOpacity: 40 } },
      { [font]: '/media/fonts/a.woff2', [bg]: 'https://cdn.example/images/b.webp' },
    );
    expect(css).toContain("@font-face{font-family:'bahja-look-heading';src:url(\"/media/fonts/a.woff2\") format('woff2')");
    expect(css).toContain('--color-accent:#123456');
    expect(css).toContain("--font-display:'bahja-look-heading'");
    expect(css).toContain("--font-sans:'Noto Sans Arabic Variable'");
    expect(css).toContain('background-image:url("https://cdn.example/images/b.webp")');
    expect(css).toContain('background-size:cover');
    expect(css).toContain('opacity:0.4');
    expect(lookCss({}, {})).toBe('');
  });

  it("draws the effect's pieces the same way every time", () => {
    expect(effectPieces(10)).toEqual(effectPieces(10));
    for (const p of effectPieces(44)) {
      expect(p.left).toBeGreaterThanOrEqual(0);
      expect(p.left).toBeLessThanOrEqual(100);
      expect(p.delay).toBeLessThanOrEqual(0);
    }
  });
});

describe("the owner's fonts", () => {
  it('recognises font files by their first bytes, never their name', () => {
    const pad = (head: Buffer) => Buffer.concat([head, Buffer.alloc(40)]);
    expect(fontFormat(pad(Buffer.from('wOF2')))?.ext).toBe('woff2');
    expect(fontFormat(pad(Buffer.from('wOFF')))?.ext).toBe('woff');
    expect(fontFormat(pad(Buffer.from('OTTO')))?.ext).toBe('otf');
    expect(fontFormat(pad(Buffer.from([0, 1, 0, 0])))?.ext).toBe('ttf');
    expect(fontFormat(pad(Buffer.from('<svg')))).toBeNull();
    expect(fontFormat(Buffer.concat([Buffer.from('wOF2'), Buffer.alloc(6 * 1024 * 1024)]))).toBeNull();
  });

  it('are stored under fonts/ and always served by the site itself', () => {
    const key = 'fonts/11111111-1111-4111-8111-111111111111.woff2';
    expect(isValidStorageKey(key)).toBe(true);
    expect(mediaServedHere(key, 's3')).toBe('font/woff2');
    expect(mediaServedHere(key, 'local')).toBe('font/woff2');
    expect(mediaServedHere('images/11111111-1111-4111-8111-111111111111.woff2', 's3')).toBeNull();
  });
});
