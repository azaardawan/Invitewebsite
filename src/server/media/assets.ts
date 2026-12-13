import 'server-only';
import { randomUUID } from 'node:crypto';
import { and, eq, isNotNull, isNull, lt, notInArray } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { assets, invitations } from '@/server/db/schema';
import { storage, publicMediaUrl } from '@/server/storage';
import { sha256Buffer } from '@/lib/crypto';
import { fontFormat, MediaError, processAudio, processImage, processSignature } from './process';

export type AssetRecord = typeof assets.$inferSelect;

function safeFilename(name: string | undefined) {
  return name ? name.replace(/[^\p{L}\p{N}._ -]/gu, '').slice(0, 120) || null : null;
}

/** Stores an uploaded image (re-encoded) and records it. */
export async function storeImage(db: DbOrTx, input: Buffer, opts: { filename?: string; uploadedBy: string | null }) {
  const img = await processImage(input);
  const hash = sha256Buffer(img.data);
  const [existing] = await db.select().from(assets).where(and(eq(assets.kind, 'IMAGE'), eq(assets.sha256, hash)));
  if (existing) return existing;
  const key = `images/${randomUUID()}.${img.ext}`;
  await storage().put(key, img.data, img.mime);
  const [row] = await db
    .insert(assets)
    .values({
      kind: 'IMAGE',
      storageKey: key,
      mime: img.mime,
      bytes: img.data.byteLength,
      width: img.width,
      height: img.height,
      sha256: hash,
      originalFilename: safeFilename(opts.filename),
      uploadedBy: opts.uploadedBy,
    })
    .returning();
  return row!;
}

/** Stores a font file once (website looks): only real WOFF2/WOFF/TTF/OTF files, kept as they are. */
export async function storeFont(db: DbOrTx, input: Buffer, opts: { filename?: string; uploadedBy: string | null }) {
  const format = fontFormat(input);
  if (!format) throw new MediaError(input.byteLength > 5 * 1024 * 1024 ? 'tooLarge' : 'unsupportedFont');
  const hash = sha256Buffer(input);
  const [existing] = await db.select().from(assets).where(and(eq(assets.kind, 'FONT'), eq(assets.sha256, hash)));
  if (existing) return existing;
  const key = `fonts/${randomUUID()}.${format.ext}`;
  await storage().put(key, input, format.mime);
  const [row] = await db
    .insert(assets)
    .values({ kind: 'FONT', storageKey: key, mime: format.mime, bytes: input.byteLength, sha256: hash, originalFilename: safeFilename(opts.filename), uploadedBy: opts.uploadedBy })
    .returning();
  return row!;
}

/** Stores an MP3 once: re-uploading identical audio returns the existing asset. */
export async function storeAudio(db: DbOrTx, input: Buffer, opts: { filename?: string; uploadedBy: string | null }) {
  const audio = await processAudio(input);
  const hash = sha256Buffer(audio.data);
  const [existing] = await db.select().from(assets).where(and(eq(assets.kind, 'AUDIO'), eq(assets.sha256, hash)));
  if (existing) return existing;
  const key = `audio/${randomUUID()}.${audio.ext}`;
  await storage().put(key, audio.data, audio.mime);
  const [row] = await db
    .insert(assets)
    .values({
      kind: 'AUDIO',
      storageKey: key,
      mime: audio.mime,
      bytes: audio.data.byteLength,
      durationSeconds: audio.durationSeconds,
      sha256: hash,
      originalFilename: safeFilename(opts.filename),
      uploadedBy: opts.uploadedBy,
    })
    .returning();
  return row!;
}

export function assetUrl(asset: Pick<AssetRecord, 'storageKey'> | null | undefined) {
  return asset ? publicMediaUrl(asset.storageKey) : null;
}

/** Stores a customer's drawn signature (see processSignature). Null when the pad was empty. */
export async function storeSignature(db: DbOrTx, dataUrl: string) {
  const img = await processSignature(dataUrl);
  if (!img) return null;
  const hash = sha256Buffer(img.data);
  const [existing] = await db.select().from(assets).where(and(eq(assets.kind, 'IMAGE'), eq(assets.sha256, hash)));
  if (existing) return existing;
  const key = `images/${randomUUID()}.webp`;
  await storage().put(key, img.data, 'image/webp');
  const [row] = await db
    .insert(assets)
    .values({ kind: 'IMAGE', storageKey: key, mime: 'image/webp', bytes: img.data.byteLength, width: img.width, height: img.height, sha256: hash, originalFilename: 'signature', uploadedBy: null })
    .returning();
  return row!;
}

/**
 * Signature drawings no invitation uses any more (redrawn, cleared, or their draft deleted), a day after they were
 * stored: the database row and the file. A row something else still points to is left alone.
 */
export async function deleteOrphanSignatures(db: DbOrTx, now = new Date()) {
  const used = db
    .select({ id: invitations.signatureAssetId })
    .from(invitations)
    .where(isNotNull(invitations.signatureAssetId))
    .union(db.select({ id: invitations.signature2AssetId }).from(invitations).where(isNotNull(invitations.signature2AssetId)));
  const orphans = await db
    .select({ id: assets.id, key: assets.storageKey })
    .from(assets)
    .where(
      and(
        eq(assets.kind, 'IMAGE'),
        eq(assets.originalFilename, 'signature'),
        isNull(assets.uploadedBy),
        notInArray(assets.id, used),
        lt(assets.createdAt, new Date(now.getTime() - 86_400_000)),
      ),
    )
    .limit(1000);
  let deleted = 0;
  for (const o of orphans) {
    try {
      await db.delete(assets).where(eq(assets.id, o.id));
    } catch {
      continue; // still referenced elsewhere
    }
    await storage().delete(o.key).catch(() => {});
    deleted++;
  }
  return deleted;
}

