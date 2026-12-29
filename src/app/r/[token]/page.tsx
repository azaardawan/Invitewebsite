import { guestPhotoSummary } from '@/server/guest-photos/service';
import { RemoveGuestPhoto } from '@/components/guest-photos/RemoveGuestPhoto';
import { ANY_POSTER_FEATURES } from '@/catalog/posters';
import { after } from 'next/server';
import { isForever } from '@/catalog/lifetime';
import { getTranslations } from 'next-intl/server';
import { ensurePreview } from '@/server/documents/documents';
import { isLocale, type Locale } from '@/i18n/config';
import { localized } from '@/server/catalog/common';
import { env } from '@/server/env';
import { formatIqdIn } from '@/lib/currency';
import { formatLongDate } from '@/server/invitation/theme-props';
import { ReceiptActions } from '@/components/receipt/ReceiptActions';
import { ConfirmingPayment, PayButton } from '@/components/receipt/PaymentStatus';
import { DocumentPreview } from '@/components/receipt/DocumentPreview';
import { ExtrasPreview } from '@/components/storefront/order/ExtrasPreview';
import { GuestbookChoice } from '@/components/receipt/GuestbookChoice';
import { db } from '@/server/db/client';
import { getReceipt } from '@/server/orders/receipt';
import { paymentWindowOpen, refreshOrderPayment } from '@/server/payments/service';
import { onlinePaymentsEnabled } from '@/server/payments/wayl';
import { getSettings } from '@/server/settings/service';
import { receiptFor } from './data';
import { AdPurchase } from '@/components/ads/AdPurchase';
import { adPurchaseAction, attendanceAction, cardBackAction, guestbookAction, payAction } from './actions';
import { CARD_BACK_LIMITS } from '@/server/orders/extras';
import { attendanceCounts } from '@/server/guests/attendance';
import { listGuestAnswers } from '@/server/guests/answers';
import { listGuestResponses } from '@/server/guests/responses';
import { GuestAnswers } from '@/components/receipt/GuestAnswers';
import { SELF_EDIT_LIMIT } from '@/server/invitation/customer-edit';
import { BoardEditor } from '@/components/board/BoardEditor';
import { boardView } from '@/server/board/data';
import { invitations as invitationsTable } from '@/server/db/schema';
import { eq as eqOp } from 'drizzle-orm';

/** The receipt's signature board, or null when the design has no board artwork any more. */
async function receiptBoard(invitationId: string) {
  const [inv] = await db().select().from(invitationsTable).where(eqOp(invitationsTable.id, invitationId));
  return inv ? boardView(db(), inv) : null;
}

/**
 * Private receipt/confirmation page. Reachable only with its unguessable
 * token; rendered from the order's immutable snapshot. After paying (owner, 2026-10-29): the design's picture with the
 * names and status at the top, a sticky row of chips to jump between sections, and every section as its own card.
 */
export default async function ReceiptPage({ params, searchParams }: PageProps<'/r/[token]'>) {
  const { token } = await params;
  const sp = await searchParams;
  let r = await receiptFor(token);
  const unpaid = r?.status === 'PENDING' || r?.status === 'AWAITING_PAYMENT';
  // Coming back from WAYL (or reloading): ask WAYL directly; the redirect itself proves nothing.
  const check = r && unpaid ? await refreshOrderPayment(db(), r.orderId) : null;
  if (check === 'PAID') r = await getReceipt(db(), token);
  const locale: Locale = r && isLocale(r.snapshot.invitation.locale) ? r.snapshot.invitation.locale : 'ar';
  const t = await getTranslations({ locale, namespace: 'receipt' });
  const tStore = await getTranslations({ locale, namespace: 'store' });
  const brand = (await getTranslations({ locale, namespace: 'common' }))('brand');
  if (!r) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6 text-center">
        <p>{t('notFound')}</p>
      </main>
    );
  }
  const date = (d: Date | null) => (d ? formatLongDate(d, locale) : '—');
  const common = await getTranslations({ locale, namespace: 'common' });
  /** An invitation's end: its date, or "No end date" for a package that lasts forever. */
  const until = (d: Date | null) => (isForever(d) ? common('noEnd') : date(d));
  const url = r.invitation.path ? `${env().APP_URL}${r.invitation.path}` : null;
  const paid = r.status === 'PAID';
  const stillPayable = paymentWindowOpen(r);
  const online = onlinePaymentsEnabled();
  const canPay = stillPayable && online;
  // Manual collection has no time limit: the team confirms whenever the customer pays.
  const waitingManual = (r.status === 'PENDING' || r.status === 'AWAITING_PAYMENT') && !online;
  const { payment } = waitingManual ? await getSettings(db()) : { payment: null };
  const waText = t('waMessage', { order: r.orderNumber, amount: formatIqdIn(r.amountIqd, locale) });
  const rows: [string, string][] = [
    [t('orderNumber'), r.orderNumber],
    ...(r.invoiceNumber ? ([[t('invoiceNumber'), r.invoiceNumber]] as [string, string][]) : []),
    [t('status'), t(`statuses.${r.status}`)],
    [t('customer'), r.snapshot.customer.name],
    [t('phone'), r.snapshot.customer.phone],
    [t('email'), r.snapshot.customer.email],
    [t('theme'), localized(r.snapshot.theme.name, locale)],
    [t('package'), localized(r.snapshot.package.name, locale)],
    ...(r.snapshot.pricing.discountIqd
      ? ([
          [t('listPrice'), formatIqdIn(r.snapshot.pricing.listPriceIqd ?? r.amountIqd, locale)],
          [
            // Which discount it was: the customer's rewards, a friend's code, or a coupon.
            r.snapshot.pricing.discountKind === 'rewards'
              ? t('discountRewards', { percent: r.snapshot.pricing.discountPercent ?? 0 })
              : r.snapshot.pricing.discountKind === 'referral'
                ? t('discountReferral', { code: r.snapshot.pricing.couponCode ?? '', percent: r.snapshot.pricing.discountPercent ?? 0 })
                : t('discount', { code: r.snapshot.pricing.couponCode ?? '' }),
            `− ${formatIqdIn(r.snapshot.pricing.discountIqd, locale)}`,
          ],
        ] as [string, string][])
      : []),
    [t('amount'), formatIqdIn(r.amountIqd, locale)],
    [t('purchaseDate'), date(r.createdAt)],
    ...(r.paidAt ? ([[t('paidDate'), date(r.paidAt)]] as [string, string][]) : []),
    ...(r.invitation.publishedAt && r.invitation.onlineInvitation ? ([[t('publishedAt'), date(r.invitation.publishedAt)], [t('expiresAt'), until(r.invitation.expiresAt)]] as [string, string][]) : []),
  ];

  const base = `/r/${encodeURIComponent(token)}`;
  // Have the WhatsApp link-preview picture ready before the customer shares the invitation.
  if (paid && r.invitation.live && r.invitation.onlineInvitation) after(() => ensurePreview(db(), r!.invitation.id, 'og').then(() => undefined, (e) => console.error('[og] warm-up failed', e)));
  const replies = paid && r.invitation.hasRsvp ? await attendanceCounts(db(), r.invitation.id) : null;
  // Who replied, coming or not, with their message (hidden messages left out), newest first.
  const replyList = replies ? (await listGuestResponses(db(), r.invitation.id)).reverse() : [];
  // The answers to the customer's question to their guest (Museum for Two): all of them, also to a question since changed.
  const answers = paid ? await listGuestAnswers(db(), r.invitation.id) : [];
  const showAnswers = paid && (r.invitation.question !== null || answers.length > 0);
  const num = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'ar-IQ');
  const clock = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'ar-IQ', { timeStyle: 'short', timeZone: 'Asia/Baghdad' });
  // The two PDFs side by side at the end: the card, and the keepsake from publication (it grows as guests write).
  const files = paid
    ? [
        // One file per printed card the customer ticked (the A5 card and/or shapes); an uploaded card replaces them.
        ...(r.invitation.hasPrintCard
          ? (r.invitation.customCard ? ['a5'] : r.invitation.cards).map((c) => ({
              kind: 'card' as const,
              key: `card-${c}`,
              // Only the A5 card: the same addresses as before; with shapes, each file is asked for by key.
              query: r.invitation.customCard || (r.invitation.cards.length === 1 && c === 'a5') ? '' : `card=${c}`,
              // The group's heading says «printable card»: a tile is named only to tell several cards apart.
              title: r.invitation.cards.length > 1 && !r.invitation.customCard ? (r.invitation.cardLabels[c] ? localized(r.invitation.cardLabels[c]!, locale) : c === 'a5' ? 'A5' : null) : null,
              download: t('printCardDownload'),
              preview: !r.invitation.customCard,
              backPortrait: c === 'a5' && r.invitation.cardBackPortrait,
            }))
          : []),
        ...(r.invitation.hasKeepsake ? [{ kind: 'keepsake' as const, key: 'keepsake', query: '', title: t('keepsakeTitle'), download: t('keepsakeDownload'), preview: true }] : []),
      ]
    : [];
  const cardFiles = files.filter((f) => f.kind === 'card');
  const keepsakeFile = files.find((f) => f.kind === 'keepsake');

  const v = r.snapshot.invitation.fieldValues;
  const names = [v.person_1_name, v.person_2_name].filter(Boolean).join(' ♡ ') || v.baby_name || '';
  const rawDate = v.event_date || v.birth_date || '';
  const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? date(new Date(`${rawDate}T12:00:00Z`)) : '';
  // Guest photo sharing (add-on): the guests' photos, the ZIP and the photo QR code.
  const guestPhotos = paid ? await guestPhotoSummary(db(), r.invitation.id) : null;
  // The signature board (add-on): the couple arrange it here and download it.
  const board = paid && r.invitation.signatureBoard ? await receiptBoard(r.invitation.id) : null;
  const hasExtras = paid && r.invitation.featureKeys.some((k) => ['story', 'sticker', 'bottle_label'].includes(k) || k.startsWith('collage_') || (ANY_POSTER_FEATURES as readonly string[]).includes(k));
  // The sections a paid customer jumps between (a sticky row of chips; each section scrolls into place below it).
  const nav = paid
    ? ([
        r.invitation.onlineInvitation ? ['invitation', t('navInvitation')] : null,
        r.invitation.selfEdit.included ? ['edit', t('navEdit')] : null,
        showAnswers ? ['answers', t('navAnswers')] : null,
        replies ? ['attendance', t('navReplies')] : null,
        r.invitation.hasMessages ? ['guestbook', t('navGuestbook')] : null,
        guestPhotos ? ['guest-photos', t('navGuestPhotos')] : null,
        board ? ['board', t('navBoard')] : null,
        r.invitation.extraCard ? ['extra-card', t('navExtraCard')] : null,
        files.length ? ['files', t('navFiles')] : null,
        hasExtras ? ['extras', t('navExtras')] : null,
        ['details', t('navDetails')],
      ].filter(Boolean) as [string, string][])
    : [];
  const card = 'scroll-mt-20 rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] print:break-inside-avoid';

  const details = (
    <section id="details" className={card} aria-labelledby="details-title">
      <h2 id="details-title" className="font-semibold">
        {t('detailsTitle')}
      </h2>
      <dl className="mt-3 divide-y divide-line">
        {rows.map(([k, val]) => (
          <div key={k} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium" dir="auto">
              {val}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted">{t('amountNote')}</p>
    </section>
  );

  return (
    <main className="mx-auto max-w-xl px-4 pt-6 pb-16">
      {/* The ad pixels are told of the payment once (never for a test order; the action decides). */}
      {paid ? <AdPurchase claim={adPurchaseAction.bind(null, token)} /> : null}
      <p className="text-2xl font-semibold text-accent">{brand}</p>

      {/* The header: the design's own picture, what was ordered and where things stand. */}
      <header className="relative mt-4 overflow-hidden rounded-[2rem] bg-blush" data-receipt-hero>
        {r.invitation.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.invitation.coverUrl} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl" />
        ) : null}
        <div className="relative flex flex-col items-center gap-4 px-6 pt-8 pb-7 text-center">
          {r.invitation.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={r.invitation.coverUrl}
              alt={localized(r.snapshot.theme.name, locale)}
              className="aspect-[5/7] w-40 rounded-2xl object-cover shadow-[0_18px_40px_-12px_rgb(0_0_0/0.35)] ring-4 ring-surface/80"
            />
          ) : null}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${paid ? 'bg-accent text-accent-ink' : 'bg-surface/90 text-ink'}`}
          >
            {paid ? '✓ ' : null}
            {t(`statuses.${r.status}`)}
          </span>
          <h1 className="text-2xl font-semibold">{paid ? t('paidTitle') : t('pendingTitle')}</h1>
          {names ? (
            <p className="text-lg font-medium" dir="auto">
              {names}
            </p>
          ) : null}
          <p className="text-sm text-muted">
            {localized(r.snapshot.theme.name, locale)} · {localized(r.snapshot.package.name, locale)}
            {eventDate ? (
              <>
                {' · '}
                <span dir="auto">{eventDate}</span>
              </>
            ) : null}
          </p>
          <p className="max-w-sm text-sm leading-relaxed">{paid ? t('heroPaid') : t('heroPending')}</p>
          {r.invitation.notice ? (
            <p role="note" className="max-w-sm rounded-2xl border border-accent/40 bg-surface/80 px-4 py-3 text-sm leading-relaxed font-medium" data-design-notice>
              {localized(r.invitation.notice, locale)}
            </p>
          ) : null}
        </div>
      </header>

      {nav.length > 1 ? (
        <nav aria-label={t('navLabel')} className="sticky top-0 z-20 -mx-4 mt-4 bg-canvas/90 px-4 py-2 backdrop-blur print:hidden" data-receipt-nav>
          <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {nav.map(([id, label]) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} className="inline-flex h-9 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium hover:border-accent hover:text-accent">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-4 flex flex-col gap-4">
        {canPay || waitingManual ? (
          <section className={`${card} flex flex-col gap-3 print:hidden`}>
            {sp.paid === '1' && canPay ? <ConfirmingPayment confirming={t('confirming')} slow={t('confirmingSlow')} /> : null}
            {sp.pay === 'error' ? (
              <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
                {t('payError')}
              </p>
            ) : null}
            {canPay ? (
              <form action={payAction} className="flex flex-col gap-2">
                <input type="hidden" name="token" value={token} />
                <PayButton label={t('payNow', { amount: formatIqdIn(r.amountIqd, locale) })} pendingLabel={t('payOpening')} />
                <p className="text-center text-xs text-muted">{t('payNote')}</p>
              </form>
            ) : (
              <div className="flex flex-col gap-3 rounded-2xl bg-blush px-4 py-4 text-sm">
                <p className="whitespace-pre-line leading-relaxed" dir="auto">
                  {payment?.manualInstructions ? localized(payment.manualInstructions, locale) : t('payManual')}
                </p>
                {payment?.whatsapp ? (
                  <a
                    href={`https://wa.me/${payment.whatsapp.slice(1)}?text=${encodeURIComponent(waText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink"
                  >
                    {t('payWhatsApp')}
                  </a>
                ) : null}
              </div>
            )}
          </section>
        ) : null}

        <section className={`${card} flex flex-wrap items-center justify-between gap-3`} aria-labelledby="access-code-title">
          <div>
            <h2 id="access-code-title" className="text-sm font-semibold">
              {t('accessCodeTitle')}
            </h2>
            <p className="mt-1 text-xs text-muted">{t('accessCodeHelp', { site: env().APP_URL.replace(/^https?:\/\//, '') })}</p>
          </div>
          <p className="rounded-2xl bg-canvas px-4 py-2 text-2xl font-semibold tracking-widest" dir="ltr">
            {r.accessCode}
          </p>
        </section>

        {/* Designs without an online invitation are files only: no link to show or share. */}
        {r.invitation.onlineInvitation ? (
          <section id="invitation" className={`${card} space-y-4`}>
            <h2 className="font-semibold">{t('invitationLink')}</h2>
            {/* The couple's opening animation (designs with a film): ready or not yet, every time they look (owner, 2026-11-26). */}
            {paid && r.invitation.film ? (
              <p
                role="status"
                data-film-status={r.invitation.film}
                className={`flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-sm ${r.invitation.film === 'ready' ? 'bg-success/10 text-success' : 'bg-blush text-heading'}`}
              >
                <span aria-hidden className={`mt-1.5 size-2 shrink-0 rounded-full ${r.invitation.film === 'ready' ? 'bg-success' : 'animate-pulse bg-accent'}`} />
                {r.invitation.film === 'making' && r.invitation.filmMinutes
                  ? t('filmStatus.makingEta', { minutes: r.invitation.filmMinutes })
                  : t(`filmStatus.${r.invitation.film}`)}
              </p>
            ) : null}
            {url && r.invitation.live && r.invitation.path ? (
              // How the link looks when shared on WhatsApp: the same picture, the link under it.
              <a href={url} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl border border-line bg-canvas" data-invitation-preview>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${r.invitation.path}/og`} alt={t('invitationPictureAlt')} loading="lazy" className="aspect-[1200/630] w-full object-cover" />
                <span className="block truncate px-4 py-2 text-sm text-muted" dir="ltr">
                  {url}
                </span>
              </a>
            ) : url ? (
              <p className="break-all rounded-xl bg-canvas px-3 py-2 text-sm" dir="ltr">
                {url}
              </p>
            ) : (
              <p className="text-sm text-muted">{t('notPublishedYet')}</p>
            )}
            <ReceiptActions
              url={url}
              shareText={t('shareText', { url: url ?? '' })}
              confirmText={`${t('confirmText', { invoice: r.invoiceNumber ?? r.orderNumber, url: url ?? '', expires: until(r.invitation.expiresAt) })}\n${t('receiptLinkLine', { url: `${env().APP_URL.replace(/\/$/, '')}${base}` })}\n${t('accessCodeLine', { code: r.accessCode })}`}
              labels={{
                copyLink: t('copyLink'),
                copied: t('copied'),
                shareWhatsApp: t('shareWhatsApp'),
                saveWhatsApp: t('saveWhatsApp'),
                openInvitation: t('openInvitation'),
                print: t('print'),
              }}
            />
          </section>
        ) : null}
        {paid && r.invitation.selfEdit.included ? (
          <section id="edit" className={`${card} space-y-2 print:hidden`}>
            <h2 className="font-semibold">{t('editTitle')}</h2>
            {sp.edited === '1' ? (
              <p role="status" className="text-sm text-accent">
                {t('editSaved')}
              </p>
            ) : null}
            {r.invitation.selfEdit.allowed ? (
              <>
                <p className="text-sm text-muted">{t('editHelp', { left: r.invitation.selfEdit.left, total: SELF_EDIT_LIMIT })}</p>
                <a
                  href={`/r/${encodeURIComponent(token)}/edit`}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-accent px-6 text-sm font-semibold text-accent"
                >
                  {t('editButton')}
                </a>
              </>
            ) : (
              <p className="text-sm text-muted">{r.invitation.selfEdit.left === 0 ? t('editLimitReached') : t('editClosed')}</p>
            )}
          </section>
        ) : null}

        {guestPhotos ? (
          <section id="guest-photos" className={`${card} space-y-4 print:hidden`} data-guest-photos>
            <div className="space-y-1">
              <h2 className="font-semibold">{t('guestPhotos.title')}</h2>
              <p className="text-sm text-muted">
                {t('guestPhotos.count', { photos: guestPhotos.total, guests: guestPhotos.groups.length, cap: guestPhotos.cap })}
                {guestPhotos.window.closesAt ? ` · ${t(guestPhotos.window.open ? 'guestPhotos.openUntil' : 'guestPhotos.closedOn', { date: date(guestPhotos.window.closesAt) })}` : ''}
              </p>
              <div className="h-2 overflow-hidden rounded-full bg-blush">
                <i className="block h-full bg-accent" style={{ width: `${Math.min(100, (guestPhotos.total / guestPhotos.cap) * 100)}%` }} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {guestPhotos.total ? (
                <a href={`/r/${token}/guest-photos/zip`} className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink">
                  {t('guestPhotos.download')}
                </a>
              ) : null}
              <a href={`/r/${token}/guest-photos/qr`} className="inline-flex h-11 items-center rounded-full border border-accent px-5 text-sm font-semibold text-accent">
                {t('guestPhotos.qr')}
              </a>
            </div>
            <p className="text-xs text-muted">{t('guestPhotos.help', { perGuest: guestPhotos.perGuest })}</p>
            {guestPhotos.expiresAt ? <p className="text-xs text-muted">{t('guestPhotos.keptUntil', { date: date(guestPhotos.expiresAt) })}</p> : null}
            {guestPhotos.groups.length ? (
              <ul className="space-y-4">
                {guestPhotos.groups.map((g) => (
                  <li key={g.name} className="space-y-2 border-t border-line pt-3">
                    <p className="flex items-center justify-between text-sm">
                      <b>{g.name}</b>
                      <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs text-accent">{t('guestPhotos.photos', { n: g.photos.length })}</span>
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {g.photos.map((p) => (
                        <div key={p.id} className="relative aspect-square overflow-hidden rounded-lg bg-blush">
                          <a href={`/r/${token}/guest-photos/${p.id}?full=1`} target="_blank" rel="noopener">
                            {p.thumbKey ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={`/r/${token}/guest-photos/${p.id}`} alt={g.name} loading="lazy" className="size-full object-cover" />
                            ) : (
                              <span className="flex size-full items-center justify-center p-2 text-center text-xs text-muted">{t('guestPhotos.noPicture')}</span>
                            )}
                          </a>
                          <RemoveGuestPhoto url={`/r/${token}/guest-photos/${p.id}`} label={t('guestPhotos.remove')} confirm={t('guestPhotos.removeConfirm')} />
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">{t('guestPhotos.none')}</p>
            )}
          </section>
        ) : null}

        {paid && r.invitation.extraCard ? (
          <section id="extra-card" className={`${card} space-y-4 print:hidden`} data-extra-card="">
            <div className="space-y-1">
              <h2 className="font-semibold">{t('extraCard.title')}</h2>
              <p className="text-sm text-muted">{t('extraCard.help')}</p>
            </div>
            <div className="flex flex-wrap items-start gap-3">
              {(['front', 'back'] as const).map((side) => (
                // eslint-disable-next-line @next/next/no-img-element -- drawn on request, private
                <img key={side} src={`/r/${token}/xcard?format=png&side=${side}&inline=1`} alt={t(`extraCard.${side}`)} loading="lazy" className={`rounded-xl border border-line bg-white ${side === 'front' ? 'w-40' : 'w-56'}`} />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/r/${token}/xcard?format=pdf`} className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink">
                {t('extraCard.pdf')}
              </a>
              {(['front', 'back'] as const).map((side) => (
                <a key={side} href={`/r/${token}/xcard?format=png&side=${side}`} className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium">
                  {t(`extraCard.png.${side}`)}
                </a>
              ))}
            </div>
          </section>
        ) : null}

        {board ? (
          <section id="board" className={`${card} space-y-4 print:hidden`} data-signature-board="">
            <div className="space-y-1">
              <h2 className="font-semibold">{t('board.title')}</h2>
              <p className="text-sm text-muted">{t('board.help', { perBoard: board.perBoard })}</p>
            </div>
            <BoardEditor
              view={board}
              saveUrl={`/r/${token}/board`}
              labels={{
                board: t.raw('board.board') as string,
                selectHint: t('board.selectHint'),
                selected: t.raw('board.selected') as string,
                turnLeft: t('board.turnLeft'),
                turnRight: t('board.turnRight'),
                turnHandle: t('board.turnHandle'),
                moveTo: t.raw('board.moveTo') as string,
                rearrange: t('board.rearrange'),
                rearrangeConfirm: t('board.rearrangeConfirm'),
                rearrangeYes: t('board.rearrangeYes'),
                cancel: t('board.cancel'),
                saving: t('board.saving'),
                saved: t('board.saved'),
                saveFailed: t('board.saveFailed'),
                empty: t('board.empty'),
              }}
            />
            {board.notes.length ? (
              <div className="flex flex-wrap gap-2">
                <a href={`/r/${token}/board?format=pdf`} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink" data-board-download="pdf">
                  {t('board.downloadPdf')}
                </a>
                <a href={`/r/${token}/board?format=png&n=0`} className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-heading" data-board-download="png">
                  {t('board.downloadPng')}
                </a>
              </div>
            ) : null}
            <p className="text-xs text-muted">{t('board.filesNote')}</p>
          </section>
        ) : null}

        {paid && r.invitation.hasMessages ? (
          <section id="guestbook" className={`${card} space-y-3 print:hidden`}>
            <h2 className="font-semibold">{t('guestbookTitle')}</h2>
            <p className="text-sm text-muted">{t('guestbookHelp')}</p>
            <GuestbookChoice
              initialPublic={r.invitation.publicGuestbook}
              save={guestbookAction.bind(null, token)}
              labels={{
                title: t('guestbookTitle'),
                private: t('guestbookPrivate'),
                public: t('guestbookPublic'),
                saving: t('guestbookSaving'),
                saved: t('guestbookSaved'),
                error: t('guestbookError'),
              }}
            />
          </section>
        ) : null}

        {showAnswers ? (
          <section id="answers" className={`${card} space-y-3 print:hidden`}>
            <h2 className="font-semibold">{t('answers.title')}</h2>
            <GuestAnswers
              question={r.invitation.question}
              answers={answers.map((a) => ({ ...a, when: `${date(a.createdAt)} · ${clock.format(a.createdAt)}` }))}
              labels={{ empty: t('answers.empty'), help: t('answers.help'), YES: t('answers.YES'), NO: t('answers.NO'), LATER: t('answers.LATER') }}
            />
          </section>
        ) : null}

        {replies ? (
          <section id="attendance" className={`${card} space-y-3 print:hidden`}>
            <h2 className="font-semibold">{t('attendanceTitle')}</h2>
            {r.invitation.attendanceUnasked ? null : (
              <ul className="flex flex-wrap gap-x-6 gap-y-1 text-lg font-semibold">
                <li>{t('attendanceComing', { count: num.format(replies.attending) })}</li>
                <li className="text-muted">{t('attendanceNotComing', { count: num.format(replies.notAttending) })}</li>
              </ul>
            )}
            {replyList.length ? (
              <details open={replyList.length <= 30} className="rounded-xl border border-line bg-paper px-4 py-3" data-guest-replies>
                <summary className="cursor-pointer text-sm font-medium">{t('repliesList', { count: num.format(replyList.length) })}</summary>
                <ul className="mt-3 divide-y divide-line">
                  {replyList.map((g) => (
                    <li key={g.id} className="flex flex-col gap-1 py-2" data-guest-reply={g.attendance}>
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium" dir="auto">
                          {g.guestName}
                        </span>
                        {g.attendance ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${g.attendance === 'ATTENDING' ? 'bg-accent/10 text-accent' : 'bg-line/60 text-muted'}`}
                          >
                            {g.attendance === 'ATTENDING' ? t('replyComing') : t('replyNotComing')}
                          </span>
                        ) : null}
                        {g.partySize > 1 ? (
                          <span className="text-xs font-semibold text-muted" data-guest-party={g.partySize}>
                            {t('replyParty', { count: num.format(g.partySize) })}
                          </span>
                        ) : null}
                      </span>
                      {g.message && g.messageStatus === 'VISIBLE' ? (
                        <p className="text-sm whitespace-pre-line text-muted" dir="auto">
                          {g.message}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            {r.invitation.attendanceUnasked ? null : (
              <>
                <p className="text-sm text-muted">{t('attendanceHelp')}</p>
                <GuestbookChoice
                  name="attendanceVisibility"
                  initialPublic={r.invitation.publicAttendance}
                  save={attendanceAction.bind(null, token)}
                  labels={{
                    title: t('attendanceTitle'),
                    private: t('attendancePrivate'),
                    public: t('attendancePublic'),
                    saving: t('guestbookSaving'),
                    saved: t('guestbookSaved'),
                    error: t('guestbookError'),
                  }}
                />
              </>
            )}
          </section>
        ) : null}

        {hasExtras ? (
          <div className={`${card} print:hidden`}>
            <ExtrasPreview
              base={`${base}/extra`}
              featureKeys={r.invitation.featureKeys}
              stickerShape={r.invitation.stickerShape}
              watermarked={false}
              downloads
              labels={{
                title: tStore('extras.title'),
                note: tStore('extras.watermarkNote'),
                card: tStore('extras.card'),
                cardBack: tStore('cardBack.heading'),
                story: tStore('extras.story'),
                sticker: tStore('extras.sticker'),
                round: tStore('stickerShape.round'),
                square: tStore('stickerShape.square'),
                bottle: tStore('extras.bottle'),
                downloadPng: tStore('extras.downloadPng'),
                downloadSheet: tStore('extras.downloadSheet'),
                collagePolaroids: tStore('extras.collagePolaroids'),
                collageStory: tStore('extras.collageStory'),
                collageWall: tStore('extras.collageWall'),
                posterLandscape: tStore('extras.posterLandscape'),
                posterPortrait: tStore('extras.posterPortrait'),
                downloadJpg: tStore('extras.downloadJpg'),
              }}
            />
          </div>
        ) : null}

        {files.length ? (
          <section id="files" className={`${card} space-y-3 print:hidden`} aria-labelledby="files-title">
            <h2 id="files-title" className="font-semibold">
              {t('filesTitle')}
            </h2>
            <p className="text-sm text-muted">{t('filesHelp')}</p>
            {/* The printed cards and the keepsake are two different things (owner, 2026-11-11): each has its own framed
                group with its name and sign, and the tiles of a group line up row by row (name, picture, turn, download). */}
            {cardFiles.length ? (
              <div data-file-group="cards" className="space-y-4 rounded-2xl border border-line bg-canvas p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-surface">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="5" y="3" width="14" height="18" rx="2" />
                      <path d="M9 8h6M9 12h6" />
                    </svg>
                  </span>
                  {t('printCardTitle')}
                </h3>
                <div className={`grid gap-x-4 gap-y-6 ${cardFiles.length > 1 ? 'grid-cols-2' : 'mx-auto max-w-[220px] grid-cols-1'}`}>
                  {cardFiles.map((f) => (
                <DocumentPreview
                      key={f.key}
                      title={f.title}
                      alt={f.title ? `${t('printCardTitle')} · ${f.title}` : t('printCardTitle')}
                      imageSrc={f.preview ? `${base}/preview/${f.kind}${f.query ? `?${f.query}` : ''}` : null}
                      back={f.kind === 'card' && f.preview ? { src: `${base}/preview/cardBack${f.query ? `?${f.query}` : ''}`, title: tStore('cardBack.heading'), portrait: 'backPortrait' in f && f.backPortrait } : undefined}
                      openHref={`${base}/${f.kind}?inline=1${f.query ? `&${f.query}` : ''}`}
                      downloadHref={`${base}/${f.kind}${f.query ? `?${f.query}` : ''}`}
                      labels={{ download: f.download, pdf: t('pdfFile'), flip: t('flipCard') }}
                    />
                  ))}
                </div>
            {r.invitation.hasPrintCard && r.invitation.cards.some((c) => c !== 'a5') && !r.invitation.customCard ? (
              <div className="space-y-2">
                <p className="text-xs text-muted">{t('shapeCardHelp')}</p>
                {r.invitation.cards
                  .filter((c) => c !== 'a5')
                  .map((c) => (
                    <p key={c} className="flex flex-wrap items-center gap-2" data-shape-pngs={c}>
                      {r.invitation.cards.length > 1 && r.invitation.cardLabels[c] ? <span className="text-sm font-medium">{localized(r.invitation.cardLabels[c]!, locale)}</span> : null}
                      {(['front', 'back'] as const).map((side) => (
                        <a key={side} href={`${base}/card-png/${side}?card=${c}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium" download>
                          {t(side === 'front' ? 'shapePngFront' : 'shapePngBack')}
                        </a>
                      ))}
                    </p>
                  ))}
              </div>
            ) : r.invitation.hasPrintCard ? (
              <p className="text-xs text-muted">{t('printCardHelp')}</p>
            ) : null}
            {r.invitation.hasPrintCard && !r.invitation.customCard ? (
              <details id="card-back" open={sp.cardBack !== undefined} className="rounded-2xl border border-line bg-surface px-4 py-3">
                <summary className="cursor-pointer text-sm font-semibold">{tStore('cardBack.heading')}</summary>
                <form action={cardBackAction} className="mt-3 flex flex-col gap-3">
                  <input type="hidden" name="token" value={token} />
                  <p className="text-xs text-muted">{tStore('cardBack.help')}</p>
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="font-medium">{tStore('cardBack.title')}</span>
                    <input name="title" dir="auto" defaultValue={r.invitation.cardBack.title} maxLength={CARD_BACK_LIMITS.title} placeholder={tStore('cardBack.titlePlaceholder')} className="rounded-xl border border-line bg-canvas px-3 py-2" />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="font-medium">{tStore('cardBack.message')}</span>
                    <textarea name="message" dir="auto" rows={4} defaultValue={r.invitation.cardBack.message} maxLength={CARD_BACK_LIMITS.message} placeholder={tStore('cardBack.messagePlaceholder')} className="rounded-xl border border-line bg-canvas px-3 py-2" />
                  </label>
                  <div className="flex items-center gap-3">
                    <button type="submit" className="inline-flex h-10 items-center justify-center rounded-full border border-accent px-5 text-sm font-semibold text-accent">
                      {t('cardBackSave')}
                    </button>
                    {sp.cardBack === 'saved' ? (
                      <span role="status" className="text-sm font-semibold text-accent">
                        ✓ {t('guestbookSaved')}
                      </span>
                    ) : sp.cardBack === 'error' ? (
                      <span role="alert" className="text-sm text-danger">
                        {t('guestbookError')}
                      </span>
                    ) : null}
                  </div>
                </form>
              </details>
            ) : null}
              </div>
            ) : null}
            {keepsakeFile ? (
              <div data-file-group="keepsake" className="space-y-4 rounded-2xl border border-dashed border-accent/60 bg-surface p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-accent text-accent">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 20s-7-4.6-7-9.6A3.9 3.9 0 0 1 12 8a3.900 3.900 0 0 1 7 2.400c0 5-7 9.600-7 9.600z" />
                    </svg>
                  </span>
                  {t('keepsakeTitle')}
                </h3>
                <div className="mx-auto grid max-w-[220px] grid-cols-1">
                  {[keepsakeFile].map((f) => (
                <DocumentPreview
                      key={f.key}
                      title={null}
                      alt={t('keepsakeTitle')}
                      imageSrc={f.preview ? `${base}/preview/${f.kind}${f.query ? `?${f.query}` : ''}` : null}
                      back={undefined}
                      openHref={`${base}/${f.kind}?inline=1${f.query ? `&${f.query}` : ''}`}
                      downloadHref={`${base}/${f.kind}${f.query ? `?${f.query}` : ''}`}
                      labels={{ download: f.download, pdf: t('pdfFile'), flip: t('flipCard') }}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted">
                  {t('keepsakeHelp')} {r.invitation.keepsakeReady ? null : t('keepsakeGrowing')}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}

        {details}
      </div>

      <p className="mt-8 text-sm">{t('corrections')}</p>
      <p className="mt-2 text-xs text-muted print:hidden">{t('keepLink')}</p>
    </main>
  );
}
