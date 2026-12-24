import 'server-only';
import { randomUUID } from 'node:crypto';
import { and, eq, inArray, isNotNull, like, lt, notInArray } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { assets, invitations } from '@/server/db/schema';
import { publicMediaUrl, storage } from '@/server/storage';
import { sha256Buffer } from '@/lib/crypto';
import { processSong } from '@/server/media/song';

type InvitationRow = typeof invitations.$inferSelect;

/** A voice note plays for at most this long: longer recordings are cut. */
export const VOICE_MAX_SECONDS = 60;

/** Where voice notes are stored: their own folder, so nothing else shares or reuses them. */
const VOICE_PREFIX = 'voices/';

export class VoiceError extends Error {
  constructor(public readonly code: 'notIncluded' | 'notFound') {
    super(code);
  }
}

/** Whether the customer may add a voice note to this invitation (its package has `voice_note`). */
export function voiceIncluded(inv: Pick<InvitationRow, 'featureKeys'>) {
  return inv.featureKeys.includes('voice_note');
}

export type CustomerVoice = { src: string; durationSeconds: number };

/** The customer's voice note, or null. */
export async function customerVoice(db: DbOrTx, inv: Pick<InvitationRow, 'voiceAssetId' | 'featureKeys'>): Promise<CustomerVoice | null> {
  if (!inv.voiceAssetId || !voiceIncluded(inv)) return null;
  const [a] = await db.select({ key: assets.storageKey, duration: assets.durationSeconds }).from(assets).where(eq(assets.id, inv.voiceAssetId));
  return a ? { src: publicMediaUrl(a.key), durationSeconds: a.duration ?? 0 } : null;
}

/** Removes voice files and their records (after no invitation points at them). */
async function deleteVoiceFiles(db: DbOrTx, ids: string[]) {
  if (!ids.length) return;
  const rows = await db.select({ key: assets.storageKey }).from(assets).where(inArray(assets.id, ids));
  await db.delete(assets).where(inArray(assets.id, ids));
  for (const r of rows) await storage().delete(r.key).catch(() => {});
}

/**
 * Makes the customer's recording (a file on disk, any audio or video) their voice note: converted to an MP3 of at most
 * a minute, replacing the one before. MediaError for a file without usable sound, in which case nothing changes.
 */
export async function setVoice(db: DbOrTx, inv: InvitationRow, file: string): Promise<CustomerVoice> {
  if (!voiceIncluded(inv)) throw new VoiceError('notIncluded');
  const sound = await processSong(file, 0, VOICE_MAX_SECONDS);
  const key = `${VOICE_PREFIX}${randomUUID()}.mp3`;
  await storage().put(key, sound.data, sound.mime);
  const [asset] = await db
    .insert(assets)
    .values({ kind: 'AUDIO', storageKey: key, mime: sound.mime, bytes: sound.data.byteLength, durationSeconds: sound.durationSeconds, sha256: sha256Buffer(sound.data), originalFilename: 'voice', uploadedBy: null })
    .returning();
  const [saved] = await db.update(invitations).set({ voiceAssetId: asset!.id, updatedAt: new Date() }).where(eq(invitations.id, inv.id)).returning({ id: invitations.id });
  if (!saved) {
    await deleteVoiceFiles(db, [asset!.id]);
    throw new VoiceError('notFound');
  }
  if (inv.voiceAssetId) await deleteVoiceFiles(db, [inv.voiceAssetId]);
  return { src: publicMediaUrl(key), durationSeconds: sound.durationSeconds };
}

/** Takes the voice note away (its file is deleted). Returns whether there was one. */
export async function removeVoice(db: DbOrTx, invitationId: string) {
  const [inv] = await db.select({ assetId: invitations.voiceAssetId }).from(invitations).where(eq(invitations.id, invitationId));
  if (!inv?.assetId) return false;
  await db.update(invitations).set({ voiceAssetId: null, updatedAt: new Date() }).where(eq(invitations.id, invitationId));
  await deleteVoiceFiles(db, [inv.assetId]);
  return true;
}

/** Deletes the voice notes of these invitations (privacy retention, with the photos). Returns how many went. */
export async function deleteVoicesOf(db: DbOrTx, invitationIds: string[]) {
  if (!invitationIds.length) return 0;
  const rows = await db
    .select({ id: invitations.id, assetId: invitations.voiceAssetId })
    .from(invitations)
    .where(and(inArray(invitations.id, invitationIds), isNotNull(invitations.voiceAssetId)));
  if (!rows.length) return 0;
  await db.update(invitations).set({ voiceAssetId: null }).where(inArray(invitations.id, rows.map((r) => r.id)));
  await deleteVoiceFiles(db, rows.map((r) => r.assetId!));
  return rows.length;
}

/** Voice files no invitation uses any more, older than an hour (an upload in progress is never touched). */
export async function deleteOrphanVoiceFiles(db: DbOrTx, now = new Date()) {
  const used = db.select({ id: invitations.voiceAssetId }).from(invitations).where(isNotNull(invitations.voiceAssetId));
  const orphans = await db
    .select({ id: assets.id })
    .from(assets)
    .where(and(like(assets.storageKey, `${VOICE_PREFIX}%`), notInArray(assets.id, used), lt(assets.createdAt, new Date(now.getTime() - 3600_000))));
  await deleteVoiceFiles(db, orphans.map((o) => o.id));
  return orphans.length;
}
