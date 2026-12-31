import { MAIN_CARD } from '@/catalog/features';
import { invitationCards } from '@/server/documents/data';
import { listPhotos } from '@/server/photos/photos';
import { customSong } from '@/server/music/custom';
import { ownVersionWith } from '@/server/invitation/version';
import { ownStatue, statuePossible } from '@/server/statue/statue';
import { STATUE_UPLOAD_MB } from '@/lib/statue';
import { StatueEditor } from '@/components/admin/StatueEditor';
import { isForever } from '@/catalog/lifetime';
import { themeNumber } from '@/theme-registry';
import { INITIALS_MAX, invitationNames, splitInitials } from '@/catalog/fields';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { getSettings } from '@/server/settings/service';
import { requireAdmin } from '@/server/auth/guard';
import { can } from '@/server/rbac/authz';
import { env } from '@/server/env';
import { activeMusicTracks, EXTEND_MAX, EXTEND_UNITS, getInvitation, invitationState, MAX_OVERRIDE_LENGTH, MAX_TEXT_OVERRIDES, ownPieceCount } from '@/server/invitation/admin';
import { resetInvitationAssetEditsAction } from '@/app/admin/_actions/invitation-asset-edits';
import { themeVersions } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { manifestByCodeRef } from '@/theme-registry';
import { TextOverridesRows } from '@/components/admin/TextOverridesRows';
import { guestResponseCounts, listGuestResponses } from '@/server/guests/responses';
import { documentAvailable } from '@/server/documents/documents';
import { customerDelivery, keepsakeReady, whatsappLink } from '@/server/documents/delivery';
import { CardUploadForm } from '@/components/admin/CardUploadForm';
import { orderFields } from '@/server/storefront/catalog';
import { localized } from '@/server/catalog/common';
import { localeMeta } from '@/i18n/config';
import { invitationPath } from '@/lib/ids';
import { accessCodeFor, formatAccessCode } from '@/server/orders/tokens';
import { Badge, Card } from '@/components/admin/bits';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { reissueLinksAction } from '@/app/admin/_actions/orders';
import { guestPhotoSummary, uploadWindow } from '@/server/guest-photos/service';
import { DEFAULT_PER_GUEST, PER_GUEST_OPTIONS, STEP } from '@/catalog/guest-photos';
import {
  cardOptionsAction,
  editInvitationAction,
  extendInvitationAction,
  removePhotoAction,
  guestPhotosAction,
  guestPhotosWindowAction,
  removeGuestPhotoAction,
  removeSongAction,
  removeCustomCardAction,
  guestMessageStatusAction,
  guestbookVisibilityAction,
  attendanceVisibilityAction,
  invitationMusicAction,
  invitationTextsAction,
  publishInvitationAction,
} from '../../../../_actions/invitations';

const BADGE = { live: 'ACTIVE', expired: 'ARCHIVED', unpublished: 'ARCHIVED', awaiting: 'READY_FOR_REVIEW', paid: 'READY_FOR_REVIEW', draft: 'DEVELOPMENT' } as const;
const input = 'w-full rounded-md border border-line bg-surface px-3 py-2 text-base';

export default async function InvitationDetailPage({ params }: PageProps<'/admin/invitations/[id]'>) {
  const { authz } = await requireAdmin({ permission: 'invitations.view' });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const row = await getInvitation(db(), id);
  if (!row) notFound();
  const t = await getTranslations('admin.invitations');
  const locale = await getLocale();
  const intl = locale === 'ar' ? 'ar-IQ' : 'en-GB';
  const inv = row.invitation;
  const state = invitationState(inv);
  const path = invitationPath(inv.slug, inv.publicId);
  const url = `${env().APP_URL.replace(/\/$/, '')}${path}`;
  const date = (d: Date | null) => (d ? new Intl.DateTimeFormat(intl, { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Baghdad' }).format(d) : '—');
  const common = await getTranslations('common');
  /** An invitation's end: its date, or "No end date" for a package that lasts forever. */
  const until = (d: Date | null) => (isForever(d) ? common('noEnd') : date(d));
  const published = Boolean(inv.publishedAt);
  const showGuests = inv.featureKeys.includes('rsvp') && can(authz, 'guests.view');
  const canDocs = can(authz, 'documents.generate');
  const hasCard = inv.featureKeys.includes('print_card');
  // The printed cards the customer ticked (`a5` and/or shapes), one set of files each.
  const cards = hasCard ? await invitationCards(db(), inv) : [MAIN_CARD];
  const hasKeepsake = inv.featureKeys.includes('keepsake_pdf');
  const delivery = canDocs && (hasCard || hasKeepsake) ? await customerDelivery(db(), inv.id) : null;
  // WhatsApp messages go to the customer in their invitation's language.
  const tr = await getTranslations({ locale: inv.locale, namespace: 'receipt' });
  // Every message also carries the private receipt link and the invitation number, so the customer can come back any time.
  const withReceiptLines = (text: string) =>
    delivery ? `${text}\n${tr('receiptLinkLine', { url: delivery.receiptUrl })}\n${tr('accessCodeLine', { code: delivery.accessCode })}` : text;
  const canModerate = can(authz, 'guests.moderate');
  // The customer's photos (packages with `photos`): looked at here, and taken off when unsuitable.
  const photos = inv.featureKeys.includes('photos') ? await listPhotos(db(), inv.id) : null;
  const guestPhotos = await guestPhotoSummary(db(), inv.id);
  const photoBase = (await getSettings(db())).guestPhotos.baseCap;
  const photoWindow = guestPhotos ? await uploadWindow(db(), inv) : null;
  // Times shown and edited in Baghdad time (UTC+3 all year).
  const baghdad = (d: Date | null | undefined) => (d ? new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 16) : '');
  const when = (d: Date | null | undefined) => (d ? baghdad(d).replace('T', ' ') : t('guestPhotosWindowNever'));
  const canEdit = can(authz, 'invitations.edit');
  // Move pieces on this invitation only: how many it places otherwise, and whether it has an online invitation.
  const moved = ownPieceCount(inv.assetEdits);
  const [ver] = await db().select({ codeRef: themeVersions.codeRef }).from(themeVersions).where(eq(themeVersions.id, inv.themeVersionId));
  const online = manifestByCodeRef(ver?.codeRef ?? '')?.onlineInvitation !== false;
  const moveLink = 'inline-flex items-center gap-1 rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-accent';
  const canReissue = can(authz, 'payments.override');
  const to = await getTranslations('admin.orders');
  // The customer's own song (packages with `custom_music`): it plays instead of the design's; taken off on a complaint.
  const song = await customSong(db(), inv);
  // A design with a statue (the museums): the owner may put one made for this customer in its place.
  const [statue, statueable, beast, beastable, rooms] = await Promise.all([ownStatue(db(), inv), statuePossible(db(), inv), ownStatue(db(), inv, 'beast'), statuePossible(db(), inv, 'beast'), ownVersionWith(db(), inv, (m) => Boolean(m.rooms))]);
  const [fields, tracks, guests, counts] = await Promise.all([
    orderFields(inv.themeId, inv.sectionId, inv.fieldKeys),
    activeMusicTracks(db()),
    showGuests ? listGuestResponses(db(), inv.id) : Promise.resolve([]),
    showGuests ? guestResponseCounts(db(), inv.id) : Promise.resolve(null),
  ]);
  const reason = (
    <label className="block">
      <span className="mb-1 block text-sm">{t('reason')}</span>
      <input name="reason" required minLength={5} maxLength={500} className={input} />
    </label>
  );

  return (
    <div className="max-w-5xl space-y-6">
      <header className="space-y-2">
        <Link href="/admin/invitations" className="text-sm text-accent underline">
          {t('heading')}
        </Link>
        <h1 className="text-2xl font-semibold" dir="auto">
          {invitationNames(inv.fieldValues).join(' · ') || inv.publicId}
        </h1>
        <Badge status={BADGE[state]}>{t(`states.${state}`)}</Badge>
      </header>

      <Card className="grid gap-3 text-sm sm:grid-cols-2">
        {published ? (
          <div className="sm:col-span-2">
            <p className="text-muted">{t('link')}</p>
            <p className="flex flex-wrap items-center gap-3">
              <span className="break-all font-mono" dir="ltr">
                {url}
              </span>
              <a href={path} target="_blank" rel="noopener" className="text-accent underline">
                {t('openLink')}
              </a>
            </p>
          </div>
        ) : null}
        <p>
          <span className="text-muted">{t('publishedAt')}: </span>
          {date(inv.publishedAt)}
        </p>
        <p>
          <span className="text-muted">{t('expiresAt')}: </span>
          {until(inv.expiresAt)}
        </p>
        <p>
          <span className="text-muted">{t('theme')}: </span>
          <span className="font-mono font-semibold" dir="ltr">#{themeNumber(row.themeKey) ?? '—'}</span> {localized(row.themeName, locale)}{' '}
          <span className="font-mono text-xs text-muted">({row.themeKey})</span>
        </p>
        {row.occasionName ? (
          <p>
            <span className="text-muted">{t('occasion')}: </span>
            {localized(row.occasionName, locale)}
          </p>
        ) : null}
        <p>
          <span className="text-muted">{t('package')}: </span>
          {localized(row.packageName, locale)}
        </p>
        <p>
          <span className="text-muted">{t('language')}: </span>
          {localeMeta[inv.locale].autonym}
        </p>
        <p>
          <span className="text-muted">{t('music')}: </span>
          {song ? t('customSong') : (row.music?.title ?? t('noMusic'))}
        </p>
        {song ? (
          <div className="space-y-2" data-admin-song>
            <audio controls preload="none" src={song.src} className="w-full max-w-md" />
            <p className="text-xs text-muted">{t('customSongHelp', { design: row.music?.title ?? t('noMusic') })}</p>
            {canEdit ? (
              <details>
                <summary className="cursor-pointer text-xs text-danger">{t('customSongRemove')}</summary>
                <ActionForm action={removeSongAction} confirmMessage={t('customSongRemoveConfirm')} className="mt-2 space-y-2">
                  <input type="hidden" name="id" value={inv.id} />
                  {reason}
                  <SubmitButton tone="danger">{t('customSongRemove')}</SubmitButton>
                </ActionForm>
              </details>
            ) : null}
          </div>
        ) : null}
        {row.orders.map((o) => (
          <p key={o.id}>
            <span className="text-muted">{t('order')}: </span>
            <Link href={`/admin/orders?q=${o.orderNumber}`} className="font-mono text-accent underline" dir="ltr">
              {o.orderNumber}
            </Link>{' '}
            <span className="text-muted">({o.status})</span>{' '}
            <span className="text-muted">· {t('accessCode')}: </span>
            <span className="font-mono" dir="ltr">
              {formatAccessCode(accessCodeFor(o))}
            </span>
            {canReissue ? (
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-danger">{to('reissueLinks')}</summary>
                <ActionForm action={reissueLinksAction} confirmMessage={to('reissueLinksConfirm')} className="mt-2 space-y-2">
                  <input type="hidden" name="orderId" value={o.id} />
                  <span className="block text-xs text-muted">{to('reissueLinksHelp')}</span>
                  <SubmitButton tone="danger">{to('reissueLinks')}</SubmitButton>
                </ActionForm>
              </details>
            ) : null}
          </p>
        ))}
      </Card>

      <Card className="space-y-3" data-admin-guest-photos>
        <h2 className="font-semibold">{t('guestPhotosTitle')}</h2>
        {guestPhotos ? (
          <p className="text-sm text-muted">
            {t('guestPhotosState', { photos: guestPhotos.total, guests: guestPhotos.groups.length, cap: guestPhotos.cap, perGuest: guestPhotos.perGuest })}
            {guestPhotos.uploadToken ? (
              <>
                {' · '}
                <a href={`/g/${guestPhotos.uploadToken}`} target="_blank" rel="noopener" className="underline">
                  {t('guestPhotosPage')}
                </a>
              </>
            ) : null}
          </p>
        ) : (
          <p className="text-sm text-muted">{t('guestPhotosNone')}</p>
        )}
        {photoWindow ? (
          <div className="space-y-2 rounded-md border border-line p-3 text-sm" data-admin-photo-window>
            <p>
              {t('guestPhotosWindow', { opens: when(photoWindow.opensAt), closes: when(photoWindow.closesAt) })}
              {photoWindow.own ? <span className="ms-2 rounded-full bg-[#eef6ef] px-2 py-0.5 text-xs text-[#2f7a55]">{t('guestPhotosWindowOwn')}</span> : null}
            </p>
            {photoWindow.own ? <p className="text-muted">{t('guestPhotosWindowGeneral', { opens: when(photoWindow.general.opensAt), closes: when(photoWindow.general.closesAt) })}</p> : null}
            {canEdit ? (
              <ActionForm action={guestPhotosWindowAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={inv.id} />
                <label className="block">
                  <span className="mb-1 block">{t('guestPhotosOpens')}</span>
                  <input type="datetime-local" name="opensAt" dir="ltr" defaultValue={baghdad(photoWindow.opensAt)} className="rounded-md border border-line bg-surface px-3 py-2" />
                </label>
                <label className="block">
                  <span className="mb-1 block">{t('guestPhotosCloses')}</span>
                  <input type="datetime-local" name="closesAt" dir="ltr" defaultValue={baghdad(photoWindow.closesAt)} className="rounded-md border border-line bg-surface px-3 py-2" />
                </label>
                <SubmitButton>{t('guestPhotosWindowSave')}</SubmitButton>
                {photoWindow.own ? (
                  <button name="reset" value="1" className="rounded-md border border-line px-4 py-2 text-sm">
                    {t('guestPhotosWindowReset')}
                  </button>
                ) : null}
              </ActionForm>
            ) : null}
          </div>
        ) : null}
        {canEdit ? (
          <details>
            <summary className="cursor-pointer text-sm text-accent">{guestPhotos ? t('guestPhotosChange') : t('guestPhotosAdd')}</summary>
            <ActionForm action={guestPhotosAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={inv.id} />
              <div className="flex flex-wrap gap-3">
                <label className="block text-sm">
                  <span className="mb-1 block">{t('guestPhotosCap', { base: photoBase, step: STEP })}</span>
                  <input name="cap" inputMode="numeric" dir="ltr" defaultValue={guestPhotos?.cap ?? photoBase} className="w-32 rounded-md border border-line bg-surface px-3 py-2" />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block">{t('guestPhotosPerGuest')}</span>
                  <select name="perGuest" defaultValue={guestPhotos?.perGuest ?? DEFAULT_PER_GUEST} className="rounded-md border border-line bg-surface px-3 py-2">
                    {PER_GUEST_OPTIONS.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {reason}
              <div className="flex flex-wrap gap-2">
                <SubmitButton>{t('guestPhotosSave')}</SubmitButton>
                {guestPhotos ? (
                  <button name="off" value="1" className="rounded-md border border-danger px-4 py-2 text-sm text-danger">
                    {t('guestPhotosOff')}
                  </button>
                ) : null}
              </div>
            </ActionForm>
          </details>
        ) : null}
        {guestPhotos?.groups.length ? (
          <ul className="space-y-3">
            {guestPhotos.groups.map((g) => (
              <li key={g.name} className="space-y-2">
                <p className="text-sm font-medium">
                  {g.name} · {g.photos.length}
                </p>
                <div className="flex flex-wrap gap-2">
                  {g.photos.map((p) => (
                    <div key={p.id} className="w-24 space-y-1 text-xs">
                      <a href={`/admin/guest-photos/${p.id}`} target="_blank" rel="noopener" className="block aspect-square overflow-hidden rounded border border-line bg-canvas">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a guest's photo, through Admin */}
                        <img src={`/admin/guest-photos/${p.id}?thumb=1`} alt={g.name} loading="lazy" className="size-full object-cover" />
                      </a>
                      {canEdit ? (
                        <ActionForm action={removeGuestPhotoAction} confirmMessage={t('photoRemoveConfirm')}>
                          <input type="hidden" name="id" value={inv.id} />
                          <input type="hidden" name="photo" value={p.id} />
                          <SubmitButton tone="danger">{t('photoRemove')}</SubmitButton>
                        </ActionForm>
                      ) : null}
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      {photos ? (
        <Card className="space-y-3">
          <h2 className="font-semibold">{t('photosTitle', { count: photos.length })}</h2>
          {photos.length ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {photos.map((p) => (
                <li key={p.position} className="space-y-2" data-admin-photo={p.position}>
                  <a href={p.fullSrc} target="_blank" rel="noopener" className="block overflow-hidden rounded-md border border-line">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the customer's photo */}
                    <img src={p.src} alt={t('photoN', { n: p.position + 1 })} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                  </a>
                  <p className="text-xs text-muted">{t('photoN', { n: p.position + 1 })}</p>
                  {canEdit ? (
                    <details>
                      <summary className="cursor-pointer text-xs text-danger">{t('photoRemove')}</summary>
                      <ActionForm action={removePhotoAction} confirmMessage={t('photoRemoveConfirm')} className="mt-2 space-y-2">
                        <input type="hidden" name="id" value={inv.id} />
                        <input type="hidden" name="position" value={p.position} />
                        {reason}
                        <SubmitButton tone="danger">{t('photoRemove')}</SubmitButton>
                      </ActionForm>
                    </details>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{t('photosNone')}</p>
          )}
        </Card>
      ) : null}

      {canDocs && (hasCard || hasKeepsake) ? (
        <Card className="space-y-5">
          <div>
            <h2 className="mb-1 font-semibold">{t('documentsTitle')}</h2>
            <p className="text-sm text-muted">{t('documentsHelp')}</p>
          </div>

          {hasCard ? (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold">{t('cardTitle')}</h3>
              {documentAvailable(inv, 'card') ? (
                <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {/* One set of files per printed card the customer ticked (the A5 card and/or shapes); an uploaded card replaces them. */}
                  {(inv.cardCustomKey ? [MAIN_CARD] : cards).map((c) => {
                    const q = inv.cardCustomKey || (cards.length === 1 && c === MAIN_CARD) ? '' : `card=${c}`;
                    const href = (extra = '') => `/admin/api/documents/${inv.id}/card${[q, extra].filter(Boolean).length ? `?${[q, extra].filter(Boolean).join('&')}` : ''}`;
                    return (
                      <span key={c} className="flex flex-wrap gap-x-4 gap-y-2" data-admin-card={c}>
                        {c !== MAIN_CARD || cards.length > 1 ? <span className="text-muted">{t('cardShapeChosen', { shape: c === MAIN_CARD ? 'A5' : c })}</span> : null}
                        <a href={href()} className="font-medium text-accent underline">
                          {t('downloadCard')}
                        </a>
                        <a href={href('bleed=1')} className="text-accent underline">
                          {t('downloadCardBleed')}
                        </a>
                        {c !== MAIN_CARD && !inv.cardCustomKey ? (
                          <>
                            <a href={href('png=front')} className="text-accent underline">
                              {t('downloadShapePng', { side: 'front' })}
                            </a>
                            <a href={href('png=back')} className="text-accent underline">
                              {t('downloadShapePng', { side: 'back' })}
                            </a>
                          </>
                        ) : null}
                      </span>
                    );
                  })}
                  {!inv.cardCustomKey ? (
                    <a href={`/admin/api/documents/${inv.id}/card?fresh=1`} className="text-muted underline">
                      {t('regenerate')}
                    </a>
                  ) : null}
                  {delivery ? (
                    <a
                      href={whatsappLink(delivery.phone, withReceiptLines(tr('waCardMessage', { name: delivery.name, url: delivery.cardUrl })))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent underline"
                    >
                      {t('sendWhatsApp')}
                    </a>
                  ) : null}
                </p>
              ) : (
                <p className="text-sm text-muted">{t('cardAfterPayment')}</p>
              )}

              {inv.cardCustomKey ? (
                <div className="flex flex-wrap items-center gap-3 rounded-md bg-canvas px-3 py-2 text-sm">
                  <span>{t('cardCustomActive')}</span>
                  <ActionForm action={removeCustomCardAction}>
                    <input type="hidden" name="id" value={inv.id} />
                    <SubmitButton tone="secondary">{t('cardBackToAutomatic')}</SubmitButton>
                  </ActionForm>
                </div>
              ) : (
                <details className="rounded-md border border-line px-3 py-2">
                  <summary className="cursor-pointer text-sm font-medium">{t('cardAdjust')}</summary>
                  <ActionForm action={cardOptionsAction} className="mt-3 grid gap-3">
                    <input type="hidden" name="id" value={inv.id} />
                    <fieldset className="space-y-1 text-sm">
                      <legend className="mb-1">{t('cardMessage')}</legend>
                      <label className="flex items-center gap-2">
                        <input type="radio" name="messageMode" value="invitation" defaultChecked={inv.cardOptions.message === undefined} />
                        {t('cardMessageSame')}
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="radio" name="messageMode" value="custom" defaultChecked={inv.cardOptions.message !== undefined} />
                        {t('cardMessageCustom')}
                      </label>
                    </fieldset>
                    <textarea name="message" rows={3} maxLength={300} defaultValue={inv.cardOptions.message ?? ''} dir="auto" className={input} aria-label={t('cardMessage')} />
                    <label className="block">
                      <span className="mb-1 block text-sm">{t('cardExtraLine')}</span>
                      <input name="extraLine" maxLength={120} defaultValue={inv.cardOptions.extraLine ?? ''} dir="auto" className={input} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm">{t('cardBackTitle')}</span>
                      <input name="backTitle" maxLength={40} defaultValue={inv.cardOptions.backTitle ?? ''} dir="auto" className={input} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm">{t('cardBackMessage')}</span>
                      <textarea name="backMessage" rows={3} maxLength={300} defaultValue={inv.cardOptions.backMessage ?? ''} dir="auto" className={input} />
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="showQr" defaultChecked={inv.cardOptions.showQr !== false} />
                      {t('cardShowQr')}
                    </label>
                    <div>
                      <SubmitButton>{t('cardSaveOptions')}</SubmitButton>
                    </div>
                  </ActionForm>
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="mb-2 text-sm text-muted">{t('cardUploadHelp')}</p>
                    <CardUploadForm invitationId={inv.id} />
                  </div>
                </details>
              )}
            </section>
          ) : null}

          {hasKeepsake ? (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold">{t('keepsakeTitle')}</h3>
              {documentAvailable(inv, 'keepsake') ? (
                <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  <a href={`/admin/api/documents/${inv.id}/keepsake`} className="font-medium text-accent underline">
                    {t('downloadKeepsake')}
                  </a>
                  <a href={`/admin/api/documents/${inv.id}/keepsake?fresh=1`} className="text-muted underline">
                    {t('regenerate')}
                  </a>
                  {delivery ? (
                    <a
                      href={whatsappLink(delivery.phone, withReceiptLines(tr('waKeepsakeMessage', { name: delivery.name, url: delivery.keepsakeUrl })))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent underline"
                    >
                      {t('sendWhatsApp')}
                    </a>
                  ) : null}
                </p>
              ) : (
                <p className="text-sm text-muted">{t('keepsakeAfterPublish')}</p>
              )}
              <p className="text-xs text-muted">{keepsakeReady(inv) ? t('keepsakeCustomerReady') : t('keepsakeCustomerLater')}</p>
            </section>
          ) : null}
        </Card>
      ) : null}

      {showGuests ? (
        <Card>
          <h2 className="mb-1 font-semibold">{t('guestsTitle')}</h2>
          {counts ? <p className="mb-3 text-sm text-muted">{t('guestsSummary', counts)}</p> : null}
          {inv.featureKeys.includes('rsvp') ? (
            <div className="mb-2 flex flex-wrap items-center gap-3 rounded-md bg-canvas px-3 py-2 text-sm">
              <span>{inv.publicAttendance ? t('attendancePublicOn') : t('attendancePublicOff')}</span>
              {can(authz, 'invitations.edit') ? (
                <ActionForm action={attendanceVisibilityAction}>
                  <input type="hidden" name="id" value={inv.id} />
                  <input type="hidden" name="public" value={inv.publicAttendance ? 'false' : 'true'} />
                  <SubmitButton tone="secondary">{inv.publicAttendance ? t('attendanceMakePrivate') : t('attendanceMakePublic')}</SubmitButton>
                </ActionForm>
              ) : null}
            </div>
          ) : null}
          {inv.featureKeys.includes('congratulations') ? (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md bg-canvas px-3 py-2 text-sm">
              <span>{inv.publicGuestbook ? t('guestbookPublicOn') : t('guestbookPublicOff')}</span>
              {can(authz, 'invitations.edit') ? (
                <ActionForm action={guestbookVisibilityAction}>
                  <input type="hidden" name="id" value={inv.id} />
                  <input type="hidden" name="public" value={inv.publicGuestbook ? 'false' : 'true'} />
                  <SubmitButton tone="secondary">{inv.publicGuestbook ? t('guestbookMakePrivate') : t('guestbookMakePublic')}</SubmitButton>
                </ActionForm>
              ) : null}
            </div>
          ) : null}
          {guests.length === 0 ? (
            <p className="text-sm text-muted">{t('guestsEmpty')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-start text-muted">
                  <tr>
                    <th className="p-2 text-start font-normal">{t('guestName')}</th>
                    <th className="p-2 text-start font-normal">{t('guestAttendance')}</th>
                    <th className="p-2 text-start font-normal">{t('guestParty')}</th>
                    <th className="p-2 text-start font-normal">{t('guestMessage')}</th>
                    <th className="p-2 text-start font-normal">{t('guestAt')}</th>
                  </tr>
                </thead>
                <tbody>
                  {guests.map((g) => (
                    <tr key={g.id} className="border-t border-line align-top">
                      <td className="p-2" dir="auto">
                        {g.guestName}
                      </td>
                      <td className="p-2">{g.attendance === null ? '—' : g.attendance === 'ATTENDING' ? t('attending') : t('notAttending')}</td>
                      <td className="p-2 tabular-nums">{g.partySize}</td>
                      <td className="max-w-md p-2">
                        {g.message ? (
                          <div className="space-y-2">
                            <p dir="auto" className={g.messageStatus === 'HIDDEN' ? 'text-muted line-through' : 'whitespace-pre-line'}>
                              {g.message}
                            </p>
                            {g.messageStatus === 'HIDDEN' ? <Badge status="ARCHIVED">{t('messageHidden')}</Badge> : null}
                            {canModerate ? (
                              <ActionForm action={guestMessageStatusAction}>
                                <input type="hidden" name="id" value={inv.id} />
                                <input type="hidden" name="responseId" value={g.id} />
                                <input type="hidden" name="status" value={g.messageStatus === 'HIDDEN' ? 'VISIBLE' : 'HIDDEN'} />
                                <SubmitButton tone={g.messageStatus === 'HIDDEN' ? 'primary' : 'danger'}>
                                  {g.messageStatus === 'HIDDEN' ? t('restoreMessage') : t('hideMessage')}
                                </SubmitButton>
                              </ActionForm>
                            ) : null}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap p-2">{date(g.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : null}

      {published && !isForever(inv.expiresAt) && can(authz, 'invitations.extend') ? (
        <Card>
          <h2 className="mb-1 font-semibold">{t('extendTitle')}</h2>
          <p className="mb-3 text-sm text-muted">{t('extendHelp', { until: date(inv.expiresAt) })}</p>
          <ActionForm action={extendInvitationAction} className="grid gap-3 sm:grid-cols-[6rem_8rem_1fr_auto] sm:items-end">
            <input type="hidden" name="id" value={inv.id} />
            <label className="block">
              <span className="mb-1 block text-sm">{t('extendAmount')}</span>
              <input name="amount" type="number" inputMode="numeric" min={1} max={EXTEND_MAX.days} step={1} defaultValue={1} required className={input} dir="ltr" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm">{t('extendUnit')}</span>
              <select name="unit" defaultValue="months" className={input}>
                {EXTEND_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {t(`extendUnits.${u}`)}
                  </option>
                ))}
              </select>
            </label>
            {reason}
            <SubmitButton>{t('extend')}</SubmitButton>
          </ActionForm>
        </Card>
      ) : null}

      {published && can(authz, 'invitations.publish') ? (
        <Card>
          <h2 className="mb-1 font-semibold">{t('unpublishTitle')}</h2>
          <p className="mb-3 text-sm text-muted">{t('unpublishHelp')}</p>
          <ActionForm
            action={publishInvitationAction}
            confirmMessage={inv.status === 'PUBLISHED' ? t('unpublishConfirm') : undefined}
            className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
          >
            <input type="hidden" name="id" value={inv.id} />
            <input type="hidden" name="published" value={inv.status === 'PUBLISHED' ? 'false' : 'true'} />
            {reason}
            <SubmitButton tone={inv.status === 'PUBLISHED' ? 'danger' : 'primary'}>{inv.status === 'PUBLISHED' ? t('unpublish') : t('republish')}</SubmitButton>
          </ActionForm>
        </Card>
      ) : null}

      {can(authz, 'invitations.edit') ? (
        <>
          <Card>
            <h2 className="mb-1 font-semibold">{t('editTitle')}</h2>
            <p className="mb-3 text-sm text-muted">{t('editHelp')}</p>
            <ActionForm action={editInvitationAction} className="grid gap-3">
              <input type="hidden" name="id" value={inv.id} />
              <input type="hidden" name="version" value={inv.version} />
              {fields.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-sm font-medium">{localized(f.label, locale)}</span>
                  {f.type === 'longtext' ? (
                    <textarea name={`f.${f.key}`} defaultValue={inv.fieldValues[f.key] ?? ''} rows={3} dir="auto" className={input} />
                  ) : f.type === 'initials' ? (
                    <span className="flex gap-2">
                      {(['first', 'second'] as const).map((side) => (
                        <input key={side} name={`f.${f.key}.${side}`} defaultValue={splitInitials(inv.fieldValues[f.key])[side]} maxLength={INITIALS_MAX} dir="auto" aria-label={`${localized(f.label, locale)} ${side === 'first' ? 1 : 2}`} className={`${input} w-20 text-center`} />
                      ))}
                    </span>
                  ) : (
                    <input
                      name={`f.${f.key}`}
                      defaultValue={inv.fieldValues[f.key] ?? ''}
                      type={f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'url' ? 'url' : 'text'}
                      dir={f.type === 'url' ? 'ltr' : 'auto'}
                      className={input}
                    />
                  )}
                </label>
              ))}
              {reason}
              <div>
                <SubmitButton>{t('save')}</SubmitButton>
              </div>
            </ActionForm>
          </Card>

          {/* Any text on this invitation, changed by the owner (owner, 2026-11-26): online and on the printed files. */}
          {canEdit ? (
            <Card>
              <h2 className="mb-1 font-semibold" id="texts">
                {t('textsTitle')}
              </h2>
              <p className="mb-3 text-sm text-muted">{t('textsHelp')}</p>
              <ActionForm action={invitationTextsAction} className="space-y-3">
                <input type="hidden" name="id" value={inv.id} />
                <TextOverridesRows
                  initial={inv.textOverrides}
                  max={MAX_TEXT_OVERRIDES}
                  maxLength={MAX_OVERRIDE_LENGTH}
                  labels={{ from: t('textsFrom'), to: t('textsTo'), add: t('textsAdd'), remove: t('textsRemove') }}
                />
                {reason}
                <div className="flex flex-wrap items-center gap-3">
                  <SubmitButton>{t('textsSave')}</SubmitButton>
                  <a href={path} target="_blank" rel="noopener" className="text-sm text-accent underline">
                    {t('textsOpen')}
                  </a>
                </div>
              </ActionForm>
            </Card>
          ) : null}

          {/* The design's pieces placed otherwise on this invitation only (owner, 2026-12-03): its online invitation and cards. */}
          {canEdit ? (
            <Card>
              <h2 className="mb-1 font-semibold" id="move">
                {t('moveTitle')}
              </h2>
              <p className="mb-3 text-sm text-muted">{t('moveHelp')}</p>
              <div className="flex flex-wrap items-center gap-2">
                {online ? (
                  <a href={`/admin/preview/${inv.locale}/invitation/${inv.id}`} target="_blank" rel="noopener" className={moveLink} data-move-open="invitation">
                    {t('moveInvitation')} ↗
                  </a>
                ) : null}
                {rooms ? (
                  <a href={`/admin/preview/${inv.locale}/invitation/${inv.id}/rooms`} target="_blank" rel="noopener" className={moveLink} data-rooms-open="">
                    {t('checkRooms')} ↗
                  </a>
                ) : null}
                {hasCard && !inv.cardCustomKey
                  ? cards.map((c) => (
                      <a key={c} href={`/admin/preview/${inv.locale}/invitation/${inv.id}/card?card=${c}`} target="_blank" rel="noopener" className={moveLink} data-move-open={`card:${c}`}>
                        {t('moveCard', { card: c === MAIN_CARD ? 'A5' : c })} ↗
                      </a>
                    ))
                  : null}
                {inv.extraCard ? (
                  <a href={`/admin/preview/${inv.locale}/invitation/${inv.id}/xcard`} target="_blank" rel="noopener" className={moveLink} data-move-open="xcard">
                    {t('moveExtraCard')} ↗
                  </a>
                ) : null}
              </div>
              {inv.extraCard ? (
                <p className="mt-2 text-sm text-muted" data-admin-extra-card>
                  {t('extraCardChosen', { qr: [inv.extraCard.qr.invitation ? 'QR' : null, inv.extraCard.qr.photos ? t('extraCardPhotoQr') : null].filter(Boolean).join(' + ') || '—' })}{' '}
                  «{inv.extraCard.paragraph}»
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted" data-move-count={moved}>
                  {moved ? t('moveCount', { count: moved }) : t('moveNone')}
                </span>
                {moved ? (
                  <form action={resetInvitationAssetEditsAction.bind(null, inv.id)}>
                    <SubmitButton>{t('moveReset')}</SubmitButton>
                  </form>
                ) : null}
              </div>
            </Card>
          ) : null}

          {canEdit && statueable ? (
            <Card className="space-y-3">
              <h2 className="font-semibold" id="statue">
                {t('statue.title')}
              </h2>
              <p className="text-sm text-muted">{t('statue.help', { mb: STATUE_UPLOAD_MB })}</p>
              <StatueEditor key={statue?.src ?? 'usual'} invitationId={inv.id} statue={statue} invitationUrl={path} />
            </Card>
          ) : null}

          {canEdit && beastable ? (
            <Card className="space-y-3">
              <h2 className="font-semibold" id="beast">
                {t('beast.title')}
              </h2>
              <p className="text-sm text-muted">{t('beast.help', { mb: STATUE_UPLOAD_MB })}</p>
              <StatueEditor key={beast?.src ?? 'dinosaur'} slot="beast" invitationId={inv.id} statue={beast} invitationUrl={path} />
            </Card>
          ) : null}

          <Card>
            <h2 className="mb-3 font-semibold">{t('musicTitle')}</h2>
            <ActionForm action={invitationMusicAction} className="grid gap-3 sm:grid-cols-[14rem_1fr_auto] sm:items-end">
              <input type="hidden" name="id" value={inv.id} />
              <label className="block">
                <span className="mb-1 block text-sm">{t('music')}</span>
                <select name="musicTrackId" defaultValue={inv.musicTrackId ?? ''} className={input}>
                  <option value="">{t('noMusic')}</option>
                  {tracks.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </label>
              {reason}
              <SubmitButton>{t('saveMusic')}</SubmitButton>
            </ActionForm>
          </Card>
        </>
      ) : null}

      {state === 'live' ? (
        <Card>
          <h2 className="mb-3 font-semibold">{t('preview')}</h2>
          <iframe src={path} title={t('preview')} className="mx-auto block h-[640px] w-full max-w-[380px] rounded-2xl border border-line" />
        </Card>
      ) : null}
    </div>
  );
}
