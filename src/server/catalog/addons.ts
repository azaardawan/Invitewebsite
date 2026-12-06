import 'server-only';
import { and, eq } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { packageFields, packages, sections, themeVersions, themes } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { ADDONS_KEY, ADDON_KINDS, ADDON_PACKAGES, addonKindOf, type AddonKind } from '@/catalog/addons';
import { auditActor, type Actor } from './common';

/**
 * Keeps the Add ons design on sale (src/catalog/addons.ts): its section and the design active and its two free
 * packages there (run by the seed after the theme sync). Never touches what the owner can't see; returns what it did.
 */
export async function ensureAddons(db: DbOrTx, actor: Actor): Promise<string[]> {
  const done: string[] = [];
  const [section] = await db.select().from(sections).where(eq(sections.key, ADDONS_KEY));
  const [theme] = await db.select().from(themes).where(eq(themes.key, ADDONS_KEY));
  if (!section || !theme?.currentVersionId) return done;
  if (section.status !== 'ACTIVE') {
    await db.update(sections).set({ status: 'ACTIVE' }).where(eq(sections.id, section.id));
    done.push('section on');
  }
  if (theme.status !== 'ACTIVE') {
    await db.transaction(async (tx) => {
      await tx.update(themeVersions).set({ frozenAt: new Date() }).where(and(eq(themeVersions.id, theme.currentVersionId!)));
      await tx.update(themes).set({ status: 'ACTIVE', archivedAt: null }).where(eq(themes.id, theme.id));
      await recordAudit(tx, { ...auditActor(actor), action: 'theme.status_changed', objectType: 'theme', objectId: theme.id, before: { status: theme.status }, after: { status: 'ACTIVE' }, reason: 'Add ons (platform)' });
    });
    done.push('design on sale');
  }
  const have = new Set((await addonPackages(db, theme.id)).map((p) => p.kind));
  for (const [i, kind] of ADDON_KINDS.entries()) {
    if (have.has(kind)) continue;
    const spec = ADDON_PACKAGES[kind];
    await db.transaction(async (tx) => {
      const [row] = await tx.insert(packages).values({ themeId: theme.id, name: spec.name, priceIqd: 0, lifetime: '365', sortOrder: i }).returning();
      await tx.insert(packageFields).values(spec.fields.map((fieldKey) => ({ packageId: row!.id, fieldKey })));
      await recordAudit(tx, { ...auditActor(actor), action: 'package.created', objectType: 'package', objectId: row!.id, after: { themeId: theme.id, addon: kind } });
    });
    done.push(`${kind} package`);
  }
  return done;
}

/** The Add ons design's packages, each with the add-on it sells. */
export async function addonPackages(db: DbOrTx, themeId?: string) {
  const id = themeId ?? (await db.select({ id: themes.id }).from(themes).where(eq(themes.key, ADDONS_KEY)))[0]?.id;
  if (!id) return [];
  const rows = await db
    .select({ id: packages.id, status: packages.status, fieldKey: packageFields.fieldKey })
    .from(packages)
    .innerJoin(packageFields, eq(packageFields.packageId, packages.id))
    .where(eq(packages.themeId, id));
  const byId = new Map<string, { id: string; status: string; fields: string[] }>();
  for (const r of rows) {
    const p = byId.get(r.id) ?? { id: r.id, status: r.status, fields: [] };
    p.fields.push(r.fieldKey);
    byId.set(r.id, p);
  }
  return [...byId.values()].filter((p) => p.status === 'ACTIVE').map((p) => ({ id: p.id, kind: addonKindOf(p.fields) as AddonKind, themeId: id }));
}
