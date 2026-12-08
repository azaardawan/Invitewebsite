import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db as defaultDb, type DbOrTx } from '@/server/db/client';
import { themeVersions } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { CatalogError, auditActor, type Actor } from './common';
import { layerEdits, parseAssetEdits, type AssetEdits } from '@/lib/asset-edits';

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
  if (!/^[a-z0-9:-]{1,60}(?:~(?:photos|phone))?$/.test(surface)) throw new CatalogError('notFound');
  const clean = parseAssetEdits({ [surface]: edits })[surface] ?? {};
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(themeVersions).where(eq(themeVersions.codeRef, codeRef)).for('update');
    if (!row) throw new CatalogError('notFound');
    const before = parseAssetEdits(row.assetEdits);
    const next: AssetEdits = { ...before };
    // The two-QR card keeps even an empty arrangement ("nothing moved there", not "as the one-QR card").
    if (Object.keys(clean).length || surface.includes('~')) next[surface] = clean;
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
