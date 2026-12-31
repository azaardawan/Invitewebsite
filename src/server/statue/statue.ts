import 'server-only';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { and, eq, inArray, isNotNull, like, lt, notInArray, or } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { assets, invitations } from '@/server/db/schema';
import { freezeVersion, newestVersionWith, ownVersionWith } from '@/server/invitation/version';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import { storage } from '@/server/storage';
import { sha256Buffer } from '@/lib/crypto';
import { READY_BEASTS, statueLook, type ReadyBeast, type StatueLook, type StatueSlot } from '@/lib/statue';
import { prepareStatue, StatueError } from './prepare';

/**
 * A customer's own statue (owner, 2026-12-31: «I just replace the statue in Admin and be able to change the size»): a 3D model
 * the owner has made for one order, shown in the museum's room 3 in place of the usual marble couple, on that invitation only.
 * Made after people, so personal data: deleted with the customer's photos.
 */
const STATUE_PREFIX = 'statues/';
type InvitationRow = typeof invitations.$inferSelect;
/** The dinosaur's place is wider than the statue's circle. */
const BEAST_REACH = 0.5;
const COLUMNS = { statue: ['statueAssetId', 'statueLook'], beast: ['beastAssetId', 'beastLook'] } as const satisfies Record<StatueSlot, readonly [keyof InvitationRow, keyof InvitationRow]>;
const stored = (slot: StatueSlot, assetId: string | null, look: StatueLook | null) => (slot === 'beast' ? { beastAssetId: assetId, beastLook: look } : { statueAssetId: assetId, statueLook: look });

export class StatueSetError extends Error {
  constructor(public readonly code: 'notFound' | 'notSupported' | 'notPaid' | 'invalid') {
    super(code);
  }
}

/** The version that shows it: a paid order gets the newest; one not paid yet keeps its own if it can (`setStatue`). */
const statueVersion = (db: DbOrTx, inv: Pick<InvitationRow, 'themeId' | 'themeVersionId' | 'publishedAt'>, slot: StatueSlot) => (inv.publishedAt ? newestVersionWith : ownVersionWith)(db, inv, (m) => Boolean(m[slot]));

/** Whether the owner may give this invitation its own statue. */
export async function statuePossible(db: DbOrTx, inv: Pick<InvitationRow, 'themeId' | 'themeVersionId' | 'publishedAt'>, slot: StatueSlot = 'statue') {
  return Boolean(await statueVersion(db, inv, slot));
}

/** The invitation's own statue, or null. Read in 3D, so always from the site itself. */
export async function ownStatue(db: DbOrTx, inv: Pick<InvitationRow, 'statueAssetId' | 'statueLook' | 'beastAssetId' | 'beastLook'>, slot: StatueSlot = 'statue') {
  const [assetId, look] = [inv[COLUMNS[slot][0]], inv[COLUMNS[slot][1]]];
  if (!assetId) return null;
  const [a] = await db.select({ key: assets.storageKey, name: assets.originalFilename, bytes: assets.bytes }).from(assets).where(eq(assets.id, assetId));
  return a ? { src: `/media/${a.key}`, size: 1, turn: 0, ...look, name: a.name, bytes: a.bytes } : null;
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
export async function setStatue(db: DbOrTx, id: string, file: Buffer, name: string, actor: Actor, slot: StatueSlot = 'statue', size = 1) {
  const made = await prepareStatue(file, name, slot === 'beast' ? BEAST_REACH : undefined);
  const key = `${STATUE_PREFIX}${randomUUID()}.glb`;
  await storage().put(key, made.glb, 'model/gltf-binary');
  try {
    const previous = await db.transaction(async (tx) => {
      const inv = await locked(tx, id);
      const version = await statueVersion(tx, inv, slot);
      if (!version) throw new StatueSetError('notSupported');
      // Not paid yet, an order must stay on the version on sale (checkout asks for exactly that one).
      if (version.id !== inv.themeVersionId && !inv.publishedAt) throw new StatueSetError('notPaid');
      await freezeVersion(tx, version);
      const [asset] = await tx
        .insert(assets)
        .values({ kind: 'MODEL', storageKey: key, mime: 'model/gltf-binary', bytes: made.glb.byteLength, sha256: sha256Buffer(made.glb), originalFilename: name.slice(0, 200), uploadedBy: actor.adminId })
        .returning();
      // The dinosaur's stand-in is never marble.
      const look: StatueLook = { size, turn: 0, ...(slot === 'beast' ? { colours: true } : {}) };
      await tx.update(invitations).set({ ...stored(slot, asset!.id, look), themeVersionId: version.id, version: inv.version + 1 }).where(eq(invitations.id, id));
      await recordAudit(tx, {
        ...auditActor(actor), action: `invitation.${slot}_set`, objectType: 'invitation', objectId: id,
        before: { [slot]: Boolean(inv[COLUMNS[slot][0]]), themeVersionId: inv.themeVersionId }, after: { bytes: made.glb.byteLength, triangles: made.triangles, themeVersionId: version.id },
      });
      return inv[COLUMNS[slot][0]];
    });
    if (previous) await deleteStatueFiles(db, [previous]);
  } catch (e) {
    await storage().delete(key).catch(() => {});
    throw e;
  }
  return { triangles: made.triangles, from: made.from };
}

/** One of our own models in place of the dinosaur (`READY_BEASTS`), at its size. */
export async function setReadyBeast(db: DbOrTx, id: string, key: ReadyBeast, actor: Actor) {
  const { file, size } = READY_BEASTS[key];
  return setStatue(db, id, await readFile(path.join(process.cwd(), 'public/museum', file)), file, actor, 'beast', size);
}

/** Its size and which way it faces. */
export async function setStatueLook(db: DbOrTx, id: string, input: unknown, actor: Actor, slot: StatueSlot = 'statue') {
  const look = statueLook.safeParse(input);
  if (!look.success) throw new StatueSetError('invalid');
  await db.transaction(async (tx) => {
    const inv = await locked(tx, id);
    if (!inv[COLUMNS[slot][0]]) throw new StatueSetError('notFound');
    await tx.update(invitations).set({ [COLUMNS[slot][1]]: look.data, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: `invitation.${slot}_look`, objectType: 'invitation', objectId: id, before: { look: inv[COLUMNS[slot][1]] }, after: { look: look.data } });
  });
}

/** The usual statue again; the file is deleted. */
export async function removeStatue(db: DbOrTx, id: string, actor: Actor, slot: StatueSlot = 'statue') {
  const gone = await db.transaction(async (tx) => {
    const inv = await locked(tx, id);
    const assetId = inv[COLUMNS[slot][0]];
    if (!assetId) return null;
    await tx.update(invitations).set({ ...stored(slot, null, null), version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: `invitation.${slot}_removed`, objectType: 'invitation', objectId: id });
    return assetId;
  });
  if (gone) await deleteStatueFiles(db, [gone]);
}

/** Deletes the statues of these invitations (privacy retention, with the photos). Returns how many went. */
export async function deleteStatuesOf(db: DbOrTx, invitationIds: string[]) {
  if (!invitationIds.length) return 0;
  const rows = await db
    .select({ id: invitations.id, statue: invitations.statueAssetId, beast: invitations.beastAssetId })
    .from(invitations)
    .where(and(inArray(invitations.id, invitationIds), or(isNotNull(invitations.statueAssetId), isNotNull(invitations.beastAssetId))));
  if (!rows.length) return 0;
  await db.update(invitations).set({ ...stored('statue', null, null), ...stored('beast', null, null) }).where(inArray(invitations.id, rows.map((r) => r.id)));
  const files = rows.flatMap((r) => [r.statue, r.beast]).filter((f): f is string => f !== null);
  await deleteStatueFiles(db, files);
  return files.length;
}

/** Statue files no invitation uses, older than an hour. */
export async function deleteOrphanStatueFiles(db: DbOrTx, now = new Date()) {
  const used = db.select({ id: invitations.statueAssetId }).from(invitations).where(isNotNull(invitations.statueAssetId));
  const beasts = db.select({ id: invitations.beastAssetId }).from(invitations).where(isNotNull(invitations.beastAssetId));
  const orphans = await db.select({ id: assets.id }).from(assets).where(and(like(assets.storageKey, `${STATUE_PREFIX}%`), notInArray(assets.id, used), notInArray(assets.id, beasts), lt(assets.createdAt, new Date(now.getTime() - 3600_000))));
  await deleteStatueFiles(db, orphans.map((o) => o.id));
  return orphans.length;
}

export { StatueError };
