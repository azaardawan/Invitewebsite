import { themeTextLimit } from '@/catalog/text-limits';
import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { fieldDefinitions, sections, themeFields, themeVersions, themes } from '@/server/db/schema';
import { mayStayEmpty } from '@/catalog/fields';
import { packagesWithShape } from '@/server/catalog/themes';
import { fieldIsOptional, type ThemeManifest } from '@/theme-sdk/manifest';
import type { FieldDef } from './validation';

export class OrderError extends Error {
  constructor(
    public readonly code:
      | 'notAvailable'
      | 'invalidFields'
      | 'previewExpired'
      | 'notFound'
      | 'locked'
      | 'alreadyOrdered'
      | 'termsRequired'
      | 'invalidCustomer'
      | 'packageChanged'
      | 'rateLimited'
      | 'refunded'
      | 'invalidCoupon'
      | 'couponNotForTheme'
      | 'photosMissing'
      | 'textsMissing'
      // Referrals and rewards (src/server/referrals/referrals.ts).
      | 'oneDiscountOnly'
      | 'selfReferral'
      | 'referralFirstOrderOnly'
      | 'rewardsNotVerified'
      | 'noRewards',
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(code);
  }
}

/** A draft's preview link stays valid this long after the last edit (decision J). */
export const PREVIEW_TTL_MS = 24 * 3600_000;


/**
 * A theme + package that can be bought right now, with everything needed to validate an order. `test`: the owner's test
 * order (src/server/orders/test-orders.ts), for a design not on sale yet (not archived) and any of its packages.
 */
export async function loadPurchasable(db: DbOrTx, themeKey: string, packageId: string, opts: { test?: boolean } = {}) {
  const [row] = await db
    .select({ theme: themes, version: themeVersions, section: sections })
    .from(themes)
    .innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId))
    .leftJoin(sections, eq(sections.id, themes.sectionId))
    .where(eq(themes.key, themeKey));
  if (!row || !row.version.inBuild || (!opts.test && (row.theme.status !== 'ACTIVE' || row.section?.status !== 'ACTIVE')) || row.theme.status === 'ARCHIVED') {
    throw new OrderError('notAvailable');
  }
  const pkg = (await packagesWithShape(db, row.theme.id)).find((p) => p.id === packageId && (p.status === 'ACTIVE' || opts.test));
  if (!pkg) throw new OrderError('notAvailable');
  return { ...row, pkg, defs: await fieldDefs(db, pkg.fieldKeys, row.version.id) };
}

/** The fields' definitions for validation; with a design version, the fields that design lets the customer leave empty. */
export async function fieldDefs(db: DbOrTx, keys: readonly string[], themeVersionId?: string): Promise<Map<string, FieldDef>> {
  if (!keys.length) return new Map();
  const rows = await db.select().from(fieldDefinitions).where(and(inArray(fieldDefinitions.key, [...keys])));
  const [version] = themeVersionId ? await db.select({ manifest: themeVersions.manifest, themeId: themeVersions.themeId }).from(themeVersions).where(eq(themeVersions.id, themeVersionId)) : [];
  const manifest = version?.manifest as ThemeManifest | null | undefined;
  // The owner's own choice per field for this design (Admin → the design → Fields).
  const chosen = version ? await db.select({ key: themeFields.fieldKey, required: themeFields.required }).from(themeFields).where(eq(themeFields.themeId, version.themeId)) : [];
  const required = new Map(chosen.map((c) => [c.key, c.required]));
  // A design may hold less than the Field Library allows before its layout breaks (src/catalog/text-limits.ts).
  return new Map(
    rows.map((r) => [
      r.key,
      { type: r.type, maxLength: themeTextLimit(manifest?.key, r.key, r.maxLength), optional: mayStayEmpty(r.key, fieldIsOptional(manifest, r.key), required.get(r.key)) },
    ]),
  );
}

export function sameSet(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((x) => b.includes(x));
}
