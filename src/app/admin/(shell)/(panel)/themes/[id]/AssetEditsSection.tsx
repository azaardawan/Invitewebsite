import { getLocale, getTranslations } from 'next-intl/server';
import { manifestByCodeRef } from '@/theme-registry';
import { localized } from '@/lib/localized';
import { assetEditsFor } from '@/server/catalog/asset-edits';
import { Card } from '@/components/admin/bits';

/**
 * Admin → the design → Move decorations (owner, 2026-12-02): links to the design's own preview in "arrange" mode, for
 * the online invitation and every card side (and shaped card), where the owner drags the decorations into place.
 */
export async function AssetEditsSection({ themeKey, codeRef, version }: { themeKey: string; codeRef: string; version: number }) {
  const t = await getTranslations('admin.catalog.assetEdits');
  const locale = await getLocale();
  const manifest = manifestByCodeRef(codeRef);
  const edits = await assetEditsFor(codeRef);
  const moved = (surface: string) => Object.keys(edits[surface] ?? {}).length;
  const card = (side: 'front' | 'back', shape?: string) => `/admin/preview/${locale}/card/${themeKey}?side=${side}&v=${version}${shape ? `&shape=${shape}` : ''}&arrange=1`;
  const links: { label: string; href: string; surface: string }[] = [
    ...(manifest?.onlineInvitation === false ? [] : [{ label: t('invitation'), href: `/admin/preview/${locale}/theme/${themeKey}?v=${version}&arrange=1`, surface: 'invitation' }]),
    { label: t('cardFront'), href: card('front'), surface: 'card:front' },
    { label: t('cardBack'), href: card('back'), surface: 'card:back' },
    ...(manifest?.print?.shapes ?? []).flatMap((s) =>
      (['front', 'back'] as const).map((side) => ({ label: t('shape', { name: localized(s.label, locale), side: t(side) }), href: card(side, s.key), surface: `shape:${s.key}:${side}` })),
    ),
  ];
  return (
    <Card className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">
          {t('title')} <span className="text-sm font-normal text-muted">· {t('version', { n: version })}</span>
        </h2>
        <p className="mt-1 text-sm text-muted">{t('intro')}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.surface}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-accent" data-arrange-link={l.surface}>
              {l.label}
              {moved(l.surface) ? <span className="rounded-full bg-blush px-2 text-xs">{t('moved', { n: moved(l.surface) })}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
