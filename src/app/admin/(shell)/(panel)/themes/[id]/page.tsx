import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { goToCustomerViewAction } from '@/app/admin/_actions/customer-view';
import { can } from '@/server/rbac/authz';
import { THEME_TRANSITIONS, getThemeDetail, themeExtraSectionIds, type ThemeStatus } from '@/server/catalog/themes';
import { listSections } from '@/server/catalog/sections';
import { listMusic } from '@/server/catalog/music';
import { CatalogError, localized } from '@/server/catalog/common';
import { MAX_ACTIVE_PACKAGES } from '@/server/catalog/packages';
import { themeBorder } from '@/server/catalog/border';
import { listPalettes } from '@/server/catalog/palettes';
import { listSubsections } from '@/server/catalog/subsections';
import { themeNumber } from '@/theme-registry';
import { ThemeNumber } from '@/components/admin/ThemeNumber';
import { CardDesignSection } from './CardDesignSection';
import { ProductDesignSection } from './ProductDesignSection';
import { BoardDesignSection } from './BoardDesignSection';
import { AssetEditsSection } from './AssetEditsSection';
import { TestOrdersSection } from './TestOrdersSection';
import { SceneSection } from './SceneSection';
import { assets } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { boardSection } from '@/catalog/signature-board';
import { publicMediaUrl } from '@/server/storage';
import type { I18nContent } from '@/server/db/schema';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import { PLATFORM_FEATURES } from '@/catalog/features';
import { DEFAULT_LIFETIME, PACKAGE_LIFETIMES, type PackageLifetime } from '@/catalog/lifetime';
import { ActionForm, Field, SubmitButton } from '@/components/admin/forms';
import { I18nInputs } from '@/components/admin/I18nInputs';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { CoverCropper } from '@/components/admin/CoverCropper';
import { designThumbnail } from '@/server/catalog/thumbnails';
import { Badge, Card, MoveButtons, formatIqd } from '@/components/admin/bits';
import { ThemePreviewPanel } from '@/components/admin/ThemePreviewPanel';
import { formatUsd } from '@/lib/currency';
import { getSettings } from '@/server/settings/service';
import {
  createPackageAction,
  currentVersionAction,
  movePackageAction,
  packageStatusAction,
  themeFieldsAction,
  themeSettingsAction,
  designThumbnailAction,
  themeBorderAction,
  savePaletteAction,
  paletteStatusAction,
  themeTransitionAction,
  updatePackageAction,
} from '@/app/admin/_actions/catalog';

type Translate = Awaited<ReturnType<typeof getTranslations<'admin.catalog'>>>;

/** What a package includes: each feature and field the theme supports, ticked one by one; nothing is locked on. */
function PackageContents({
  manifest,
  features,
  fields,
  fieldLabel,
  t,
}: {
  manifest: ThemeManifest;
  features: readonly string[];
  fields: readonly string[];
  fieldLabel: (key: string) => string;
  t: Translate;
}) {
  return (
    <div className="space-y-3">
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{t('themes.packageFeatures')}</legend>
        <p className="text-xs text-muted">{t('themes.packageFeaturesHint')}</p>
        {[...manifest.features, ...PLATFORM_FEATURES].map((f) => (
          <label key={f} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="features" value={f} defaultChecked={features.includes(f)} />
            <span>{t(`features.${f}` as never)}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{t('themes.packageFields')}</legend>
        <p className="text-xs text-muted">{t('themes.packageFieldsHint')}</p>
        {manifest.fields.map((k) => (
          <label key={k} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="fields" value={k} defaultChecked={fields.includes(k)} />
            <span>{fieldLabel(k)}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

export default async function ThemeDetailPage({ params }: PageProps<'/admin/themes/[id]'>) {
  const { authz } = await requireAdmin({ permission: 'themes.view' });
  const { id } = await params;
  const d = await getThemeDetail(db(), id).catch((e) => (e instanceof CatalogError ? null : Promise.reject(e)));
  const thumbnail = d ? await designThumbnail(d.theme.key) : null;
  if (!d) notFound();
  const t = await getTranslations('admin.catalog');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const [sections, music, settings] = await Promise.all([
    listSections(db(), { includeArchived: true }),
    listMusic(db()),
    getSettings(db()),
  ]);
  const rate = settings.currency.usdRateIqd;
  const price = (iqd: number) =>
    rate ? `${formatIqd(iqd, locale)} (≈ ${formatUsd(iqd / rate, locale === 'ar' ? 'ar-IQ' : 'en-US')})` : formatIqd(iqd, locale);
  const canManage = can(authz, 'themes.manage');
  const manifest = d.currentManifest;
  const border = await themeBorder(db(), d.theme.id);
  const [sceneAsset] = d.theme.sceneAssetId ? await db().select({ id: assets.id, storageKey: assets.storageKey }).from(assets).where(eq(assets.id, d.theme.sceneAssetId)) : [];
  const extraSections = await themeExtraSectionIds(db(), d.theme.id);
  const colorSlots = manifest?.colors?.slots ?? [];
  const themeSubs = d.theme.sectionId ? await listSubsections(db(), d.theme.sectionId) : [];
  const palettes = colorSlots.length ? await listPalettes(db(), d.theme.id) : [];
  const required = d.section?.requiredFeatures ?? [];
  const labels = new Map(d.fields.map((f) => [f.fieldKey, localized(f.effectiveLabel as I18nContent, locale)]));
  const fieldLabel = (k: string) => labels.get(k) ?? k;
  const active = d.packages.filter((p) => p.status === 'ACTIVE');
  const archived = d.packages.filter((p) => p.status === 'ARCHIVED');
  const transitions = Object.entries(THEME_TRANSITIONS[d.theme.status]).filter(([, perm]) => can(authz, perm!)) as [ThemeStatus, string][];

  const roomed = d.versions.filter((v) => v.inBuild && (v.manifest as ThemeManifest).rooms).sort((a, b) => b.version - a.version)[0];
  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/themes" className="text-sm text-muted underline">
        {t('common.back')}
      </Link>
      <header className="space-y-1">
        <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold">
          <ThemeNumber n={themeNumber(d.theme.key)} label={t('themes.number')} />
          {localized(d.theme.name, locale)} <Badge status={d.theme.status}>{t(`themes.status.${d.theme.status}`)}</Badge>
        </h1>
        <p className="font-mono text-sm text-muted" dir="ltr">
          {d.theme.key} · themes/{d.theme.key}/
        </p>
        {manifest?.internal ? <p className="text-sm text-danger">{t('themes.internal')}</p> : null}
        {/* Go to customer view (owner, 2026-12-26): the customer's own pages for this design, before it is on sale. */}
        {canManage && d.theme.status !== 'ARCHIVED' && d.versions.find((v) => v.id === d.theme.currentVersionId)?.inBuild ? (
          <form action={goToCustomerViewAction} className="flex flex-wrap items-center gap-3 pt-2" data-customer-view-start="">
            <input type="hidden" name="id" value={d.theme.id} />
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink">
              👁 {t('customerView.button')}
            </button>
            <span className="max-w-xl text-xs text-muted">{t('customerView.hint')}</span>
          </form>
        ) : null}
        {/* A design walked room by room: straight to any room (owner, 2026-12-31). */}
        {roomed ? (
          <a href={`/admin/preview/${locale}/theme/${d.theme.key}?v=${roomed.version}&rooms=1`} target="_blank" rel="noopener" className="inline-block pt-1 text-sm text-accent underline" data-rooms-open="">
            {t('invitations.checkRooms')} ↗
          </a>
        ) : null}
      </header>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">{t('themes.readiness')}</h2>
        {d.readiness.length ? (
          <ul className="list-disc space-y-1 ps-5 text-sm text-danger">
            {d.readiness.map((p, i) => (
              <li key={i}>
                {t(`themes.problems.${p.code}` as never)}
                {p.subject ? `: ${p.subject}` : ''}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-success">{t('themes.readyOk')}</p>
        )}
        {transitions.length ? (
          <div className="flex flex-wrap gap-4 border-t border-line pt-4">
            {transitions.map(([to]) => (
              <ActionForm
                key={to}
                action={themeTransitionAction}
                confirmMessage={
                  to === 'ACTIVE'
                    ? t('themes.confirmActivate')
                    : to === 'ARCHIVED' && d.theme.status === 'ACTIVE'
                      ? t('themes.confirmArchiveActive')
                      : t('common.confirm')
                }
                className="flex flex-wrap items-end gap-2"
              >
                <input type="hidden" name="id" value={d.theme.id} />
                <input type="hidden" name="to" value={to} />
                <input
                  name="reason"
                  placeholder={t('common.reason')}
                  aria-label={t('common.reason')}
                  className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
                />
                <SubmitButton tone={to === 'ARCHIVED' ? 'danger' : to === 'ACTIVE' ? 'primary' : 'secondary'}>
                  {d.theme.status === 'ARCHIVED' && to === 'ACTIVE' ? t('common.restore') : t(`themes.transition.${to}`)}
                </SubmitButton>
              </ActionForm>
            ))}
          </div>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">{t('themes.preview')}</h2>
        {manifest ? (
          <ThemePreviewPanel
            themeKey={d.theme.key}
            packages={active.map((p) => ({ value: p.id, label: `${localized(p.name, locale)} · ${price(p.priceIqd)}` }))}
            states={manifest.validStates.map((s, i) => ({
              value: String(i),
              label: `${t('preview.state', { n: i + 1 })}: ${s.features.map((f) => t(`features.${f}` as never)).join('، ') || '—'}`,
            }))}
            versions={d.versions.filter((v) => v.inBuild).map((v) => ({ value: String(v.version), label: v.codeRef }))}
            defaultVersion={String(d.versions.find((v) => v.id === d.theme.currentVersionId)?.version ?? 1)}
          />
        ) : (
          <p className="text-sm text-muted">{t('themes.problems.noVersion')}</p>
        )}
      </Card>

      {canManage ? (
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t('themes.settings')}</h2>
          <ActionForm action={themeSettingsAction} className="space-y-5">
            <input type="hidden" name="id" value={d.theme.id} />
            <I18nInputs name="name" label={t('themes.name')} defaultValue={d.theme.name} maxLength={60} />
            <I18nInputs name="description" label={t('themes.description')} defaultValue={d.theme.description} required={false} multiline maxLength={500} />
            <label className="block">
              <span className="mb-1 block text-sm font-medium">{t('themes.section')}</span>
              <select name="sectionId" defaultValue={d.theme.sectionId ?? ''} className="w-full rounded-md border border-line bg-surface px-3 py-2">
                <option value="">{t('themes.noSection')}</option>
                {sections.map(({ section }) => (
                  <option key={section.id} value={section.id}>
                    {localized(section.name, locale)}
                    {section.status === 'ARCHIVED' ? ` (${t('common.archived')})` : ''}
                  </option>
                ))}
              </select>
            </label>
            {themeSubs.length ? (
              <label className="block">
                <span className="mb-1 block text-sm font-medium">{t('subsections.themeSubsection')}</span>
                <select name="subsectionId" defaultValue={d.theme.subsectionId ?? ''} className="w-full rounded-md border border-line bg-surface px-3 py-2">
                  <option value="">{t('subsections.none')}</option>
                  {themeSubs.map(({ subsection: sub }) => (
                    <option key={sub.id} value={sub.id}>
                      {localized(sub.name, locale)}
                      {sub.status === 'ARCHIVED' ? ` (${t('subsections.hidden')})` : ''}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs text-muted">{t('subsections.themeHint')}</span>
              </label>
            ) : null}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">{t('themes.alsoIn')}</legend>
              <p className="text-xs text-muted">{t('themes.alsoInHint')}</p>
              <input type="hidden" name="extraSectionsShown" value="1" />
              {sections
                .filter(({ section }) => section.id !== d.theme.sectionId && section.status === 'ACTIVE')
                .map(({ section }) => (
                  <label key={section.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="extraSectionIds" value={section.id} defaultChecked={extraSections.includes(section.id)} />
                    {localized(section.name, locale)}
                  </label>
                ))}
            </fieldset>
            <CoverCropper label={t('themes.cover')} initial={d.cover ? { id: d.cover.id, url: publicMediaUrl(d.cover.storageKey) } : null} initialFocus={d.theme.coverFocus ?? null} />
            <label className="block">
              <span className="mb-1 block text-sm font-medium">{t('themes.musicSelect')}</span>
              <select name="musicTrackId" defaultValue={d.theme.musicTrackId ?? ''} className="w-full rounded-md border border-line bg-surface px-3 py-2">
                <option value="">{t('themes.noMusic')}</option>
                {music
                  .filter((m) => m.track.status === 'ACTIVE' || m.track.id === d.theme.musicTrackId)
                  .map((m) => (
                    <option key={m.track.id} value={m.track.id}>
                      {m.track.title}
                    </option>
                  ))}
              </select>
            </label>
            {d.music ? <audio controls preload="none" src={publicMediaUrl(music.find((m) => m.track.id === d.music!.id)!.asset.storageKey)} className="w-full" /> : null}
            <SubmitButton>{t('common.save')}</SubmitButton>
          </ActionForm>
        </Card>
      ) : null}

      {canManage && thumbnail ? (
        <Card className="flex flex-wrap items-start gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- the design's own file, shown as it is */}
          <img src={`data:image/webp;base64,${thumbnail.toString('base64')}`} alt="" className="w-32 rounded-t-full rounded-b-lg border border-line" />
          <div className="min-w-60 flex-1 space-y-3">
            <h2 className="text-lg font-semibold">{t('themes.thumbnails.heading')}</h2>
            <p className="text-sm text-muted">{t('themes.thumbnails.hint')}</p>
            <ActionForm action={designThumbnailAction} confirmMessage={t('themes.thumbnails.confirm')}>
              <input type="hidden" name="id" value={d.theme.id} />
              <SubmitButton tone="secondary">{t('themes.thumbnails.use')}</SubmitButton>
            </ActionForm>
          </div>
        </Card>
      ) : null}

      {canManage ? (
        <SceneSection
          themeId={d.theme.id}
          themeKey={d.theme.key}
          sectionKey={sections.find(({ section }) => section.id === d.theme.sectionId)?.section.key ?? ''}
          chosen={d.theme.sceneSet}
          own={sceneAsset ? { id: sceneAsset.id, url: publicMediaUrl(sceneAsset.storageKey) } : null}
        />
      ) : null}

      {canManage ? (
        <Card>
          <h2 className="mb-1 text-lg font-semibold">{t('themes.border')}</h2>
          <p className="mb-4 text-sm text-muted">{t('themes.borderHint')}</p>
          <p className="mb-3 text-sm">{border ? t('themes.borderCustom') : t('themes.borderOwn')}</p>
          <ActionForm action={themeBorderAction} className="space-y-4">
            <input type="hidden" name="id" value={d.theme.id} />
            <ImageUpload name="borderAssetId" label={t('themes.borderImage')} initial={border && d.theme.borderAssetId ? { id: d.theme.borderAssetId, url: border.src } : null} />
            <label className="block">
              <span className="mb-1 block text-sm font-medium">{t('themes.borderKind')}</span>
              <select name="kind" defaultValue={border?.kind ?? 'strips'} className="w-full rounded-md border border-line bg-surface px-3 py-2">
                <option value="strips">{t('themes.borderStrips')}</option>
                <option value="corners">{t('themes.borderCorners')}</option>
              </select>
            </label>
            <div className="w-48">
              <Field label={t('themes.borderSize')} name="size" inputMode="numeric" dir="ltr" defaultValue={String(border?.size ?? 24)} />
            </div>
            <SubmitButton>{t('common.save')}</SubmitButton>
          </ActionForm>
          {border ? (
            <ActionForm action={themeBorderAction} className="mt-3">
              <input type="hidden" name="id" value={d.theme.id} />
              <input type="hidden" name="restore" value="1" />
              <SubmitButton tone="danger">{t('themes.borderRestore')}</SubmitButton>
            </ActionForm>
          ) : null}
        </Card>
      ) : null}

      {(() => {
        const current = d.versions.find((v) => v.id === d.theme.currentVersionId);
        const extras = d.section?.key === 'newborn' || d.packages.some((p) => p.featureKeys.some((f) => f === 'story' || f === 'sticker' || f === 'bottle_label'));
        return (
          <>
          {canManage && current?.inBuild ? <TestOrdersSection themeId={d.theme.id} version={current.version} /> : null}
          {canManage && current?.inBuild ? <AssetEditsSection themeKey={d.theme.key} codeRef={current.codeRef} version={current.version} /> : null}
          <CardDesignSection
            themeId={d.theme.id}
            themeKey={d.theme.key}
            codeRef={current?.inBuild ? current.codeRef : null}
            version={current?.version ?? null}
            design={d.theme.cardDesign}
            updatedAt={d.theme.updatedAt}
            canManage={canManage}
          />
          {extras ? <ProductDesignSection
              themeId={d.theme.id}
              themeKey={d.theme.key}
              design={d.theme.cardDesign}
              themeColors={Object.fromEntries((manifest?.colors?.slots ?? []).map((c) => [c.key, c.default]))}
              updatedAt={d.theme.updatedAt}
              canManage={canManage}
            /> : null}
          {/* Weddings and newborns: the signature board's artwork (the board is sold once it is uploaded). */}
          {boardSection(d.section?.key) ? <BoardDesignSection themeId={d.theme.id} themeKey={d.theme.key} updatedAt={d.theme.updatedAt} canManage={canManage} /> : null}
          </>
        );
      })()}

      {canManage && colorSlots.length ? (
        <Card className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">{t('themes.palettes')}</h2>
            <p className="text-sm text-muted">{t('themes.palettesHint')}</p>
          </div>
          {[...palettes, null].map((p) => (
            <details key={p?.id ?? 'new'} open={!p && !palettes.length} className="rounded-md border border-line p-3">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                {p ? (
                  <>
                    <span className="flex" aria-hidden>
                      {colorSlots.map((c) => (
                        <span key={c.key} className="-ms-1 size-6 rounded-full border-2 border-surface first:ms-0" style={{ background: p.colors[c.key] ?? c.default }} />
                      ))}
                    </span>
                    <span className="font-medium">{localized(p.name, locale)}</span>
                    {p.status === 'ARCHIVED' ? <Badge status="ARCHIVED">{t('themes.paletteArchived')}</Badge> : null}
                    <a href={`/admin/preview/ar/theme/${d.theme.key}?palette=${p.id}`} target="_blank" className="text-sm text-accent underline">
                      {t('themes.palettePreview')}
                    </a>
                  </>
                ) : (
                  <span className="font-medium text-accent">{t('themes.paletteNew')}</span>
                )}
              </summary>
              <ActionForm action={savePaletteAction} className="mt-3 space-y-4">
                <input type="hidden" name="themeId" value={d.theme.id} />
                {p ? <input type="hidden" name="paletteId" value={p.id} /> : null}
                <I18nInputs name="name" label={t('themes.paletteName')} defaultValue={p?.name} maxLength={40} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {colorSlots.map((c) => (
                    <label key={c.key} className="flex flex-col gap-1 text-sm">
                      <span>{locale === 'ar' ? c.label.ar : c.label.en}</span>
                      <input type="color" name={`color.${c.key}`} defaultValue={p?.colors[c.key] ?? c.default} className="h-10 w-full cursor-pointer rounded-md border border-line bg-surface" />
                    </label>
                  ))}
                </div>
                <SubmitButton>{t('common.save')}</SubmitButton>
              </ActionForm>
              {p ? (
                <ActionForm action={paletteStatusAction} className="mt-3">
                  <input type="hidden" name="themeId" value={d.theme.id} />
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="status" value={p.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE'} />
                  <SubmitButton tone={p.status === 'ACTIVE' ? 'danger' : 'secondary'}>{p.status === 'ACTIVE' ? t('themes.paletteArchive') : t('themes.paletteRestore')}</SubmitButton>
                </ActionForm>
              ) : null}
            </details>
          ))}
        </Card>
      ) : null}

      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">{t('themes.packages')}</h2>
          <p className="text-sm text-muted">{t('themes.packagesHint')}</p>
        </div>
        {active.map((p) => (
          <div key={p.id} className="rounded-md border border-line p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium" data-package-lifetime={p.lifetime}>
                {localized(p.name, locale)} · {price(p.priceIqd)} · {tc(`lifetime.${p.lifetime}`)}
                {manifest?.photos && p.featureKeys.includes('photos')
                  ? ` · ${
                      manifest.photos.set
                        ? t('themes.photoSets', { n: (p.photoLimit ?? manifest.photos.max) / manifest.photos.set, photos: p.photoLimit ?? manifest.photos.max })
                        : t('themes.photoCount', { n: p.photoLimit ?? manifest.photos.max })
                    }`
                  : ''}
                {manifest?.videos && p.featureKeys.includes('video') ? ` · ${t('themes.videoCount', { n: Math.min(p.videoLimit ?? manifest.videos.max, manifest.videos.max) })}` : ''}
                {palettes.length && p.featureKeys.includes('color_choice')
                  ? ` · ${t('themes.paletteCount', { n: p.paletteIds?.length ? p.paletteIds.filter((id) => palettes.some((x) => x.id === id && x.status === 'ACTIVE')).length : palettes.filter((x) => x.status === 'ACTIVE').length })}`
                  : ''}
              </p>
              {canManage ? (
                <MoveButtons
                  action={movePackageAction}
                  id={p.id}
                  extra={{ themeId: d.theme.id }}
                  labels={{ up: t('common.moveUp'), down: t('common.moveDown') }}
                />
              ) : null}
            </div>
            <p className="text-sm text-muted">{p.featureKeys.map((f) => t(`features.${f}` as never)).join('، ')}</p>
            {canManage && manifest ? (
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-accent">{t('common.edit')}</summary>
                <ActionForm action={updatePackageAction} className="mt-3 space-y-4">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="themeId" value={d.theme.id} />
                  <I18nInputs name="name" label={t('themes.packageName')} defaultValue={p.name} maxLength={40} />
                  <I18nInputs name="description" label={t('themes.description')} defaultValue={p.description} required={false} multiline maxLength={300} />
                  <div className="w-48">
                    <Field label={t('themes.price')} name="priceIqd" inputMode="numeric" dir="ltr" defaultValue={String(p.priceIqd)} />
                  </div>
                  <LifetimeChoice value={p.lifetime} label={t('themes.lifetime')} hint={t('themes.lifetimeHint')} option={(l) => tc(`lifetime.${l}`)} />
                  {manifest.photos ? <PhotoLimit value={p.photoLimit} spec={manifest.photos} t={t} /> : null}
                  {manifest.videos ? <VideoLimit value={p.videoLimit} max={manifest.videos.max} t={t} /> : null}
                  {palettes.length ? <PaletteChoice palettes={palettes} chosen={p.paletteIds} slots={colorSlots} locale={locale} t={t} /> : null}
                  <PackageContents manifest={manifest} features={p.featureKeys} fields={p.fieldKeys} fieldLabel={fieldLabel} t={t} />
                  <SubmitButton>{t('common.save')}</SubmitButton>
                </ActionForm>
                <ActionForm action={packageStatusAction} confirmMessage={t('common.confirm')} className="mt-3">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="themeId" value={d.theme.id} />
                  <input type="hidden" name="status" value="ARCHIVED" />
                  <SubmitButton tone="danger">{t('common.archive')}</SubmitButton>
                </ActionForm>
              </details>
            ) : null}
          </div>
        ))}

        {canManage && manifest ? (
          active.length < MAX_ACTIVE_PACKAGES ? (
            <details className="rounded-md border border-dashed border-line p-3" open={active.length === 0}>
              <summary className="cursor-pointer font-medium text-accent">{t('themes.addPackage')}</summary>
              <ActionForm action={createPackageAction} className="mt-3 space-y-4">
                <input type="hidden" name="themeId" value={d.theme.id} />
                <I18nInputs name="name" label={t('themes.packageName')} maxLength={40} />
                <I18nInputs name="description" label={t('themes.description')} required={false} multiline maxLength={300} />
                <div className="w-48">
                  <Field label={t('themes.price')} name="priceIqd" inputMode="numeric" dir="ltr" />
                </div>
                <LifetimeChoice value={DEFAULT_LIFETIME} label={t('themes.lifetime')} hint={t('themes.lifetimeHint')} option={(l) => tc(`lifetime.${l}`)} />
                {manifest.photos ? <PhotoLimit value={null} spec={manifest.photos} t={t} /> : null}
                {manifest.videos ? <VideoLimit value={null} max={manifest.videos.max} t={t} /> : null}
                {palettes.length ? <PaletteChoice palettes={palettes} chosen={null} slots={colorSlots} locale={locale} t={t} /> : null}
                <PackageContents manifest={manifest} features={[...manifest.features, ...required]} fields={manifest.fields} fieldLabel={fieldLabel} t={t} />
                <SubmitButton>{t('common.create')}</SubmitButton>
              </ActionForm>
            </details>
          ) : (
            <p className="text-sm text-muted">{t('themes.maxPackages')}</p>
          )
        ) : null}

        {archived.length ? (
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted">{t('themes.archivedPackages')}</h3>
            <ul className="space-y-2">
              {archived.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    {localized(p.name, locale)} · {price(p.priceIqd)}
                  </span>
                  {canManage ? (
                    <ActionForm action={packageStatusAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="themeId" value={d.theme.id} />
                      <input type="hidden" name="status" value="ACTIVE" />
                      <SubmitButton tone="secondary">{t('common.restore')}</SubmitButton>
                    </ActionForm>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">{t('themes.fields')}</h2>
        <p className="mb-4 text-sm text-muted">{t('themes.fieldsHint')}</p>
        <ActionForm action={themeFieldsAction} className="space-y-3">
          <input type="hidden" name="id" value={d.theme.id} />
          {d.fields.map((f, i) => (
            <div key={f.fieldKey} className="rounded-md border border-line p-3">
              <input type="hidden" name="fieldKey" value={f.fieldKey} />
              <div className="flex flex-wrap items-center gap-4">
                <p className="flex-1 text-sm">
                  <span className="font-medium">{localized(f.effectiveLabel as I18nContent, locale)}</span>{' '}
                  <span className="font-mono text-xs text-muted" dir="ltr">
                    {f.fieldKey}
                  </span>
                </p>
                {/* The owner's choice: must the customer fill it, or may it stay empty (the design then leaves that part out). */}
                {f.alwaysRequired ? (
                  <p className="text-xs text-muted">{t('themes.fieldAlwaysRequired')}</p>
                ) : (
                  <label className="text-sm">
                    <span className="mb-1 block text-xs text-muted">{t('themes.fieldNeed')}</span>
                    <select name={`tf.${f.fieldKey}.need`} defaultValue={f.optional ? 'optional' : 'required'} disabled={!canManage} className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm">
                      <option value="required">{t('themes.fieldRequired')}</option>
                      <option value="optional">{t('themes.fieldOptional')}</option>
                    </select>
                  </label>
                )}
                <div className="w-24">
                  <Field label={t('common.order')} name={`tf.${f.fieldKey}.order`} type="number" defaultValue={String(i)} required={false} />
                </div>
              </div>
              {canManage ? (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-accent">{t('sections.labelOverride')}</summary>
                  <div className="mt-2">
                    <I18nInputs name={`tf.${f.fieldKey}.label`} label={t('sections.labelOverride')} defaultValue={f.themeLabel} required={false} maxLength={120} />
                  </div>
                </details>
              ) : null}
            </div>
          ))}
          {canManage ? <SubmitButton>{t('common.save')}</SubmitButton> : null}
        </ActionForm>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">{t('themes.versions')}</h2>
        <p className="mb-4 text-sm text-muted">{t('themes.versionsHint')}</p>
        <ul className="space-y-2">
          {d.versions.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line p-2 text-sm">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono" dir="ltr">
                  {v.codeRef}
                </span>
                {v.id === d.theme.currentVersionId ? <Badge status="ACTIVE">{t('themes.current')}</Badge> : null}
                <span className={v.inBuild ? 'text-muted' : 'text-danger'}>{v.inBuild ? t('themes.inBuild') : t('themes.notInBuild')}</span>
                {v.frozenAt ? <span className="text-muted">· {t('themes.frozen')}</span> : null}
              </span>
              {canManage && v.id !== d.theme.currentVersionId && v.inBuild ? (
                <ActionForm action={currentVersionAction} confirmMessage={t('common.confirm')}>
                  <input type="hidden" name="id" value={d.theme.id} />
                  <input type="hidden" name="versionId" value={v.id} />
                  <SubmitButton tone="secondary">{t('themes.makeCurrent')}</SubmitButton>
                </ActionForm>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/**
 * How many of their own photos the package lets the customer add (empty = as many as the design holds). A design whose
 * photos come in sets (manifest `photos.set`, e.g. rows of 6) sells whole sets: 1 set, 2 sets…
 */
function PhotoLimit({ value, spec, t }: { value: number | null; spec: { max: number; set?: number }; t: Translate }) {
  if (spec.set) {
    const sets = spec.max / spec.set;
    return (
      <label className="block w-64 space-y-1" data-package-photo-limit>
        <span className="text-sm font-medium">{t('themes.photoSetsLabel')}</span>
        <select name="photoLimit" defaultValue={value === null || value === spec.max ? '' : String(value)} className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm">
          {Array.from({ length: sets }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n === sets ? '' : String(n * spec.set!)}>
              {t('themes.photoSets', { n, photos: n * spec.set! })}
            </option>
          ))}
        </select>
        <span className="block text-xs text-muted">{t('themes.photoSetsHint', { set: spec.set })}</span>
      </label>
    );
  }
  return (
    <label className="block w-48 space-y-1" data-package-photo-limit>
      <span className="text-sm font-medium">{t('themes.photoLimit')}</span>
      <input name="photoLimit" type="number" min={1} max={spec.max} step={1} defaultValue={value ?? ''} placeholder={String(spec.max)} dir="ltr" className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm" />
      <span className="block text-xs text-muted">{t('themes.photoLimitHint', { max: spec.max })}</span>
    </label>
  );
}

/** How many videos the package sells (designs with several screens, manifest `videos.max`); empty = all of them. */
function VideoLimit({ value, max, t }: { value: number | null; max: number; t: Translate }) {
  return (
    <label className="block w-48 space-y-1" data-package-video-limit>
      <span className="text-sm font-medium">{t('themes.videoLimit')}</span>
      <input name="videoLimit" type="number" min={1} max={max} step={1} defaultValue={value ?? ''} placeholder={String(max)} dir="ltr" className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm" />
      <span className="block text-xs text-muted">{t('themes.videoLimitHint', { max })}</span>
    </label>
  );
}

/** The design's colour sets this package offers (packages with colour choice), as ticked swatch chips; none ticked = all. */
function PaletteChoice({
  palettes,
  chosen,
  slots,
  locale,
  t,
}: {
  palettes: { id: string; name: Parameters<typeof localized>[0]; colors: Record<string, string>; status: string }[];
  chosen: string[] | null;
  slots: { key: string; default: string }[];
  locale: Parameters<typeof localized>[1];
  t: Translate;
}) {
  const offered = palettes.filter((p) => p.status === 'ACTIVE' || chosen?.includes(p.id));
  return (
    <fieldset className="space-y-2" data-package-palettes>
      <input type="hidden" name="paletteChoice" value="1" />
      <legend className="text-sm font-medium">{t('themes.paletteChoice')}</legend>
      <div className="flex flex-wrap gap-2">
        {offered.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-surface py-1 ps-2 pe-3 text-sm has-[:checked]:border-accent has-[:checked]:ring-2 has-[:checked]:ring-accent/25">
            <input type="checkbox" name="paletteIds" value={p.id} defaultChecked={!!chosen?.includes(p.id)} className="accent-[var(--color-accent)]" />
            <span className="flex" aria-hidden>
              {slots.map((c) => (
                <span key={c.key} className="-ms-1 size-5 rounded-full border-2 border-surface first:ms-0" style={{ background: p.colors[c.key] ?? c.default }} />
              ))}
            </span>
            {localized(p.name, locale)}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted">{t('themes.paletteChoiceHint')}</p>
    </fieldset>
  );
}

/** The package's online time: one of four choices (30 days, 60 days, 1 year, forever). */
function LifetimeChoice({ value, label, hint, option }: { value: PackageLifetime; label: string; hint: string; option: (l: PackageLifetime) => string }) {
  return (
    <fieldset className="space-y-2" data-package-lifetimes>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {PACKAGE_LIFETIMES.map((l) => (
          <label key={l} className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent/10">
            <input type="radio" name="lifetime" value={l} defaultChecked={l === value} className="accent-[var(--color-accent)]" />
            {option(l)}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted">{hint}</p>
    </fieldset>
  );
}
