import '@fontsource-variable/vazirmatn';
import '../aref-ruqaa.css';
import '../globals.css';
import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { localeMeta } from '@/i18n/config';
import { routing } from '@/i18n/routing';
import { SiteHeader } from '@/components/storefront/SiteHeader';
import { SiteFooter } from '@/components/storefront/SiteFooter';
import { newbornTermsPublished, publicContact } from '@/server/settings/public';
import { PageViewBeacon } from '@/components/analytics/Beacon';
import { SiteLook } from '@/components/storefront/SiteLook';
import { lookForRequest } from '@/server/looks/request';

// Only the four known locales exist; anything else (e.g. `/favicon.ico`) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'common' });
  return {
    title: { default: t('brand'), template: `%s · ${t('brand')}` },
    applicationName: t('brand'),
    metadataBase: new URL(process.env.APP_URL ?? 'http://localhost:3000'),
    // The logo card for links shared anywhere and for search results; a page with its own picture (a design) replaces it.
    openGraph: { siteName: t('brand'), type: 'website', images: [{ url: '/og.png', width: 1200, height: 630, alt: t('brand') }] },
    twitter: { card: 'summary_large_image', images: ['/og.png'] },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'common' });
  const meta = localeMeta[locale];
  const [contact, newbornTerms, look] = await Promise.all([publicContact(), newbornTermsPublished(), lookForRequest()]);

  // The display lettering arrives with the page, so a first visit never shows it in a stand-in font first.
  for (const file of meta.dir === 'rtl' ? ['arabic-700', 'arabic-400'] : ['latin-700', 'latin-400'])
    preload(`/fonts/aref-ruqaa/aref-ruqaa-${file}-normal.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });

  return (
    <html lang={meta.htmlLang} dir={meta.dir}>
      <body className="relative flex min-h-dvh flex-col antialiased">
        <SiteLook look={look} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider>
          <SiteHeader logo={look?.design.art?.logo ? look.urls[look.design.art.logo] : undefined} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter contact={contact} newbornTerms={newbornTerms} />
          <PageViewBeacon locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
