/**
 * The owner's own placement of a design's decorations (owner, 2026-12-02: "move the assets myself instead of telling
 * you every time"), for the online invitation and every printable card side, per design version.
 *
 * Nothing in a design has to be written for it: on each surface (`data-asset-surface`: `invitation`, `card:front`,
 * `card:back`, `shape:<key>:<side>`) every decoration piece is found by itself (an `<img>` of the design's artwork, or
 * an element painted with a background picture) and named by its artwork file and its place among the pieces with that
 * file (`deco-c#0`). A change is a shift (as a share of the surface's width, so it looks the same on every screen and
 * on paper), a size and a turn, applied with the separate `translate`, `scale` and `rotate` properties, so the design's
 * own transforms and animations keep working.
 */

export type AssetEdit = { x: number; y: number; s: number; r: number };
/** By surface, then by piece. */
export type AssetEdits = Record<string, Record<string, AssetEdit>>;

const LIMIT = { x: 1, y: 3, s: [0.2, 4], r: 180 } as const;

const num = (v: unknown, lo: number, hi: number, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback);

/** Stored data → clean edits (unknown or out-of-range values are dropped or clamped). */
export function parseAssetEdits(raw: unknown): AssetEdits {
  const out: AssetEdits = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [surface, pieces] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-z0-9:-]{1,60}$/.test(surface) || !pieces || typeof pieces !== 'object') continue;
    for (const [key, e] of Object.entries(pieces as Record<string, unknown>)) {
      if (!/^[\w.-]{1,80}#\d{1,3}$/.test(key) || !e || typeof e !== 'object') continue;
      const v = e as Record<string, unknown>;
      const edit = { x: num(v.x, -LIMIT.x, LIMIT.x, 0), y: num(v.y, -LIMIT.y, LIMIT.y, 0), s: num(v.s, LIMIT.s[0], LIMIT.s[1], 1), r: num(v.r, -LIMIT.r, LIMIT.r, 0) };
      if (isNeutral(edit)) continue;
      (out[surface] ??= {})[key] = edit;
    }
  }
  return out;
}

export const isNeutral = (e: AssetEdit) => Math.abs(e.x) < 1e-4 && Math.abs(e.y) < 1e-4 && Math.abs(e.s - 1) < 1e-3 && Math.abs(e.r) < 0.05;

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

/** Customer pictures, QR codes and platform parts are never "decorations". */
const NOT_DECORATION = '[data-bahja-referral], [data-bahja-signature-pad], [data-bahja-photo], [data-watermark], [role="note"]';

/** A surface's decoration pieces, in page order, with their names. Runs in the browser. */
export function findPieces(surface: Element): { el: HTMLElement; key: string }[] {
  const out: { el: HTMLElement; key: string }[] = [];
  const seen = new Map<string, number>();
  const box = surface.getBoundingClientRect();
  const surfaceArea = Math.max(1, box.width * box.height);
  for (const el of surface.querySelectorAll<HTMLElement>('*')) {
    if (el.closest(NOT_DECORATION)) continue;
    let src: string | null = null;
    if (el instanceof HTMLImageElement) {
      src = el.currentSrc || el.src;
      if (!src || src.startsWith('data:') || /\/media\/(photos|uploads|videos)\//.test(src)) continue;
    } else {
      const bg = getComputedStyle(el).backgroundImage;
      const m = bg && bg !== 'none' ? /url\(["']?([^"')]+)["']?\)/.exec(bg) : null;
      if (!m) continue;
      // A background on (almost) the whole surface is the page itself, not a piece to move.
      const r = el.getBoundingClientRect();
      if (r.width * r.height > 0.85 * surfaceArea) continue;
      src = m[1]!;
      if (src.startsWith('data:')) continue;
    }
    const name = artworkName(src);
    if (!name) continue;
    const n = seen.get(name) ?? 0;
    seen.set(name, n + 1);
    out.push({ el, key: `${name}#${n}` });
  }
  return out;
}

/** Applies (or clears) one piece's change. `width`: the surface's width in px. */
export function applyEdit(el: HTMLElement, edit: AssetEdit | undefined, width: number) {
  if (!edit || isNeutral(edit)) {
    if (el.dataset.assetMoved) {
      el.style.translate = '';
      el.style.scale = '';
      el.style.rotate = '';
      delete el.dataset.assetMoved;
    }
    return;
  }
  el.style.translate = `${(edit.x * width).toFixed(2)}px ${(edit.y * width).toFixed(2)}px`;
  el.style.scale = String(edit.s);
  el.style.rotate = `${edit.r}deg`;
  el.dataset.assetMoved = '1';
}

/** Applies a surface's changes to all its pieces. */
export function applySurface(surface: HTMLElement, edits: Record<string, AssetEdit> | undefined) {
  const width = surface.getBoundingClientRect().width || surface.offsetWidth;
  for (const { el, key } of findPieces(surface)) applyEdit(el, edits?.[key], width);
}
