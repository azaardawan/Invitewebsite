import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { StoreTexts } from '@/components/storefront/StoreTexts';
import { routing } from '@/i18n/routing';

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  return <StoreTexts>{children}</StoreTexts>;
}
