import 'server-only';
import { randomBytes } from 'node:crypto';
import { asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import type { DbOrTx } from '@/server/db/client';
import { assets, siteLooks, websiteSettings, type LookDesign } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, CatalogError, type Actor } from '@/server/catalog/common';
import { settingsData, lookSettings, type LookSettings } from '@/server/settings/schema';
import { getSettings } from '@/server/settings/service';
import { publicMediaUrl } from '@/server/storage';
import { activeLook, baghdadDay, lookDesign, onlyChangedColors, type LookDesignInput } from '@/lib/site-looks';

/**
 * Website looks (owner, 2026-12-12): the owner saves seasonal looks (colours, fonts, their own pictures and fonts, a
 * moving effect) and switches one on now or gives it dates. Only the customer pages wear it (SiteLook in the storefront
 * and receipt layouts). Every change is audited; the preview key is a secret and never audited.
 */
export type SiteLook = typeof siteLooks.$inferSelect;

const day = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'date');

export const lookInput = z
  .object({
    name: z.string().trim().min(1).max(80),
    /** YYYY-MM-DD (Baghdad days), or empty. */
    startsOn: day,
    endsOn: day,
    design: lookDesign,
  })
  .refine((v) => !v.startsOn || !v.endsOn || v.startsOn <= v.endsOn, { path: ['endsOn'], message: 'endsBeforeStart' });
export type LookInput = z.input<typeof lookInput>;

function parse(input: LookInput) {
  const r = lookInput.safeParse(input);
  if (!r.success) throw new CatalogError('invalidLook', r.error.issues.map((i) => i.path.join('.') || i.message));
  const { name, startsOn, endsOn, design } = r.data;
  const clean: LookDesignInput = { ...design, colors: onlyChangedColors(design.colors ?? {}) };
  return {
    name,
    design: clean as LookDesign,
    startsAt: startsOn ? baghdadDay(startsOn) : null,
    endsAt: endsOn ? baghdadDay(endsOn, true) : null,
  };
}

function snapshot(l: Pick<SiteLook, 'name' | 'design' | 'startsAt' | 'endsAt'>) {
  return { name: l.name, design: l.design, startsAt: l.startsAt?.toISOString() ?? null, endsAt: l.endsAt?.toISOString() ?? null };
}

/** Every asset a look uses must exist, and be a picture (or a font for the fonts). */
async function checkAssets(db: DbOrTx, design: LookDesign) {
  const pictures = [design.art?.logo, design.art?.header, design.art?.hero, design.art?.heroPhone, design.art?.background, design.effect?.picture];
  const fonts = [design.fonts?.heading, design.fonts?.body].map((f) => (f && 'asset' in f ? f.asset : undefined));
  const want = [...pictures.map((id) => ({ id, kind: 'IMAGE' })), ...fonts.map((id) => ({ id, kind: 'FONT' }))].filter((w): w is { id: string; kind: string } => !!w.id);
  if (!want.length) return;
  const rows = await db.select({ id: assets.id, kind: assets.kind }).from(assets).where(inArray(assets.id, [...new Set(want.map((w) => w.id))]));
  for (const w of want) if (!rows.some((r) => r.id === w.id && r.kind === w.kind)) throw new CatalogError('invalidLook', [w.kind === 'FONT' ? 'font' : 'picture']);
}

export async function listLooks(db: DbOrTx) {
  return db.select().from(siteLooks).orderBy(asc(siteLooks.createdAt));
}

export async function getLook(db: DbOrTx, id: string) {
  const [l] = await db.select().from(siteLooks).where(eq(siteLooks.id, id));
  return l ?? null;
}

export async function createLook(db: DbOrTx, input: LookInput, actor: Actor) {
  const data = parse(input);
  return db.transaction(async (tx) => {
    await checkAssets(tx, data.design);
    const [row] = await tx
      .insert(siteLooks)
      .values({ ...data, previewKey: randomBytes(16).toString('hex') })
      .returning();
    await recordAudit(tx, { ...auditActor(actor), action: 'site_look.created', objectType: 'site_look', objectId: row!.id, after: snapshot(row!) });
    return row!;
  });
}

export async function updateLook(db: DbOrTx, id: string, input: LookInput, actor: Actor) {
  const data = parse(input);
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(siteLooks).where(eq(siteLooks.id, id)).for('update');
    if (!before) throw new CatalogError('notFound');
    await checkAssets(tx, data.design);
    const [row] = await tx.update(siteLooks).set(data).where(eq(siteLooks.id, id)).returning();
    await recordAudit(tx, { ...auditActor(actor), action: 'site_look.updated', objectType: 'site_look', objectId: id, before: snapshot(before), after: snapshot(row!) });
    return row!;
  });
}

/** Deletes a look; if it was switched on now, the site goes back to choosing by dates. */
export async function deleteLook(db: DbOrTx, id: string, actor: Actor) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(siteLooks).where(eq(siteLooks.id, id)).for('update');
    if (!before) throw new CatalogError('notFound');
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [settings] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const data = settingsData.parse(settings?.data ?? {});
    if (data.looks.choice === id) {
      await tx.update(websiteSettings).set({ data: { ...data, looks: { choice: 'auto' } }, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    }
    await tx.delete(siteLooks).where(eq(siteLooks.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'site_look.deleted', objectType: 'site_look', objectId: id, before: snapshot(before) });
  });
}

/** Switches a look on now (its id), the normal look on now (`default`), or back to the dates (`auto`). */
export async function setLookChoice(db: DbOrTx, input: LookSettings, actor: Actor) {
  const next = lookSettings.parse(input);
  return db.transaction(async (tx) => {
    if (next.choice !== 'auto' && next.choice !== 'default') {
      const [look] = await tx.select({ id: siteLooks.id }).from(siteLooks).where(eq(siteLooks.id, next.choice));
      if (!look) throw new CatalogError('notFound');
    }
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    await tx.update(websiteSettings).set({ data: { ...before, looks: next }, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'site_look.choice', objectType: 'website_settings', objectId: '1', before: before.looks, after: next });
  });
}

/** The look the customer pages show now (null = the normal look). */
export async function currentLook(db: DbOrTx, now = new Date()): Promise<SiteLook | null> {
  const [{ looks }, all] = await Promise.all([getSettings(db), listLooks(db)]);
  return activeLook(all, looks.choice, now);
}

/** Asset ids → their public addresses (fonts: always the site's own `/media/`). */
export async function lookAssetUrls(db: DbOrTx, design: LookDesign): Promise<Record<string, string>> {
  const ids = [
    design.art?.logo,
    design.art?.header,
    design.art?.hero,
    design.art?.heroPhone,
    design.art?.background,
    design.effect?.picture,
    ...[design.fonts?.heading, design.fonts?.body].map((f) => (f && 'asset' in f ? f.asset : undefined)),
  ].filter((x): x is string => !!x);
  if (!ids.length) return {};
  const rows = await db.select({ id: assets.id, key: assets.storageKey, kind: assets.kind }).from(assets).where(inArray(assets.id, [...new Set(ids)]));
  return Object.fromEntries(rows.map((r) => [r.id, r.kind === 'FONT' ? `/media/${r.key}` : publicMediaUrl(r.key)]));
}
