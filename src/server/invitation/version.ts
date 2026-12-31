import 'server-only';
import { and, desc, eq } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { themeVersions, type invitations } from '@/server/db/schema';
import type { ThemeManifest } from '@/theme-sdk/manifest';

type Design = Pick<typeof invitations.$inferSelect, 'themeId' | 'themeVersionId'>;

/** The versions of the invitation's design in the website that can do something newer (`can`): its own, and the newest. */
async function versionsWith(db: DbOrTx, inv: Design, can: (m: ThemeManifest) => boolean) {
  const rows = await db.select().from(themeVersions).where(and(eq(themeVersions.themeId, inv.themeId), eq(themeVersions.inBuild, true))).orderBy(desc(themeVersions.version));
  const able = rows.filter((v) => can(v.manifest as ThemeManifest));
  return { own: able.find((v) => v.id === inv.themeVersionId) ?? null, newest: able[0] ?? null };
}
/** The invitation's own version if it can, else the newest that can; null: none. */
export async function ownVersionWith(db: DbOrTx, inv: Design, can: (m: ThemeManifest) => boolean) {
  const { own, newest } = await versionsWith(db, inv, can);
  return own ?? newest;
}
/** The newest version that can; null: none. */
export const newestVersionWith = async (db: DbOrTx, inv: Design, can: (m: ThemeManifest) => boolean) => (await versionsWith(db, inv, can)).newest;

/** An order's version is never changed in the code again. */
export async function freezeVersion(tx: DbOrTx, version: Pick<typeof themeVersions.$inferSelect, 'id' | 'frozenAt'>) {
  if (!version.frozenAt) await tx.update(themeVersions).set({ frozenAt: new Date() }).where(eq(themeVersions.id, version.id));
}
