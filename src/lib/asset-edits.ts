/**
 * The owner's own placement of a design's pieces (owner, 2026-12-02: "move the assets myself instead of telling you
 * every time"; 2026-12-03: every text and QR code too, onto the other side of the card, and differently when the
 * customer bought guest photo sharing, i.e. the card has two QR codes), for the online invitation and every printable
 * card side, per design version.
 *
 * Nothing in a design has to be written for it. On each surface (`data-asset-surface`: `invitation`, `card:front`,
 * `card:back`, `shape:<key>:<side>`) the pieces are found by themselves:
 * - decorations: an `<img>` of the design's artwork, or an element painted with a background picture, named by the
 *   artwork file and its place among the pieces with that file (`deco-c#0`);
 * - texts: the blocks of words, named by their style (`t:cardThanks#0`); a whole group (the names with their «&»)
 *   can be picked too (`b:names#0`);
 * - QR codes: the invitation's (`qr:0`) and the guests' photo QR (`qr:1`), with their captions.
 *
 * A change is a shift (as a share of the surface's width, so it looks the same on every screen and on paper), a size
 * and a turn, applied with the separate `translate`, `scale` and `rotate` properties, so the design's own transforms
 * and animations keep working. A piece sent to the card's other side (`to`) is hidden where the design put it and
 * drawn again on that side, its top-left corner at `x`, `y` (shares of that side's width).
 *
 * A card's surface can be arranged once more for cards with two QR codes (`card:front~photos`); without its own
 * arrangement, that card follows the one-QR arrangement.
 */

/**
 * `f`: the size of a text's letters (owner, 2026-12-04), as a share of the design's; the text keeps its width and wraps
 * again (CSS `zoom`), where `s` scales the whole piece like a picture. Absent = 1.
 */
export type AssetEdit = { x: number; y: number; s: number; r: number; f?: number; to?: string };
/** By surface (with `~photos`, `~long`, `~photos-long` for the other states), then by piece. */
export type AssetEdits = Record<string, Record<string, AssetEdit>>;

/** The card's other state: the customer bought guest photo sharing (a second QR code). */
export const PHOTOS_VARIANT = 'photos';
/**
 * Long names (owner, 2026-12-04): a name longer than half its limit on the design. Arranged as a layer over the short
 * names' arrangement (`~long`, and `~photos-long` on the two-QR card): a piece it doesn't change stays as for short names.
 */
export const LONG_VARIANT = 'long';
export const VARIANTS = ['photos', 'long', 'photos-long'] as const;

/** The state's name: `photos`, `long`, `photos-long`, or null (one QR code, short names). */
export function variantOf(state: { photos?: boolean; long?: boolean }): string | null {
  return state.photos && state.long ? 'photos-long' : state.photos ? 'photos' : state.long ? 'long' : null;
}

/** A surface's state on the invitation (which has no second QR code): only its names' length. */
export function surfaceVariant(surface: string, variant: string | null | undefined): string | null {
  if (!variant) return null;
  return surface === 'invitation' ? (variant.includes('long') ? 'long' : null) : variant;
}

const isLong = (surface: string) => /~(?:photos-)?long$/.test(surface);

const LIMIT = { x: 1, y: 3, s: [0.2, 4], r: 180, f: [0.4, 3] } as const;
const SURFACE = /^[a-z0-9:-]{1,60}(?:~(?:photos|long|photos-long))?$/;
// `~xxxx`: the place on the invitation a piece is in (see `findPieces`).
const KEY = /^(?:[\w.-]{1,80}(?:~[a-z0-9]{1,8})?#\d{1,3}|[tb]:[\w.>-]{1,80}(?:~[a-z0-9]{1,8})?#\d{1,3}|qr:[01])$/;

const num = (v: unknown, lo: number, hi: number, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback);

/** The card side a piece may be sent to from this one (front ↔ back), or null (the invitation). */
export function otherSide(surface: string): string | null {
  const base = surface.split('~')[0]!;
  const m = /^(card|shape:[a-z0-9-]+):(front|back)$/.exec(base);
  return m ? `${m[1]}:${m[2] === 'front' ? 'back' : 'front'}` : null;
}

/**
 * Stored data → clean edits (unknown or out-of-range values are dropped or clamped). `keepNeutral`: one invitation's own
 * layer, where "back where the design drew it" is a change too (it undoes the design's placement for that customer).
 */
export function parseAssetEdits(raw: unknown, { keepNeutral = false }: { keepNeutral?: boolean } = {}): AssetEdits {
  const out: AssetEdits = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [surface, pieces] of Object.entries(raw as Record<string, unknown>)) {
    if (!SURFACE.test(surface) || !pieces || typeof pieces !== 'object') continue;
    // A two-QR arrangement is kept even when empty: "nothing moved" there, not "as the one-QR card".
    if (surface.includes('~')) out[surface] ??= {};
    for (const [key, e] of Object.entries(pieces as Record<string, unknown>)) {
      if (!KEY.test(key) || !e || typeof e !== 'object') continue;
      const v = e as Record<string, unknown>;
      const to = typeof v.to === 'string' && v.to === otherSide(surface) ? v.to : undefined;
      const f = num(v.f, LIMIT.f[0], LIMIT.f[1], 1);
      const edit: AssetEdit = {
        x: num(v.x, to ? 0 : -LIMIT.x, LIMIT.x, 0),
        y: num(v.y, to ? 0 : -LIMIT.y, LIMIT.y, 0),
        s: num(v.s, LIMIT.s[0], LIMIT.s[1], 1),
        r: num(v.r, -LIMIT.r, LIMIT.r, 0),
        ...(Math.abs(f - 1) >= 1e-3 ? { f } : {}),
        ...(to ? { to } : {}),
      };
      // In a long-names layer "where the design draws it" undoes the short names' placement: kept.
      if (isNeutral(edit) && !keepNeutral && !isLong(surface)) continue;
      (out[surface] ??= {})[key] = edit;
    }
  }
  return out;
}

export const isNeutral = (e: AssetEdit) =>
  !e.to && Math.abs(e.x) < 1e-4 && Math.abs(e.y) < 1e-4 && Math.abs(e.s - 1) < 1e-3 && Math.abs(e.r) < 0.05 && Math.abs((e.f ?? 1) - 1) < 1e-3;

/**
 * A surface's edits in a state: on a card with two QR codes its two-QR arrangement when one was made (else the one-QR
 * one); with long names, the long-names layer over that (the two-QR card's own, else the one-QR card's).
 */
export function editsFor(all: AssetEdits, surface: string, variant: string | null | undefined): Record<string, AssetEdit> | undefined {
  const photos = Boolean(variant?.includes('photos'));
  const short = (photos ? all[`${surface}~photos`] : undefined) ?? all[surface];
  if (!variant?.includes('long')) return short;
  const long = (photos ? all[`${surface}~photos-long`] : undefined) ?? all[`${surface}~long`];
  return long ? { ...(short ?? {}), ...long } : short;
}

/**
 * One invitation's own placement over its design's (owner, 2026-12-03: "edit one invite only if the customer asks"):
 * on every surface it changed, its pieces replace the design's, the design's other pieces stay. A two-QR surface of
 * its own starts from the design's two-QR arrangement, or the design's one-QR one when there is none.
 */
export function layerEdits(design: AssetEdits, own: AssetEdits): AssetEdits {
  const out: AssetEdits = { ...design };
  for (const [surface, pieces] of Object.entries(own)) {
    const [base, variant] = surface.split('~');
    // A long-names layer stays a layer (over this invitation's own short-names placement, when it has one).
    const under = variant?.includes('long') ? (design[surface] ?? (variant === 'photos-long' ? design[`${base}~long`] : undefined)) : editsFor(design, base!, variant);
    out[surface] = { ...(under ?? {}), ...pieces };
  }
  return out;
}

const same = (a: AssetEdit, b: AssetEdit) =>
  a.to === b.to && Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4 && Math.abs(a.s - b.s) < 1e-3 && Math.abs(a.r - b.r) < 0.05 && Math.abs((a.f ?? 1) - (b.f ?? 1)) < 1e-3;

/**
 * What one invitation changed on a surface: the pieces placed otherwise than its design places them (a piece put back
 * where the design drew it, though the design moved it, is kept as a neutral change).
 */
export function ownChanges(design: AssetEdits, surface: string, edits: Record<string, AssetEdit>): Record<string, AssetEdit> {
  const [base, variant] = surface.split('~');
  const theirs = editsFor(design, base!, variant) ?? {};
  const NEUTRAL: AssetEdit = { x: 0, y: 0, s: 1, r: 0 };
  const out: Record<string, AssetEdit> = {};
  for (const [key, e] of Object.entries(edits)) if (!same(e, theirs[key] ?? NEUTRAL)) out[key] = e;
  // A piece the design moved that the editor no longer lists as moved: put back for this invitation.
  for (const key of Object.keys(theirs)) if (!edits[key] && !isNeutral(theirs[key]!)) out[key] = NEUTRAL;
  return out;
}

/**
 * A long-names arrangement as saved: only what differs from the short names' arrangement under it (`edits` is the whole
 * state as the editor shows it). A piece put back where the design draws it, though short names move it, stays (neutral).
 */
export function longLayer(all: AssetEdits, surface: string, edits: Record<string, AssetEdit>): Record<string, AssetEdit> {
  const [base, variant] = surface.split('~');
  const under = editsFor(all, base!, variant === 'photos-long' ? 'photos' : null) ?? {};
  return ownChanges({ [base!]: under }, base!, edits);
}

/** The artwork's name from its address: `/_next/static/media/deco-c.8f2a1b3c.webp` → `deco-c`. */
export function artworkName(src: string): string | null {
  const file = src.split(/[?#]/)[0]!.split('/').pop() ?? '';
  if (!file) return null;
  const parts = file.split('.');
  // name.hash.ext (bundled) or name.ext
  const name = parts.length >= 3 ? parts.slice(0, -2).join('.') : parts.length === 2 ? parts[0]! : file;
  const clean = name.replace(/[^\w.-]/g, '').slice(0, 80);
  return clean || null;
}

/** An element's style name: `print-module__Q_Laba__cardThanks` → `cardThanks` (stable across builds). */
export function styleName(cls: string): string | null {
  const last = cls.includes('__') ? cls.split('__').pop()! : cls;
  const name = /^[A-Za-z][\w-]*$/.test(last) ? last : null;
  return name ? name.slice(0, 60) : null;
}

/** A QR code's fingerprint (the end of its picture's data), to tell it among the pictures. */
export const qrPrint = (dataUrl: string | null | undefined) => (dataUrl ? dataUrl.slice(-48) : null);

/** Customer pictures, platform parts and the editor's own copies are never pieces. */
const NOT_PIECE = '[data-bahja-referral], [data-bahja-signature-pad], [data-bahja-photo], [data-watermark], [role="note"], [data-asset-clone]';
const INLINE = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'BR', 'SMALL', 'SUP', 'SUB', 'BDI', 'BDO', 'U', 'S', 'MARK', 'WBR']);

/** `legacy`: the piece's name before names carried their place (invitations saved until 2026-12-03). */
export type Piece = { el: HTMLElement; key: string; kind: 'deco' | 'text' | 'qr' | 'block'; legacy?: string };

function ownName(el: Element): string | null {
  for (const c of Array.from(el.classList)) {
    const n = styleName(c);
    if (n) return n;
  }
  return null;
}

function hasOwnText(el: Element) {
  for (const n of Array.from(el.childNodes)) if (n.nodeType === 3 && n.textContent!.trim()) return true;
  return false;
}

/** A block of words: words of its own, or (styled) words only in small inline parts (`<b>`, `<span>`…). */
function isTextBlock(el: Element) {
  if (hasOwnText(el)) return true;
  if (!ownName(el) || !el.textContent?.trim() || !el.children.length) return false;
  return Array.from(el.children).every((c) => INLINE.has(c.tagName) && !c.querySelector('img, svg, div, p'));
}

/**
 * The place a piece is in on the invitation: its styled containers (the cover, the opened page, a section), as a short
 * code. The invitation shows its cover first and the page after opening, often with the same styles in both (the
 * baby's name on the cover and on the page), so a piece's name carries its place: what the owner moves on the cover
 * stays on the cover, and the page's pieces keep their names whether or not the cover is still there.
 */
export function placeCode(surface: Element, el: Element): string {
  const path: string[] = [];
  for (let p = el.parentElement; p && p !== surface && surface.contains(p); p = p.parentElement) {
    const n = ownName(p);
    if (n) path.push(n);
  }
  let h = 5381;
  for (const ch of path.reverse().join('/')) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(36).slice(0, 6);
}

/** Names carry their place on the invitation (its cover and its page come and go); a card's sides are always there. */
const placed = (surface: Element) => (surface as HTMLElement).dataset?.assetSurface === 'invitation';

/** A surface's pieces, in page order, with their names. Runs in the browser. `qr`: the card's QR fingerprints. */
export function findPieces(surface: Element, qr: readonly (string | null)[] = []): Piece[] {
  const out: Piece[] = [];
  const seen = new Map<string, number>();
  const count = (base: string) => {
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return `${base}#${n}`;
  };
  const withPlace = placed(surface);
  const piece = (el: HTMLElement, base: string, kind: Piece['kind']): Piece => {
    const legacy = count(base);
    return withPlace ? { el, key: count(`${base}~${placeCode(surface, el)}`), kind, legacy } : { el, key: legacy, kind };
  };
  const box = surface.getBoundingClientRect();
  const surfaceArea = Math.max(1, box.width * box.height);
  const taken: Element[] = [];
  const inside = (el: Element) => taken.some((t) => t.contains(el));
  for (const el of Array.from(surface.querySelectorAll<HTMLElement>('*'))) {
    if (el.closest(NOT_PIECE) || inside(el)) continue;
    if (el instanceof HTMLImageElement) {
      const src = el.currentSrc || el.src;
      if (!src) continue;
      if (src.startsWith('data:')) {
        const i = qr.findIndex((p) => p && src.endsWith(p));
        if (i < 0) continue;
        // The QR code with its caption, when they sit together.
        const parent = el.parentElement;
        const holder = parent && parent !== surface && parent.querySelectorAll('img').length === 1 && parent.children.length <= 3 ? parent : el;
        out.push({ el: holder as HTMLElement, key: `qr:${i}`, kind: 'qr' });
        taken.push(holder);
        continue;
      }
      if (/\/media\/(photos|uploads|videos)\//.test(src)) continue;
      const name = artworkName(src);
      if (name) out.push(piece(el, name, 'deco'));
      continue;
    }
    const bg = getComputedStyle(el).backgroundImage;
    const m = bg && bg !== 'none' ? /url\(["']?([^"')]+)["']?\)/.exec(bg) : null;
    if (m && !m[1]!.startsWith('data:')) {
      // A background on (almost) the whole surface is the page itself, not a piece to move.
      const r = el.getBoundingClientRect();
      const name = r.width * r.height > 0.85 * surfaceArea ? null : artworkName(m[1]!);
      if (name) out.push(piece(el, name, 'deco'));
      if (name || !isTextBlock(el)) continue;
    }
    if (el instanceof SVGElement || !isTextBlock(el)) continue;
    const own = ownName(el);
    let name = own;
    if (!name) {
      const holder = el.parentElement?.closest('[class]');
      const hn = holder && surface.contains(holder) ? ownName(holder) : null;
      name = `${hn ? `${hn}>` : ''}${el.tagName.toLowerCase()}`;
    }
    out.push(piece(el, `t:${name}`, 'text'));
    taken.push(el);
  }
  return out;
}

/** The group around a piece (its nearest styled container inside the surface), named `b:<style>#n`, or null. */
export function blockAround(surface: Element, el: Element): Piece | null {
  for (let p = el.parentElement; p && p !== surface && surface.contains(p); p = p.parentElement) {
    if (ownName(p)) return groupPiece(surface, p as HTMLElement);
  }
  return null;
}

/** A styled container as a group piece (`b:<style>#n`; on the invitation with its place, `b:<style>~<place>#n`). */
function groupPiece(surface: Element, el: HTMLElement): Piece {
  const name = ownName(el)!;
  const legacy = `b:${name}#${blocksNamed(surface, name).indexOf(el)}`;
  if (!placed(surface)) return { el, key: legacy, kind: 'block' };
  const place = placeCode(surface, el);
  return { el, key: `b:${name}~${place}#${blocksNamed(surface, name, place).indexOf(el)}`, kind: 'block', legacy };
}

function blocksNamed(surface: Element, name: string, place?: string) {
  return Array.from(surface.querySelectorAll<HTMLElement>('[class]')).filter((e) => ownName(e) === name && !e.closest(NOT_PIECE) && (place === undefined || placeCode(surface, e) === place));
}

/** The element a piece's name points at on a surface (pieces, then groups), or null. Older invitation names still work. */
export function resolvePiece(surface: Element, key: string, pieces: Piece[]): HTMLElement | null {
  const hit = pieces.find((p) => p.key === key) ?? (key.includes('~') ? undefined : pieces.find((p) => p.legacy === key));
  if (hit) return hit.el;
  const m = /^b:([\w.-]+)(?:~([a-z0-9]+))?#(\d+)$/.exec(key);
  return m ? (blocksNamed(surface, m[1]!, m[2])[Number(m[3])] ?? null) : null;
}

/**
 * Invitation pieces saved under their older names (without their place) renamed to today's names, as they are on the
 * page now; names already current, and pieces no longer found, are kept as they are. `changed`: anything renamed.
 */
export function upgradeNames(surface: Element, edits: Record<string, AssetEdit>, qr: readonly (string | null)[] = []): { edits: Record<string, AssetEdit>; changed: boolean } {
  if (!placed(surface)) return { edits, changed: false };
  const pieces = findPieces(surface, qr);
  const out: Record<string, AssetEdit> = {};
  let changed = false;
  for (const [key, edit] of Object.entries(edits)) {
    const el = key.includes('~') || key.startsWith('qr:') ? null : resolvePiece(surface, key, pieces);
    const now = el ? (key.startsWith('b:') ? groupPiece(surface, el).key : pieces.find((p) => p.el === el)?.key) : undefined;
    if (now && now !== key && !(now in edits)) {
      out[now] = edit;
      changed = true;
    } else out[key] = edit;
  }
  return { edits: out, changed };
}

/**
 * The words inside a piece that also holds a picture (a QR code with its caption): the outermost elements with words of
 * their own. Their letters change size, the picture doesn't (owner, 2026-12-05: "make both QR captions the same").
 */
function wordsBeside(el: HTMLElement): HTMLElement[] {
  if (el instanceof HTMLImageElement || !el.querySelector('img, svg, canvas')) return [];
  const out: HTMLElement[] = [];
  for (const d of Array.from(el.querySelectorAll<HTMLElement>('*'))) {
    if (d instanceof SVGElement || out.some((o) => o.contains(d))) continue;
    if (Array.from(d.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) out.push(d);
  }
  return out;
}

/** Sets a piece's letters' size: on the piece itself (a text), or on its words only (a QR code and its caption). */
function setLetters(el: HTMLElement, f: number): boolean {
  const words = wordsBeside(el);
  const z = f === 1 ? '' : String(f);
  for (const w of Array.from(el.querySelectorAll<HTMLElement>('[data-asset-letters]'))) if (!words.includes(w)) {
    w.style.zoom = '';
    delete w.dataset.assetLetters;
  }
  if (words.length || el.querySelector('img, svg, canvas')) {
    el.style.zoom = '';
    for (const w of words) {
      w.style.zoom = z;
      if (z) w.dataset.assetLetters = '1';
      else delete w.dataset.assetLetters;
    }
    return false;
  }
  el.style.zoom = z;
  return true;
}

/** Applies (or clears) one piece's change in place. `width`: the surface's width in px. */
export function applyEdit(el: HTMLElement, edit: AssetEdit | undefined, width: number) {
  if (!edit || isNeutral(edit) || edit.to) {
    if (el.dataset.assetMoved) {
      el.style.translate = '';
      el.style.scale = '';
      el.style.rotate = '';
      setLetters(el, 1);
      delete el.dataset.assetMoved;
    }
    if (edit?.to) {
      el.style.visibility = 'hidden';
      el.dataset.assetSent = edit.to;
    } else if (el.dataset.assetSent) {
      el.style.visibility = '';
      delete el.dataset.assetSent;
    }
    return;
  }
  if (el.dataset.assetSent) {
    el.style.visibility = '';
    delete el.dataset.assetSent;
  }
  // A zoomed piece's own shift is enlarged by its zoom: divided by it (not when only its words are zoomed).
  const f = setLetters(el, edit.f ?? 1) ? (edit.f ?? 1) : 1;
  el.style.translate = `${((edit.x * width) / f).toFixed(2)}px ${((edit.y * width) / f).toFixed(2)}px`;
  el.style.scale = String(edit.s);
  el.style.rotate = `${edit.r}deg`;
  el.dataset.assetMoved = '1';
}

/** What a copy needs from its original's look (its own classes no longer sit inside the design's containers). */
const COPY_STYLE = [
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'font-variant',
  'font-feature-settings',
  'line-height',
  'letter-spacing',
  'word-spacing',
  'color',
  '-webkit-text-fill-color',
  'text-align',
  'text-transform',
  'text-shadow',
  'white-space',
  'direction',
  'display',
  'flex-direction',
  'align-items',
  'justify-content',
  'gap',
  'background-image',
  'background-clip',
  '-webkit-background-clip',
  'opacity',
  'filter',
] as const;

function copyLook(from: Element, to: HTMLElement, root: boolean) {
  const cs = getComputedStyle(from);
  for (const p of COPY_STYLE) to.style.setProperty(p, cs.getPropertyValue(p));
  if (from instanceof HTMLImageElement || from instanceof SVGElement || root) {
    const r = from.getBoundingClientRect();
    to.style.width = `${r.width}px`;
    if (!root || from instanceof HTMLImageElement) to.style.height = `${r.height}px`;
  }
  if (!root) {
    to.style.margin = getComputedStyle(from).margin;
  }
  const a = Array.from(from.children);
  const b = Array.from(to.children);
  a.forEach((c, i) => b[i] instanceof HTMLElement && copyLook(c, b[i] as HTMLElement, false));
}

/** Draws a piece sent to the other side there: a copy at `x`, `y` (shares of that side's width), sized as the original. */
export function placeCopy(el: HTMLElement, surfaceName: string, key: string, edit: AssetEdit, target: HTMLElement) {
  const width = target.getBoundingClientRect().width || target.offsetWidth;
  const copy = el.cloneNode(true) as HTMLElement;
  // A QR code's caption: only its words change size (the copy's own, after its look is copied below).
  const f = el.querySelector('img, svg, canvas') ? 1 : (edit.f ?? 1);
  copy.removeAttribute('id');
  copy.style.cssText = '';
  copyLook(el, copy, true);
  // The original's zoom is in its measured width; the copy is zoomed itself.
  if (f !== 1) copy.style.width = `${parseFloat(copy.style.width || '0') / f}px`;
  copy.style.visibility = 'visible';
  copy.dataset.assetClone = `${surfaceName}|${key}`;
  Object.assign(copy.style, {
    position: 'absolute',
    left: `${((edit.x * width) / f).toFixed(2)}px`,
    top: `${((edit.y * width) / f).toFixed(2)}px`,
    margin: '0',
    zoom: f === 1 ? '' : String(f),
    maxWidth: 'none',
    translate: 'none',
    inset: 'auto',
    scale: String(edit.s),
    rotate: `${edit.r}deg`,
    zIndex: '30',
    boxSizing: 'border-box',
  });
  copy.style.left = `${((edit.x * width) / f).toFixed(2)}px`;
  copy.style.top = `${((edit.y * width) / f).toFixed(2)}px`;
  if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
  target.appendChild(copy);
  if (f === 1 && (edit.f ?? 1) !== 1) setLetters(copy, edit.f!);
  return copy;
}

/** Context for placing pieces: the card's QR fingerprints and its state (two QR codes). */
export type PlaceContext = { qr?: readonly (string | null)[]; variant?: string | null };

/**
 * Applies every surface's changes on the page: pieces moved in place, and pieces sent to the other side drawn there
 * (the copies made last time are replaced). Returns the copies made.
 */
export function applyAll(edits: AssetEdits, ctx: PlaceContext, root: ParentNode = document) {
  for (const old of Array.from(root.querySelectorAll('[data-asset-clone]'))) old.remove();
  const surfaces = Array.from(root.querySelectorAll<HTMLElement>('[data-asset-surface]'));
  const byName = new Map<string, HTMLElement>();
  // The visible side first (an off-page copy of the other side, kept for its pieces, comes later in the page).
  for (const s of surfaces) if (!byName.has(s.dataset.assetSurface!) || !s.closest('[data-asset-offpage]')) byName.set(s.dataset.assetSurface!, s);
  const copies: HTMLElement[] = [];
  for (const surface of surfaces) {
    const name = surface.dataset.assetSurface!;
    const mine = editsFor(edits, name, surfaceVariant(name, ctx.variant)) ?? {};
    const width = surface.getBoundingClientRect().width || surface.offsetWidth;
    const pieces = findPieces(surface, ctx.qr);
    const touched = new Set<HTMLElement>();
    for (const [key, edit] of Object.entries(mine)) {
      const el = resolvePiece(surface, key, pieces);
      if (!el) continue;
      touched.add(el);
      applyEdit(el, edit, width);
      if (edit.to) {
        const target = byName.get(edit.to);
        // Drawn only on the visible side (the off-page copy is just where it comes from).
        if (target && !target.closest('[data-asset-offpage]')) copies.push(placeCopy(el, name, key, edit, target));
      }
    }
    // Pieces no longer changed go back to where the design put them.
    for (const el of Array.from(surface.querySelectorAll<HTMLElement>('[data-asset-moved], [data-asset-sent]'))) if (!touched.has(el)) applyEdit(el, undefined, width);
  }
  return copies;
}
