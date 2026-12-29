'use client';

import { useEffect, useRef } from 'react';
import { applyAll, type AssetEdits as Edits } from '@/lib/asset-edits';

/**
 * Applies the owner's placement of the design's pieces (src/lib/asset-edits.ts) to every `data-asset-surface` on the
 * page, again whenever the design changes what it shows (its opening, revealed sections) or the page is resized.
 * `qr`: the card's QR fingerprints (`qrPrint`); `variant`: `photos` on a card with two QR codes; `lang`: which texts'
 * areas (each text stays inside its own, its letters smaller when it would outgrow it).
 */
export function AssetEdits({ edits, qr = [], variant = null, lang = null, one = false }: { edits: Edits; qr?: (string | null)[]; variant?: string | null; lang?: string | null; one?: boolean }) {
  // Until the placement has settled the page is "not ready" for the PDF and picture renderers (they wait for no
  // `data-bahja-fit-pending`), so a printed card always shows the pieces where the owner put them.
  const marker = useRef<HTMLSpanElement>(null);
  const any = Object.values(edits).some((s) => Object.keys(s).length);
  useEffect(() => {
    if (!any) return;
    let frame = 0;
    const mo = new MutationObserver((records) => {
      // The copies this places are not the design changing.
      if (records.every((r) => (r.target as Element).closest?.('[data-asset-clone]') || (r.type === 'childList' && [...r.addedNodes, ...r.removedNodes].every((n) => (n as HTMLElement).dataset?.assetClone)))) return;
      soon();
    });
    const run = () => {
      frame = 0;
      applyAll(edits, { qr, variant, lang, one });
      mo.takeRecords();
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src', 'hidden', 'data-stage', 'data-state'] });
    // Once more after the fonts and the long-text fitting have settled (a copy takes its original's final look).
    const settle = window.setTimeout(() => {
      run();
      marker.current?.removeAttribute('data-bahja-fit-pending');
    }, 600);
    void document.fonts?.ready.then(soon);
    window.addEventListener('resize', soon);
    return () => {
      mo.disconnect();
      window.clearTimeout(settle);
      window.removeEventListener('resize', soon);
      if (frame) cancelAnimationFrame(frame);
    };
    // `qr` is a fresh array each render; its contents are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edits, any, variant, lang, one, qr.join('|')]);
  return any ? <span ref={marker} hidden data-bahja-fit-pending="" /> : null;
}
