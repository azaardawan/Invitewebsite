'use client';

import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { finishRewardsCheck, startRewardsCheck, type RewardsView } from '@/app/[locale]/_actions/rewards';

const inputCls =
  'w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-base text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15';
const buttonCls = 'inline-flex h-12 items-center justify-center rounded-full border border-accent px-6 text-sm font-semibold text-accent transition hover:bg-accent/5 disabled:opacity-60';

/**
 * Checks the customer's phone for their rewards (owner, 2026-12-02), no account needed: a 6-digit code on WhatsApp,
 * or, when that isn't possible, the invitation number of one of their paid orders. `phone` is read when they start.
 */
export function RewardsCheck({ phone, onVerified }: { phone: () => string; onVerified: (proof: string, rewards: RewardsView, phone: string) => void }) {
  const t = useTranslations('rewards');
  const locale = useLocale();
  const [step, setStep] = useState<'start' | 'whatsapp' | 'invitationNumber'>('start');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [checked, setChecked] = useState('');

  const begin = () =>
    start(async () => {
      setError(null);
      const p = phone();
      const r = await startRewardsCheck(p, locale);
      if ('error' in r) return setError(t(`errors.${r.error}`));
      setChecked(p);
      setStep(r.method);
    });
  const finish = () =>
    start(async () => {
      setError(null);
      const r = await finishRewardsCheck(checked, answer);
      if ('error' in r) return setError(t(`errors.${r.error}`));
      onVerified(r.proof, r.rewards, checked);
    });

  return (
    <div className="flex flex-col gap-3" data-rewards-check="">
      {step === 'start' ? (
        <button type="button" className={buttonCls} onClick={begin} disabled={pending}>
          {pending ? t('checking') : t('check')}
        </button>
      ) : (
        <>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-muted">{step === 'whatsapp' ? t('codeSent') : t('askNumber')}</span>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={20}
              placeholder={step === 'whatsapp' ? '123456' : '482 199 3015'}
              className={`${inputCls} text-center tracking-widest`}
              data-rewards-answer=""
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonCls} onClick={finish} disabled={pending || !answer.trim()}>
              {pending ? t('checking') : t('confirm')}
            </button>
            {step === 'whatsapp' ? (
              <button type="button" className="text-sm text-muted underline" onClick={() => setStep('invitationNumber')}>
                {t('useNumberInstead')}
              </button>
            ) : null}
          </div>
        </>
      )}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
