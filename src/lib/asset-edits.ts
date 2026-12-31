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
 * A card's surface can be arranged once more for cards with two QR codes (`card:front~photos`). That card follows the
 * one-QR arrangement piece by piece (owner, 2026-12-12: "unless I go and edit 2 QR codes myself"): its own slot holds
 * only the pieces moved on the two-QR card (a piece put back where the design draws it is kept, as a neutral move).
 */

/**
 * `f`: the size of a text's letters (owner, 2026-12-04), as a share of the design's; the text keeps its width and wraps
 * again (CSS `zoom`), where `s` scales the whole piece like a picture. Absent = 1.
 */
export type AssetEdit = {
  x: number;
  y: number;
  s: number;
  r: number;
  f?: number;
  to?: string;
  a?: Record<string, Area>;
  /** The owner's own frame for a text (`[w, h]`, shares of the surface's width, before `s`): see `applyBox`. */
  b?: [number, number];
  /** Where the text sits in its frame (owner, 2026-12-11): across (left, middle, right) and up–down (top, middle, bottom). */
  ah?: HAlign;
  av?: VAlign;
  /**
   * Attached under another piece of the same side (owner, 2026-12-16: "this name and this design element are connected
   * to this paragraph"): `k` is that piece's name, `g` the gap from its last line to this piece's top (a share of the
   * side's width). Wherever the card is drawn, this piece sits exactly that far under it, however short or long the
   * customer's text (`follow`); the text above stays where the owner put it and within its limit. Not QR codes.
   */
  k?: string;
  g?: number;
  /**
   * Hidden (owner, 2026-12-18: «if I want to remove them I will have an option»): the piece isn't drawn, its room kept so
   * nothing around it moves. The editor still shows it faded, to show it again.
   */
  h?: true;
};
export type HAlign = 'l' | 'c' | 'r';
export type VAlign = 't' | 'm' | 'b';
/** By surface (with `~photos` for the card with two QR codes), then by piece. */
export type AssetEdits = Record<string, Record<string, AssetEdit>>;

/**
 * A text's area (owner, 2026-12-05: "however much the customer writes, the result stays in my control"): the room it
 * takes with every text at its longest, as the editor's «Longest texts» view measured it, by language. `[cx, cy, w, h,
 * f]`: its centre where the design draws it (without the owner's shift) and its size before the owner's scale `s`, as
 * shares of the surface's width, with its letters at `f`. A text is never drawn larger than its area: its letters get
 * smaller instead (`fitInto`).
 */
export type Area = [number, number, number, number, number];

/** The card's other state: the customer bought guest photo sharing (a second QR code). */
export const PHOTOS_VARIANT = 'photos';

/**
 * The online invitation arranged for phones (owner, 2026-12-08): kept as `invitation~phone`, used on screens narrower
 * than `PHONE_MAX`; until the owner arranges it, phones show the computer arrangement.
 */
export const PHONE_VARIANT = 'phone';
export const PHONE_MAX = 768;
/** The computer window the invitation's computer arrangement is drawn for on phones (see `applyAll`). */
export const COMPUTER_REF = 1280;
export type Screen = 'phone' | 'computer';

/**
 * Wedding, engagement, Nishani, newborn and graduation designs (manifest `sections`) have ONE arrangement of the
 * invitation for every screen (owner, 2026-12-29: «they all should follow phones, no difference in spacing or text size
 * at all»; only these occasions). Its moves and frames are shares of `INVITATION_REF` px whatever the window's width (the
 * designs' pages are 390–460 px wide on every screen), shrunk with the design on a phone (`designScale`), so a piece is in
 * the same place and the same size on a phone, a laptop and a large screen. (Before, they were shares of the window: texts
 * shrank to a fifth on phones and moved from laptop to laptop; 1512 px is the owner's laptop, where they were arranged.)
 * Their phone arrangements (`invitation~phone`, made in the editor's 390 px frame, `PHONE_FRAME`) are drawn into the one
 * arrangement (`foldPhone`); the editor's Computer / Phone views show and change the same arrangement. Other designs keep
 * the two arrangements (window shares, `invitation~phone` on phones).
 */
export const ONE_LAYOUT_SECTIONS: readonly string[] = ['wedding', 'engagement', 'nishan', 'newborn', 'graduation'];
export const oneLayout = (sections: readonly string[] | null | undefined) => !!sections?.some((s) => ONE_LAYOUT_SECTIONS.includes(s));
export const INVITATION_REF = 1512;
export const PHONE_FRAME = 390;

/** Layout px a share of a surface is: `INVITATION_REF` on a one-arrangement invitation, the surface's own width elsewhere. */
export function shareBase(surface: HTMLElement): number {
  return surface.dataset.assetOne ? INVITATION_REF : surface.offsetWidth || surface.getBoundingClientRect().width || 1;
}

/**
 * How much smaller the design is drawn here than on a computer, for each piece (owner, 2026-12-29: phones the same as
 * computers): the designs' pages shrink on a phone (their sheet `min(100% - 20px, 460px)`, letters in `cqw`), so the
 * owner's moves and frames shrink with them and every piece stays in the same place on the design. Measured against the
 * page laid out `INVITATION_REF` wide for a moment (nothing is painted in between). 1 on screens that wide or wider.
 */
function designScale(surface: HTMLElement, els: HTMLElement[]): (el: HTMLElement) => number {
  const sw = surface.offsetWidth;
  if (!sw || sw >= INVITATION_REF || !els.length) return () => 1;
  const holder = new Map<HTMLElement, HTMLElement | null>();
  for (const el of els) {
    let c: HTMLElement | null = null;
    for (let p = el.parentElement; p && p !== surface.parentElement; p = p.parentElement)
      if (getComputedStyle(p).containerType !== 'normal') {
        c = p;
        break;
      }
    holder.set(el, c);
  }
  const boxes = Array.from(new Set(Array.from(holder.values()).filter((c): c is HTMLElement => !!c)));
  if (!boxes.length) return () => 1;
  const now = boxes.map((c) => c.getBoundingClientRect().width);
  const keep = { width: surface.style.width, minWidth: surface.style.minWidth, maxWidth: surface.style.maxWidth };
  Object.assign(surface.style, { width: `${INVITATION_REF}px`, minWidth: `${INVITATION_REF}px`, maxWidth: 'none' });
  const wide = boxes.map((c) => c.getBoundingClientRect().width);
  Object.assign(surface.style, keep);
  const k = new Map(boxes.map((c, i) => [c, wide[i]! > 0 ? Math.min(1, now[i]! / wide[i]!) : 1]));
  return (el) => {
    const c = holder.get(el);
    return (c && k.get(c)) ?? 1;
  };
}

/** Screen px a share is for one piece: `shareUnit`, smaller with the design on a phone (`designScale`). */
export function pieceUnit(surface: HTMLElement, el: HTMLElement | null | undefined): number {
  const u = shareUnit(surface);
  return el && surface.dataset.assetOne ? u * designScale(surface, [el])(el) : u;
}

/** Screen px a share of a surface is (its layout px times the scale it is shown at). */
export function shareUnit(surface: HTMLElement): number {
  const r = surface.getBoundingClientRect().width;
  const o = surface.offsetWidth;
  return shareBase(surface) * (r && o ? r / o : 1);
}

/** Which arrangement of the invitation a page shows: by its window's width. */
export function screenOf(el: Element): Screen {
  const w = el.ownerDocument.defaultView?.innerWidth ?? PHONE_MAX;
  return w < PHONE_MAX ? 'phone' : 'computer';
}

const LIMIT = { x: 1, y: 3, s: [0.2, 4], r: 180, f: [0.4, 3], g: 2 } as const;

/** Pieces that can be attached, or attached under: all but the QR codes (they stay where the owner put them). */
export const attachable = (key: string) => !key.startsWith('qr:');
/**
 * Where an arrangement is kept: the surface, its language when not Arabic (`@en`, `@ckb`, `@bdn`; owner, 2026-12-08),
 * and its state (`~photos`: the card with two QR codes; `~phone`: the invitation on phones).
 */
const SLOT = /^([a-z0-9:-]{1,60})(?:@(en|ckb|bdn))?(?:~(photos|phone))?$/;

/**
 * Arrangements by language (owner, 2026-12-19, replacing 2026-12-08's): a hierarchy, English → Arabic → Sorani →
 * Badini. A change in English applies to all four; in Arabic to Arabic, Sorani and Badini; in Sorani to Sorani and
 * Badini; in Badini to Badini alone. Piece by piece: a language keeps only the pieces moved in it, and follows the
 * languages above it for the rest. Arabic's arrangement is kept under the plain key (`card:front`), the others under
 * `@en`, `@ckb`, `@bdn`.
 */
export const MAIN_LANG = 'ar';
export const ARRANGE_LANGS = ['ar', 'en', 'ckb', 'bdn'] as const;
/** The hierarchy, top first. */
export const LANG_ORDER = ['en', 'ar', 'ckb', 'bdn'] as const;
/**
 * Stored arrangements carry this mark once kept in the hierarchy's way (`storedEdits`); those without it were saved
 * under the 2026-12-08 rules (Arabic main, English separate, a language's arrangement whole) and are read as they
 * showed then (`fromLegacy`), so nothing moves.
 */
export const EDITS_FORMAT = '@chain';

export function parseSlot(key: string): { surface: string; lang: string | null; variant: string | null } | null {
  const m = SLOT.exec(key);
  return m ? { surface: m[1]!, lang: m[2] ?? null, variant: m[3] ?? null } : null;
}

/** The key an arrangement is kept under (Arabic, the main one, has no language part). */
export function slotKey(surface: string, lang: string | null | undefined, variant: string | null | undefined): string {
  const l = areaLang(lang);
  return `${surface}${l && l !== MAIN_LANG && (ARRANGE_LANGS as readonly string[]).includes(l) ? `@${l}` : ''}${variant ? `~${variant}` : ''}`;
}

/** The 2026-12-08 rules' keys for a surface, in order (whole arrangements; English separate): only to read old data. */
function legacyChain(surface: string, lang: string | null | undefined, variant: string | null | undefined): string[] {
  const own = [slotKey(surface, lang, variant), slotKey(surface, lang, null)];
  const keys = areaLang(lang) === 'en' ? own : [...own, slotKey(surface, null, variant), slotKey(surface, null, null)];
  return keys.filter((k, i) => keys.indexOf(k) === i);
}
const LANG = /^[a-z]{2,3}$/;
// `~xxxx`: the place on the invitation a piece is in (see `findPieces`).
const KEY = /^(?:[\w.-]{1,80}(?:~[a-z0-9]{1,8})?#\d{1,3}|(?:[tb]:|l\.)[\w.>-]{1,80}(?:~[a-z0-9]{1,8})?#\d{1,3}|qr:[01])(?:\*\d{1,2})?$/;

const num = (v: unknown, lo: number, hi: number, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback);

/** The card side a piece may be sent to from this one (front ↔ back), or null (the invitation). */
/**
 * A copy of a piece (owner, 2026-12-22: «copy asset»): its own name is the original's with `*<n>` (`t:name#0*1`); it is
 * drawn as a copy of the original (`placeCopy`) on its side `to` (this side or the other), placed by its top-left
 * corner, and moved, sized, turned, hidden like any piece. Removing its entry removes it. The original stays as it is.
 */
export function copyOf(key: string): string | null {
  const i = key.lastIndexOf('*');
  return i > 0 ? key.slice(0, i) : null;
}

/** The next free copy name of a piece on a surface (every slot of it counted, so no language reuses another's copy). */
export function nextCopyKey(edits: AssetEdits, surface: string, key: string): string {
  const base = copyOf(key) ?? key;
  const used = new Set<number>();
  for (const [slot, pieces] of Object.entries(edits)) {
    if (slot.split(/[~@]/)[0] !== surface.split(/[~@]/)[0]) continue;
    for (const k of Object.keys(pieces)) if (copyOf(k) === base) used.add(Number(k.slice(base.length + 1)));
  }
  let n = 1;
  while (used.has(n)) n++;
  return `${base}*${n}`;
}

export function otherSide(surface: string): string | null {
  const base = surface.split(/[~@]/)[0]!;
  const m = /^(card|shape:[a-z0-9-]+):(front|back)$/.exec(base);
  return m ? `${m[1]}:${m[2] === 'front' ? 'back' : 'front'}` : null;
}

/**
 * Stored data → clean edits (unknown or out-of-range values are dropped or clamped). `keepNeutral`: one invitation's own
 * layer, where "back where the design drew it" is a change too (it undoes the design's placement for that customer).
 */
/**
 * A piece's name with its style names as `styleName` gives them now: Next.js 16.4 (live 2026-12-17 18:23 UTC to
 * 2026-12-18) named styles `<6-character code>_<name>`, and the editor saved pieces under those names (`t:ZANNmW_name#0`);
 * they are the same pieces as `t:name#0`. Pictures' names (no prefix) are file names and stay as they are.
 */
export function normalKey(key: string): string {
  const m = /^([tb]:|c\.|l\.|sig\.)([^~#]+)(.*)$/.exec(key);
  if (!m) return key;
  return m[1] + m[2]!.split('>').map((part) => (/^[\w-]{6}_[A-Za-z]/.test(part) ? part.slice(7) : part)).join('>') + m[3];
}

export function parseAssetEdits(raw: unknown, { keepNeutral = false }: { keepNeutral?: boolean } = {}): AssetEdits {
  const out: AssetEdits = {};
  // Kept in the hierarchy's way (`storedEdits`), or under the 2026-12-08 rules (converted below, so nothing moves).
  // One invitation's own changes (`keepNeutral`) are what differs from its design per language: read as they are.
  const chain = !!raw && typeof raw === 'object' && EDITS_FORMAT in (raw as object);
  // Pieces saved under the 16.4 names are the newer moves: they win over the same piece's older entry.
  const newer = new Set<string>();
  if (!raw || typeof raw !== 'object') return out;
  for (const [surface, pieces] of Object.entries(raw as Record<string, unknown>)) {
    if (!SLOT.test(surface) || !pieces || typeof pieces !== 'object') continue;
    // A two-QR, phone or language's own arrangement is kept even when empty: "nothing moved" there, not "as the other".
    if (/[~@]/.test(surface)) out[surface] ??= {};
    for (const [saved, e] of Object.entries(pieces as Record<string, unknown>)) {
      if (!KEY.test(saved) || !e || typeof e !== 'object') continue;
      const key = normalKey(saved);
      const slotted = `${surface}|${key}`;
      if (key !== saved) newer.add(slotted);
      else if (newer.has(slotted)) continue;
      const v = e as Record<string, unknown>;
      const to = typeof v.to === 'string' && (v.to === otherSide(surface) || (copyOf(key) !== null && v.to === surface.split(/[~@]/)[0])) ? v.to : undefined;
      const f = num(v.f, LIMIT.f[0], LIMIT.f[1], 1);
      const edit: AssetEdit = {
        x: num(v.x, to ? 0 : -LIMIT.x, LIMIT.x, 0),
        y: num(v.y, to ? 0 : -LIMIT.y, LIMIT.y, 0),
        s: num(v.s, LIMIT.s[0], LIMIT.s[1], 1),
        r: num(v.r, -LIMIT.r, LIMIT.r, 0),
        ...(Math.abs(f - 1) >= 1e-3 ? { f } : {}),
        ...(to ? { to } : {}),
      };
      const a = parseAreas(v.a);
      if (a) edit.a = a;
      if (Array.isArray(v.b) && v.b.length === 2 && v.b.every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0)) {
        edit.b = [num(v.b[0], 0.01, 3, 0.5), num(v.b[1], 0.005, 10, 0.1)];
      }
      if (v.ah === 'l' || v.ah === 'c' || v.ah === 'r') edit.ah = v.ah;
      if (v.av === 't' || v.av === 'm' || v.av === 'b') edit.av = v.av;
      if (v.h === true) edit.h = true;
      const k = typeof v.k === 'string' && KEY.test(v.k) ? normalKey(v.k) : null;
      if (k && attachable(key) && attachable(k) && k !== key) {
        edit.k = k;
        edit.g = num(v.g, -LIMIT.g, LIMIT.g, 0);
      }
      // A text's area is kept where the text itself isn't moved.
      // (On the two-QR card, a piece back where the design draws it is a move too: it no longer follows the one-QR card.)
      // In the hierarchy, a piece in place in a language below English or in a state is a move too: it no longer
      // follows the language above (or the plain arrangement).
      if (isNeutral(edit) && !keepNeutral && !a && !surface.endsWith(`~${PHOTOS_VARIANT}`) && (!chain || /@en$/.test(surface))) {
        // Put back in place under its newer name: the older move is gone too.
        if (newer.has(slotted)) delete out[surface]?.[key];
        continue;
      }
      (out[surface] ??= {})[key] = edit;
    }
  }
  if (chain && !keepNeutral) dropUnneeded(out);
  return chain || keepNeutral || !Object.keys(out).length ? out : fromLegacy(out);
}

/**
 * A one-arrangement design's phone arrangements (`invitation[@lang]~phone`, owner 2026-12-08, made in the editor's 390 px
 * phone frame) drawn into its one arrangement (owner, 2026-12-29, see `ONE_LAYOUT_SECTIONS`): each piece the owner
 * arranged for phones takes that place on every screen, its shares turned from the phone frame's width into
 * `INVITATION_REF`'s. Returns a new arrangement.
 */
export function foldPhone(given: AssetEdits): AssetEdits {
  const edits: AssetEdits = Object.fromEntries(Object.entries(given).map(([k, v]) => [k, { ...v }]));
  const k = PHONE_FRAME / INVITATION_REF;
  const r = (n: number) => Math.round(n * k * 10000) / 10000;
  for (const slot of Object.keys(edits)) {
    const m = /^(invitation(?:@[a-z]+)?)~phone$/.exec(slot);
    if (!m) continue;
    const base = (edits[m[1]!] ??= {});
    for (const [key, e] of Object.entries(edits[slot]!)) {
      const a = e.a ? Object.fromEntries(Object.entries(e.a).map(([l, v]) => [l, [v[0], v[1], r(v[2]), r(v[3]), v[4]] as Area])) : undefined;
      base[key] = { ...e, x: r(e.x), y: r(e.y), ...(e.g !== undefined ? { g: r(e.g) } : {}), ...(e.b ? { b: [r(e.b[0]), r(e.b[1])] as [number, number] } : {}), ...(a ? { a } : {}) };
    }
    delete edits[slot];
  }
  return edits;
}

/** A piece in place in a language's own arrangement where the language above has it in place too says nothing: dropped. */
function dropUnneeded(all: AssetEdits) {
  for (const [slot, pieces] of Object.entries(all)) {
    const at = parseSlot(slot);
    if (!at || at.variant || at.lang === 'en') continue;
    const above = parentEdits(all, at.surface, null, at.lang ?? MAIN_LANG);
    for (const [key, e] of Object.entries(pieces))
      if (isNeutral(e) && !e.a && (!above[key] || isNeutral(above[key]!))) delete pieces[key];
    if (!at.lang && !Object.keys(pieces).length) delete all[slot];
  }
}

/** Stored areas → clean ones (by language; each a centre, a size and the letters' size it was measured at). */
function parseAreas(raw: unknown): Record<string, Area> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: Record<string, Area> = {};
  for (const [lang, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!LANG.test(lang) || !Array.isArray(v) || v.length !== 5 || !v.every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
    const [cx, cy, w, h, f] = v as number[];
    if (w! <= 0 || h! <= 0) continue;
    out[lang] = [num(cx, -1, 2, 0), num(cy, -1, 6, 0), num(w, 0.001, 3, 1), num(h, 0.001, 10, 1), num(f, LIMIT.f[0], LIMIT.f[1], 1)];
  }
  return Object.keys(out).length ? out : undefined;
}

/** Placement only: a piece where the design draws it (its area, if any, is not a move). */
export const isNeutral = (e: AssetEdit) =>
  !e.h &&
  !e.to &&
  !e.k &&
  !e.b &&
  !e.ah &&
  !e.av && Math.abs(e.x) < 1e-4 && Math.abs(e.y) < 1e-4 && Math.abs(e.s - 1) < 1e-3 && Math.abs(e.r) < 0.05 && Math.abs((e.f ?? 1) - 1) < 1e-3;

/** The slot languages a page in `lang` reads, top first (`null`: Arabic's plain key). An unknown language reads as Arabic. */
export function langLevels(lang: string | null | undefined): (string | null)[] {
  const l = areaLang(lang);
  const at = (LANG_ORDER as readonly string[]).indexOf(l ?? '');
  // An unknown language (or none) reads as Arabic, the main one.
  const i = at < 0 ? LANG_ORDER.indexOf(MAIN_LANG) : at;
  return LANG_ORDER.slice(0, i + 1).map((x) => (x === MAIN_LANG ? null : x));
}

/** The language above this one in the hierarchy (its slot language), or `undefined` for English (the top). */
export function parentLang(lang: string | null | undefined): string | null | undefined {
  const levels = langLevels(lang);
  return levels.length > 1 ? levels[levels.length - 2] : undefined;
}

/** The pieces of a state's slots down the hierarchy to this language, each language's over those above it. */
function mergeDown(all: AssetEdits, surface: string, variant: string | null, levels: (string | null)[]): Record<string, AssetEdit> | undefined {
  let out: Record<string, AssetEdit> | undefined;
  for (const l of levels) {
    const p = all[slotKey(surface, l, variant)];
    if (p) out = { ...out, ...p };
  }
  return out;
}

/**
 * A surface's edits for this page: down the language hierarchy, piece by piece (English, then Arabic, Sorani,
 * Badini to the page's language); in a state (two QR codes, phone), the plain arrangement with the state's own moves
 * over it.
 */
export function editsFor(all: AssetEdits, surface: string, variant: string | null | undefined, lang: string | null = null): Record<string, AssetEdit> | undefined {
  const levels = langLevels(lang);
  const plain = mergeDown(all, surface, null, levels);
  const own = variant ? mergeDown(all, surface, variant, levels) : undefined;
  return plain || own ? { ...plain, ...own } : undefined;
}

/** Only the pieces moved in a state (the two-QR card), down the language hierarchy to this language. */
export function variantOnly(all: AssetEdits, surface: string, variant: string, lang: string | null = null): Record<string, AssetEdit> {
  return mergeDown(all, surface, variant, langLevels(lang)) ?? {};
}

/** What the language above shows on a surface (in its state): what a language's own pieces are measured against. */
export function parentEdits(all: AssetEdits, surface: string, variant: string | null | undefined, lang: string | null | undefined): Record<string, AssetEdit> {
  const up = parentLang(lang);
  return up === undefined ? {} : (editsFor(all, surface, variant, up ?? MAIN_LANG) ?? {});
}

/** The 2026-12-08 rules: a language's own arrangement whole, else Arabic's (but for English); the two-QR card per piece. */
function legacyEditsFor(all: AssetEdits, surface: string, variant: string | null, lang: string): Record<string, AssetEdit> | undefined {
  if (variant === PHOTOS_VARIANT) {
    const l = areaLang(lang);
    const levels = l === 'en' ? ['en'] : l === MAIN_LANG ? [null] : [l, null];
    const plain = levels.map((x) => all[slotKey(surface, x, null)]).find(Boolean);
    const own = levels.map((x) => all[slotKey(surface, x, variant)]).find(Boolean);
    return plain || own ? { ...plain, ...own } : undefined;
  }
  for (const key of legacyChain(surface, lang, variant)) if (all[key]) return all[key];
  return undefined;
}

const NEUTRAL_EDIT: AssetEdit = { x: 0, y: 0, s: 1, r: 0 };
const areasOf = (e: AssetEdit | undefined) => JSON.stringify(e?.a ?? null);

/**
 * Arrangements saved under the 2026-12-08 rules, kept in the hierarchy's way so every language shows exactly what it
 * showed: each language keeps only the pieces that differ from what the languages above it now give (a piece it
 * didn't have that a language above moves is kept in place, as it showed).
 */
export function fromLegacy(legacy: AssetEdits): AssetEdits {
  const out: AssetEdits = {};
  const surfaces = new Map<string, Set<string | null>>();
  for (const key of Object.keys(legacy)) {
    const at = parseSlot(key);
    if (!at) continue;
    const v = surfaces.get(at.surface) ?? new Set<string | null>([null]);
    if (at.variant) v.add(at.variant);
    surfaces.set(at.surface, v);
  }
  for (const [surface, variants] of surfaces)
    for (const variant of [null, ...[...variants].filter(Boolean)] as (string | null)[])
      for (const lang of LANG_ORDER) {
        const want = legacyEditsFor(legacy, surface, variant, lang) ?? {};
        const have = editsFor(out, surface, variant, lang) ?? {};
        const own: Record<string, AssetEdit> = {};
        for (const key of new Set([...Object.keys(want), ...Object.keys(have)])) {
          const w = want[key] ?? NEUTRAL_EDIT;
          const h = have[key] ?? NEUTRAL_EDIT;
          if (!same(w, h) || areasOf(w) !== areasOf(h)) own[key] = w;
        }
        if (Object.keys(own).length) out[slotKey(surface, lang, variant)] = own;
      }
  return out;
}

/** Arrangements as stored: marked as kept in the hierarchy's way (see `EDITS_FORMAT`). */
export function storedEdits(edits: AssetEdits): AssetEdits {
  // The mark is not a slot (`SLOT`), so readers skip it.
  return { ...edits, [EDITS_FORMAT]: 1 } as unknown as AssetEdits;
}

/** A text's area in a language: that language's, else any measured (the owner arranged in another language). */
export function areaFor(edit: AssetEdit | undefined, lang: string | null | undefined): Area | undefined {
  if (!edit?.a) return undefined;
  return (lang ? edit.a[lang] : undefined) ?? Object.values(edit.a)[0];
}

/** The page's language as the areas are kept (`ar-IQ` → `ar`, Badini's `kmr-…` → `bdn`). */
export function areaLang(lang: string | null | undefined): string | null {
  const l = (lang ?? '').toLowerCase();
  if (!l) return null;
  return l.startsWith('kmr') ? 'bdn' : l.split('-')[0]!;
}

/**
 * One invitation's own placement over its design's (owner, 2026-12-03: "edit one invite only if the customer asks"):
 * on every surface it changed, its pieces replace the design's, the design's other pieces stay. A two-QR surface of
 * its own starts from the design's two-QR arrangement, or the design's one-QR one when there is none.
 */
export function layerEdits(design: AssetEdits, own: AssetEdits): AssetEdits {
  const out: AssetEdits = { ...design };
  const over = (key: string, under: Record<string, AssetEdit>, pieces: Record<string, AssetEdit>) => {
    // The design's text areas stay with the pieces this invitation moved.
    const mine = Object.fromEntries(Object.entries(pieces).map(([k, e]) => [k, e.a || !under[k]?.a ? e : { ...e, a: under[k]!.a }]));
    out[key] = { ...under, ...mine };
  };
  // The two-QR card follows the one-QR card piece by piece (`editsFor`): its slot keeps only its own moves, the
  // design's two-QR moves but for the pieces this invitation moved on its one-QR card, then this invitation's own.
  const twoQr = (surface: string, lang: string | null, l: string | null) => {
    const key = slotKey(surface, l, PHOTOS_VARIANT);
    const mineOne = own[slotKey(surface, l, null)] ?? (l ? own[slotKey(surface, null, null)] : undefined) ?? {};
    const theirs = Object.fromEntries(Object.entries(variantOnly(design, surface, PHOTOS_VARIANT, lang)).filter(([k]) => !mineOne[k]));
    const mineTwo = own[key] ?? (l ? own[slotKey(surface, null, PHOTOS_VARIANT)] : undefined);
    if (mineTwo || Object.keys(theirs).length || design[key]) over(key, theirs, mineTwo ?? {});
  };
  for (const [key, pieces] of Object.entries(own)) {
    const at = parseSlot(key);
    if (!at || at.variant === PHOTOS_VARIANT) continue;
    over(key, editsFor(design, at.surface, at.variant, at.lang) ?? {}, pieces);
    // Saved before arrangements had languages: they lie over every language's too (an invitation has one).
    if (!at.lang)
      for (const l of ARRANGE_LANGS) {
        const k = slotKey(at.surface, l, at.variant);
        if (l !== MAIN_LANG && !own[k]) over(k, editsFor(design, at.surface, at.variant, l) ?? {}, pieces);
      }
  }
  // Every two-QR card this invitation changed something on (on either card).
  const done = new Set<string>();
  for (const key of Object.keys(own)) {
    const at = parseSlot(key);
    if (!at || (at.variant && at.variant !== PHOTOS_VARIANT) || at.surface === 'invitation') continue;
    for (const l of at.lang ? [at.lang] : ARRANGE_LANGS) {
      const lang = l === MAIN_LANG ? null : l;
      const id = `${at.surface}@${lang}`;
      if (done.has(id)) continue;
      done.add(id);
      twoQr(at.surface, l, lang);
    }
  }
  return out;
}

/** Two placements alike (where, size, turn, letters, side, frame). */
export const same = (a: AssetEdit, b: AssetEdit) =>
  Boolean(a.h) === Boolean(b.h) &&
  a.to === b.to &&
  a.k === b.k &&
  Math.abs((a.g ?? 0) - (b.g ?? 0)) < 1e-4 &&
  a.ah === b.ah &&
  a.av === b.av &&
  String(a.b ?? '') === String(b.b ?? '') && Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4 && Math.abs(a.s - b.s) < 1e-3 && Math.abs(a.r - b.r) < 0.05 && Math.abs((a.f ?? 1) - (b.f ?? 1)) < 1e-3;

/**
 * What one invitation changed on a surface: the pieces placed otherwise than its design places them (a piece put back
 * where the design drew it, though the design moved it, is kept as a neutral change).
 */
export function ownChanges(design: AssetEdits, surface: string, edits: Record<string, AssetEdit>): Record<string, AssetEdit> {
  const at = parseSlot(surface);
  const NEUTRAL: AssetEdit = { x: 0, y: 0, s: 1, r: 0 };
  const out: Record<string, AssetEdit> = {};
  if (at?.variant === PHOTOS_VARIANT) {
    // The two-QR card keeps only its own moves: those the design's two-QR card doesn't make already.
    const theirs = variantOnly(design, at.surface, PHOTOS_VARIANT, at.lang);
    for (const [key, e] of Object.entries(edits)) if (!theirs[key] || !same(e, theirs[key]!)) out[key] = e;
    return out;
  }
  const theirs = (at && editsFor(design, at.surface, at.variant, at.lang)) || {};
  for (const [key, e] of Object.entries(edits)) if (!same(e, theirs[key] ?? NEUTRAL)) out[key] = e;
  // A piece the design moved that the editor no longer lists as moved: put back for this invitation.
  for (const key of Object.keys(theirs)) if (!edits[key] && !isNeutral(theirs[key]!)) out[key] = NEUTRAL;
  return out;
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

/**
 * An element's style name, stable across builds: `print-module__Q_Laba__cardThanks` → `cardThanks` (Next.js before
 * 16.4), `Q_Laba_cardThanks` → `cardThanks` (from 16.4: a 6-character code, itself possibly with `_` or `-`, then `_`).
 * The owner's arrangements are saved under these names, so both must give the same one.
 */
export function styleName(cls: string): string | null {
  const now = /^[\w-]{6}_([A-Za-z][\w-]*)$/.exec(cls);
  const last = now ? now[1]! : cls.includes('__') ? cls.split('__').pop()! : cls;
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
  // Lines and drawings found by `looseDecoration` come last (the editor's first piece stays as it was).
  const later: Piece[] = [];
  const inside = (el: Element) => taken.some((t) => t.contains(el));
  for (const el of Array.from(surface.querySelectorAll<HTMLElement>('*'))) {
    if (el.closest(NOT_PIECE) || inside(el)) continue;
    if (el instanceof HTMLImageElement) {
      const src = el.currentSrc || el.src;
      if (!src) continue;
      // The customer's signature (owner, 2026-12-18): one name for every customer's (their pictures' names differ).
      const sig = signatureName(el, surface);
      if (sig) {
        const holder = (el.closest('[data-bahja-signature]') as HTMLElement | null) ?? el;
        if (!out.some((p) => p.el === holder)) out.push(piece(holder, `sig.${sig}`, 'deco'));
        taken.push(holder);
        continue;
      }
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
    // A decoration drawn by the design's styles, not a picture (owner, 2026-12-12: the little «—◇—» between two
    // texts): no words or pictures in it, lines or colour on it, not the page itself. Named `c.<style>#n`. Printed
    // cards and shapes only: an online invitation's are its backgrounds, envelopes and animations.
    const drawn = withPlace ? null : drawnDecoration(el, surfaceArea);
    if (drawn) {
      out.push(piece(el, `c.${drawn}`, 'deco'));
      taken.push(el);
      continue;
    }
    // Every other line or drawing on a card or shape is a piece too (owner, 2026-12-18: «every single thing is
    // editable, every line too»): a drawing (`<svg>`, e.g. a leafy rule or the swashes around «and»), a line or colour
    // without a style name of its own, or a frame larger than half the side. Named after their nearest styled
    // container (`l.<style>>svg#n`). Their own prefix, so no older piece changes name (`c.`'s count), and they don't take
    // what is inside them (a frame's own decorations stay pieces of their own).
    const loose = withPlace ? null : looseDecoration(el, surface, surfaceArea);
    if (loose) {
      later.push(piece(el as HTMLElement, `l.${loose}`, 'deco'));
      if (el instanceof SVGSVGElement) taken.push(el);
      continue;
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
  return [...out, ...later];
}

/** Controls and the like are never decorations to move. */
const CONTROL = 'button, a, input, select, textarea, label, [role="button"], [role="slider"], [data-bahja-extra-qr]';

/**
 * Not drawn by the design. A piece the owner hid or sent to the other side still counts (it keeps its name, and the
 * pieces after it keep theirs).
 */
function unseen(el: Element, cs: CSSStyleDeclaration) {
  return cs.display === 'none' || Number(cs.opacity) === 0 || (cs.visibility === 'hidden' && !el.closest('[data-asset-hidden], [data-asset-sent]'));
}

/** Whether an element draws something itself: a line, a colour, or a drawn `::before` / `::after`. */
function drawsItself(el: Element) {
  const cs = getComputedStyle(el);
  if (unseen(el, cs)) return false;
  const line = (w: string, st: string) => parseFloat(w) > 0 && st !== 'none' && st !== 'hidden';
  if (line(cs.borderTopWidth, cs.borderTopStyle) || line(cs.borderBottomWidth, cs.borderBottomStyle) || line(cs.borderLeftWidth, cs.borderLeftStyle) || line(cs.borderRightWidth, cs.borderRightStyle)) return true;
  if (!/rgba\([^)]*,\s*0\)|transparent/.test(cs.backgroundColor)) return true;
  if (cs.backgroundImage !== 'none' && cs.backgroundImage.includes('gradient')) return true;
  for (const pseudo of ['::before', '::after']) {
    const p = getComputedStyle(el, pseudo);
    if (p.content && p.content !== 'none' && p.content !== 'normal' && p.display !== 'none') return true;
  }
  return false;
}

/**
 * An element that is a decoration drawn by the design's styles (no picture, no words): its style name, or null. It, or
 * something inside it, draws a line or a colour; it is visible and smaller than half the surface (a larger one is the
 * page or its frame).
 */
function drawnDecoration(el: Element, surfaceArea: number): string | null {
  if (!(el instanceof HTMLElement) || el.textContent?.trim() || el.querySelector('img, video, canvas, iframe') || el.closest(CONTROL)) return null;
  const name = ownName(el);
  if (!name) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 2 || r.width * r.height > 0.5 * surfaceArea) return null;
  if (getComputedStyle(el).position === 'fixed') return null;
  if (drawsItself(el)) return name;
  if (el.querySelector('svg')) return name;
  for (const c of Array.from(el.querySelectorAll('*')).slice(0, 12)) if (drawsItself(c)) return name;
  return null;
}

/**
 * A line or drawing that `drawnDecoration` leaves out (printed cards and shapes): an `<svg>` drawing of its own (not
 * inside another), or an element without words or pictures that draws a line or colour itself, with no style name or
 * larger than half the side (a frame). Its name, or null. The page itself (almost the whole side) is never one.
 */
function looseDecoration(el: Element, surface: Element, surfaceArea: number): string | null {
  const svg = el instanceof SVGSVGElement;
  if (!svg && !(el instanceof HTMLElement)) return null;
  if (svg && el.parentElement?.closest('svg')) return null;
  // A drawing may hold words (an arch's curved text): it moves as one.
  if (el.closest(CONTROL) || (!svg && (el.textContent?.trim() || el.querySelector('img, video, canvas, iframe, svg')))) return null;
  const cs = getComputedStyle(el);
  if (unseen(el, cs) || cs.position === 'fixed') return null;
  const r = el.getBoundingClientRect();
  // Thin lines too (a 1px rule, across or down).
  if (Math.max(r.width, r.height) < 4 || Math.min(r.width, r.height) < 0.5 || r.width * r.height > 0.85 * surfaceArea) return null;
  if (!svg && !drawsItself(el)) return null;
  const own = ownName(el);
  if (own) return own;
  const holder = el.parentElement?.closest('[class]');
  const hn = holder && surface.contains(holder) ? ownName(holder) : null;
  return `${hn ? `${hn}>` : ''}${el.tagName.toLowerCase()}`;
}

/** A customer's signature picture: the theme SDK's `<Signature>`, or a picture whose style is named for it. */
function signatureName(img: HTMLImageElement, surface: Element): string | null {
  const sdk = img.closest('[data-bahja-signature]');
  if (sdk && surface.contains(sdk)) return 'signature';
  const own = ownName(img);
  return own && /signature/i.test(own) ? own : null;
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
  const base = copyOf(key);
  if (base) return resolvePiece(surface, base, pieces);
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
  place(el, edit, width);
  hide(el, Boolean(edit?.h && !edit.to));
}

/** A hidden piece: not drawn, its room kept (the editor shows `[data-asset-hidden]` faded). */
function hide(el: HTMLElement, on: boolean) {
  if (on) {
    el.style.visibility = 'hidden';
    el.dataset.assetHidden = '1';
  } else if (el.dataset.assetHidden) {
    if (!el.dataset.assetSent) el.style.visibility = '';
    delete el.dataset.assetHidden;
  }
}

function place(el: HTMLElement, edit: AssetEdit | undefined, width: number) {
  clearBox(el);
  // Moved under the piece it is attached to last time: placed again from the owner's own place.
  if (el.dataset.assetFollowed !== undefined) {
    if (!el.dataset.assetMoved) el.style.translate = '';
    delete el.dataset.assetFollowed;
  }
  // Letters made smaller to stay in their area last time: measured again from the owner's own size.
  if (el.dataset.assetFitted) {
    el.style.zoom = '';
    if (!el.dataset.assetMoved) el.style.translate = '';
    delete el.dataset.assetFitted;
  }
  if (!edit || isNeutral(edit) || edit.to) {
    if (el.dataset.assetMoved) {
      el.style.translate = '';
      el.style.scale = '';
      el.style.rotate = '';
      setLetters(el, 1);
      delete el.dataset.assetMoved;
    }
    delete el.dataset.assetPinned;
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
  delete el.dataset.assetPinned;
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
  copy.style.visibility = edit.h ? 'hidden' : 'visible';
  if (edit.h) copy.dataset.assetHidden = '1';
  else delete copy.dataset.assetHidden;
  // The copy is drawn, not sent (its QR caption is kept visible like any card's).
  delete copy.dataset.assetSent;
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
  // Its own frame and side, from its top-left corner.
  if (edit.ah) alignAcross(copy, edit.ah, getComputedStyle(copy));
  if (edit.b) {
    const H = (edit.b[1] * width) / f;
    Object.assign(copy.style, { width: `${(edit.b[0] * width) / f}px`, height: 'auto', paddingTop: '0px' });
    const room = H - copy.offsetHeight;
    if (room > 0) copy.style.paddingTop = `${edit.av === 't' ? 0 : edit.av === 'b' ? room : room / 2}px`;
    copy.style.height = `${H}px`;
  }
  return copy;
}

/**
 * A piece's area as drawn now (`Area`): its centre without the owner's shift, its size before the owner's scale (both
 * as shares of the surface's width), its letters' size. Layout sizes, so the design's own animations don't count.
 */
export function measureArea(el: HTMLElement, surface: HTMLElement, edit: AssetEdit | undefined): Area | null {
  const sw = surface.offsetWidth;
  const sr = surface.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!sw || !sr.width || r.width < 1 || r.height < 1) return null;
  const { w, h } = layoutSize(el, surface);
  const cx = (r.left + r.width / 2 - sr.left) / sr.width - (edit?.x ?? 0);
  const cy = (r.top + r.height / 2 - sr.top) / sr.width - (edit?.y ?? 0) - followShift(el);
  const k = (n: number) => Math.round(n * 10000) / 10000;
  return [k(cx), k(cy), k(w), k(h), edit?.f ?? 1];
}

type Zoomed = HTMLElement & { currentCSSZoom?: number };

/** An element's layout size (with its letters' zoom, not its transforms) as shares of the surface's width. */
function layoutSize(el: HTMLElement, surface: HTMLElement) {
  const z = ((el as Zoomed).currentCSSZoom ?? 1) / ((surface as Zoomed).currentCSSZoom ?? 1);
  const sw = surface.offsetWidth || 1;
  return { w: (Math.max(el.offsetWidth, el.scrollWidth) * z) / sw, h: (Math.max(el.offsetHeight, el.scrollHeight) * z) / sw };
}

/**
 * The most room a text may take with the owner's letters' size: its area, grown or shrunk with the letters when the
 * owner changed them after measuring (shares of the surface's width, before the owner's scale).
 */
export function areaLimit(area: Area, edit: AssetEdit | undefined) {
  const k = (edit?.f ?? 1) / area[4];
  return { w: area[2] * k, h: area[3] * k };
}

/**
 * Keeps a text inside its area: when it is drawn larger (a longer text, wider letters than the longest sample), its
 * letters get smaller until it fits. A size it can't change that way (a block as wide as its column) is left alone.
 */
export function fitInto(el: HTMLElement, surface: HTMLElement, edit: AssetEdit, area: Area, width: number) {
  const max = areaLimit(area, edit);
  const dims = new Set<'w' | 'h'>(['w', 'h']);
  const f0 = edit.f ?? 1;
  let f = f0;
  let now = layoutSize(el, surface);
  for (let i = 0; i < 10; i++) {
    const over = [...dims].filter((d) => now[d] > max[d] * 1.01);
    if (!over.length) break;
    const next = Math.max(0.2, f * Math.min(...over.map((d) => max[d] / now[d])) * 0.98);
    if (next >= f) break;
    f = next;
    el.style.zoom = String(f);
    if (el.dataset.assetMoved) el.style.translate = `${((edit.x * width) / f).toFixed(2)}px ${((edit.y * width) / f).toFixed(2)}px`;
    el.dataset.assetFitted = '1';
    const was = now;
    now = layoutSize(el, surface);
    for (const d of over) if (now[d] > was[d] * 0.995) dims.delete(d);
  }
  return f;
}

/**
 * A card's QR code stays where the owner put it, however long the texts are (owner, 2026-12-07: two QR codes aligned
 * with every text at its longest came apart on a real card, because the design's QR sits below the texts and moved up
 * with shorter ones, while the platform's second QR is placed on its own and stayed). Its centre in «Longest texts»
 * (`heldArea`) is where it is drawn from then on, in every language, the owner's shift on top.
 */
export function pinInPlace(el: HTMLElement, surface: HTMLElement, edit: AssetEdit, area: Area, width: number) {
  const sr = surface.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!sr.width || r.width < 1) return;
  const shift = el.dataset.assetMoved ? edit : { x: 0, y: 0 };
  const dx = area[0] - ((r.left + r.width / 2 - sr.left) / sr.width - shift.x);
  const dy = area[1] - ((r.top + r.height / 2 - sr.top) / sr.width - shift.y);
  if (Math.abs(dx) < 2e-4 && Math.abs(dy) < 2e-4) return;
  // How far the design would have drawn it from its place (shares of the width), for checks.
  el.dataset.assetPinned = `${dx.toFixed(4)} ${dy.toFixed(4)}`;
  el.style.translate = `${((edit.x + dx) * width).toFixed(2)}px ${((edit.y + dy) * width).toFixed(2)}px`;
  if (!el.dataset.assetMoved) {
    el.style.scale = String(edit.s);
    el.style.rotate = `${edit.r}deg`;
    el.dataset.assetMoved = '1';
  }
}

/** Whether a piece's place is held (`pinInPlace`): QR codes on a printed card or shape, not the scrolling invitation. */
export const pinned = (surface: string, kind: Piece['kind'] | undefined) => kind === 'qr' && surface !== 'invitation';

/**
 * Where a held QR code is drawn from: the place recorded the first time «Longest texts» showed it, whatever the page's
 * language (owner, 2026-12-07: the platform's photo QR is drawn on the right in Arabic and on the left in English, so
 * a place kept per language put an Arabic arrangement elsewhere in English).
 */
export const heldArea = (edit: AssetEdit | undefined): Area | undefined => (edit?.a ? Object.values(edit.a)[0] : undefined);

/** The element styles a text's frame changes (kept as they were, to put back). */
const BOX_PROPS = [
  'width',
  'height',
  'min-width',
  'max-width',
  'min-height',
  'max-height',
  'box-sizing',
  'flex',
  'text-align',
  'justify-content',
  'align-items',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding-top',
  'translate',
] as const;

/** Puts a text's own frame and alignment back to the design's (see `applyBox`). */
export function clearBox(el: HTMLElement) {
  const saved = el.dataset.assetBox;
  if (saved === undefined) return;
  const was = JSON.parse(saved) as Record<string, string>;
  for (const p of BOX_PROPS) if (p !== 'translate') el.style.setProperty(p, was[p] ?? '');
  delete el.dataset.assetBox;
  delete el.dataset.assetAlign;
}

/** Words inside a text follow the side the owner chose, even where the design set their own (one rule per page). */
function alignRule(doc: Document) {
  if (doc.getElementById('asset-align-rule')) return;
  const style = doc.createElement('style');
  style.id = 'asset-align-rule';
  style.textContent = '[data-asset-align] *{text-align:inherit!important}';
  doc.head.appendChild(style);
}

/** Where the text sits across its frame, as the element's own styles (`flex` boxes lay their parts out themselves). */
function alignAcross(el: HTMLElement, h: HAlign, cs: { display: string; flexDirection: string; direction: string }) {
  el.style.textAlign = h === 'l' ? 'left' : h === 'r' ? 'right' : 'center';
  el.dataset.assetAlign = h;
  alignRule(el.ownerDocument);
  if (!cs.display.includes('flex')) return;
  const ltr = cs.direction !== 'rtl';
  const along = cs.flexDirection.startsWith('row');
  const reversed = cs.flexDirection.endsWith('reverse');
  const start = h === 'c' ? 'center' : (h === 'l') === (ltr !== (along && reversed)) ? 'flex-start' : 'flex-end';
  if (along) el.style.justifyContent = start;
  else el.style.alignItems = start;
}

/**
 * A text in the owner's own frame (owner, 2026-12-11: "free form the square a text is in, and inside it put the text in
 * the middle or left or right"): the text is drawn `b` wide and high (shares of the surface's width; the owner's scale on
 * top), its lines wrapping to that width, on the side across (`ah`) and up–down (`av`, the middle unless chosen) the
 * owner picked. The frame keeps the centre the design gave the text (the owner's shift on top), and takes as much room
 * among the design's other pieces as the text did, so nothing around it moves. When the text is longer than its frame,
 * its letters get smaller until it fits (`fit`), as with the measured areas. `width`: the surface's width on screen.
 * Alignment alone (no frame): the text's lines on that side.
 */
export function applyBox(el: HTMLElement, surface: HTMLElement, edit: AssetEdit, width: number, fit = true) {
  if (!edit.b && !edit.ah) return;
  const was: Record<string, string> = {};
  for (const p of BOX_PROPS) was[p] = el.style.getPropertyValue(p);
  el.dataset.assetBox = JSON.stringify(was);
  const cs = getComputedStyle(el);
  const look = { display: cs.display, flexDirection: cs.flexDirection, direction: cs.direction };
  if (edit.ah) alignAcross(el, edit.ah, look);
  if (!edit.b) return;
  const px = (p: string) => parseFloat(cs.getPropertyValue(p)) || 0;
  const margin = { t: px('margin-top'), r: px('margin-right'), b: px('margin-bottom'), l: px('margin-left') };
  const padTop = px('padding-top');
  const before = el.getBoundingClientRect();
  const nat = { w: el.offsetWidth, h: el.offsetHeight };
  const sw = shareBase(surface);
  const ow = surface.offsetWidth || 1;
  const screen = (surface.getBoundingClientRect().width || ow) / ow;
  const f0 = edit.f ?? 1;
  let f = f0;
  // Sizes in the element's own pixels at its letters' size (the surface's pixels divided by its zoom).
  const size = () => {
    const z = ((el as Zoomed).currentCSSZoom ?? 1) / ((surface as Zoomed).currentCSSZoom ?? 1);
    const W = (edit.b![0] * sw) / z;
    const H = (edit.b![1] * sw) / z;
    const nw = (nat.w * f0) / f;
    const nh = (nat.h * f0) / f;
    Object.assign(el.style, { boxSizing: 'border-box', flex: '0 0 auto', width: `${W}px`, minWidth: '0', maxWidth: 'none', height: 'auto', minHeight: '0', maxHeight: 'none', paddingTop: `${padTop}px` });
    const hc = el.offsetHeight;
    const room = H - hc;
    if (room > 0) el.style.paddingTop = `${padTop + (edit.av === 't' ? 0 : edit.av === 'b' ? room : room / 2)}px`;
    el.style.height = `${H}px`;
    // The same room among the other pieces as the design's text took: its margins make up the difference.
    el.style.marginLeft = `${margin.l + (nw - W) / 2}px`;
    el.style.marginRight = `${margin.r + (nw - W) / 2}px`;
    el.style.marginTop = `${margin.t + (nh - H) / 2}px`;
    el.style.marginBottom = `${margin.b + (nh - H) / 2}px`;
    return hc > H * 1.01 || el.scrollWidth > el.clientWidth * 1.01 + 1;
  };
  let over = size();
  for (let i = 0; fit && over && i < 10 && f > 0.2; i++) {
    const H = edit.b[1] * sw;
    const hc = layoutSize(el, surface).h * ow;
    f = Math.max(0.2, f * Math.min(0.97, Math.sqrt(H / Math.max(hc, 1))));
    el.style.zoom = String(f);
    el.dataset.assetFitted = '1';
    over = size();
  }
  // The frame's centre where the text's was (the owner's shift kept).
  const k = screen * (((el as Zoomed).currentCSSZoom ?? 1) / ((surface as Zoomed).currentCSSZoom ?? 1));
  const base = el.dataset.assetMoved ? { x: (edit.x * width) / f, y: (edit.y * width) / f } : { x: 0, y: 0 };
  el.style.translate = `${base.x.toFixed(2)}px ${base.y.toFixed(2)}px`;
  const after = el.getBoundingClientRect();
  const dx = (before.left + before.width / 2 - (after.left + after.width / 2)) / k;
  const dy = (before.top + before.height / 2 - (after.top + after.height / 2)) / k;
  if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) el.style.translate = `${(base.x + dx).toFixed(2)}px ${(base.y + dy).toFixed(2)}px`;
}

/**
 * Context for placing pieces: the card's QR fingerprints, its state (two QR codes), the page's language (which text
 * areas), and `fit: false` where texts may outgrow their areas (the editor's «Longest texts» view, which measures them).
 */
/** `screen`: which arrangement of the invitation (by the window's width when not given). */
export type PlaceContext = {
  qr?: readonly (string | null)[];
  variant?: string | null;
  lang?: string | null;
  fit?: boolean;
  screen?: Screen | null;
  /** One arrangement of the invitation for every screen (`oneLayout`, see `ONE_LAYOUT_SECTIONS`). */
  one?: boolean;
};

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
  const folded = ctx.one ? foldPhone(edits) : edits;
  for (const surface of surfaces) {
    const name = surface.dataset.assetSurface!;
    // A wedding, newborn… design's invitation: one arrangement for every screen (`ONE_LAYOUT_SECTIONS`).
    const one = name === 'invitation' && !!ctx.one;
    if (one) surface.dataset.assetOne = '1';
    else delete surface.dataset.assetOne;
    const variant = one ? null : name === 'invitation' ? ((ctx.screen ?? screenOf(surface)) === 'phone' ? PHONE_VARIANT : null) : ctx.variant;
    const lang = areaLang(ctx.lang ?? surface.closest('[lang]')?.getAttribute('lang'));
    const mine = editsFor(one ? folded : edits, name, variant, lang) ?? {};
    const width = shareUnit(surface);
    // Other designs on a phone: a piece the owner hasn't arranged for phones comes from the computer arrangement, whose
    // moves, text areas and frames are shares of a computer window's width. As shares of a phone's width they shrank
    // every text to a fifth (owner, 2026-12-29), so such a piece is placed and framed as on a computer `COMPUTER_REF`
    // wide, and the measured areas (fitted to the computer's line breaks) don't shrink its letters.
    const phoneOwn = variant === PHONE_VARIANT ? variantOnly(edits, name, PHONE_VARIANT, lang) : null;
    const computerFrame = (key: string) => phoneOwn !== null && !(key in phoneOwn) && width < COMPUTER_REF;
    const sw = surface.offsetWidth || width;
    const pieces = findPieces(surface, ctx.qr);
    const touched = new Set<HTMLElement>();
    const scaleOf = one
      ? designScale(surface, Object.keys(mine).flatMap((key) => {
          const el = !copyOf(key) && resolvePiece(surface, key, pieces);
          return el ? [el] : [];
        }))
      : () => 1;
    for (const [key, edit] of Object.entries(mine)) {
      const el = resolvePiece(surface, key, pieces);
      if (!el) continue;
      // A copy: drawn from its original where the owner put it; the original itself is left as it is.
      if (copyOf(key)) {
        const target = edit.to ? byName.get(edit.to) : undefined;
        if (target && !target.closest('[data-asset-offpage]')) copies.push(placeCopy(el, name, key, edit, target));
        continue;
      }
      touched.add(el);
      const k = scaleOf(el);
      const fromComputer = computerFrame(key);
      const at = fromComputer ? COMPUTER_REF : width * k;
      applyEdit(el, edit, at);
      // A text stays inside its area (its letters smaller when it would outgrow it).
      const kind = pieces.find((p) => p.el === el)?.kind;
      // The owner's own frame (and side) for a text: it replaces the measured area.
      const boxed = !edit.to && (kind === 'text' || kind === 'block') && Boolean(edit.b || edit.ah);
      const framed = !edit.b
        ? edit
        : fromComputer
          ? { ...edit, b: [Math.min(1, (edit.b[0] * COMPUTER_REF) / sw), (edit.b[1] * COMPUTER_REF) / sw] as [number, number] }
          : k === 1
            ? edit
            : { ...edit, b: [edit.b[0] * k, edit.b[1] * k] as [number, number] };
      if (boxed) applyBox(el, surface, framed, at, ctx.fit !== false);
      // A one-arrangement invitation's measured areas were shares of the owner's window, fitted to its line breaks: there
      // the owner's frames alone keep a text's letters in check (see `ONE_LAYOUT_SECTIONS`).
      const area = ctx.fit === false || edit.to || edit.b || one || fromComputer ? undefined : areaFor(edit, lang);
      if (area && kind === 'text') fitInto(el, surface, edit, area, width);
      // A card's QR code: where «Longest texts» first drew it, whatever the texts' length and the language (every view).
      const held = edit.to || !pinned(name, kind) ? undefined : heldArea(edit);
      if (held) pinInPlace(el, surface, edit, held, width);
      if (edit.to) {
        const target = byName.get(edit.to);
        // Drawn only on the visible side (the off-page copy is just where it comes from).
        if (target && !target.closest('[data-asset-offpage]')) copies.push(placeCopy(el, name, key, edit, target));
      }
    }
    // Pieces no longer changed go back to where the design put them.
    for (const el of Array.from(surface.querySelectorAll<HTMLElement>('[data-asset-moved], [data-asset-sent], [data-asset-fitted], [data-asset-followed], [data-asset-hidden]'))) if (!touched.has(el)) applyEdit(el, undefined, width);
    // Then the attached pieces go under theirs, now that every piece is where it will be drawn.
    follow(surface, mine, pieces, scaleOf);
  }
  return copies;
}

/** How far a piece was moved under the piece it is attached to (a share of the side's width), or 0. */
export function followShift(el: HTMLElement) {
  return Number(el.dataset.assetFollowed ?? 0) || 0;
}

/**
 * Where a piece's drawing is, up and down (screen px): its words' lines and pictures, not its empty room (a text's frame,
 * its line spacing above and below), so "under the paragraph" means under its last line. Null when nothing shows.
 */
export function inkBox(el: Element): { top: number; bottom: number } | null {
  const range = el.ownerDocument.createRange();
  range.selectNodeContents(el);
  let top = Infinity;
  let bottom = -Infinity;
  for (const r of Array.from(range.getClientRects())) {
    if (r.width < 0.5 || r.height < 0.5) continue;
    top = Math.min(top, r.top);
    bottom = Math.max(bottom, r.bottom);
  }
  if (top < bottom) return { top, bottom };
  // A picture or a drawn decoration: the element itself.
  const r = el.getBoundingClientRect();
  return r.width >= 0.5 && r.height >= 0.5 ? { top: r.top, bottom: r.bottom } : null;
}

/** The gap between a piece and the one above it as drawn now (a share of the side's width): what `follow` keeps. */
export function gapBetween(surface: HTMLElement, above: Element, below: Element): number | null {
  const a = inkBox(above);
  const b = inkBox(below);
  const w = shareUnit(surface);
  return a && b && w ? Math.round(((b.top - a.bottom) / w) * 10000) / 10000 : null;
}

/** The pieces a piece is attached under, nearest first (stops at a loop). */
function chainOf(mine: Record<string, AssetEdit>, key: string): string[] {
  const out: string[] = [];
  for (let k = mine[key]?.k; k && !out.includes(k) && k !== key && out.length < 20; k = mine[k]?.k) out.push(k);
  return out;
}

/**
 * Attached pieces under theirs (owner, 2026-12-16): each moved up or down until its top is its gap under the last line
 * of the piece it is attached to, parents first (a separator under the names under the paragraph). Only up and down:
 * the owner's own place across, size and turn stay. Under a piece not on the page (an empty part the design leaves
 * out), it goes under the piece that one is attached to. A piece sent to the other side, or attached under one that
 * is, stays where the owner put it.
 */
export function follow(surface: HTMLElement, mine: Record<string, AssetEdit>, pieces: Piece[], scaleOf: (el: HTMLElement) => number = () => 1) {
  const links = Object.entries(mine).filter(([key, e]) => e.k && !e.to && attachable(key));
  if (!links.length) return;
  links.sort(([a], [b]) => chainOf(mine, a).length - chainOf(mine, b).length);
  const sr = surface.getBoundingClientRect();
  const sw = surface.offsetWidth || sr.width;
  if (!sr.width || !sw) return;
  const unit = shareUnit(surface);
  for (const [key, e] of links) {
    // A loop (only stored data can make one; the editor doesn't) is left alone.
    const chain = chainOf(mine, key);
    if (mine[chain[chain.length - 1]!]?.k === key) continue;
    const el = resolvePiece(surface, key, pieces);
    const b = el && inkBox(el);
    if (!el || !b) continue;
    // Under the piece it is attached to, or, when the design left that one out (the customer wrote no paragraph),
    // under the piece that one is attached to, and so on: no hole where the empty part would be.
    let a: { top: number; bottom: number } | null = null;
    for (const up of chain) {
      if (mine[up]?.to) break;
      const above = resolvePiece(surface, up, pieces);
      a = above && !el.contains(above) && !above.contains(el) ? inkBox(above) : null;
      if (a) break;
    }
    if (!a) continue;
    const dy = a.bottom + (e.g ?? 0) * unit * scaleOf(el) - b.top;
    if (Math.abs(dy) < 0.3) continue;
    // Screen px → the element's own px (the page's scale on screen, the letters' zoom).
    const k = (sr.width / sw) * (((el as Zoomed).currentCSSZoom ?? 1) / ((surface as Zoomed).currentCSSZoom ?? 1));
    const [tx = '0', ty = '0'] = (el.style.translate || '0px 0px').split(/\s+/);
    el.style.translate = `${parseFloat(tx) || 0}px ${((parseFloat(ty) || 0) + dy / k).toFixed(2)}px`;
    el.dataset.assetFollowed = String(Math.round(((followShift(el) * unit + dy) / unit) * 10000) / 10000);
  }
}
