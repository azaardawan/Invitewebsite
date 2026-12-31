'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { clickQuery, rememberClicks, takeAds, trackAd, type AdEventName, type AdMessage } from './track';

/** Pages whose address carries a customer's private link: the pixels' page is closed there. */
const PRIVATE = /\/order\/[^/]+/;

/**
 * The ad pixels (Meta, TikTok) on the website's public pages (owner, 2026-12-29): a hidden frame of `/ads/frame`, opened
 * once the page is in (2.5 s, or the first touch) so it never slows the page; a page view at every page, and the
 * pages' own events (`trackAd`). Closed on order pages (their address is private); not in the layout of invitations,
 * receipts or Admin at all. The frame is sealed (`sandbox="allow-scripts"`) and gets no referrer, so the pixels can never
 * read this page: its address, title, forms. Messages to and from it are told apart by its window, not an origin (a sealed
 * frame has none), and carry only an event's name and a design's key.
 */
export function AdPixels() {
  const path = usePathname();
  const closed = PRIVATE.test(path);
  const [open, setOpen] = useState(false);
  const [clicks, setClicks] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const waiting = useRef<AdMessage[]>([]);

  useEffect(() => {
    rememberClicks();
    const go = () => {
      setClicks(clickQuery());
      setOpen(true);
    };
    const timer = window.setTimeout(go, 2500);
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    for (const e of events) window.addEventListener(e, go, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, go);
    };
  }, []);

  useEffect(() => {
    const flush = () => {
      waiting.current.push(...takeAds());
      const target = frame.current?.contentWindow;
      if (!ready.current || !target) return;
      for (const m of waiting.current.splice(0)) target.postMessage({ bahjaAd: 1, event: m.event, design: m.design }, '*');
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'null' || e.source !== frame.current?.contentWindow || !(e.data && e.data.bahjaAdReady === 1)) return;
      ready.current = true;
      flush();
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('bahja:ad', flush);
    flush();
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('bahja:ad', flush);
    };
  }, []);

  // A page view at every public page (none on a private one).
  useEffect(() => {
    if (!closed) trackAd({ event: 'PageView' });
  }, [path, closed]);

  useEffect(() => {
    if (closed) ready.current = false;
  }, [closed]);

  if (!open || closed) return null;
  return (
    <iframe
      ref={frame}
      src={`/ads/frame?v=1${clicks}`}
      title=""
      aria-hidden="true"
      tabIndex={-1}
      referrerPolicy="no-referrer"
      sandbox="allow-scripts"
      data-ad-frame=""
      style={{ position: 'absolute', width: 1, height: 1, border: 0, opacity: 0, pointerEvents: 'none', insetInlineStart: -9999, top: 0 }}
    />
  );
}

/** A page's own ad event, once when it opens: `ViewContent` on a design's page, `InitiateCheckout` on its order form. */
export function AdEvent({ event, design }: { event: AdEventName; design: string }) {
  useEffect(() => {
    trackAd({ event, design });
  }, [event, design]);
  return null;
}
