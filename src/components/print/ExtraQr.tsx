'use client';

import { useEffect, useRef } from 'react';

/**
 * The guests' photo QR code on a card whose design doesn't print it (owner, 2026-12-03: a customer who bought guest
 * photo sharing has two QR codes; only some designs draw the second). The platform puts it in a corner of the back,
 * hidden until the page shows the design didn't draw it; the owner can move it like any piece (Move decorations).
 */
export function ExtraQr({ src, caption }: { src: string; caption: string }) {
  return (
    <div data-bahja-extra-qr="" hidden>
      <figure style={{ position: 'absolute', insetInlineStart: '14mm', bottom: '13mm', margin: 0, zIndex: 20, width: '20mm', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1mm', textAlign: 'center', fontSize: '6.5pt', lineHeight: 1.25 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- print document, data URL */}
        <img src={src} alt="" width={76} height={76} style={{ width: '18mm', height: '18mm', display: 'block' }} />
        <figcaption>{caption}</figcaption>
      </figure>
    </div>
  );
}

/** Shows the platform's photo QR code where the design didn't draw its own. The renderers wait for it. */
export function ShowExtraQr() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    for (const box of Array.from(document.querySelectorAll<HTMLElement>('[data-bahja-extra-qr]'))) {
      const src = box.querySelector('img')?.getAttribute('src');
      const own = src ? Array.from(document.images).some((img) => img.getAttribute('src') === src && !img.closest('[data-bahja-extra-qr]')) : true;
      box.hidden = own;
    }
    marker.current?.removeAttribute('data-bahja-fit-pending');
  }, []);
  return <span ref={marker} hidden data-bahja-fit-pending="" />;
}
