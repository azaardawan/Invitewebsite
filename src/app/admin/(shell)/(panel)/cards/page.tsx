import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { can } from '@/server/rbac/authz';
import { getSettings } from '@/server/settings/service';
import { listExtraCards } from '@/server/extra-cards/cards';
import { DEFAULT_READY_PARAGRAPHS, CARD_LOCALES, PARAGRAPH_MAX } from '@/catalog/extra-cards';
import { localized } from '@/lib/localized';
import { ActionForm, Field, SubmitButton } from '@/components/admin/forms';
import { I18nInputs } from '@/components/admin/I18nInputs';
import { Badge, Card, formatIqd } from '@/components/admin/bits';
import { createExtraCardAction, extraCardSettingsAction } from '@/app/admin/_actions/extra-cards';
import { ParagraphBoxes } from './ParagraphBoxes';

/**
 * Admin → Cards (owner, 2026-12-06): separate printable cards, the owner's own artwork, sold as an add-on with any
 * design and on their own (Add ons). Each has a permanent number (#C1…), a price, and ready paragraphs.
 */
export default async function ExtraCardsPage() {
  const { authz } = await requireAdmin({ permission: 'themes.view' });
  const manage = can(authz, 'themes.manage');
  const t = await getTranslations('admin.cards');
  const locale = await getLocale();
  const cards = await listExtraCards(db());
  const settings = (await getSettings(db())).extraCards;
  const general = Object.fromEntries(CARD_LOCALES.map((l) => [l, settings.paragraphs[l] ?? DEFAULT_READY_PARAGRAPHS[l]]));
  const langs = { ar: t('lang.ar'), en: t('lang.en'), ckb: t('lang.ckb'), bdn: t('lang.bdn') };

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t('heading')}</h1>
        <p className="mt-1 text-muted">{t('intro')}</p>
      </header>

      {cards.length === 0 ? <p className="text-muted">{t('none')}</p> : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-admin-cards>
        {cards.map((card) => (
          <li key={card.id}>
            <Card className="space-y-2">
              <Link href={`/admin/cards/${card.id}`} className="block">
                <div className="aspect-[148/210] overflow-hidden rounded-md border border-line bg-white">
                  {card.front ? (
                    // eslint-disable-next-line @next/next/no-img-element -- the owner's uploaded artwork
                    <img src={card.front.src} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-sm text-muted">{t('noArtwork')}</span>
                  )}
                </div>
              </Link>
              <div className="flex items-center justify-between gap-2">
                <Link href={`/admin/cards/${card.id}`} className="font-medium underline">
                  #C{card.number} · {localized(card.name, locale)}
                </Link>
                <Badge status={card.status === 'ACTIVE' ? 'ACTIVE' : 'DEVELOPMENT'}>{t(card.status === 'ACTIVE' ? 'onSale' : 'hidden')}</Badge>
              </div>
              <p className="text-sm text-muted">{formatIqd(card.priceIqd, locale)}</p>
              <p className="text-xs text-muted" data-admin-card-limit>
                {t('cardLimit', { max: PARAGRAPH_MAX })}
              </p>
            </Card>
          </li>
        ))}
      </ul>

      {manage ? (
        <Card>
          <h2 className="mb-3 text-lg font-semibold">{t('add')}</h2>
          <ActionForm action={createExtraCardAction} className="max-w-xl space-y-3">
            <I18nInputs name="name" label={t('name')} maxLength={80} />
            <Field label={t('price')} name="priceIqd" type="number" dir="ltr" inputMode="numeric" />
            <SubmitButton>{t('add')}</SubmitButton>
          </ActionForm>
        </Card>
      ) : null}

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t('generalHeading')}</h2>
        <p className="text-sm text-muted">{t('generalIntro')}</p>
        <ActionForm action={extraCardSettingsAction} className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="enabled" defaultChecked={settings.enabled} disabled={!manage} />
            {t('enabled')}
          </label>
          <ParagraphBoxes value={general} labels={langs} />
          {manage ? <SubmitButton>{t('saveParagraphs')}</SubmitButton> : null}
        </ActionForm>
      </Card>
    </div>
  );
}
