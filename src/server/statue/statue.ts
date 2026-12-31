import 'server-only';
import { randomUUID } from 'node:crypto';
import { and, desc, eq, inArray, isNotNull, like, lt, notInArray } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { assets, invitations, themeVersions } from '@/server/db/schema';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import { storage } from '@/server/storage';
import { sha256Buffer } from '@/lib/crypto';
import { statueLook, type StatueLook } from '@/lib/statue';
import { prepareStatue, StatueError } from './prepare';

/**
 * A customer's own statue (owner, 2026-12-31: «I just replace the statue in Admin and be able to change the size»): a 3D model
 * the owner has made for one order, shown in the museum's room 3 in place of the usual marble couple, on that invitation only.
 * Made after people, so personal data: deleted with the customer's photos.
 */
const STATUE_PREFIX = 'statues/';
type InvitationRow = typeof invitations.$inferSelect;

export class StatueSetError extends Error {
  constructor(public readonly code: 'notFound' | 'notSupported' | 'notPaid' | 'invalid') {
    super(code);
  }
}

const holds = (m: unknown) => Boolean((m as ThemeManifest).statue);

/** The version of the invitation's design that can show an own statue: its own, or the newest one in the website; null: none. */
async function statueVersion(db: DbOrTx, inv: Pick<InvitationRow, 'themeId' | 'themeVersionId'>) {
  const rows = await db.select().from(themeVersions).where(and(eq(themeVersions.themeId, inv.themeId), eq(themeVersions.inBuild, true))).orderBy(desc(themeVersions.version));
  const able = rows.filter((v) => holds(v.manifest));
  return able.find((v) => v.id === inv.themeVersionId) ?? able[0] ?? null;
}

/** Whether the owner may give this invitation its own statue. */
export async function statuePossible(db: DbOrTx, inv: Pick<InvitationRow, 'themeId' | 'themeVersionId'>) {
  return Boolean(await statueVersion(db, inv));
}

/** The invitation's own statue, or null. Read in 3D, so always from the site itself. */
export async function ownStatue(db: DbOrTx, inv: Pick<InvitationRow, 'statueAssetId' | 'statueLook'>) {
  if (!inv.statueAssetId) return null;
  const [a] = await db.select({ key: assets.storageKey, name: assets.originalFilename, bytes: assets.bytes }).from(assets).where(eq(assets.id, inv.statueAssetId));
  return a ? { src: `/media/${a.key}`, size: 1, turn: 0, ...inv.statueLook, name: a.name, bytes: a.bytes } : null;
}

async function deleteStatueFiles(db: DbOrTx, ids: string[]) {
  if (!ids.length) return;
  const rows = await db.select({ key: assets.storageKey }).from(assets).where(inArray(assets.id, ids));
  await db.delete(assets).where(inArray(assets.id, ids));
  for (const r of rows) await storage().delete(r.key).catch(() => {});
}

async function locked(tx: DbOrTx, id: string) {
  const [inv] = await tx.select().from(invitations).where(eq(invitations.id, id)).for('update');
  if (!inv) throw new StatueSetError('notFound');
  return inv;
}

/**
 * Puts the uploaded model in the museum of this invitation, as high as the usual statue. An order made with a version of the
 * museum that can't show it moves to the newest one that can (the same rooms and texts); that version is then frozen.
 */
export async function setStatue(db: DbOrTx, id: string, file: Buffer, name: string, actor: Actor) {
  const made = await prepareStatue(file, name);
  const key = `${STATUE_PREFIX}${randomUUID()}.glb`;
  await storage().put(key, made.glb, 'model/gltf-binary');
  try {
    const previous = await db.transaction(async (tx) => {
      const inv = await locked(tx, id);
      const version = await statueVersion(tx, inv);
      if (!version) throw new StatueSetError('notSupported');
      // Not paid yet, an order must stay on the version on sale (checkout asks for exactly that one).
      if (version.id !== inv.themeVersionId && !inv.publishedAt) throw new StatueSetError('notPaid');
      if (!version.frozenAt) await tx.update(themeVersions).set({ frozenAt: new Date() }).where(eq(themeVersions.id, version.id));
      const [asset] = await tx
        .insert(assets)
        .values({ kind: 'MODEL', storageKey: key, mime: 'model/gltf-binary', bytes: made.glb.byteLength, sha256: sha256Buffer(made.glb), originalFilename: name.slice(0, 200), uploadedBy: actor.adminId })
        .returning();
      const look: StatueLook = { size: 1, turn: 0 };
      await tx.update(invitations).set({ statueAssetId: asset!.id, statueLook: look, themeVersionId: version.id, version: inv.version + 1 }).where(eq(invitations.id, id));
      await recordAudit(tx, {
        ...auditActor(actor), action: 'invitation.statue_set', objectType: 'invitation', objectId: id,
        before: { statue: Boolean(inv.statueAssetId), themeVersionId: inv.themeVersionId }, after: { bytes: made.glb.byteLength, triangles: made.triangles, themeVersionId: version.id },
      });
      return inv.statueAssetId;
    });
    if (previous) await deleteStatueFiles(db, [previous]);
  } catch (e) {
    await storage().delete(key).catch(() => {});
    throw e;
  }
  return { triangles: made.triangles, from: made.from };
}

/** Its size and which way it faces. */
export async function setStatueLook(db: DbOrTx, id: string, input: unknown, actor: Actor) {
  const look = statueLook.safeParse(input);
  if (!look.success) throw new StatueSetError('invalid');
  await db.transaction(async (tx) => {
    const inv = await locked(tx, id);
    if (!inv.statueAssetId) throw new StatueSetError('notFound');
    await tx.update(invitations).set({ statueLook: look.data, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.statue_look', objectType: 'invitation', objectId: id, before: { look: inv.statueLook }, after: { look: look.data } });
  });
}

/** The usual statue again; the file is deleted. */
export async function removeStatue(db: DbOrTx, id: string, actor: Actor) {
  const gone = await db.transaction(async (tx) => {
    const inv = await locked(tx, id);
    if (!inv.statueAssetId) return null;
    await tx.update(invitations).set({ statueAssetId: null, statueLook: null, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.statue_removed', objectType: 'invitation', objectId: id });
    return inv.statueAssetId;
  });
  if (gone) await deleteStatueFiles(db, [gone]);
}

/** Deletes the statues of these invitations (privacy retention, with the photos). Returns how many went. */
export async function deleteStatuesOf(db: DbOrTx, invitationIds: string[]) {
  if (!invitationIds.length) return 0;
  const rows = await db.select({ id: invitations.id, assetId: invitations.statueAssetId }).from(invitations).where(and(inArray(invitations.id, invitationIds), isNotNull(invitations.statueAssetId)));
  if (!rows.length) return 0;
  await db.update(invitations).set({ statueAssetId: null, statueLook: null }).where(inArray(invitations.id, rows.map((r) => r.id)));
  await deleteStatueFiles(db, rows.map((r) => r.assetId!));
  return rows.length;
}

/** Statue files no invitation uses, older than an hour. */
export async function deleteOrphanStatueFiles(db: DbOrTx, now = new Date()) {
  const used = db.select({ id: invitations.statueAssetId }).from(invitations).where(isNotNull(invitations.statueAssetId));
  const orphans = await db.select({ id: assets.id }).from(assets).where(and(like(assets.storageKey, `${STATUE_PREFIX}%`), notInArray(assets.id, used), lt(assets.createdAt, new Date(now.getTime() - 3600_000))));
  await deleteStatueFiles(db, orphans.map((o) => o.id));
  return orphans.length;
}

export { StatueError };
