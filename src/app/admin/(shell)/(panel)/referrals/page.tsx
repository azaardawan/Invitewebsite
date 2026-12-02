import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { can } from '@/server/rbac/authz';
import { getSettings } from '@/server/settings/service';
import { referralOverview } from '@/server/referrals/referrals';
import { maskPhone } from '@/server/orders/admin';
import { formatIqd } from '@/lib/currency';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { Badge, Card } from '@/components/admin/bits';
import { referralCodeAction, referralSettingsAction } from '@/app/admin/_actions/referrals';

const input = 'w-24 rounded-md border border-line bg-surface px-3 py-2';

/**
 * Referrals and rewards (owner, 2026-12-02): the settings, totals, every customer's code with the orders it brought,
 * and the rewards customers used. Phones are masked unless the admin may see customers.
 */
export default async function ReferralsPage() {
  const { authz } = await requireAdmin({ permission: 'orders.view' });
  const t = await getTranslations('admin.referrals');
  const locale = await getLocale();
  const intl = locale === 'ar' ? 'ar-IQ' : 'en-GB';
  const [{ referrals: settings }, data] = await Promise.all([getSettings(db()), referralOverview(db())]);
  const canManage = can(authz, 'coupons.manage');
  const showPhone = can(authz, 'customers.view');
  const phone = (p: string) => (showPhone ? p : maskPhone(p));
  const date = (d: Date) => new Intl.DateTimeFormat(intl, { dateStyle: 'medium', timeZone: 'Asia/Baghdad' }).format(d);

  const earned = data.referrals.filter((r) => r.status === 'EARNED');
  const totals = {
    codes: data.codes.length,
    referred: data.referrals.length,
    paid: earned.length + data.referrals.filter((r) => r.status === 'REVOKED').length,
    revenueIqd: earned.reduce((s, r) => s + r.amountIqd, 0),
    guestDiscountIqd: earned.reduce((s, r) => s + r.discountIqd, 0),
    unusedPercent: earned.filter((r) => !r.redeemedOrderId).reduce((s, r) => s + r.rewardPercent, 0),
    redeemedIqd: data.redemptions.filter((r) => r.status === 'USED').reduce((s, r) => s + r.discountIqd, 0),
  };
  const byCode = new Map<string, typeof data.referrals>();
  for (const r of data.referrals) byCode.set(r.codeId, [...(byCode.get(r.codeId) ?? []), r]);

  return (
    <div className="max-w-5xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">{t('heading')}</h1>
        <p className="text-sm text-muted">{t('intro')}</p>
      </header>

      <Card>
        <h2 className="mb-3 font-semibold">{t('settings')}</h2>
        {canManage ? (
          <ActionForm action={referralSettingsAction} className="flex flex-wrap items-end gap-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="enabled" defaultChecked={settings.enabled} className="size-4" />
              {t('enabled')}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{t('guestPercent')}</span>
              <input name="guestPercent" type="number" min={1} max={100} defaultValue={settings.guestPercent} className={input} dir="ltr" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{t('rewardPercent')}</span>
              <input name="rewardPercent" type="number" min={1} max={100} defaultValue={settings.rewardPercent} className={input} dir="ltr" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">{t('maxPercent')}</span>
              <input name="maxPercent" type="number" min={1} max={100} defaultValue={settings.maxPercent} className={input} dir="ltr" />
            </label>
            <SubmitButton>{t('save')}</SubmitButton>
            <p className="w-full text-xs text-muted">{t('settingsHint')}</p>
          </ActionForm>
        ) : (
          <p className="text-sm">{t('settingsSummary', { on: settings.enabled ? 'yes' : 'no', guest: settings.guestPercent, reward: settings.rewardPercent, max: settings.maxPercent })}</p>
        )}
      </Card>

      <div className="grid gap-3 sm:grid-cols-4" data-referral-totals="">
        {(
          [
            ['codes', String(totals.codes)],
            ['referred', String(totals.referred)],
            ['paid', String(totals.paid)],
            ['revenue', formatIqd(totals.revenueIqd, intl)],
            ['guestDiscount', formatIqd(totals.guestDiscountIqd, intl)],
            ['unused', `${totals.unusedPercent}%`],
            ['redeemed', formatIqd(totals.redeemedIqd, intl)],
          ] as const
        ).map(([key, value]) => (
          <Card key={key} className="space-y-1">
            <p className="text-xs text-muted">{t(`totals.${key}`)}</p>
            <p className="text-lg font-semibold" dir="ltr">
              {value}
            </p>
          </Card>
        ))}
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold">{t('codes')}</h2>
        {data.codes.length === 0 ? <p className="text-sm text-muted">{t('empty')}</p> : null}
        {data.codes.map((c) => {
          const refs = byCode.get(c.id) ?? [];
          return (
            <div key={c.id} className="space-y-2 border-t border-line pt-3 first-of-type:border-0 first-of-type:pt-0" data-referral-code={c.code}>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="space-x-2 rtl:space-x-reverse">
                  <span className="font-mono text-base font-semibold" dir="ltr">
                    {c.code}
                  </span>
                  <Badge status={c.stoppedAt ? 'ARCHIVED' : 'ACTIVE'}>{c.stoppedAt ? t('stopped') : t('live')}</Badge>
                  <span className="text-muted" dir="ltr">
                    {phone(c.phone)}
                  </span>
                  <span className="text-muted">{t('fromOrder', { order: c.orderNumber, date: date(c.createdAt) })}</span>
                </p>
                {canManage ? (
                  <ActionForm action={referralCodeAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="stop" value={c.stoppedAt ? '0' : '1'} />
                    <SubmitButton tone={c.stoppedAt ? undefined : 'danger'}>{c.stoppedAt ? t('restart') : t('stop')}</SubmitButton>
                  </ActionForm>
                ) : null}
              </div>
              {refs.length ? (
                <table className="w-full text-sm">
                  <thead className="text-xs text-muted">
                    <tr>
                      <th className="py-1 text-start font-normal">{t('col.order')}</th>
                      <th className="py-1 text-start font-normal">{t('col.guest')}</th>
                      <th className="py-1 text-start font-normal">{t('col.paid')}</th>
                      <th className="py-1 text-start font-normal">{t('col.reward')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {refs.map((r) => (
                      <tr key={r.id} className="border-t border-line" data-referral-status={r.status}>
                        <td className="py-1.5" dir="ltr">
                          {r.orderNumber}
                        </td>
                        <td className="py-1.5" dir="ltr">
                          {phone(r.referredPhone)}
                        </td>
                        <td className="py-1.5">
                          {formatIqd(r.amountIqd, intl)} <span className="text-muted">(−{formatIqd(r.discountIqd, intl)})</span>
                        </td>
                        <td className="py-1.5">
                          {t(`status.${r.status === 'EARNED' && r.redeemedOrderId ? 'USED' : r.status}`, { percent: r.rewardPercent })}
                          {r.reason ? <span className="text-muted"> · {t(`reasons.${r.reason}` as 'reasons.refunded')}</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-muted">{t('noReferrals')}</p>
              )}
            </div>
          );
        })}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold">{t('redemptions')}</h2>
        {data.redemptions.length === 0 ? <p className="text-sm text-muted">{t('noRedemptions')}</p> : null}
        {data.redemptions.map((r) => (
          <p key={r.id} className="flex flex-wrap gap-x-3 border-t border-line pt-2 text-sm first-of-type:border-0" data-redemption-status={r.status}>
            <span dir="ltr">{r.orderNumber}</span>
            <span dir="ltr">{phone(r.phone)}</span>
            <span>{t('redemption', { percent: r.percent, count: r.referralCount, amount: formatIqd(r.discountIqd, intl) })}</span>
            <Badge status={r.status === 'USED' ? 'ACTIVE' : r.status === 'PENDING' ? 'READY_FOR_REVIEW' : 'ARCHIVED'}>{t(`redemptionStatus.${r.status}`)}</Badge>
            <span className="text-muted">{date(r.createdAt)}</span>
          </p>
        ))}
      </Card>
    </div>
  );
}
