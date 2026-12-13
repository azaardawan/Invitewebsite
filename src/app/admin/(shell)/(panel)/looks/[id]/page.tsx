import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { getSettings } from '@/server/settings/service';
import { getLook, listLooks, lookAssetUrls } from '@/server/looks/looks';
import { activeLook, baghdadDate, lookState, type LookDesignInput } from '@/lib/site-looks';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { Badge, Card } from '@/components/admin/bits';
import { LookForm } from '@/components/admin/LookForm';
import { deleteLookAction, lookChoiceAction, updateLookAction } from '@/app/admin/_actions/looks';

const TONE = { live: 'ACTIVE', scheduled: 'READY_FOR_REVIEW', ended: 'ARCHIVED', manual: 'DEVELOPMENT' } as const;

/** One website look: change it, preview it, switch it on now, or delete it. */
export default async function LookPage(props: PageProps<'/admin/looks/[id]'>) {
  await requireAdmin({ permission: 'settings.manage' });
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const look = await getLook(db(), id);
  if (!look) notFound();
  const t = await getTranslations('admin.looks');
  const [looks, settings, urls] = await Promise.all([listLooks(db()), getSettings(db()), lookAssetUrls(db(), look.design)]);
  const choice = settings.looks.choice;
  const state = lookState(look, activeLook(looks, choice, new Date()), new Date());

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <Link href="/admin/looks" className="text-sm text-accent">
          ← {t('heading')}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{look.name}</h1>
          <Badge status={TONE[state]}>{t(`state.${state}`)}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {choice !== look.id ? (
            <ActionForm action={lookChoiceAction}>
              <input type="hidden" name="choice" value={look.id} />
              <SubmitButton>{t('useNow')}</SubmitButton>
            </ActionForm>
          ) : (
            <ActionForm action={lookChoiceAction}>
              <input type="hidden" name="choice" value="auto" />
              <SubmitButton tone="secondary">{t('followDates')}</SubmitButton>
            </ActionForm>
          )}
          <a href={`/admin/looks/${look.id}/preview`} target="_blank" rel="noopener" className="rounded-md border border-line px-3 py-2 text-sm" data-testid="look-preview">
            {t('preview')}
          </a>
        </div>
        <p className="text-xs text-muted">{t('previewHint')}</p>
      </header>

      <Card>
        <LookForm
          action={updateLookAction}
          values={{
            id: look.id,
            name: look.name,
            startsOn: look.startsAt ? baghdadDate(look.startsAt) : '',
            endsOn: look.endsAt ? baghdadDate(look.endsAt) : '',
            design: look.design as LookDesignInput,
            urls,
          }}
          submit={t('save')}
        />
      </Card>

      <Card className="space-y-2">
        <h2 className="text-lg font-semibold">{t('delete')}</h2>
        <p className="text-sm text-muted">{t('deleteHint')}</p>
        <ActionForm action={deleteLookAction} confirmMessage={t('deleteConfirm')}>
          <input type="hidden" name="id" value={look.id} />
          <SubmitButton tone="danger">{t('delete')}</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}
