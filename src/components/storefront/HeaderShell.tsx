'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';

/** Where the home page keeps the visitor's favourite designs (this browser only), and the events between them. */
export const FAVOURITES_KEY = 'bahja-favorites-v1';
export const FAVOURITES_CHANGED = 'bahja:favourites-changed';
export const SHOW_FAVOURITES = 'bahja:show-favourites';

/**
 * The header's frame. On the home page it lies over the opening (fixed) and turns compact with its damask once the
 * page is scrolled; on other pages it is compact and sticky from the start.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const home = usePathname() === '/';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!home) return;
    const on = () => setScrolled(window.scrollY > 72);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [home]);
  return (
    <header className={`bh-header${!home || scrolled ? ' floating' : ''}`} data-home={home ? '' : undefined}>
      {children}
    </header>
  );
}

function readCount() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVOURITES_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.length : 0;
  } catch {
    return 0;
  }
}

/** The heart: how many designs this browser saved; opens them in the home page's collection. */
export function FavouritesButton({ label }: { label: string }) {
  const [count, setCount] = useState(0);
  const home = usePathname() === '/';
  const router = useRouter();
  useEffect(() => {
    const on = () => setCount(readCount());
    on();
    window.addEventListener(FAVOURITES_CHANGED, on);
    window.addEventListener('storage', on);
    return () => (window.removeEventListener(FAVOURITES_CHANGED, on), window.removeEventListener('storage', on));
  }, []);
  return (
    <button
      type="button"
      className="favorites-button"
      data-count={count || undefined}
      aria-label={count ? `${label} (${count})` : label}
      onClick={() => (home ? window.dispatchEvent(new Event(SHOW_FAVOURITES)) : router.push('/#favourites'))}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 4.8a5.1 5.1 0 0 0-7.3 0L12 6l-1.2-1.2a5.1 5.1 0 0 0-7.3 7.2L12 20l8.5-8a5.1 5.1 0 0 0 0-7.2Z" />
      </svg>
      {count ? <span className="favorite-count">{count}</span> : null}
    </button>
  );
}
