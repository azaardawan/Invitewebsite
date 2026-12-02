'use server';

import { getTranslations } from 'next-intl/server';
import { isLocale } from '@/i18n/config';
import { localized } from '@/lib/localized';
import { isFeatureKey } from '@/catalog/features';
import { storefrontTheme } from '@/server/storefront/catalog';
import { manifestByCodeRef } from '@/theme-registry';
import { designCards } from '@/server/documents/data';

export type QuickLook = {
  key: string;
  name: string;
  description: string | null;
  /** The package with the most in it: shown in the preview, and what it includes. */
  fullest: { id: string; name: string; priceIqd: number; onlineFor: string; features: string[] } | null;
  /** Every package, cheapest first: its name and price. */
  packages: { id: string; name: string; priceIqd: number }[];
  /** The printed cards the design offers (their names). */
  cards: string[];
  filesOnly: boolean;
};

/**
 * "Quick look" on a design card (owner, 2026-12-02): everything about one design, loaded only when a visitor opens it.
 * Public data only (what the design page shows).
 */
export async function quickLook(key: string, lang: string): Promise<QuickLook | null> {
  if (!/^[a-z0-9-]{1,60}$/.test(key) || !isLocale(lang)) return null;
  const th = await storefrontTheme(key);
  if (!th || !th.packages.length) return null;
  const t = await getTranslations({ locale: lang, namespace: 'store' });
  const common = await getTranslations({ locale: lang, namespace: 'common' });
  const manifest = manifestByCodeRef(th.codeRef);
  const packages = [...th.packages].sort((a, b) => a.priceIqd - b.priceIqd);
  const fullest = [...th.packages].sort((a, b) => b.featureKeys.length - a.featureKeys.length || b.priceIqd - a.priceIqd)[0]!;
  const cards = (manifest ? designCards(manifest) : []).filter((c) => th.packages.some((p) => p.featureKeys.includes(c.feature))).map((c) => (c.label ? localized(c.label, lang) : t('cardA5')));
  return {
    key: th.key,
    name: localized(th.name, lang),
    description: th.description ? localized(th.description, lang) : null,
    fullest: {
      id: fullest.id,
      name: localized(fullest.name, lang),
      priceIqd: fullest.priceIqd,
      onlineFor: common(`onlineFor.${fullest.lifetime}`),
      features: fullest.featureKeys.filter(isFeatureKey).map((f) => (f === 'photos' && th.manifest.photos ? t('photosUpTo', { max: th.manifest.photos.max }) : t(`features.${f}`))),
    },
    packages: packages.map((p) => ({ id: p.id, name: localized(p.name, lang), priceIqd: p.priceIqd })),
    cards,
    filesOnly: manifest?.onlineInvitation === false,
  };
}
