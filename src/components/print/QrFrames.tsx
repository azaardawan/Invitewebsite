'use client';

import { useEffect, useRef } from 'react';
import { findPieces } from '@/lib/asset-edits';

/**
 * A square line around every QR code on a printed card (owner, 2026-12-11: "add borders to all, in the colour of the
 * design and of the QR code"; the code only, not its caption, a little thicker), the same gap on every side, in the
 * caption's ink (else the code's own), unless the design already draws one around it. Copies of a QR code sent to the card's other side get it too. The renderers wait for the first pass.
 */
export function QrFrames({ qr }: { qr: (string | null)[] }) {
  const marker = useRef<HTMLSpanElement>(null);
  const key = qr.join('|');
  useEffect(() => {
    const prints = key.split('|').map((x) => x || null);
    let frame = 0;
    const run = async () => {
      frame = 0;
      for (const surface of Array.from(document.querySelectorAll('[data-asset-surface]'))) {
        if (surface.getAttribute('data-asset-surface') === 'invitation') continue;
        for (const p of findPieces(surface, prints)) if (p.kind === 'qr') await frameQr(p.el);
        for (const copy of Array.from(surface.querySelectorAll<HTMLElement>('[data-asset-clone*="|qr:"]'))) await frameQr(copy);
      }
      mo.takeRecords();
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(() => void run());
    };
    const mo = new MutationObserver(soon);
    void run().then(() => marker.current?.removeAttribute('data-bahja-fit-pending'));
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-asset-clone'] });
    return () => {
      mo.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key]);
  return <span ref={marker} hidden data-bahja-fit-pending="" />;
}

/** Draws the line around one QR code (the code itself; its holder may also carry its caption). */
async function frameQr(holder: HTMLElement) {
  const img = holder instanceof HTMLImageElement ? holder : holder.querySelector('img');
  if (!img) return;
  if (img.dataset.qrFramed === '1' && img.style.outlineStyle === 'solid') return;
  if (drawnByDesign(holder, img)) {
    holder.dataset.qrFramed = 'design';
    return;
  }
  // The caption's ink (the design chose it to show on the card behind it), else the code's own.
  const words = Array.from(holder.querySelectorAll<HTMLElement>('*')).find((el) => Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()));
  const ink = words ? getComputedStyle(words).color : await inkOf(img);
  // A square code: a design that stretched it would make the frame uneven.
  img.style.objectFit = 'contain';
  img.style.outline = `${LINE} solid ${ink}`;
  img.style.outlineOffset = GAP;
  img.dataset.qrFramed = '1';
  holder.dataset.qrFramed = '1';
}

const LINE = '0.5mm';
const GAP = '1mm';

/** The design already frames it (a border or outline on the code, its holder, or a holder just around it). */
function drawnByDesign(holder: HTMLElement, img: HTMLImageElement) {
  const framed = (el: Element) => {
    const cs = getComputedStyle(el);
    return parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && !(el as HTMLElement).dataset.qrFramed) || cs.boxShadow !== 'none';
  };
  if (framed(img) || (holder !== img && framed(holder))) return true;
  const parent = holder.parentElement;
  if (!parent || parent.hasAttribute('data-asset-surface')) return false;
  const a = holder.getBoundingClientRect();
  const b = parent.getBoundingClientRect();
  return b.width * b.height < 2 * a.width * a.height && framed(parent);
}

/** The QR code's dark colour: its top-left corner (the codes are drawn without a margin, from a finder square). */
async function inkOf(img: HTMLImageElement): Promise<string> {
  try {
    if (!img.complete) await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 4;
    const x = c.getContext('2d');
    if (!x) return '#000';
    x.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, Math.max(4, Math.round(img.naturalWidth)), Math.max(4, Math.round(img.naturalHeight)));
    const [r, g, b, a] = x.getImageData(1, 1, 1, 1).data;
    return a! > 128 ? `rgb(${r}, ${g}, ${b})` : '#000';
  } catch {
    return '#000';
  }
}
