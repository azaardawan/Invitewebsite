import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';
import type { Locale } from '@/i18n/config';
import type { AddonKind } from '@/catalog/addons';
import { storefrontTheme } from '@/server/storefront/catalog';
import { orderFormExtras } from '@/server/storefront/order';
import { addonsOffer } from '@/server/storefront/addons';
import { baghdadToday } from '@/server/orders/validation';
import { OrderForm } from '@/components/storefront/order/OrderForm';
import { OrderSteps } from '@/components/storefront/order/OrderSteps';
import { startOrderAction } from '../_actions/order';

/** The fields' names on these forms (no occasion to name them after). */
const LABELS: Record<AddonKind, Record<string, 'qrName' | 'name1' | 'name2'>> = { qr: { person_1_name: 'qrName' }, card: { person_1_name: 'name1', person_2_name: 'name2' } };

/**
 * An order from Add ons (owner, 2026-12-06): the separate card on its own (their names, date, venue, the card, its
 * paragraph, and the guests' photo QR at the add-on price if they like) or the guests' photo QR alone (a name for it).
 * The same order steps as a design's, on the platform's Add ons design (src/catalog/addons.ts).
 */
export async function AddonOrder({ locale, kind }: { locale: Locale; kind: AddonKind }) {
  setRequestLocale(locale);
  const offer = (await addonsOffer())[kind];
  const th = await storefrontTheme('addons', { addons: true });
  const pkg = th?.packages.find((p) => p.id === offer?.packageId);
  if (!offer || !th || !pkg) notFound();
  const t = await getTranslations('store.addonOrder');
  const extras = await orderFormExtras(locale, th.id, pkg.featureKeys, {}, pkg.fieldKeys);
  const fields = th.fields
    .filter((f) => pkg.fieldKeys.includes(f.key))
    .map((f) => ({ key: f.key, type: f.type, maxLength: f.maxLength, label: LABELS[kind][f.key] ? t(LABELS[kind][f.key]!) : localized(f.label, locale), optional: f.optional }));

  return (
    <div className="mx-auto max-w-[640px] px-6 pt-10 lg:pt-16" data-addon-order={kind}>
      <OrderSteps current={0} />
      <h1 className="mt-8 font-display text-[36px] leading-[1.3] font-bold text-heading lg:text-[48px]">{t(`${kind}.title`)}</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{t(`${kind}.subtitle`)}</p>
      <div className="mt-8">
        <OrderForm
          action={startOrderAction}
          hidden={{ themeKey: th.key, packageId: pkg.id, siteLocale: locale }}
          fields={fields}
          invitationLocale={locale}
          minDate={baghdadToday()}
          submitLabel={t('continue')}
          extras={extras}
        />
      </div>
    </div>
  );
}
