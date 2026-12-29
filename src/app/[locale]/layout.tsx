import '@fontsource-variable/vazirmatn';
import '../aref-ruqaa.css';
import '../globals.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { pickTexts, SITE_TEXTS } from '@/i18n/client-texts';
import { localeMeta } from '@/i18n/config';
import { routing } from '@/i18n/routing';
import { SiteHeader } from '@/components/storefront/SiteHeader';
import { SiteFooter } from '@/components/storefront/SiteFooter';
import { newbornTermsPublished, publicContact, publicSettings } from '@/server/settings/public';
import { AdPixels } from '@/components/ads/AdPixels';
import { customerView } from '@/server/storefront/customer-view';
import { LetteringPreload } from '@/components/storefront/LetteringPreload';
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
  const [contact, newbornTerms, look, { ads }, viewing] = await Promise.all([publicContact(), newbornTermsPublished(), lookForRequest(), publicSettings(), customerView()]);
  // The ad pixels (Admin → Settings → Ads), never while the owner goes through a design as a customer.
  const adPixels = Boolean(ads.metaPixelId || ads.tiktokPixelId) && !viewing;

  return (
    <html lang={meta.htmlLang} dir={meta.dir}>
      <body className="relative flex min-h-dvh flex-col antialiased">
        <SiteLook look={look} />
        {/* In the site's typeface only when it shows (keyboard focus), so it never makes a page download it. */}
        <a
          href="#main"
          className="sr-only not-focus:font-[Arial] focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider messages={pickTexts(await getMessages(), SITE_TEXTS)}>
          <LetteringPreload rtl={meta.dir === 'rtl'} />
          <SiteHeader logo={look?.design.art?.logo ? look.urls[look.design.art.logo] : undefined} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter contact={contact} newbornTerms={newbornTerms} />
          <PageViewBeacon locale={locale} />
          {adPixels ? <AdPixels /> : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
