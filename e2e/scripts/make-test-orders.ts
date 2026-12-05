/**
 * E2E/dev fixture for the owner's test orders (src/server/orders/test-orders.ts): gives each design (THEMES, default
 * all) a complete package when it has none (every field and feature of its manifest, plus the platform's add-ons), then
 * makes its test orders at LEVELS (default small,medium,max) in LANGS (default ar). Prints one JSON line per order
 * ({ theme, themeId } first, then { theme, level, locale, receiptToken, path, invitationId } or { theme, level, locale, error }).
 * VERSION: with one design in THEMES, make that version its current one first (another test may have left an older one,
 * e.g. e2e/embroidered-garden.spec.ts sets its files-only v2).
 */
import { and, eq } from 'drizzle-orm';
import { closeDb, db } from '../../src/server/db/client';
import { adminUsers, themeVersions, themes } from '../../src/server/db/schema';
import { createPackage } from '../../src/server/catalog/packages';
import { packagesWithShape, setCurrentVersion } from '../../src/server/catalog/themes';
import { makeTestOrder } from '../../src/server/orders/test-orders';
import type { ThemeManifest } from '../../src/theme-sdk/manifest';
import { isTestLevel } from '../../src/catalog/test-orders';
import { isLocale } from '../../src/i18n/config';

const env = process.env;
try {
  const [admin] =
    (await db().select().from(adminUsers).limit(1)).length > 0
      ? await db().select().from(adminUsers).limit(1)
      : await db().insert(adminUsers).values({ email: 'owner@bahja.test', name: 'Owner', passwordHash: 'x', mustChangePassword: false }).returning();
  const actor = { adminId: null, ipHash: null };
  const wanted = env.THEMES?.split(',').filter(Boolean);
  const rows = await db().select({ theme: themes, version: themeVersions }).from(themes).innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId));
  for (const { theme, version } of rows) {
    if (wanted && !wanted.includes(theme.key)) continue;
    let current = version;
    if (env.VERSION) {
      const [v] = await db().select().from(themeVersions).where(and(eq(themeVersions.themeId, theme.id), eq(themeVersions.version, Number(env.VERSION))));
      if (!v) throw new Error(`${theme.key}@${env.VERSION} not registered`);
      if (v.id !== theme.currentVersionId) await setCurrentVersion(db(), theme.id, v.id, actor);
      current = v;
    }
    if (!current.inBuild) continue;
    const m = current.manifest as ThemeManifest;
    if (!(await packagesWithShape(db(), theme.id)).length) {
      const features = new Set<string>(m.features);
      features.add('self_edit');
      if (features.has('music')) features.add('custom_music');
      if (m.sections.includes('newborn')) ['story', 'sticker', 'bottle_label'].forEach((f) => features.add(f));
      if (features.has('photos')) ['collage_polaroids', 'collage_story', 'collage_wall'].forEach((f) => features.add(f));
      await createPackage(db(), theme.id, { name: { ar: 'الكاملة', en: 'Complete' }, priceIqd: 90000, fieldKeys: [...m.fields], featureKeys: [...features] as never }, actor).catch(async (e) => {
        console.error(`package ${theme.key}: ${e.message}`);
        // Without the platform's add-ons.
        await createPackage(db(), theme.id, { name: { ar: 'الكاملة', en: 'Complete' }, priceIqd: 90000, fieldKeys: [...m.fields], featureKeys: [...m.features] }, actor);
      });
    }
    console.log(JSON.stringify({ theme: theme.key, themeId: theme.id }));
    for (const level of (env.LEVELS ?? 'small,medium,max').split(',').filter(isTestLevel)) {
      for (const locale of (env.LANGS ?? 'ar').split(',').filter(isLocale)) {
        const t0 = Date.now();
        try {
          const r = await makeTestOrder(db(), { themeId: theme.id, level, locale }, { adminId: admin!.id, ipHash: null });
          console.log(JSON.stringify({ theme: theme.key, level, locale, ms: Date.now() - t0, receiptToken: r.receiptToken, path: r.path, invitationId: r.invitationId }));
        } catch (e) {
          const err = e as Error & { fieldErrors?: unknown; code?: string };
          console.log(JSON.stringify({ theme: theme.key, level, locale, error: err.code ?? err.message, fields: err.fieldErrors, stack: err.code ? undefined : err.stack?.split('\n').slice(0, 4).join(' | ') }));
        }
      }
    }
  }
} finally {
  await closeDb();
}
