'use client';

import { useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import { locales, localeMeta } from '@/i18n/config';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * The header's language choice (a small paper list); keeps the visitor on the same page. Closes on Escape (focus back on
 * its button), a click elsewhere, focus leaving it, and on moving to another page or section.
 */
export function LanguageSwitcher({ label }: { label: string }) {
  const current = useLocale();
  const pathname = usePathname();
  const short: Record<string, string> = { ar: 'ع', en: 'EN', ckb: 'سۆ', bdn: 'با' };
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const close = () => box.open && (box.open = false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !box.open) return;
      close();
      box.querySelector('summary')?.focus();
    };
    const away = (e: Event) => !box.contains(e.target as Node) && close();
    const blur = (e: FocusEvent) => e.relatedTarget && !box.contains(e.relatedTarget as Node) && close();
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    box.addEventListener('focusout', blur);
    window.addEventListener('hashchange', close);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', away);
      box.removeEventListener('focusout', blur);
      window.removeEventListener('hashchange', close);
    };
  }, []);
  // A new page: the list starts closed.
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);
  return (
    <details className="choice language" ref={ref}>
      <summary aria-label={label}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18" />
        </svg>
        <b className="long">{localeMeta[current as keyof typeof localeMeta]?.autonym ?? current}</b>
        <b className="short">{short[current] ?? current}</b>
      </summary>
      <ul className="options">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={localeMeta[locale].htmlLang}
              dir={localeMeta[locale].dir}
              aria-current={locale === current ? 'true' : undefined}
            >
              {localeMeta[locale].autonym}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
