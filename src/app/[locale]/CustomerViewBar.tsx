import { getLocale, getTranslations } from 'next-intl/server';
import { customerView } from '@/server/storefront/customer-view';
import { leaveCustomerViewAction } from './_actions/order';
import { localized } from '@/lib/localized';

/**
 * The strip at the top of the customer pages while the owner is in customer view (Admin → the design → Go to customer
 * view): which design, that only they see it, back to Admin, or leave. Only on pages that are drawn per request.
 */
export async function CustomerViewBar({ locale: given }: { locale?: string } = {}) {
  const cv = await customerView();
  if (!cv) return null;
  const locale = given ?? (await getLocale());
  const t = await getTranslations({ locale, namespace: 'store.customerView' });
  return (
    <div data-customer-view="" className="sticky top-0 z-40 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-[#3b2a22] px-4 py-2 text-center text-sm text-white">
      <span>{t('note', { name: localized(cv.themeName as { ar: string; en: string }, locale) })}</span>
      <a href={`/admin/themes/${cv.themeId}`} className="underline underline-offset-2">
        {t('admin')}
      </a>
      <form action={leaveCustomerViewAction}>
        <button type="submit" className="rounded border border-white/60 px-2 py-0.5 hover:bg-white/10">
          {t('leave')}
        </button>
      </form>
    </div>
  );
}
