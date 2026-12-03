import { getLocale, getTranslations } from 'next-intl/server';
import { manifestByCodeRef } from '@/theme-registry';
import { localized } from '@/lib/localized';
import { assetEditsFor } from '@/server/catalog/asset-edits';
import { Card } from '@/components/admin/bits';

/**
 * Admin → the design → Move decorations (owner, 2026-12-02; texts, QR codes and the card's sides 2026-12-03): links to
 * the design's own preview in "arrange" mode, for the online invitation, the card (both sides) and each shaped card.
 */
export async function AssetEditsSection({ themeKey, codeRef, version }: { themeKey: string; codeRef: string; version: number }) {
  const t = await getTranslations('admin.catalog.assetEdits');
  const locale = await getLocale();
  const manifest = manifestByCodeRef(codeRef);
  const edits = await assetEditsFor(codeRef);
  // Pieces moved on a link's sides, in both of the card's states (one QR code / two).
  const moved = (surfaces: string[]) => surfaces.reduce((n, sf) => n + Object.keys(edits[sf] ?? {}).length + Object.keys(edits[`${sf}~photos`] ?? {}).length, 0);
  const card = (shape?: string) => `/admin/preview/${locale}/card/${themeKey}?v=${version}${shape ? `&shape=${shape}` : ''}&arrange=1`;
  const links: { label: string; href: string; surfaces: string[]; key: string }[] = [
    ...(manifest?.onlineInvitation === false ? [] : [{ label: t('invitation'), href: `/admin/preview/${locale}/theme/${themeKey}?v=${version}&arrange=1`, surfaces: ['invitation'], key: 'invitation' }]),
    { label: t('card'), href: card(), surfaces: ['card:front', 'card:back'], key: 'card' },
    ...(manifest?.print?.shapes ?? []).map((sh) => ({ label: localized(sh.label, locale), href: card(sh.key), surfaces: [`shape:${sh.key}:front`, `shape:${sh.key}:back`], key: `shape:${sh.key}` })),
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
          <li key={l.key}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-accent" data-arrange-link={l.key}>
              {l.label}
              {moved(l.surfaces) ? <span className="rounded-full bg-blush px-2 text-xs">{t('moved', { n: moved(l.surfaces) })}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
