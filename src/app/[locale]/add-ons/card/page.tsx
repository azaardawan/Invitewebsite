import { AdEvent } from '@/components/ads/AdPixels';
import { ADDONS_KEY } from '@/catalog/addons';
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { AddonOrder } from '../AddonOrder';

export const metadata: Metadata = { robots: { index: false } };

/** Add ons → a separate printable card on its own (owner, 2026-12-06). */
export default async function Page({ params }: PageProps<'/[locale]/add-ons/card'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <>
      <AdEvent event="InitiateCheckout" design={ADDONS_KEY} />
      <AddonOrder locale={locale} kind="card" />
    </>
  );
}
