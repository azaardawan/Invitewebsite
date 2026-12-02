'use client';

import { useLayoutEffect, useRef } from 'react';
import styles from './platform.module.css';

/**
 * The couple's referral code at the very foot of their published invitation (owner, 2026-12-02): one quiet line in the
 * design's own typeface and colours (read from the design's page once it is drawn), so it belongs to every design
 * without any design drawing it. The code links to the site with the code kept for checkout.
 */
export function ReferralNote({ code, text, linkText, href, dir, lang }: { code: string; text: string; linkText: string; href: string; dir: 'rtl' | 'ltr'; lang: string }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-bahja-theme]');
    if (!root) return;
    // The design's last drawn block (its foot) gives the background; its text gives the colour and typeface.
    const opaque = (el: Element | null): string | null => {
      for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
        const bg = getComputedStyle(e).backgroundColor;
        if (bg && bg !== 'transparent' && !/rgba\(.+,\s*0\)$/.test(bg)) return bg;
      }
      return null;
    };
    const rect = root.getBoundingClientRect();
    const probe = document.elementFromPoint(Math.max(1, rect.left + rect.width / 2), Math.max(1, Math.min(window.innerHeight - 2, rect.bottom - 4)));
    const deepest = (probe && root.contains(probe) ? probe : root.lastElementChild) ?? root;
    const el = ref.current;
    if (!el) return;
    const bg = opaque(deepest) ?? opaque(root);
    // The design's own text colour where it stays readable on that background; otherwise a soft light or dark ink.
    const textEl = (probe && root.contains(probe) ? probe : null) ?? root.querySelector('p, h1, h2, h3, span') ?? root;
    const t = getComputedStyle(textEl);
    const ink = bg && contrast(t.color, bg) < 3 ? (luminance(bg) < 0.4 ? 'rgba(255, 255, 255, 0.82)' : 'rgba(31, 27, 22, 0.78)') : t.color;
    if (bg) el.style.background = bg;
    el.style.color = ink;
    el.style.fontFamily = getComputedStyle(root.querySelector('p, h1, h2, h3, span') ?? root).fontFamily;
  }, []);

  return (
    <aside ref={ref} className={styles.referral} dir={dir} lang={lang} data-bahja-referral="">
      <span className={styles.referralText}>{text}</span>{' '}
      <a href={href} className={styles.referralLink}>
        <span dir="ltr" className={styles.referralCode}>
          {code}
        </span>
        <span aria-hidden="true"> · </span>
        {linkText}
      </a>
    </aside>
  );
}

/** Relative luminance (WCAG) of a CSS rgb()/rgba() colour. */
function luminance(css: string) {
  const [r, g, b] = (css.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((v) => {
    const c = Number(v) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
