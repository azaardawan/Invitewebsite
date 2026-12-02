'use client';

import { useEffect, useRef } from 'react';
import { applySurface, type AssetEdits as Edits } from '@/lib/asset-edits';

/**
 * Applies the owner's placement of the design's decorations (src/lib/asset-edits.ts) to every `data-asset-surface` on
 * the page, again whenever the design changes what it shows (its opening, revealed sections) or the page is resized.
 */
export function AssetEdits({ edits }: { edits: Edits }) {
  // Until the first placement the page is "not ready" for the PDF and picture renderers (they wait for no
  // `data-bahja-fit-pending`), so a printed card always shows the decorations where the owner put them.
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!Object.keys(edits).length) return;
    let frame = 0;
    const run = () => {
      frame = 0;
      for (const surface of document.querySelectorAll<HTMLElement>('[data-asset-surface]')) applySurface(surface, edits[surface.dataset.assetSurface!]);
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    marker.current?.removeAttribute('data-bahja-fit-pending');
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src', 'hidden', 'data-stage', 'data-state'] });
    window.addEventListener('resize', soon);
    return () => {
      mo.disconnect();
      window.removeEventListener('resize', soon);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [edits]);
  return Object.keys(edits).length ? <span ref={marker} hidden data-bahja-fit-pending="" /> : null;
}
