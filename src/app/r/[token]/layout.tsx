import '@fontsource-variable/vazirmatn';
import '@fontsource/aref-ruqaa/400.css';
import '@fontsource/aref-ruqaa/700.css';
import '../../globals.css';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { isLocale, localeMeta } from '@/i18n/config';
import { receiptFor } from './data';
import { SiteLook } from '@/components/storefront/SiteLook';
import { lookForRequest } from '@/server/looks/request';
import { CustomerViewBar } from '@/app/[locale]/CustomerViewBar';

export async function generateMetadata({ params }: LayoutProps<'/r/[token]'>): Promise<Metadata> {
  const r = await receiptFor((await params).token);
  const locale = r && isLocale(r.snapshot.invitation.locale) ? r.snapshot.invitation.locale : 'ar';
  const t = await getTranslations({ locale, namespace: 'receipt' });
  const brand = (await getTranslations({ locale, namespace: 'common' }))('brand');
  return { title: `${t('title')} · ${brand}`, robots: { index: false, follow: false }, referrer: 'no-referrer' };
}

export default async function ReceiptRootLayout({ children, params }: LayoutProps<'/r/[token]'>) {
  const { token } = await params;
  const r = await receiptFor(token);
  const locale = r && isLocale(r.snapshot.invitation.locale) ? r.snapshot.invitation.locale : 'ar';
  return (
    <html lang={localeMeta[locale].htmlLang} dir={localeMeta[locale].dir}>
      <body className="min-h-dvh antialiased">
        <SiteLook look={await lookForRequest()} part="receipt" />
        <CustomerViewBar locale={locale} />
        {children}
      </body>
    </html>
  );
}
