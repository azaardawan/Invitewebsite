import { describe, expect, it } from 'vitest';
import { copyOf, nextCopyKey, storedEdits, foldPhone, oneLayout, INVITATION_REF, PHONE_FRAME, type AssetEdit } from '@/lib/asset-edits';

/** The pieces a view moves (a piece in place shows as the design draws it). */
const moved = (e: Record<string, AssetEdit> | undefined) => Object.fromEntries(Object.entries(e ?? {}).filter(([, v]) => !isNeutral(v)));
import { areaFor, areaLang, areaLimit, artworkName, editsFor, slotKey, isNeutral, layerEdits, otherSide, ownChanges, parseAssetEdits, variantOnly, styleName, normalKey, type Area } from '@/lib/asset-edits';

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
    expect(editsFor(all, 'card:front', 'photos')).toEqual({ 'qr:0': { x: 0.1, y: 0, s: 1, r: 0 } });
    expect(editsFor(all, 'card:back', 'photos') ?? {}).toEqual({});
    expect(editsFor(all, 'card:front', null)).toEqual({ 'qr:0': { x: 0.1, y: 0, s: 1, r: 0 } });
  });

  it('names texts by their style, whatever the build', () => {
    expect(styleName('print-module__Q_Laba__cardThanks')).toBe('cardThanks');
    // Next.js 16.4 writes `<6-character code>_<name>`; the code may hold `_` or `-` (owner's saved names must still match).
    expect(styleName('Q_Laba_cardThanks')).toBe('cardThanks');
    expect(styleName('ZANNmW_name')).toBe('name');
    expect(styleName('lMY__G_appbar')).toBe('appbar');
    expect(styleName('wO-mBq_backSignature')).toBe('backSignature');
    expect(styleName('deco-a')).toBe('deco-a');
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
    // The two-QR back keeps only its own moves, and follows the design's one-QR back for the rest.
    expect(out['card:back~photos']).toEqual({ 'qr:1': { x: -0.1, y: 0, s: 1, r: 0 } });
    expect(editsFor(out, 'card:back', 'photos')).toEqual({ 'qr:0': design['card:back']['qr:0'], 'qr:1': { x: -0.1, y: 0, s: 1, r: 0 } });
    expect(out['card:back']).toEqual(design['card:back']);
    expect(layerEdits(design, {})).toEqual(design);
  });

  it('saves only what differs from the design', () => {
    // The editor shows the design's pieces; the owner moved the names and put the decoration back.
    const shown = { 't:names#0': { x: 0, y: 0.3, s: 1.2, r: 0 } };
    expect(ownChanges(design, 'invitation', shown)).toEqual({ 't:names#0': shown['t:names#0'], 'deco-a#0': { x: 0, y: 0, s: 1, r: 0 } });
    // Nothing changed: nothing of its own.
    expect(ownChanges(design, 'invitation', design.invitation)).toEqual({});
    expect(ownChanges(design, 'card:back~photos', {})).toEqual({});
  });
});

describe('the two-QR card follows the one-QR card piece by piece (owner, 2026-12-12)', () => {
  const qr0 = { x: 0.05, y: 0, s: 1, r: 0 };
  const qr1 = { x: -0.1, y: 0.02, s: 0.9, r: 0 };
  const design = { 'card:back': { 'qr:0': qr0, 'deco-a#0': { x: 0.2, y: 0, s: 1, r: 0 } }, 'card:back~photos': { 'qr:1': qr1 } };

  it('takes every piece it didn’t move from the one-QR card', () => {
    expect(editsFor(design, 'card:back', 'photos')).toEqual({ ...design['card:back'], 'qr:1': qr1 });
    // A change on the one-QR card shows on the two-QR card too.
    const moved = { ...design, 'card:back': { ...design['card:back'], 'qr:0': { x: 0.3, y: 0.1, s: 1, r: 0 } } };
    expect(editsFor(moved, 'card:back', 'photos')!['qr:0']).toEqual({ x: 0.3, y: 0.1, s: 1, r: 0 });
  });

  it('keeps its own move of a piece, a piece put back in place included', () => {
    const own = { ...design, 'card:back~photos': { 'qr:1': qr1, 'qr:0': { x: 0, y: 0, s: 1, r: 0 } } };
    expect(parseAssetEdits(own)['card:back~photos']!['qr:0']).toEqual({ x: 0, y: 0, s: 1, r: 0 });
    expect(editsFor(parseAssetEdits(own), 'card:back', 'photos')!['qr:0']).toEqual({ x: 0, y: 0, s: 1, r: 0 });
  });

  it('by language: Sorani’s own one-QR card with Arabic’s two-QR moves; English on its own', () => {
    const all = { ...design, 'card:back@ckb': { 'qr:0': { x: 0.4, y: 0, s: 1, r: 0 } } };
    expect(moved(editsFor(parseAssetEdits(all), 'card:back', 'photos', 'ckb'))).toEqual({ 'qr:0': { x: 0.4, y: 0, s: 1, r: 0 }, 'qr:1': qr1 });
    expect(editsFor(all, 'card:back', 'photos', 'en')).toBeUndefined();
    expect(variantOnly(all, 'card:back', 'photos', 'bdn')).toEqual({ 'qr:1': qr1 });
  });

  it('one invitation: its one-QR move wins over the design’s two-QR move of the same piece', () => {
    const own = { 'card:back': { 'qr:1': { x: 0.1, y: 0.1, s: 1, r: 0 } } };
    const out = layerEdits(design, own);
    expect(editsFor(out, 'card:back', 'photos')!['qr:1']).toEqual({ x: 0.1, y: 0.1, s: 1, r: 0 });
    // Its own two-QR move wins over both; saved without what the design's two-QR card already does.
    const out2 = layerEdits(design, { ...own, 'card:back~photos': { 'qr:1': { x: 0.2, y: 0, s: 1, r: 0 } } });
    expect(editsFor(out2, 'card:back', 'photos')!['qr:1']).toEqual({ x: 0.2, y: 0, s: 1, r: 0 });
    expect(ownChanges(design, 'card:back~photos', { 'qr:1': qr1, 'qr:0': qr0 })).toEqual({ 'qr:0': qr0 });
  });
});

describe('letters’ size (owner, 2026-12-04)', () => {
  it('keeps a text’s letters’ size, clamped, and drops it at 1', () => {
    expect(parseAssetEdits({ invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, f: 1.25 } } }).invitation).toEqual({ 't:names#0': { x: 0, y: 0, s: 1, r: 0, f: 1.25 } });
    expect(parseAssetEdits({ invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, f: 9 } } }).invitation!['t:names#0']!.f).toBe(3);
    expect(parseAssetEdits({ invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, f: 1 } } })).toEqual({});
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, f: 0.9 })).toBe(false);
  });

  it('no longer reads the long-names arrangements', () => {
    expect(parseAssetEdits({ 'card:back~long': { 'deco-a#0': { x: 0.1, y: 0, s: 1, r: 0 } } })).toEqual({});
  });
});

describe('texts’ areas (owner, 2026-12-05)', () => {
  const area: Area = [0.5, 0.3, 0.6, 0.1, 1];

  it('keeps a text’s areas by language, even where the text isn’t moved', () => {
    const raw = { invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, a: { en: area, ar: [0.5, 0.3, 0.5, 0.12, 1], 'en-GB': area, xx: [1, 2] } } } };
    expect(parseAssetEdits(raw).invitation!['t:names#0']!.a).toEqual({ en: area, ar: [0.5, 0.3, 0.5, 0.12, 1] });
    // A broken area is dropped, and with it the unmoved piece.
    expect(parseAssetEdits({ invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, a: { en: [0.5, 0.3, 0, 0.1, 1] } } } })).toEqual({});
    // An area is not a move.
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, a: { en: area } })).toBe(true);
  });

  it('finds the page’s language’s area, else any', () => {
    const e = { x: 0, y: 0, s: 1, r: 0, a: { en: area, ar: [0, 0, 0.2, 0.2, 1] as Area } };
    expect(areaFor(e, 'ar')).toEqual([0, 0, 0.2, 0.2, 1]);
    expect(areaFor(e, 'ckb')).toEqual(area);
    expect(areaFor({ x: 0, y: 0, s: 1, r: 0 }, 'en')).toBeUndefined();
    expect(areaLang('ar-IQ')).toBe('ar');
    expect(areaLang('kmr-Arab-IQ')).toBe('bdn');
    expect(areaLang('')).toBeNull();
  });

  it('grows or shrinks the room with letters changed after measuring', () => {
    expect(areaLimit(area, { x: 0, y: 0, s: 1, r: 0 })).toEqual({ w: 0.6, h: 0.1 });
    const l = areaLimit(area, { x: 0, y: 0, s: 1.5, r: 0, f: 1.2 });
    expect(l.w).toBeCloseTo(0.72);
    expect(l.h).toBeCloseTo(0.12);
  });

  it('gives one invitation’s moved texts their design’s areas', () => {
    const design = { invitation: { 't:names#0': { x: 0, y: 0, s: 1, r: 0, a: { en: area } } } };
    const out = layerEdits(design, { invitation: { 't:names#0': { x: 0.1, y: 0, s: 1, r: 0 } } });
    expect(out.invitation!['t:names#0']).toEqual({ x: 0.1, y: 0, s: 1, r: 0, a: { en: area } });
    // Areas aren't a change of the invitation's own.
    expect(ownChanges(design, 'invitation', { 't:names#0': { x: 0, y: 0, s: 1, r: 0 } })).toEqual({});
  });
});

describe('the invitation arranged for phones (owner, 2026-12-08)', () => {
  const move = { x: 0.1, y: 0, s: 1, r: 0 };
  it('keeps the phone arrangement, and phones use the computer one until it exists', () => {
    const parsed = parseAssetEdits({ invitation: { 'deco-a#0': move }, 'invitation~phone': { 'deco-a#0': { ...move, y: 0.2 } }, 'invitation~tablet': { 'deco-a#0': move } });
    expect(Object.keys(parsed).sort()).toEqual(['invitation', 'invitation~phone']);
    expect(editsFor(parsed, 'invitation', 'phone')!['deco-a#0']!.y).toBe(0.2);
    expect(editsFor({ invitation: { 'deco-a#0': move } }, 'invitation', 'phone')!['deco-a#0']).toEqual(move);
  });

  it('one invitation’s phone changes lie over its design’s phone arrangement, or its computer one', () => {
    const design = parseAssetEdits({ invitation: { 'deco-a#0': move } });
    const own = parseAssetEdits({ 'invitation~phone': { 'deco-b#0': move } }, { keepNeutral: true });
    const out = layerEdits(design, own);
    expect(out['invitation~phone']).toEqual({ 'deco-a#0': move, 'deco-b#0': move });
    expect(out.invitation).toEqual({ 'deco-a#0': move });
    expect(ownChanges(design, 'invitation~phone', { 'deco-a#0': move })).toEqual({});
  });
});

describe('one arrangement of the invitation for every screen (owner, 2026-12-29)', () => {
  const move = { x: 0.1, y: 0, s: 1, r: 0 };
  // The phone arrangements were made in a 390 px frame: their shares become shares of `INVITATION_REF`.
  const k = PHONE_FRAME / INVITATION_REF;
  it('only for wedding, engagement, Nishani, newborn and graduation designs', () => {
    expect(oneLayout(['wedding'])).toBe(true);
    expect(oneLayout(['wedding', 'engagement'])).toBe(true);
    expect(oneLayout(['newborn'])).toBe(true);
    expect(oneLayout(['graduation'])).toBe(true);
    expect(oneLayout(['couples'])).toBe(false);
    expect(oneLayout(['birthday', 'friends'])).toBe(false);
    expect(oneLayout(undefined)).toBe(false);
  });

  it('draws the old phone arrangement into the one arrangement, the same size on the page', () => {
    const given = parseAssetEdits(storedEdits({ invitation: { 'deco-a#0': move, 'deco-c#0': move }, 'invitation~phone': { 'deco-a#0': { ...move, y: 0.2, b: [0.5, 0.1] } }, 'invitation@en~phone': { 'deco-c#0': move } }));
    const one = foldPhone(given);
    expect(Object.keys(one).sort()).toEqual(['invitation', 'invitation@en']);
    expect(one.invitation!['deco-a#0']!.x).toBeCloseTo(0.1 * k, 4);
    expect(one.invitation!['deco-a#0']!.y).toBeCloseTo(0.2 * k, 4);
    expect(one.invitation!['deco-a#0']!.b![0]).toBeCloseTo(0.5 * k, 4);
    expect(one.invitation!['deco-c#0']).toEqual(move);
    expect(one['invitation@en']!['deco-c#0']!.x).toBeCloseTo(0.1 * k, 4);
    // The arrangement given is left as it is (other designs read it with their phone arrangement).
    expect(given['invitation~phone']!['deco-a#0']!.y).toBe(0.2);
  });
});

describe('arrangements by language (owner, 2026-12-08)', () => {
  const m = (x: number) => ({ x, y: 0, s: 1, r: 0 });
  it('saved before 2026-12-19: Sorani and Badini followed Arabic until they had their own; English never did', () => {
    expect(editsFor(parseAssetEdits({ invitation: { 'deco-a#0': m(0.1) } }), 'invitation', null, 'en')).toBeUndefined();
    expect(editsFor(parseAssetEdits({ invitation: { 'deco-a#0': m(0.1) } }), 'invitation', 'phone', 'bdn')!['deco-a#0']!.x).toBe(0.1);
    const all = parseAssetEdits({ invitation: { 'deco-a#0': m(0.1) }, 'invitation~phone': { 'deco-a#0': m(0.2) }, 'invitation@en': { 'deco-a#0': m(0.3) }, 'card:front@ckb~photos': {} });
    expect(editsFor(all, 'invitation', null, 'ckb')!['deco-a#0']!.x).toBe(0.1);
    expect(editsFor(all, 'invitation', 'phone', 'kmr-IQ')!['deco-a#0']!.x).toBe(0.2);
    // English has its own: its phone view follows English, not Arabic's phone.
    expect(editsFor(all, 'invitation', null, 'en')!['deco-a#0']!.x).toBe(0.3);
    expect(editsFor(all, 'invitation', 'phone', 'en')!['deco-a#0']!.x).toBe(0.3);
    expect(editsFor(all, 'invitation', null, 'ar-IQ')!['deco-a#0']!.x).toBe(0.1);
    expect(parseAssetEdits({ 'invitation@fr': { 'deco-a#0': m(1) }, 'invitation@ar': { 'deco-a#0': m(1) } })).toEqual({});
    expect(slotKey('invitation', 'ar', null)).toBe('invitation');
    expect(slotKey('card:back', 'en', 'photos')).toBe('card:back@en~photos');
    expect(otherSide('card:front@en~photos')).toBe('card:back');
  });

  it('one invitation’s changes lie over its language’s design arrangement', () => {
    const design = parseAssetEdits({ invitation: { 'deco-a#0': m(0.1) }, 'invitation@en': { 'deco-b#0': m(0.3) } });
    const own = parseAssetEdits({ 'invitation@en': { 'deco-c#0': m(0.5) } }, { keepNeutral: true });
    expect(layerEdits(design, own)['invitation@en']).toEqual({ 'deco-b#0': m(0.3), 'deco-c#0': m(0.5) });
    // Saved before languages: it still shows over the English design arrangement.
    const legacy = layerEdits(design, parseAssetEdits({ invitation: { 'deco-c#0': m(0.5) } }, { keepNeutral: true }));
    expect(legacy['invitation@en']).toEqual({ 'deco-b#0': m(0.3), 'deco-c#0': m(0.5) });
    expect(ownChanges(design, 'invitation@en', { 'deco-b#0': m(0.3) })).toEqual({});
  });
});

describe('a text’s own frame and side (owner, 2026-12-11)', () => {
  it('keeps the frame and the side, clamped, even where the text isn’t moved', () => {
    const out = parseAssetEdits({ 'card:front': { 't:names#0': { x: 0, y: 0, s: 1, r: 0, b: [0.5, 0.2], ah: 'l', av: 'b' }, 't:date#0': { x: 0, y: 0, s: 1, r: 0, b: [9, -1], ah: 'x' } } });
    expect(out['card:front']).toEqual({ 't:names#0': { x: 0, y: 0, s: 1, r: 0, b: [0.5, 0.2], ah: 'l', av: 'b' } });
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, ah: 'c' })).toBe(false);
  });

  it('one invitation keeps a frame or side that differs from its design’s', () => {
    const design = parseAssetEdits({ 'card:front': { 't:names#0': { x: 0, y: 0, s: 1, r: 0, b: [0.5, 0.2], ah: 'r' } } });
    expect(ownChanges(design, 'card:front', { 't:names#0': { x: 0, y: 0, s: 1, r: 0, b: [0.5, 0.2], ah: 'r' } })).toEqual({});
    expect(ownChanges(design, 'card:front', { 't:names#0': { x: 0, y: 0, s: 1, r: 0, b: [0.5, 0.2], ah: 'l' } })).toHaveProperty('t:names#0');
  });
});

describe('a piece attached under another (owner, 2026-12-16)', () => {
  it('keeps the piece it is attached under and its gap, clamped; never a QR code, never itself', () => {
    const out = parseAssetEdits({
      'card:back': {
        't:names#0': { x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0.03 },
        'deco-rule#0': { x: 0.01, y: 0, s: 1, r: 0, k: 't:names#0', g: 9 },
        't:date#0': { x: 0, y: 0, s: 1, r: 0, k: 'qr:0', g: 0.1 },
        'qr:1': { x: 0, y: 0, s: 1, r: 0, k: 't:names#0', g: 0.1 },
        't:venue#0': { x: 0, y: 0, s: 1, r: 0, k: 't:venue#0', g: 0.1 },
        't:time#0': { x: 0, y: 0, s: 1, r: 0, k: 'bad key', g: 0.1 },
      },
    });
    expect(out['card:back']).toEqual({
      't:names#0': { x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0.03 },
      'deco-rule#0': { x: 0.01, y: 0, s: 1, r: 0, k: 't:names#0', g: 2 },
    });
    // Attached is a change of its own, even where the piece isn't moved.
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0 })).toBe(false);
  });

  it('one invitation keeps an attachment or a gap that differs from its design’s', () => {
    const design = parseAssetEdits({ 'card:back': { 't:names#0': { x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0.03 } } });
    expect(ownChanges(design, 'card:back', { 't:names#0': { x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0.03 } })).toEqual({});
    expect(ownChanges(design, 'card:back', { 't:names#0': { x: 0, y: 0, s: 1, r: 0, k: 't:message#0', g: 0.05 } })).toHaveProperty('t:names#0');
    // Detached on this invitation: back to where the design draws it, no longer attached.
    expect(ownChanges(design, 'card:back', {})).toEqual({ 't:names#0': { x: 0, y: 0, s: 1, r: 0 } });
  });
});

describe('pieces saved under the Next.js 16.4 style names (2026-12-17/18)', () => {
  it('are the same pieces as their plain names; pictures keep their file names', () => {
    expect(normalKey('t:ZANNmW_name#0')).toBe('t:name#0');
    expect(normalKey('t:ZANNmW_name~1v16fp#0')).toBe('t:name~1v16fp#0');
    expect(normalKey('c.lMY__G_rule#2')).toBe('c.rule#2');
    expect(normalKey('l.gU4xga_card>svg#0')).toBe('l.card>svg#0');
    expect(normalKey('b:Q_Laba_backBlock#1')).toBe('b:backBlock#1');
    expect(normalKey('t:xc-welcome#0')).toBe('t:xc-welcome#0');
    expect(normalKey('flower_corner#0')).toBe('flower_corner#0');
    expect(normalKey('qr:1')).toBe('qr:1');
  });

  it('the newer (16.4-named) move wins, and the attached-under name is converted too', () => {
    const e = (x: number) => ({ x, y: 0, s: 1, r: 0 });
    const parsed = parseAssetEdits({
      'card:front': { 't:title#0': e(0.1), 't:ZANNmW_title#0': e(0.2), 't:ZANNmW_names#0': { ...e(0), k: 't:ZANNmW_message#0', g: 0.02 } },
      'card:back': { 't:ZANNmW_title#0': e(0.3), 't:title#0': e(0.1) },
    });
    expect(parsed['card:front']?.['t:title#0']?.x).toBe(0.2);
    expect(parsed['card:back']?.['t:title#0']?.x).toBe(0.3);
    expect(parsed['card:front']?.['t:names#0']?.k).toBe('t:message#0');
    // Put back in place under its newer name: the older move is dropped too.
    expect(parseAssetEdits({ 'card:front': { 't:title#0': e(0.1), 't:ZANNmW_title#0': e(0) } })['card:front']?.['t:title#0']).toBeUndefined();
  });
});

describe('the arrangement’s language hierarchy (owner, 2026-12-19)', () => {
  const m = (x: number) => ({ x, y: 0, s: 1, r: 0 });
  const views = (all: ReturnType<typeof parseAssetEdits>, variant: string | null = null) =>
    Object.fromEntries(['en', 'ar', 'ckb', 'bdn'].map((l) => [l, moved(editsFor(all, 'card:front', variant, l))]));

  it('English applies to all, Arabic to Arabic, Sorani and Badini, Sorani to Sorani and Badini, Badini to itself', () => {
    const all = parseAssetEdits(
      storedEdits({
        'card:front@en': { 'deco-a#0': m(0.1), 'deco-b#0': m(0.1), 'deco-c#0': m(0.1), 'deco-d#0': m(0.1) },
        'card:front': { 'deco-b#0': m(0.2), 'deco-c#0': m(0.2), 'deco-d#0': m(0.2) },
        'card:front@ckb': { 'deco-c#0': m(0.3), 'deco-d#0': m(0.3) },
        'card:front@bdn': { 'deco-d#0': m(0.4) },
      }),
    );
    const v = views(all);
    expect(v.en).toEqual({ 'deco-a#0': m(0.1), 'deco-b#0': m(0.1), 'deco-c#0': m(0.1), 'deco-d#0': m(0.1) });
    expect(v.ar).toEqual({ 'deco-a#0': m(0.1), 'deco-b#0': m(0.2), 'deco-c#0': m(0.2), 'deco-d#0': m(0.2) });
    expect(v.ckb).toEqual({ 'deco-a#0': m(0.1), 'deco-b#0': m(0.2), 'deco-c#0': m(0.3), 'deco-d#0': m(0.3) });
    expect(v.bdn).toEqual({ 'deco-a#0': m(0.1), 'deco-b#0': m(0.2), 'deco-c#0': m(0.3), 'deco-d#0': m(0.4) });
  });

  it('a piece put back in place in a lower language stays in place there, whatever the language above does', () => {
    const all = parseAssetEdits(storedEdits({ 'card:front@en': { 'deco-a#0': m(0.1) }, 'card:front@ckb': { 'deco-a#0': m(0) } }));
    expect(views(all)).toEqual({ en: { 'deco-a#0': m(0.1) }, ar: { 'deco-a#0': m(0.1) }, ckb: {}, bdn: {} });
    // …and one that says nothing (in place under a language that has it in place too) is dropped.
    expect(parseAssetEdits(storedEdits({ 'card:front@ckb': { 'deco-a#0': m(0) } }))['card:front@ckb']).toEqual({});
  });

  it('reads arrangements saved before the hierarchy exactly as they looked', () => {
    const legacy = {
      'card:front': { 'deco-a#0': m(0.2), 'deco-b#0': m(0.2) },
      'card:front@en': { 'deco-a#0': m(0.1) },
      'card:front@ckb': { 'deco-b#0': m(0.3) },
      'card:front~photos': { 'qr:1': m(0.5) },
    };
    const all = parseAssetEdits(legacy);
    // English was separate; Sorani had its own whole arrangement (Arabic's deco-a not in it); Badini followed Arabic.
    expect(views(all)).toEqual({
      en: { 'deco-a#0': m(0.1) },
      ar: { 'deco-a#0': m(0.2), 'deco-b#0': m(0.2) },
      ckb: { 'deco-b#0': m(0.3) },
      bdn: { 'deco-a#0': m(0.2), 'deco-b#0': m(0.2) },
    });
    expect(views(all, 'photos')).toEqual({
      en: { 'deco-a#0': m(0.1) },
      ar: { 'deco-a#0': m(0.2), 'deco-b#0': m(0.2), 'qr:1': m(0.5) },
      ckb: { 'deco-b#0': m(0.3), 'qr:1': m(0.5) },
      bdn: { 'deco-a#0': m(0.2), 'deco-b#0': m(0.2), 'qr:1': m(0.5) },
    });
    // Saved again, it reads the same.
    expect(views(parseAssetEdits(storedEdits(all)))).toEqual(views(all));
  });
});

describe('hidden pieces (owner, 2026-12-18)', () => {
  it('keeps a hidden piece, even where it is not moved', () => {
    const e = parseAssetEdits({ 'card:front': { 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0, h: true }, 't:xc-name#0': { x: 0, y: 0, s: 1, r: 0, h: 'yes' } } });
    expect(e['card:front']).toEqual({ 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0, h: true } });
    expect(isNeutral({ x: 0, y: 0, s: 1, r: 0, h: true })).toBe(false);
  });
  it('one invitation can show again a piece its design hides', () => {
    const design = parseAssetEdits({ 'card:front': { 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0, h: true } } });
    expect(ownChanges(design, 'card:front', { 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0 } })).toEqual({ 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0 } });
    expect(ownChanges(design, 'card:front', { 't:xc-rsvp#0': { x: 0, y: 0, s: 1, r: 0, h: true } })).toEqual({});
  });
});

describe('copies of pieces (owner, 2026-12-22)', () => {
  it('names each copy after its original, never reusing a number in any language', () => {
    expect(copyOf('t:name#0*2')).toBe('t:name#0');
    expect(copyOf('qr:1*1')).toBe('qr:1');
    expect(copyOf('t:name#0')).toBeNull();
    const edits = { 'card:front': { 't:name#0*1': { x: 0.1, y: 0.1, s: 1, r: 0, to: 'card:front' } }, 'card:front@ckb': { 't:name#0*2': { x: 0.1, y: 0.1, s: 1, r: 0, to: 'card:back' } } };
    expect(nextCopyKey(edits, 'card:front', 't:name#0')).toBe('t:name#0*3');
    expect(nextCopyKey(edits, 'card:front', 't:name#0*1')).toBe('t:name#0*3');
    expect(nextCopyKey(edits, 'card:back', 't:name#0')).toBe('t:name#0*1');
  });

  it('keeps a copy on its own side or the other, and drops one going anywhere else', () => {
    const parsed = parseAssetEdits({
      'card:front': {
        'qr:0*1': { x: 0.2, y: 0.3, s: 1.2, r: 0, to: 'card:front' },
        'deco-c#0*1': { x: 0.2, y: 0.3, s: 1, r: 0, to: 'card:back' },
        'deco-c#0*2': { x: 0.2, y: 0.3, s: 1, r: 0, to: 'shape:x:front' },
        'deco-c#0': { x: 0.2, y: 0.3, s: 1, r: 0, to: 'card:front' },
      },
    });
    expect(parsed['card:front']!['qr:0*1']).toMatchObject({ to: 'card:front', s: 1.2 });
    expect(parsed['card:front']!['deco-c#0*1']).toMatchObject({ to: 'card:back' });
    expect(parsed['card:front']!['deco-c#0*2']?.to).toBeUndefined();
    // Only a copy may stay on its own side as a copy.
    expect(parsed['card:front']!['deco-c#0']?.to).toBeUndefined();
  });
});
