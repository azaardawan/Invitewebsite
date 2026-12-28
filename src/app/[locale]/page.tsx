import { getTranslations, setRequestLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';
import { localeMeta, type Locale } from '@/i18n/config';
import { storefrontSections, storefrontThemes } from '@/server/storefront/catalog';
import { OCCASION_PHOTOS, SCENE_SETS, sceneSetFor } from '@/catalog/album-scenes';
import { AlbumHome, type AlbumDesign, type AlbumOccasion } from '@/components/storefront/album/AlbumHome';
import { addonsOffer } from '@/server/storefront/addons';
import { publicContact } from '@/server/settings/public';
import { socialLinks } from '@/lib/contact-links';
import { lookForRequest } from '@/server/looks/request';
import { seasonForRequest } from '@/server/looks/season';

/** The designer's engraved emblems for the occasion stamps (owner, 2026-12-23); another section keeps its picture. */
const EMBLEMS = new Set(['wedding', 'engagement', 'nishan', 'graduation', 'birthday', 'newborn', 'couples', 'friends']);

/**
 * The home page (owner, 2026-12-18: the designer's album home page, on the real catalogue). The opening's covers are the
 * designs' own (top picks first); scenes and desks are the designer's, the closest set per design
 * (`src/catalog/album-scenes.ts`). Below: occasion stamps, the album and grids, «Add your touch» (the design's real
 * invitation live), Add ons, questions and the engraved lake. A website look's colours and top picture apply here too.
 */
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const home = await getTranslations('home');
  const [sections, themes, addons, look, season] = await Promise.all([storefrontSections(), storefrontThemes(), addonsOffer(), lookForRequest(), seasonForRequest()]);
  // A website look's top picture (Admin → Website looks) is the opening's backdrop while the look is on.
  const art = look?.design.art;
  const lookPicture = art?.hero || art?.heroPhone ? { computer: art.hero ? look!.urls[art.hero] : undefined, phone: art.heroPhone ? look!.urls[art.heroPhone] : undefined } : undefined;
  const lookColours = !!look && Object.keys(look.design.colors ?? {}).length > 0;

  const designs: AlbumDesign[] = themes
    .filter((th) => th.coverUrl)
    .map((th) => {
      const set = sceneSetFor(th.key, th.sectionKey, th.sceneSet);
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
        sceneUrl: th.sceneUrl ?? undefined,
        shade: SCENE_SETS[set].shade,
        focal: SCENE_SETS[set].focal,
        soft: SCENE_SETS[set].tone === 'soft',
      };
    });

  // The opening: every design on sale (owner, 2026-12-28: «all, not eight»), the owner's top picks first, then one
  // design of each occasion in turn.
  const ranked = [...designs].filter((d) => d.rank).sort((a, b) => a.rank! - b.rank!);
  const featured: AlbumDesign[] = [...ranked];
  const byOccasion = sections.map((s) => designs.filter((d) => d.occasion === s.key && !featured.includes(d)));
  for (let round = 0; byOccasion.some((l) => l.length > round); round++) for (const list of byOccasion) if (list[round]) featured.push(list[round]!);
  for (const d of designs) if (!featured.includes(d)) featured.push(d);

  const occasions: AlbumOccasion[] = sections
    .map((s) => ({
      key: s.key,
      name: localized(s.name, locale),
      count: designs.filter((d) => d.occasions.includes(s.key)).length,
      photo: OCCASION_PHOTOS[s.key] ?? s.imageUrl ?? `/occasion-art/${s.key}.webp`,
      art: !OCCASION_PHOTOS[s.key],
      emblem: EMBLEMS.has(s.key) ? `/album/emblems/${s.key}.webp` : undefined,
    }));

  const faq = [1, 2, 3, 4].map((i) => ({ q: home(`faq${i}q` as 'faq1q'), a: home(`faq${i}a` as 'faq1a') }));

  // What search engines show for the site: its name (بهجه, also known as Bahja) and its logo.
  const site = (process.env.APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const common = await getTranslations({ locale: 'ar', namespace: 'common' });
  const english = await getTranslations({ locale: 'en', namespace: 'common' });
  const structuredData = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: common('brand'), alternateName: [english('brand'), 'bahjaaa.com'], url: `${site}/` },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: common('brand'),
      alternateName: english('brand'),
      url: `${site}/`,
      logo: `${site}/logo.png`,
      sameAs: socialLinks(await publicContact()).map((l) => l.href),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <AlbumHome
        lang={locale}
        dir={localeMeta[locale].dir}
        designs={designs}
        featured={featured.map((d) => d.key)}
        occasions={occasions}
        faq={faq}
        lookPicture={lookPicture}
        lookColours={lookColours}
        addons={{ card: addons.card ? { priceIqd: addons.card.priceIqd } : null, qr: addons.qr ? { priceIqd: addons.qr.priceIqd } : null }}
        season={season}
      />
    </>
  );
}
