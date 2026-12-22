import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { can } from '@/server/rbac/authz';
import { getExtraCard } from '@/server/extra-cards/cards';
import { localized } from '@/lib/localized';
import { ActionForm, Field, SubmitButton } from '@/components/admin/forms';
import { I18nInputs } from '@/components/admin/I18nInputs';
import { Badge, Card } from '@/components/admin/bits';
import { SideForm } from '@/app/admin/(shell)/(panel)/themes/[id]/CardDesignSection';
import { extraCardParagraphsAction, extraCardSideAction, extraCardStatusAction, updateExtraCardAction } from '@/app/admin/_actions/extra-cards';
import { ParagraphBoxes } from '../ParagraphBoxes';
import { CARD_STYLES, CARD_STYLE_KEYS, cardSidesMm } from '@/catalog/card-styles';
import { PARAGRAPH_MAX } from '@/catalog/extra-cards';

/** One separate card (Admin → Cards → the card): its artwork per side, name and price, on sale, ready paragraphs, Move texts. */
export default async function ExtraCardPage({ params }: PageProps<'/admin/cards/[id]'>) {
  const { authz } = await requireAdmin({ permission: 'themes.view' });
  const manage = can(authz, 'themes.manage');
  const { id } = await params;
  const card = await getExtraCard(db(), id);
  if (!card) notFound();
  const t = await getTranslations('admin.cards');
  const tc = await getTranslations('admin.catalog.cardDesign');
  const locale = await getLocale();
  const stamp = card.updatedAt.getTime();
  const src = (side: 'front' | 'back', qr = '1') => `/admin/preview/${locale}/xcard/${card.id}?side=${side}&qr=${qr}&t=${stamp}`;
  const langs = { ar: t('lang.ar'), en: t('lang.en'), ckb: t('lang.ckb'), bdn: t('lang.bdn') };
  // Each side's preview at half its print size (96 px per inch): a style's own size, its back upright.
  const sides = cardSidesMm(card.style);
  const px = (v: number) => Math.round((v * 96) / 25.4);
  const frame = (side: 'front' | 'back', qr: string, title: string) => {
    const [w, h] = sides[side];
    return (
      <div className="overflow-hidden rounded-md border border-line bg-white" style={{ width: px(w) / 2, height: px(h) / 2 }}>
        <iframe title={title} src={src(side, qr)} style={{ width: px(w), height: px(h), border: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }} />
      </div>
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      <header className="space-y-1">
        <Link href="/admin/cards" className="text-sm text-muted underline">
          {t('back')}
        </Link>
        <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
          #C{card.number} · {localized(card.name, locale)}
          <Badge status={card.status === 'ACTIVE' ? 'ACTIVE' : 'DEVELOPMENT'}>{t(card.status === 'ACTIVE' ? 'onSale' : 'hidden')}</Badge>
        </h1>
        <p className="text-sm text-muted" data-admin-card-limit>
          {t('cardLimit', { max: PARAGRAPH_MAX })}
        </p>
      </header>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start gap-4" dir="ltr" data-admin-card-preview>
          <figure className="space-y-1">
            {frame('front', '1', tc('front'))}
            <figcaption className="text-center text-xs text-muted">{tc('front')}</figcaption>
          </figure>
          <figure className="space-y-1">
            {frame('back', '2', tc('back'))}
            <figcaption className="text-center text-xs text-muted">{t('backWithPhotos')}</figcaption>
          </figure>
        </div>
        {manage ? (
          <div className="flex flex-wrap gap-3">
            <a href={`/admin/preview/${locale}/xcard/${card.id}?arrange=1`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-line px-3 py-2 text-sm font-medium" data-admin-move-texts>
              {t('moveTexts')}
            </a>
            <ActionForm action={extraCardStatusAction}>
              <input type="hidden" name="id" value={card.id} />
              <input type="hidden" name="status" value={card.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE'} />
              <SubmitButton tone={card.status === 'ACTIVE' ? 'secondary' : 'primary'}>{t(card.status === 'ACTIVE' ? 'hide' : 'putOnSale')}</SubmitButton>
            </ActionForm>
          </div>
        ) : null}
        <p className="text-xs text-muted">{t('perCustomer')}</p>
      </Card>

      {manage ? (
        <>
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">{t('details')}</h2>
            <ActionForm action={updateExtraCardAction} className="max-w-xl space-y-3">
              <input type="hidden" name="id" value={card.id} />
              <I18nInputs name="name" label={t('name')} defaultValue={card.name} maxLength={80} />
              <Field label={t('price')} name="priceIqd" type="number" dir="ltr" inputMode="numeric" defaultValue={String(card.priceIqd)} />
              <Field label={t('sortOrder')} name="sortOrder" type="number" dir="ltr" defaultValue={String(card.sortOrder)} />
              <label className="block">
                <span className="mb-1 block text-sm font-medium">{t('style')}</span>
                <select name="style" defaultValue={card.style ?? ''} className="w-full rounded-md border border-line bg-surface px-3 py-2" data-admin-card-style>
                  <option value="">{t('stylePlain')}</option>
                  {CARD_STYLE_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {localized(CARD_STYLES[k].name, locale)}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs text-muted">{t('styleHint')}</span>
              </label>
              <SubmitButton>{t('save')}</SubmitButton>
            </ActionForm>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">{t('artworkHeading')}</h2>
            {(['front', 'back'] as const).map((side) => (
              <SideForm
                key={side}
                action={extraCardSideAction}
                side={side}
                themeId={card.id}
                current={card.stored[side]}
                resolvedSrc={card[side]?.src ?? null}
                title={tc(side === 'front' ? 'editFront' : 'editBack')}
                using={card[side] ? tc('usingArtwork') : side === 'front' ? t('noArtwork') : t('plainBack')}
                sizeHint={side === 'front' ? tc('sizeFront') : t('sizeBack')}
                restoreLabel={t('removeArtwork')}
              />
            ))}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">{t('ownParagraphs')}</h2>
            <p className="text-sm text-muted">{t('ownParagraphsIntro')}</p>
            <ActionForm action={extraCardParagraphsAction} className="space-y-3">
              <input type="hidden" name="id" value={card.id} />
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" name="replace" defaultChecked={card.paragraphs.replace} />
                {t('replaceGeneral')}
              </label>
              <ParagraphBoxes value={card.paragraphs.list} labels={langs} />
              <SubmitButton>{t('saveParagraphs')}</SubmitButton>
            </ActionForm>
          </Card>
        </>
      ) : null}
    </div>
  );
}

