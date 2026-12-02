'use client';

import { useActionState, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { RewardsCheck } from '@/components/storefront/rewards/RewardsCheck';
import type { RewardsView } from '@/app/[locale]/_actions/rewards';

type State = { error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> };

const inputCls =
  'w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-base text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15 aria-[invalid=true]:border-danger';

/** Contact details + terms, then the order is created (and payment follows, M6). */
export function CheckoutForm({
  action,
  token,
  idempotencyKey,
  paymentNote,
  termsSlug = 'terms',
  initialCode,
  rewardsOn = true,
}: {
  action: (prev: State, form: FormData) => Promise<State>;
  token: string;
  idempotencyKey: string;
  paymentNote: string;
  /** Newborn invitations link their own terms. */
  termsSlug?: 'terms' | 'terms-newborn';
  /** A friend's referral code the visitor came with (the link at the foot of an invitation). */
  initialCode?: string | null;
  /** Referrals and rewards are on (Settings). */
  rewardsOn?: boolean;
}) {
  const t = useTranslations('store');
  const locale = useLocale();
  // Opens in a new tab so the half-filled form isn't lost (Arabic has no locale prefix).
  const legalHref = (slug: 'terms' | 'terms-newborn' | 'refund') => `${locale === 'ar' ? '' : `/${locale}`}/legal/${slug}`;
  const [state, formAction, pending] = useActionState(action, {});
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};
  const field = (name: 'name' | 'phone' | 'email', props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`c-${name}`} className="text-[15px] font-medium text-heading">
        {t(name)}
      </label>
      <input
        id={`c-${name}`}
        name={name}
        required
        defaultValue={v[name] ?? ''}
        aria-invalid={fe[name] ? true : undefined}
        className={inputCls}
        {...props}
      />
      {fe[name] ? <p className="text-sm text-danger">{t(`fieldErrors.${fe[name]}` as 'fieldErrors.required')}</p> : null}
    </div>
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      {state.error ? (
        <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {t(state.error as 'errors.generic')}
        </p>
      ) : null}
      {field('name', { type: 'text', autoComplete: 'name', minLength: 2, maxLength: 80, dir: 'auto' })}
      {field('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', dir: 'ltr', placeholder: '07XX XXX XXXX' })}
      {field('email', { type: 'email', autoComplete: 'email', dir: 'ltr', maxLength: 254 })}
      <DiscountChoice
        initialCode={v.coupon ?? initialCode ?? ''}
        initialUse={v.discount === 'rewards' ? 'rewards' : 'code'}
        rewardsOn={rewardsOn}
        codeInvalid={state.error === 'errors.invalidCoupon' || state.error === 'errors.couponNotForTheme' || state.error === 'errors.selfReferral' || state.error === 'errors.referralFirstOrderOnly'}
      />
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input type="checkbox" name="terms" required className="mt-1 size-5 shrink-0 accent-[#6e1f33]" />
        <span>
          {t.rich('acceptTerms', {
            terms: (chunks) => (
              <a href={legalHref(termsSlug)} target="_blank" rel="noopener" className="font-medium text-accent underline">
                {chunks}
              </a>
            ),
            refund: (chunks) => (
              <a href={legalHref('refund')} target="_blank" rel="noopener" className="font-medium text-accent underline">
                {chunks}
              </a>
            ),
          })}
        </span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-[56px] items-center justify-center rounded-full bg-accent px-9 text-base font-semibold text-accent-ink shadow-[0_10px_22px_rgb(110_31_51/0.25)] transition hover:bg-accent-deep disabled:opacity-60"
      >
        {pending ? t('placing') : t('placeOrder')}
      </button>
      <p className="text-sm leading-relaxed text-muted">{paymentNote}</p>
    </form>
  );
}

/**
 * The order's one discount (owner, 2026-12-02): a code (a promotion, or a friend's referral code) or the customer's own
 * rewards, never both. The server checks the choice again and refuses two.
 */
function DiscountChoice({ initialCode, initialUse, rewardsOn, codeInvalid }: { initialCode: string; initialUse: 'code' | 'rewards'; rewardsOn: boolean; codeInvalid: boolean }) {
  const t = useTranslations('store');
  const tr = useTranslations('rewards');
  const [use, setUse] = useState<'code' | 'rewards'>(rewardsOn ? initialUse : 'code');
  const [verified, setVerified] = useState<{ proof: string; rewards: RewardsView } | null>(null);
  const radio = (value: 'code' | 'rewards', label: string) => (
    <label className="flex items-center gap-2 text-sm font-medium">
      <input type="radio" name="discount" value={value} checked={use === value} onChange={() => setUse(value)} className="size-4 accent-[#6e1f33]" />
      {label}
    </label>
  );
  return (
    <fieldset className="flex flex-col gap-3 rounded-2xl border border-line p-4" data-discount-choice="">
      <legend className="px-1 text-[15px] font-medium text-heading">{t('discountLabel')}</legend>
      {rewardsOn ? (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {radio('code', t('discountUseCode'))}
          {radio('rewards', t('discountUseRewards'))}
        </div>
      ) : null}
      {use === 'code' ? (
        <div className="flex flex-col gap-2">
          <label htmlFor="c-coupon" className="sr-only">
            {t('couponLabel')}
          </label>
          <input
            id="c-coupon"
            name="coupon"
            defaultValue={initialCode}
            autoComplete="off"
            autoCapitalize="characters"
            dir="ltr"
            maxLength={30}
            aria-invalid={codeInvalid ? true : undefined}
            aria-describedby="c-coupon-hint"
            placeholder={t('couponLabel')}
            className={inputCls}
          />
          <p id="c-coupon-hint" className="text-sm text-muted">
            {t('couponHint')}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">{tr('checkoutHint')}</p>
          {verified ? (
            <>
              <input type="hidden" name="useRewards" value="1" />
              <input type="hidden" name="rewardsProof" value={verified.proof} />
              <p role="status" className="rounded-xl bg-success/10 px-3.5 py-2.5 text-sm text-success" data-rewards-percent={verified.rewards.availablePercent}>
                {verified.rewards.availablePercent > 0 ? tr('checkoutApplied', { percent: verified.rewards.availablePercent }) : tr('noneYet')}
              </p>
            </>
          ) : (
            <RewardsCheck phone={() => (document.getElementById('c-phone') as HTMLInputElement | null)?.value ?? ''} onVerified={(proof, rewards) => setVerified({ proof, rewards })} />
          )}
        </div>
      )}
    </fieldset>
  );
}
