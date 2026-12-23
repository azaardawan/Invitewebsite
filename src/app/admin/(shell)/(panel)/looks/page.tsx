import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { getSettings } from '@/server/settings/service';
import { listLooks } from '@/server/looks/looks';
import { activeLook, lookState } from '@/lib/site-looks';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { Badge, Card } from '@/components/admin/bits';
import { LookForm } from '@/components/admin/LookForm';
import { createLookAction, lookChoiceAction, seasonChoiceAction } from '@/app/admin/_actions/looks';
import { activeSeason, SEASON_CHOICES } from '@/lib/seasons';

const TONE = { live: 'ACTIVE', scheduled: 'READY_FOR_REVIEW', ended: 'ARCHIVED', manual: 'DEVELOPMENT' } as const;

/**
 * Website looks (owner, 2026-12-12): seasonal looks for the customer pages. The normal look stays unless a look is
 * switched on now or one's dates cover today.
 */
export default async function LooksPage() {
  await requireAdmin({ permission: 'settings.manage' });
  const t = await getTranslations('admin.looks');
  const locale = await getLocale();
  const intl = locale === 'ar' ? 'ar-IQ' : 'en-GB';
  const [looks, settings] = await Promise.all([listLooks(db()), getSettings(db())]);
  const choice = settings.looks.choice;
  const now = new Date();
  const active = activeLook(looks, choice, now);
  const date = (d: Date) => d.toLocaleDateString(intl, { timeZone: 'Asia/Baghdad' });

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t('heading')}</h1>
        <p className="mt-1 text-muted">{t('intro')}</p>
      </header>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t('nowShowing')}</h2>
        <p data-testid="look-now" className="text-base">
          {active ? <strong>{active.name}</strong> : <strong>{t('normalLook')}</strong>}{' '}
          <span className="text-sm text-muted">
            · {choice === 'auto' ? t('modeAuto') : choice === 'default' ? t('modeDefault') : t('modeManual')}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {choice !== 'auto' ? (
            <ActionForm action={lookChoiceAction}>
              <input type="hidden" name="choice" value="auto" />
              <SubmitButton tone="secondary">{t('followDates')}</SubmitButton>
            </ActionForm>
          ) : null}
          {choice !== 'default' ? (
            <ActionForm action={lookChoiceAction}>
              <input type="hidden" name="choice" value="default" />
              <SubmitButton tone="secondary">{t('useNormal')}</SubmitButton>
            </ActionForm>
          ) : null}
        </div>
      </Card>

      <Card className="space-y-3" data-testid="season-card">
        <h2 className="text-lg font-semibold">{t('seasonHeading')}</h2>
        <p className="text-sm text-muted">{t('seasonIntro')}</p>
        <p className="text-base">{t('seasonNow', { name: t(`season.${activeSeason(settings.season.choice, now)?.key ?? 'classic'}`) })}</p>
        <ul className="space-y-2">
          {SEASON_CHOICES.map((c) => (
            <li key={c} className="flex flex-wrap items-center gap-2">
              <span className={`min-w-36 ${settings.season.choice === c ? 'font-semibold' : ''}`}>
                {settings.season.choice === c ? '✓ ' : ''}
                {t(`season.${c}`)}
              </span>
              {settings.season.choice !== c ? (
                <ActionForm action={seasonChoiceAction}>
                  <input type="hidden" name="choice" value={c} />
                  <SubmitButton tone="secondary">{t('seasonUse')}</SubmitButton>
                </ActionForm>
              ) : null}
              <a href={`/admin/looks/season-preview?season=${c}`} target="_blank" rel="noopener" className="rounded-md border border-line px-3 py-2 text-sm">
                {t('seasonPreview')}
              </a>
            </li>
          ))}
        </ul>
      </Card>

      {looks.length === 0 ? <p className="text-muted">{t('none')}</p> : null}
      <ul className="space-y-3">
        {looks.map((look) => {
          const state = lookState(look, active, now);
          return (
            <li key={look.id}>
              <Card className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/admin/looks/${look.id}`} className="font-medium underline">
                    {look.name}
                  </Link>
                  <Badge status={TONE[state]}>{t(`state.${state}`)}</Badge>
                </div>
                <p className="text-sm text-muted">
                  {look.startsAt || look.endsAt
                    ? t('dates', { from: look.startsAt ? date(look.startsAt) : '…', to: look.endsAt ? date(look.endsAt) : '…' })
                    : t('noDates')}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {choice !== look.id ? (
                    <ActionForm action={lookChoiceAction}>
                      <input type="hidden" name="choice" value={look.id} />
                      <SubmitButton>{t('useNow')}</SubmitButton>
                    </ActionForm>
                  ) : null}
                  <a href={`/admin/looks/${look.id}/preview`} target="_blank" rel="noopener" className="rounded-md border border-line px-3 py-2 text-sm">
                    {t('preview')}
                  </a>
                  <Link href={`/admin/looks/${look.id}`} className="rounded-md border border-line px-3 py-2 text-sm">
                    {t('edit')}
                  </Link>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">{t('add')}</h2>
        <LookForm action={createLookAction} values={{ name: '', startsOn: '', endsOn: '', design: {}, urls: {} }} submit={t('add')} />
      </Card>
    </div>
  );
}
