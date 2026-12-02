'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { RewardsView } from '@/app/[locale]/_actions/rewards';
import { RewardsCheck } from './RewardsCheck';

const inputCls =
  'w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-base text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15';

/** The phone, its check, then the customer's code (to share) and their rewards. */
export function MyRewards() {
  const t = useTranslations('rewards');
  const locale = useLocale();
  const [phone, setPhone] = useState('');
  const [rewards, setRewards] = useState<RewardsView | null>(null);
  const intl = locale === 'en' ? 'en-GB' : 'ar-IQ';

  if (!rewards) {
    return (
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-heading">{t('phone')}</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="07XX XXX XXXX" className={inputCls} />
        </label>
        <p className="text-sm text-muted">{t('help')}</p>
        <RewardsCheck phone={() => phone} onVerified={(_proof, r) => setRewards(r)} />
      </div>
    );
  }

  const link = rewards.code ? `${window.location.origin}/ref/${rewards.code}${locale === 'ar' ? '' : `?lang=${locale}`}` : null;
  return (
    <div className="flex flex-col gap-6" data-my-rewards="">
      <section className="rounded-3xl border border-line bg-surface p-6 text-center">
        <p className="text-sm text-muted">{t('available')}</p>
        <p className="mt-1 text-4xl font-semibold text-heading" data-available={rewards.availablePercent}>
          {rewards.availablePercent}%
        </p>
        <p className="mt-2 text-sm text-muted">{rewards.availablePercent > 0 ? t('availableHelp') : t('noneYet')}</p>
      </section>
      {rewards.code ? (
        <section className="flex flex-col gap-2 rounded-3xl border border-line bg-surface p-6 text-center">
          <p className="text-sm text-muted">{t('yourCode')}</p>
          <p className="font-mono text-2xl font-semibold tracking-widest text-heading" dir="ltr">
            {rewards.code}
          </p>
          <p className="text-sm text-muted">{t('codeHelp', { reward: rewards.rewardPercent, max: rewards.maxPercent })}</p>
          {link ? (
            <button type="button" className="mx-auto mt-2 rounded-full border border-accent px-5 py-2 text-sm font-semibold text-accent" onClick={() => void navigator.clipboard?.writeText(link)}>
              {t('copyLink')}
            </button>
          ) : null}
        </section>
      ) : (
        <p className="text-center text-sm text-muted">{t('noCode')}</p>
      )}
      {rewards.history.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-heading">{t('historyTitle')}</h2>
          <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
            {rewards.history.map((h, i) => (
              <li key={i} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>{new Intl.DateTimeFormat(intl, { dateStyle: 'medium', timeZone: 'Asia/Baghdad' }).format(new Date(h.at))}</span>
                <span className="text-muted">{t(`status.${h.used && h.status === 'EARNED' ? 'USED' : h.status}` as 'status.EARNED', { percent: h.rewardPercent })}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
