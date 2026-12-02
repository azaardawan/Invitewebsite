import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { PageHeading } from '@/components/storefront/ThemeGrid';
import { MyRewards } from '@/components/storefront/rewards/MyRewards';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/[locale]/rewards'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'rewards' });
  return { title: t('title'), robots: { index: false } };
}

/** "My rewards" (owner, 2026-12-02): a returning customer checks their phone and sees their code and their rewards. */
export default async function RewardsPage({ params }: PageProps<'/[locale]/rewards'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations('rewards');
  return (
    <>
      <PageHeading title={t('title')} subtitle={t('subtitle')} />
      <div className="mx-auto mt-10 max-w-md px-6">
        <MyRewards />
      </div>
    </>
  );
}
