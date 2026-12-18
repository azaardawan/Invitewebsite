import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';
import { localeMeta, type Locale } from '@/i18n/config';
import { storefrontSections, storefrontThemes } from '@/server/storefront/catalog';
import { OCCASION_PHOTOS, SCENE_SETS, sceneSetFor } from '@/catalog/album-scenes';
import { AlbumHome, type AlbumDesign, type AlbumOccasion } from '@/components/storefront/album/AlbumHome';

/**
 * DRAFT (owner, 2026-12-18): the new album home page from the owner's designer, on the real catalogue, shown here for the
 * owner's choice before it replaces the home page. Not linked anywhere and not indexed.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

const FEATURED = 8;

export default async function AlbumPage({ params }: PageProps<'/[locale]/album'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const home = await getTranslations('home');
  const [sections, themes] = await Promise.all([storefrontSections(), storefrontThemes()]);

  const designs: AlbumDesign[] = themes
    .filter((th) => th.coverUrl)
    .map((th) => {
      const set = sceneSetFor(th.key, th.sectionKey);
      return {
        key: th.key,
        name: localized(th.name, locale),
        description: th.description ? localized(th.description, locale) : '',
        occasion: th.sectionKey,
        occasionName: localized(th.sectionName, locale),
        occasions: th.occasions.map((o) => o.key),
        coverUrl: th.coverUrl!,
        focus: th.coverFocus ? `${th.coverFocus.x}% ${th.coverFocus.y}%` : '50% 50%',
        minPriceIqd: th.minPriceIqd,
        rank: th.rank,
        scene: set,
        shade: SCENE_SETS[set].shade,
        focal: SCENE_SETS[set].focal,
        soft: SCENE_SETS[set].tone === 'soft',
      };
    });

  // The opening: the owner's top picks first, then one design of each occasion in turn, up to eight.
  const ranked = [...designs].filter((d) => d.rank).sort((a, b) => a.rank! - b.rank!);
  const featured: AlbumDesign[] = [...ranked];
  const byOccasion = sections.map((s) => designs.filter((d) => d.occasion === s.key && !featured.includes(d)));
  for (let round = 0; featured.length < FEATURED && byOccasion.some((l) => l.length > round); round++)
    for (const list of byOccasion) if (list[round] && featured.length < FEATURED) featured.push(list[round]!);

  const occasions: AlbumOccasion[] = sections
    .filter((s) => s.themeCount > 0)
    .map((s) => ({
      key: s.key,
      name: localized(s.name, locale),
      count: designs.filter((d) => d.occasions.includes(s.key)).length,
      photo: OCCASION_PHOTOS[s.key] ?? s.imageUrl ?? `/occasion-art/${s.key}.webp`,
      art: !OCCASION_PHOTOS[s.key],
    }));

  const faq = [1, 2, 3, 4].map((i) => ({ q: home(`faq${i}q` as 'faq1q'), a: home(`faq${i}a` as 'faq1a') }));

  return <AlbumHome lang={locale} dir={localeMeta[locale].dir} designs={designs} featured={featured.map((d) => d.key)} occasions={occasions} faq={faq} />;
}
