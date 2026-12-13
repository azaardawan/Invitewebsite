'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * v5 (owner, 2026-12-09: "animate them like #7 and #8"): the open invitation comes alive as the guest scrolls.
 * `[data-reveal]` parts rise and fade in the first time they come into view (`data-seen`), and `[data-drift]`
 * decorations float at their own pace while the page moves (depth). Nothing here runs with reduced motion: the CSS
 * shows every part at once.
 */
export function useReveal(root: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.setAttribute('data-seen', '');
            observer.unobserve(e.target);
          }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    el.querySelectorAll('[data-reveal]').forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [root, active]);
}

export function useDrift(root: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-drift]'));
    let raf = 0;
    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const item of items) {
        const r = item.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) / vh;
        item.style.translate = `0 ${(off * Number(item.dataset.drift) * 100).toFixed(1)}px`;
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [root, active]);
}

/** A repeatable pseudo-random number in [0, 1) for particle `i`, so the server and the browser draw the same. */
export function seeded(i: number, n: number) {
  const v = Math.sin((i + 1) * 91.7 + n * 13.1) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * True once every picture inside `root` can be drawn (or after `timeout` ms, whatever happens): the cover waits for
 * it, so its artwork grows in together instead of each picture popping up as it arrives (owner, 2026-12-09).
 */
export function useImagesReady(root: RefObject<HTMLElement | null>, timeout = 2500) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let live = true;
    const go = () => live && setReady(true);
    const timer = window.setTimeout(go, timeout);
    const images = Array.from(el.querySelectorAll('img'));
    void Promise.allSettled(images.map((img) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode()))).then(go);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [root, timeout]);
  return ready;
}
