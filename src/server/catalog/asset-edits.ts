import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db as defaultDb, type DbOrTx } from '@/server/db/client';
import { themeVersions } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { CatalogError, auditActor, type Actor } from './common';
import { inArray } from 'drizzle-orm';
import { fieldDefinitions } from '@/server/db/schema';
import { themeTextLimit, NAME_CEILING } from '@/catalog/text-limits';
import { layerEdits, longLayer, parseAssetEdits, type AssetEdits } from '@/lib/asset-edits';

/** A design version's decoration placement (src/lib/asset-edits.ts), once per request. */
export const assetEditsFor = cache(async (codeRef: string): Promise<AssetEdits> => {
  const [row] = await defaultDb().select({ edits: themeVersions.assetEdits }).from(themeVersions).where(eq(themeVersions.codeRef, codeRef));
  return parseAssetEdits(row?.edits ?? {});
});

/** What one invitation shows: its design version's placement, with the invitation's own changes over it. */
export async function invitationAssetEdits(codeRef: string, own: unknown): Promise<AssetEdits> {
  return layerEdits(await assetEditsFor(codeRef), parseAssetEdits(own, { keepNeutral: true }));
}

/**
 * Saves the owner's placement for one surface of a design version (the other surfaces stay). Audited with what changed.
 * Applies at once to every invitation and printed card of that version, paid ones included.
 */
export async function saveAssetEdits(db: DbOrTx, codeRef: string, surface: string, edits: unknown, actor: Actor) {
  if (!/^[a-z0-9:-]{1,60}(?:~(?:photos|long|photos-long))?$/.test(surface)) throw new CatalogError('notFound');
  const parsed = parseAssetEdits({ [surface]: edits })[surface] ?? {};
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(themeVersions).where(eq(themeVersions.codeRef, codeRef)).for('update');
    if (!row) throw new CatalogError('notFound');
    const before = parseAssetEdits(row.assetEdits);
    // Long names: only what differs from the short names' arrangement (the editor sends the whole state).
    const clean = surface.endsWith('long') ? longLayer(before, surface, parsed) : parsed;
    const next: AssetEdits = { ...before };
    // The two-QR card keeps even an empty arrangement ("nothing moved there", not "as the one-QR card").
    if (Object.keys(clean).length || surface.endsWith('~photos')) next[surface] = clean;
    else delete next[surface];
    await tx.update(themeVersions).set({ assetEdits: next }).where(eq(themeVersions.id, row.id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'theme.asset_edits_updated',
      objectType: 'theme',
      objectId: row.themeId,
      before: { codeRef, surface, pieces: before[surface] ?? {} },
      after: { codeRef, surface, pieces: clean },
    });
    return next;
  });
}

/** The names whose length chooses the long-names arrangement (the couple's, or the baby's). */
export const NAME_KEYS = ['person_1_name', 'person_2_name', 'baby_name'] as const;

/** Each name's limit on a design (the Field Library's, lowered by the design's own, `themeTextLimit`). */
export const nameLimits = cache(async (codeRef: string): Promise<Record<string, number>> => {
  const rows = await defaultDb().select({ key: fieldDefinitions.key, max: fieldDefinitions.maxLength }).from(fieldDefinitions).where(inArray(fieldDefinitions.key, [...NAME_KEYS]));
  const themeKey = codeRef.split('@')[0]!;
  return Object.fromEntries(NAME_KEYS.map((k) => [k, themeTextLimit(themeKey, k, rows.find((r) => r.key === k)?.max ?? NAME_CEILING[k]!)]));
});

/**
 * Long names (owner, 2026-12-04): any of the names longer than half its limit on the design. Then the design's
 * long-names arrangement is used (`~long`), so short names don't look empty and long ones aren't crowded.
 */
export async function namesAreLong(codeRef: string, values: Readonly<Partial<Record<string, string | null | undefined>>>): Promise<boolean> {
  const limits = await nameLimits(codeRef);
  return NAME_KEYS.some((k) => {
    const v = values[k]?.trim();
    return Boolean(v) && v!.length > Math.floor(limits[k]! / 2);
  });
}
