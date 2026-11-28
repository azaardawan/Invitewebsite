import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { can } from '@/server/rbac/authz';
import { listThemes } from '@/server/catalog/themes';
import { listSections } from '@/server/catalog/sections';
import { localized } from '@/server/catalog/common';
import { publicMediaUrl } from '@/server/storage';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { Badge, Card, MoveButtons, formatIqd } from '@/components/admin/bits';
import { allDesignThumbnailsAction, featuredThemesAction, moveThemeAction, syncThemesAction } from '@/app/admin/_actions/catalog';
import { getSettings } from '@/server/settings/service';
import { themeNumber } from '@/theme-registry';
import { ThemeNumber } from '@/components/admin/ThemeNumber';

const STATUSES = ['DEVELOPMENT', 'READY_FOR_REVIEW', 'ACTIVE', 'ARCHIVED'] as const;
/**
 * How the list is sorted (owner, 2026-11-21): by design number (the default since 2026-11-28, #1 first), the shop's
 * order (where designs can be moved), or by name or date.
 */
const SORTS = ['number', 'shop', 'name', 'newest', 'oldest'] as const;

export default async function ThemesPage({ searchParams }: PageProps<'/admin/themes'>) {
  const { authz } = await requireAdmin({ permission: 'themes.view' });
  const t = await getTranslations('admin.catalog');
  const locale = await getLocale();
  const params = await searchParams;
  const search = typeof params.q === 'string' ? params.q.slice(0, 80) : '';
  const sectionId = z.uuid().safeParse(params.section).data;
  const status = z.enum(STATUSES).safeParse(params.status).data;
  const sort = z.enum(SORTS).catch('number').parse(params.sort);
  const [listed, sections, onSale, settings] = await Promise.all([
    listThemes(db(), { search: search || undefined, sectionId, status }),
    listSections(db(), { includeArchived: true }),
    listThemes(db(), { status: 'ACTIVE' }),
    getSettings(db()),
  ]);
  const byName = new Intl.Collator(locale, { sensitivity: 'base', numeric: true });
  const num = (key: string) => themeNumber(key) ?? Number.MAX_SAFE_INTEGER;
  const rows =
    sort === 'shop'
      ? listed
      : [...listed].sort((a, b) =>
          sort === 'name'
            ? byName.compare(localized(a.theme.name, locale), localized(b.theme.name, locale))
            : sort === 'number'
              ? num(a.theme.key) - num(b.theme.key)
              : (sort === 'newest' ? -1 : 1) * (a.theme.createdAt.getTime() - b.theme.createdAt.getTime()),
        );
  const top = settings.featured.themeIds;
  const rankOf = (id: string) => top.indexOf(id) + 1 || null;
  const canManage = can(authz, 'themes.manage');

  return (
    <div className="max-w-5xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t('themes.heading')}</h1>
          <p className="mt-1 text-muted">{t('themes.intro')}</p>
        </div>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            <ActionForm action={allDesignThumbnailsAction} confirmMessage={t('themes.thumbnails.confirmAll')}>
              <SubmitButton tone="secondary">{t('themes.thumbnails.useAll')}</SubmitButton>
            </ActionForm>
            <ActionForm action={syncThemesAction}>
              <SubmitButton tone="secondary">{t('themes.sync')}</SubmitButton>
            </ActionForm>
          </div>
        ) : null}
      </header>

      <Card className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">{t('themes.topHeading')}</h2>
          <p className="mt-1 text-sm text-muted">{t('themes.topIntro')}</p>
        </div>
        {canManage ? (
          <ActionForm action={featuredThemesAction} className="grid gap-3 sm:grid-cols-3">
            {(['first', 'second', 'third'] as const).map((place, i) => (
              <label key={place} className="block">
                <span className="mb-1 block text-sm font-medium">{t(`themes.topPlace${i + 1}` as never)}</span>
                <select name={place} defaultValue={top[i] ?? ''} className="w-full rounded-md border border-line bg-surface px-3 py-2">
                  <option value="">{t('themes.topNone')}</option>
                  {onSale.map((r) => (
                    <option key={r.theme.id} value={r.theme.id}>
                      #{themeNumber(r.theme.key) ?? '—'} {localized(r.theme.name, locale)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <div className="sm:col-span-3">
              <SubmitButton>{t('themes.topSave')}</SubmitButton>
            </div>
          </ActionForm>
        ) : null}
      </Card>

      <form method="get" className="flex flex-wrap items-end gap-2">
        <label className="block">
          <span className="mb-1 block text-sm">{t('themes.search')}</span>
          <input name="q" defaultValue={search} placeholder={t('themes.searchHint')} className="rounded-md border border-line bg-surface px-3 py-2" />
        </label>
        <select name="section" defaultValue={sectionId ?? ''} aria-label={t('themes.section')} className="rounded-md border border-line bg-surface px-3 py-2">
          <option value="">{t('themes.allSections')}</option>
          {sections.map(({ section }) => (
            <option key={section.id} value={section.id}>
              {localized(section.name, locale)}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ''} aria-label={t('themes.lifecycle')} className="rounded-md border border-line bg-surface px-3 py-2">
          <option value="">{t('themes.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`themes.status.${s}`)}
            </option>
          ))}
        </select>
        <label className="block">
          <span className="mb-1 block text-sm">{t('themes.sort')}</span>
          <select name="sort" defaultValue={sort} className="rounded-md border border-line bg-surface px-3 py-2">
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`themes.sortBy.${s}`)}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-md border border-line bg-surface px-4 py-2 text-sm">{t('themes.filter')}</button>
      </form>

      {sort !== 'shop' && canManage ? <p className="text-sm text-muted">{t('themes.sortMoveHint')}</p> : null}
      {rows.length === 0 ? <p className="text-muted">{t('themes.empty')}</p> : null}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.theme.id}>
            <Card className="flex flex-wrap items-center gap-4">
              {r.coverKey ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={publicMediaUrl(r.coverKey)} alt="" className="h-20 w-14 rounded-md object-cover" />
              ) : (
                <div className="flex h-20 w-14 items-center justify-center rounded-md bg-canvas text-center text-[10px] text-muted">
                  {t('themes.noCover')}
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <p className="flex flex-wrap items-center gap-2">
                  <ThemeNumber n={themeNumber(r.theme.key)} label={t('themes.number')} />
                  <Link href={`/admin/themes/${r.theme.id}`} className="font-medium underline-offset-4 hover:underline">
                    {localized(r.theme.name, locale)}
                  </Link>
                  <Badge status={r.theme.status}>{t(`themes.status.${r.theme.status}`)}</Badge>
                  {rankOf(r.theme.id) ? (
                    <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-semibold text-heading">
                      {rankOf(r.theme.id) === 1 ? t('themes.topBadge1') : t('themes.topBadge', { n: rankOf(r.theme.id)! })}
                    </span>
                  ) : null}
                </p>
                <p className="text-sm text-muted">
                  {r.sectionName ? localized(r.sectionName, locale) : t('themes.noSection')}
                  {r.extraSectionNames.map((n) => ` + ${localized(n, locale)}`).join('')} ·{' '}
                  <span dir="ltr" className="font-mono text-xs">
                    {r.versionRef ?? '—'}
                  </span>
                </p>
                {sort === 'newest' || sort === 'oldest' ? (
                  <p className="text-sm text-muted">{t('themes.addedOn', { date: r.theme.createdAt.toLocaleDateString(locale === 'ar' ? 'ar-IQ' : 'en-GB', { dateStyle: 'medium' }) })}</p>
                ) : null}
                <p className="text-sm text-muted">
                  {t('themes.packagesCount')}: {r.activePackages}
                  {r.minPrice ? ` · ${t('themes.fromPrice')} ${formatIqd(Number(r.minPrice), locale)}` : ''} ·{' '}
                  {r.musicTitle ?? t('themes.noMusic')}
                </p>
              </div>
              {canManage && sort === 'shop' && r.theme.status !== 'ARCHIVED' ? (
                <MoveButtons action={moveThemeAction} id={r.theme.id} labels={{ up: t('common.moveUp'), down: t('common.moveDown') }} />
              ) : null}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
