import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { StoreTexts } from '@/components/storefront/StoreTexts';
import { routing } from '@/i18n/routing';
import { CustomerViewBar } from '@/app/[locale]/CustomerViewBar';

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  return (
    <>
      {/* Admin → the design → Go to customer view: the strip that says so (these pages are drawn per request). */}
      <CustomerViewBar />
      <StoreTexts>{children}</StoreTexts>
    </>
  );
}
