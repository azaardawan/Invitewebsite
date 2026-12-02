import { describe, expect, it } from 'vitest';
import { artworkName, isNeutral, parseAssetEdits } from '@/lib/asset-edits';

describe('decoration placement (owner, 2026-12-02)', () => {
  it('names a piece by its artwork file, without the build hash', () => {
    expect(artworkName('/_next/static/media/deco-c.8f2a1b3c.webp')).toBe('deco-c');
    expect(artworkName('https://x.test/_next/static/media/bottle.0a1b2c.png?w=10#a')).toBe('bottle');
    expect(artworkName('/art/leaf.svg')).toBe('leaf');
    expect(artworkName('')).toBeNull();
  });

  it('keeps only clean edits, clamped, and drops pieces left where they were', () => {
    const out = parseAssetEdits({
      invitation: { 'deco-c#0': { x: 0.1, y: -0.2, s: 1.5, r: 10 }, 'still#0': { x: 0, y: 0, s: 1, r: 0 }, 'bad key': { x: 1 } },
      'card:front': { 'b#1': { x: 9, y: -9, s: 99, r: 999 } },
      'Bad Surface!': { 'a#0': { x: 0.1 } },
      'card:back': 'nope',
    });
    expect(out).toEqual({
      invitation: { 'deco-c#0': { x: 0.1, y: -0.2, s: 1.5, r: 10 } },
      'card:front': { 'b#1': { x: 1, y: -3, s: 4, r: 180 } },
    });
    expect(parseAssetEdits(null)).toEqual({});
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0 })).toBe(true);
    expect(isNeutral({ x: 0.01, y: 0, s: 1, r: 0 })).toBe(false);
  });
});
