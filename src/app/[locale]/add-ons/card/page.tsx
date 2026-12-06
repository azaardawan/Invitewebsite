import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { AddonOrder } from '../AddonOrder';

export const metadata: Metadata = { robots: { index: false } };

/** Add ons → a separate printable card on its own (owner, 2026-12-06). */
export default async function Page({ params }: PageProps<'/[locale]/add-ons/card'>) {
  const { locale } = (await params) as { locale: Locale };
  return <AddonOrder locale={locale} kind="card" />;
}
