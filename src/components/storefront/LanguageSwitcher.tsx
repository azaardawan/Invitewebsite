'use client';

import { useLocale } from 'next-intl';
import { locales, localeMeta } from '@/i18n/config';
import { Link, usePathname } from '@/i18n/navigation';

/** The header's language choice (a small paper list); keeps the visitor on the same page. */
export function LanguageSwitcher({ label }: { label: string }) {
  const current = useLocale();
  const pathname = usePathname();
  const short: Record<string, string> = { ar: 'ع', en: 'EN', ckb: 'سۆ', bdn: 'با' };
  return (
    <details className="choice language">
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
