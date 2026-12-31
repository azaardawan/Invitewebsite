import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { NextIntlClientProvider } from 'next-intl';
import { occasionKey, signatureUrls } from '@/server/invitation/load';
import { EVENT_KIND_SECTIONS, EVENT_NAME_MAX, showsEventWording } from '@/catalog/occasion-wording';
import { getMessages, getTranslations } from 'next-intl/server';
import { isLocale, type Locale } from '@/i18n/config';
import { db } from '@/server/db/client';
import { invitations, themeVersions, themes } from '@/server/db/schema';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import { GuidedEditor } from '@/components/storefront/order/GuidedEditor';
import { TemplateEditor } from '@/components/storefront/order/TemplateEditor';
import { posterLabels, templateLabels } from '@/components/storefront/order/template-labels';
import { PosterEditor } from '@/components/storefront/order/PosterEditor';
import { localized } from '@/server/catalog/common';
import { orderFields } from '@/server/storefront/catalog';
import { SELF_EDIT_LIMIT } from '@/server/invitation/customer-edit';
import { OrderForm } from '@/components/storefront/order/OrderForm';
import { dateLanguageExtra } from '@/server/storefront/order';
import { PhotoSlots } from '@/components/storefront/order/PhotoSlots';
import { SongUpload } from '@/components/storefront/order/SongUpload';
import { songLabels } from '@/components/storefront/order/song-labels';
import { photoState, songState, templateState } from '@/server/storefront/order';
import { invitationPath } from '@/lib/ids';
import { receiptFor } from '../data';
import { placeOptionalIn } from '@/server/catalog/occasions';
import { customerEditAction } from '../actions';

/** The customer changes their published invitation (packages with `self_edit`), from their private receipt. */
export default async function CustomerEditPage({ params, searchParams }: PageProps<'/r/[token]/edit'>) {
  const { token } = await params;
  const { step } = await searchParams;
  const r = await receiptFor(token);
  if (!r || r.status !== 'PAID' || !r.invitation.selfEdit.included) notFound();
  const locale: Locale = isLocale(r.snapshot.invitation.locale) ? r.snapshot.invitation.locale : 'ar';
  const t = await getTranslations({ locale, namespace: 'receipt' });
  const back = (
    <a href={`/r/${encodeURIComponent(token)}#edit`} className="text-sm text-accent underline">
      {t('editBack')}
    </a>
  );
  if (!r.invitation.selfEdit.allowed) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="text-xl font-semibold">{t('editTitle')}</h1>
        <p className="mt-3 text-sm text-muted">{r.invitation.selfEdit.left === 0 ? t('editLimitReached') : t('editClosed')}</p>
        <p className="mt-6">{back}</p>
      </main>
    );
  }
  const [inv] = await db().select().from(invitations).where(eq(invitations.id, r.invitation.id));
  const fields = await orderFields(inv!.themeId, inv!.sectionId, inv!.fieldKeys);
  const messages = (await getMessages({ locale })) as Record<string, unknown>;
  const today = new Date().toISOString().slice(0, 10);
  const existingDate = inv!.fieldValues.event_date;
  const minDate = existingDate && existingDate < today ? existingDate : today;
  // The customer's photos (packages with `photos`): changed here too, saved one by one.
  const photos = await photoState(inv!);
  // …and their own song (packages with `custom_music`).
  const song = await songState(inv!);
  const ts = await getTranslations({ locale, namespace: 'store' });
  const occasion = await occasionKey(db(), inv!.sectionId);
  // The occasion choice only where this invitation's design version shows it.
  const [design] = await db().select({ key: themes.key, version: themeVersions.version }).from(themeVersions).innerJoin(themes, eq(themes.id, themeVersions.themeId)).where(eq(themeVersions.id, inv!.themeVersionId));

  // A template design: changed in place, like it was filled while ordering (texts, photos and video, saved one by one).
  const [version] = await db().select({ manifest: themeVersions.manifest }).from(themeVersions).where(eq(themeVersions.id, inv!.themeVersionId));
  const manifest = version?.manifest as ThemeManifest | undefined;
  if (manifest?.editor === 'template' && photos) {
    const template = await templateState(inv!, manifest);
    const live = invitationPath(inv!.slug, inv!.publicId);
    const receipt = `/r/${encodeURIComponent(token)}`;
    // A guided design: its own form again.
    if (template.guide) {
      return (
        <main className="mx-auto max-w-[1200px] px-4 py-10">
          <p className="mb-6">{back}</p>
          <GuidedEditor base={receipt} guide={template.guide} photos={photos.photos} locale={locale} previewUrl={live} continueHref={`${receipt}#edit`} published errors={templateLabels(ts, true).errors} />
          {song ? (
            <div className="mx-auto mt-8 max-w-3xl">
              <SongUpload base={`${receipt}/music`} initial={song.song} hasDesignSong={song.hasDesignSong} labels={songLabels(ts, true)} />
            </div>
          ) : null}
        </main>
      );
    }
    // With the posters: the page first, then the posters' step, as while ordering.
    if (template.posters && step === 'posters') {
      return (
        <main className="mx-auto max-w-[1200px] px-4 py-10">
          <p className="mb-6">{back}</p>
          <PosterEditor
            base={receipt}
            photos={photos.photos.map((p) => ({ index: p.position, src: p.src, focus: p.focus }))}
            still={template.posters.still}
            initial={template.posters.choices}
            orientations={template.posters.orientations}
            frames={template.posters.frames}
            own={template.posters.own}
            texts={template.posters.texts}
            backHref="?"
            continueHref={`${receipt}#extras`}
            labels={posterLabels(ts, true)}
          />
        </main>
      );
    }
    return (
      <main className="mx-auto max-w-[1200px] px-4 py-10">
        <p className="mb-6">{back}</p>
        <h1 className="mb-4 text-xl font-semibold">{t('editTitle')}</h1>
        <TemplateEditor
          base={`/r/${encodeURIComponent(token)}`}
          designUrl={`${live}?edit=1`}
          previewUrl={live}
          continueHref={template.posters ? '?step=posters' : `${receipt}#edit`}
          texts={template.texts}
          photos={photos.photos}
          maxPhotos={photos.max}
          attachedPhotos={photos.attached}
          photoSet={photos.set}
          aspects={photos.aspects}
          names={photos.names}
          video={template.video}
          videoIncluded={template.videoIncluded}
          colors={template.colors}
          music={template.music}
          videos={template.videos}
          videoLabels={template.videoLabels}
          labels={templateLabels(ts, !template.posters)}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <p className="mb-6">{back}</p>
      <h1 className="text-xl font-semibold">{t('editTitle')}</h1>
      <p className="mt-2 text-sm text-muted">{t('editHelp', { left: r.invitation.selfEdit.left, total: SELF_EDIT_LIMIT })}</p>
      {photos ? (
        <div className="mt-8">
          <PhotoSlots
            previewUrl={invitationPath(inv!.slug, inv!.publicId)}
            base={`/r/${encodeURIComponent(token)}/photos`}
            max={photos.max}
            min={photos.min}
            aspects={photos.aspects}
            names={photos.names}
            initial={photos.photos}
            labels={{
              title: ts('photos.title'),
              help: ts('photos.helpPublished', { max: photos.max }),
              count: ts.raw('photos.count') as string,
              add: ts('photos.add'),
              addMany: ts('photos.addMany'),
              replace: ts('photos.replace'),
              remove: ts('photos.remove'),
              adjust: ts('photos.adjust'),
              done: ts('photos.done'),
              zoom: ts('photos.zoom'),
              uploading: ts('photos.uploading'),
              photo: ts.raw('photos.photo') as string,
              earlier: ts('photos.earlier'),
                previous: ts('photos.previous'),
                later: ts('photos.later'),
                next: ts('photos.next'),
                inDesign: ts('photos.inDesign'),
                dragHint: ts('photos.dragHint'),
                errors: {
                tooLarge: ts('photos.errors.tooLarge'),
                unsupportedImage: ts('photos.errors.unsupportedImage'),
                imageTooSmall: ts('photos.errors.imageTooSmall'),
                rateLimited: ts('photos.errors.rateLimited'),
                generic: ts('photos.errors.generic'),
              },
            }}
          />
        </div>
      ) : null}
      {song ? (
        <div className="mt-8">
          <SongUpload base={`/r/${encodeURIComponent(token)}/music`} initial={song.song} hasDesignSong={song.hasDesignSong} labels={songLabels(ts, true)} />
        </div>
      ) : null}
      <div className="mt-8">
        <NextIntlClientProvider locale={locale} messages={{ store: messages.store } as never}>
          <OrderForm
            action={customerEditAction.bind(null, token)}
            hidden={{}}
            fields={fields.map((f) => ({ key: f.key, type: f.type, maxLength: f.maxLength, label: localized(f.label, locale), optional: f.optional }))}
            initialValues={inv!.fieldValues as Record<string, string>}
            optionalPlace={await placeOptionalIn(db(), inv!.sectionId)}
            invitationLocale={inv!.locale}
            minDate={minDate}
            submitLabel={t('editSave')}
            extras={{
              ...(inv!.featureKeys.includes('signature') ? { signature: { current: await signatureUrls(db(), inv!) } } : {}),
              // The date in the invitation's language or in English (owner, 2026-11-28).
              ...(inv!.fieldKeys.includes('event_date') ? { dateLanguage: dateLanguageExtra({ current: inv!.dateLanguage, date: inv!.fieldValues.event_date ?? null, time: inv!.fieldValues.event_time ?? null }, inv!.featureKeys.includes('print_card')) } : {}),
              // A wedding or an engagement: held as a Nishani, a henna night or in their own words (owner, 2026-11-26).
              ...((EVENT_KIND_SECTIONS as readonly string[]).includes(occasion ?? '') && showsEventWording(design?.key, design?.version) ? { event: { own: occasion, current: inv!.eventKind ?? '', name: inv!.eventName ?? '', max: EVENT_NAME_MAX } } : {}),
            }}
          />
        </NextIntlClientProvider>
      </div>
    </main>
  );
}
