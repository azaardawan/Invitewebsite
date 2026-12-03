import { getLocale, getTranslations } from 'next-intl/server';
import { db } from '@/server/db/client';
import { biggestPackage, testOrdersOf } from '@/server/orders/test-orders';
import { Card } from '@/components/admin/bits';
import { TestOrders, type TestOrderCell } from '@/components/admin/TestOrders';
import { makeTestOrderAction } from '@/app/admin/_actions/test-orders';
import { TEST_LEVELS } from '@/catalog/test-orders';
import { locales } from '@/i18n/config';

/**
 * Admin → the design → Test orders (owner, 2026-12-03): the design at its smallest, as usually filled and at its
 * fullest, in each language, as real paid orders (src/server/orders/test-orders.ts) the owner opens like a customer.
 */
export async function TestOrdersSection({ themeId, version }: { themeId: string; version: number }) {
  const t = await getTranslations('admin.catalog.testOrders');
  const adminLocale = await getLocale();
  const pkg = await biggestPackage(db(), themeId);
  const made = await testOrdersOf(db(), themeId);
  const cells: TestOrderCell[] = [];
  for (const level of TEST_LEVELS)
    for (const locale of locales) {
      const m = made.get(`${level}:${locale}`);
      cells.push({
        level,
        locale,
        made: m ? { at: m.createdAt.toISOString(), version: m.version, invitation: m.path, receipt: `/r/${m.receiptToken}`, admin: `/admin/invitations/${m.invitationId}` } : null,
      });
    }
  const labels = Object.fromEntries(
    ['level_small', 'level_medium', 'level_max', 'levelHint_small', 'levelHint_medium', 'levelHint_max', 'lang_ar', 'lang_en', 'lang_ckb', 'lang_bdn', 'make', 'makeAgain', 'making', 'notMade', 'invitation', 'receipt', 'guests', 'old', 'failed', 'failed_noPackage', 'failed_notInBuild', 'levelLabel', 'langLabel'].map((k) => [k, t(k)]),
  );
  return (
    <Card className="space-y-3" data-test-orders="">
      <div>
        <h2 className="text-lg font-semibold">{t('title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('intro')}</p>
        <p className="mt-1 text-sm text-muted">{pkg ? t('package', { name: (adminLocale === 'en' ? pkg.name.en : pkg.name.ar) || pkg.name.ar }) : t('noPackage')}</p>
      </div>
      <TestOrders themeId={themeId} version={version} cells={cells} labels={labels} make={makeTestOrderAction} disabled={!pkg} />
    </Card>
  );
}
