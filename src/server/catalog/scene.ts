import 'server-only';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { DbOrTx } from '@/server/db/client';
import { assets, themes } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { SCENE_SETS, type SceneSet } from '@/catalog/album-scenes';
import { CatalogError, auditActor, type Actor } from './common';

export const themeSceneInput = z.object({
  /** null = chosen by the design's colours, as before. */
  set: z.enum(Object.keys(SCENE_SETS) as [SceneSet, ...SceneSet[]]).nullable(),
  /** The owner's own picture; null = the set's. */
  assetId: z.uuid().nullable(),
});

/** The background behind a design on the home page (Admin → the design → Website background). Audited. */
export async function updateThemeScene(db: DbOrTx, themeId: string, input: z.input<typeof themeSceneInput>, actor: Actor) {
  const data = themeSceneInput.parse(input);
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(themes).where(eq(themes.id, themeId)).for('update');
    if (!before) throw new CatalogError('notFound');
    if (data.assetId) {
      const [a] = await tx.select({ kind: assets.kind }).from(assets).where(eq(assets.id, data.assetId));
      if (a?.kind !== 'IMAGE') throw new CatalogError('invalidAsset');
    }
    const next = { sceneSet: data.set, sceneAssetId: data.assetId };
    await tx.update(themes).set(next).where(eq(themes.id, themeId));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'theme.scene_updated',
      objectType: 'theme',
      objectId: themeId,
      before: { sceneSet: before.sceneSet, sceneAssetId: before.sceneAssetId },
      after: next,
    });
  });
}
