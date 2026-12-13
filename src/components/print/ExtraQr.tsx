'use client';

import { useEffect, useRef } from 'react';

/**
 * The guests' photo QR code on a card whose design doesn't print it (owner, 2026-12-03: a customer who bought guest
 * photo sharing has two QR codes; only some designs draw the second). The platform puts it in a corner of the back,
 * hidden until the page shows the design didn't draw it; the owner can move it like any piece (Move decorations).
 * `dir`: the card's own direction (owner, 2026-12-12): its corner is the same in the editor (an Arabic page) and in the
 * customer's files (a page without a direction), so where the owner moves it is where it prints.
 */
export function ExtraQr({ src, caption, main, dir }: { src: string; caption: string; main?: string | null; dir?: 'rtl' | 'ltr' }) {
  return (
    <div data-bahja-extra-qr="" data-main-qr={main ?? undefined} dir={dir} hidden>
      <figure style={{ position: 'absolute', insetInlineStart: '14mm', bottom: '13mm', margin: 0, zIndex: 20, width: '20mm', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1mm', textAlign: 'center', fontSize: '6.5pt', lineHeight: 1.25 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- print document, data URL */}
        <img src={src} alt="" width={76} height={76} style={{ width: '18mm', height: '18mm', display: 'block' }} />
        <figcaption>{caption}</figcaption>
      </figure>
    </div>
  );
}

/** The look of a caption, copied from the design's own (owner, 2026-12-03: both QR codes' words alike). */
const LOOK = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'color', 'letterSpacing', 'textTransform', 'opacity'] as const;

/** The texts inside `root` (not the platform's QR box), each as the element that holds it, in page order. */
function textsIn(root: Element, skip: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!el || skip.contains(el) || !n.textContent?.trim() || out.includes(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height) out.push(el);
  }
  return out;
}

/**
 * Whose look the caption takes: the words the design wrote under (or beside) its own QR code (all of their look), else
 * the back's smallest words (its typeface and ink only, at the caption's own size).
 */
function designCaption(box: HTMLElement): { el: HTMLElement; whole: boolean; qr?: HTMLImageElement } | null {
  const surface = box.closest('[data-asset-surface]') ?? box.parentElement;
  if (!surface) return null;
  const print = box.dataset.mainQr;
  // The design's own QR code: on this side, else on the other (a design that prints it on the front).
  const find = (root: ParentNode) => (print ? Array.from(root.querySelectorAll('img')).find((img) => !box.contains(img) && !img.closest('[data-asset-clone]') && img.getAttribute('src')?.endsWith(print)) : undefined);
  const qr = find(surface) ?? find(document);
  if (qr) {
    const q = qr.getBoundingClientRect();
    const home = qr.closest('[data-asset-surface]') ?? document.body;
    let at: Element | null = qr.parentElement;
    for (let i = 0; at && at !== home && i < 5; at = at.parentElement, i++) {
      const el = textsIn(at, box).find((t) => {
        const r = t.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - (q.top + q.height / 2)) < q.height * 1.5 && Math.abs(r.left + r.width / 2 - (q.left + q.width / 2)) < q.width * 2;
      });
      if (el) return { el, whole: true, qr };
    }
  }
  const size = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize) || Infinity;
  const smallest = textsIn(surface, box).sort((a, b) => size(a) - size(b))[0];
  return smallest ? { el: smallest, whole: false, qr } : null;
}

/** The look of the box a QR code is drawn in (not its size or place). */
const BOX = [
  'backgroundColor',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderTopStyle',
  'borderRightStyle',
  'borderBottomStyle',
  'borderLeftStyle',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'boxShadow',
  'outlineStyle',
  'outlineWidth',
  'outlineColor',
  'outlineOffset',
  'objectFit',
] as const;

const clear = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

/**
 * Gives the platform's QR code the design's own code's box: the code's own (its background, padding, corners, border),
 * or, when the design draws the panel on a holder just around the code, that holder's.
 */
export function copyBox(from: HTMLImageElement, to: HTMLImageElement) {
  let source: HTMLElement = from;
  const own = getComputedStyle(from);
  const parent = from.parentElement;
  if (clear(own.backgroundColor) && parent && !parent.hasAttribute('data-asset-surface')) {
    const a = from.getBoundingClientRect();
    const b = parent.getBoundingClientRect();
    const pcs = getComputedStyle(parent);
    // A tight holder (not much bigger than the code) with its own panel: that is the code's box.
    if (b.width * b.height < 1.8 * a.width * a.height && b.height < a.height * 1.35 && !clear(pcs.backgroundColor)) source = parent;
  }
  const cs = getComputedStyle(source);
  for (const k of BOX) to.style[k] = cs[k];
  if (source !== from) to.style.objectFit = 'contain';
  // The design's own code may carry the platform's frame (QrFrames): a copy of it is the same frame, not the design's.
  if (from.dataset.qrFramed === '1') to.dataset.qrFramed = '1';
}

/** Shows the platform's photo QR code where the design didn't draw its own. The renderers wait for it. */
export function ShowExtraQr() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    for (const box of Array.from(document.querySelectorAll<HTMLElement>('[data-bahja-extra-qr]'))) {
      const src = box.querySelector('img')?.getAttribute('src');
      const own = src ? Array.from(document.images).some((img) => img.getAttribute('src') === src && !img.closest('[data-bahja-extra-qr]') && !img.closest('[data-asset-clone]')) : true;
      box.hidden = own;
      if (own) continue;
      // Written like the design's own QR caption: same typeface, size, ink.
      const cap = box.querySelector<HTMLElement>('figcaption');
      const like = designCaption(box);
      if (cap && like) {
        const cs = getComputedStyle(like.el);
        for (const k of like.whole ? LOOK : (['fontFamily', 'color'] as const)) cap.style[k] = cs[k];
      }
      // As big as the design's own QR code (owner, 2026-12-05), its words as wide as the design's caption, so they
      // don't wrap where the design's don't.
      const img = box.querySelector<HTMLImageElement>('img');
      const figure = box.querySelector<HTMLElement>('figure');
      const side = like?.qr?.offsetWidth;
      // Drawn like the design's own code (owner, 2026-12-13): the same light panel, margin, corners and border, so on a
      // dark card both show dark code on light (without the panel its dark edges ran into the card and it read reversed).
      if (img && like?.qr) copyBox(like.qr, img);
      if (img && figure && side && side >= 24) {
        img.style.boxSizing = 'border-box';
        img.style.width = img.style.height = `${side}px`;
        // Its words on one line as the design's are (up to a little over twice the code's width).
        figure.style.width = 'max-content';
        figure.style.minWidth = `${side}px`;
        figure.style.maxWidth = `${Math.round(side * 2.6)}px`;
      }
    }
    marker.current?.removeAttribute('data-bahja-fit-pending');
  }, []);
  return <span ref={marker} hidden data-bahja-fit-pending="" />;
}
