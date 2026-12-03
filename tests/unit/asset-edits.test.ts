import { describe, expect, it } from 'vitest';
import { artworkName, editsFor, isNeutral, layerEdits, otherSide, ownChanges, parseAssetEdits, styleName } from '@/lib/asset-edits';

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

describe('texts, QR codes and the card’s two sides (owner, 2026-12-03)', () => {
  it('pairs each card side with its other side; the invitation has none', () => {
    expect(otherSide('card:front')).toBe('card:back');
    expect(otherSide('card:back~photos')).toBe('card:front');
    expect(otherSide('shape:heart:back')).toBe('shape:heart:front');
    expect(otherSide('invitation')).toBeNull();
  });

  it('keeps a piece sent to the other side only there, and texts, groups and QR codes by name', () => {
    const out = parseAssetEdits({
      'card:front': {
        'qr:0': { x: 0.1, y: 0.2, s: 1, r: 0, to: 'card:back' },
        't:cardThanks#0': { x: 0, y: 0.05, s: 1, r: 0 },
        'b:names#0': { x: 0, y: 0, s: 0.9, r: 0 },
        'qr:1': { x: 0.1, y: 0, s: 1, r: 0, to: 'shape:leaf:back' },
        'qr:2': { x: 0.1, y: 0, s: 1, r: 0 },
      },
    });
    expect(out['card:front']).toEqual({
      'qr:0': { x: 0.1, y: 0.2, s: 1, r: 0, to: 'card:back' },
      't:cardThanks#0': { x: 0, y: 0.05, s: 1, r: 0 },
      'b:names#0': { x: 0, y: 0, s: 0.9, r: 0 },
      // Not this card's other side: the move is dropped, the shift stays.
      'qr:1': { x: 0.1, y: 0, s: 1, r: 0 },
    });
    // Sent to the other side counts as a change even at the corner.
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, to: 'card:back' })).toBe(false);
  });

  it('arranges the two-QR card on its own, falling back to the one-QR arrangement', () => {
    const all = parseAssetEdits({ 'card:front': { 'qr:0': { x: 0.1, y: 0, s: 1, r: 0 } }, 'card:back~photos': {} });
    expect(all['card:back~photos']).toEqual({});
    expect(editsFor(all, 'card:front', 'photos')).toEqual({ 'qr:0': { x: 0.1, y: 0, s: 1, r: 0 } });
    expect(editsFor(all, 'card:back', 'photos')).toEqual({});
    expect(editsFor(all, 'card:front', null)).toEqual({ 'qr:0': { x: 0.1, y: 0, s: 1, r: 0 } });
  });

  it('names texts by their style, whatever the build', () => {
    expect(styleName('print-module__Q_Laba__cardThanks')).toBe('cardThanks');
    expect(styleName('pdB')).toBe('pdB');
    expect(styleName('9x')).toBeNull();
  });
});

describe('the invitation’s cover and opened page (owner, 2026-12-03)', () => {
  it('keeps names that carry their place on the invitation, and the older names', () => {
    const e = { x: 0.1, y: 0, s: 1, r: 0 };
    const out = parseAssetEdits({ invitation: { 't:name~1x2y3z#0': e, 'deco-c~abc#1': e, 'b:names~q9#0': e, 't:name#0': e, 't:name~TOO-LONG-AND-BAD#0': e } });
    expect(Object.keys(out.invitation!).sort()).toEqual(['b:names~q9#0', 'deco-c~abc#1', 't:name#0', 't:name~1x2y3z#0']);
  });
});

describe('one invitation’s own placement', () => {
  const design = { invitation: { 'deco-a#0': { x: 0.1, y: 0, s: 1, r: 0 }, 't:names#0': { x: 0, y: 0.2, s: 1.2, r: 0 } }, 'card:back': { 'qr:0': { x: 0.05, y: 0, s: 1, r: 0 } } };

  it('keeps a neutral change in the invitation’s layer only', () => {
    const raw = { invitation: { 'deco-a#0': { x: 0, y: 0, s: 1, r: 0 } } };
    expect(parseAssetEdits(raw)).toEqual({});
    expect(parseAssetEdits(raw, { keepNeutral: true })).toEqual(raw);
  });

  it('lays its pieces over the design’s, surface by surface', () => {
    const own = { invitation: { 'deco-a#0': { x: 0, y: 0, s: 1, r: 0 } }, 'card:back~photos': { 'qr:1': { x: -0.1, y: 0, s: 1, r: 0 } } };
    const out = layerEdits(design, own);
    expect(out.invitation).toEqual({ 'deco-a#0': { x: 0, y: 0, s: 1, r: 0 }, 't:names#0': design.invitation['t:names#0'] });
    // The two-QR back starts from the design's one-QR back (it has no two-QR one).
    expect(out['card:back~photos']).toEqual({ 'qr:0': design['card:back']['qr:0'], 'qr:1': { x: -0.1, y: 0, s: 1, r: 0 } });
    expect(out['card:back']).toEqual(design['card:back']);
    expect(layerEdits(design, {})).toEqual(design);
  });

  it('saves only what differs from the design', () => {
    // The editor shows the design's pieces; the owner moved the names and put the decoration back.
    const shown = { 't:names#0': { x: 0, y: 0.3, s: 1.2, r: 0 } };
    expect(ownChanges(design, 'invitation', shown)).toEqual({ 't:names#0': shown['t:names#0'], 'deco-a#0': { x: 0, y: 0, s: 1, r: 0 } });
    // Nothing changed: nothing of its own.
    expect(ownChanges(design, 'invitation', design.invitation)).toEqual({});
    expect(ownChanges(design, 'card:back~photos', design['card:back'])).toEqual({});
  });
});
