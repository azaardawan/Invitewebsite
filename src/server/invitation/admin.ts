import 'server-only';
import { freezeVersion, ownVersionWith } from './version';
import { OWN_PREFIX, extraCardEdits, getExtraCard } from '@/server/extra-cards/cards';
import { invitationNames } from '@/catalog/fields';
import { and, desc, eq, gt, ilike, lte, or, sql, type SQL } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { invitationPhotos, invitations, musicTracks, orders, packages, sections, themeVersions, themes } from '@/server/db/schema';
import { ownChanges, parseAssetEdits, parseSlot, type AssetEdit, type AssetEdits } from '@/lib/asset-edits';
import { assetEditsFor } from '@/server/catalog/asset-edits';
import { placeOptionalIn } from '@/server/catalog/occasions';
import { closeGap, deletePhotoFiles } from '@/server/photos/photos';
import { deleteSongFiles } from '@/server/music/custom';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import { fieldDefs } from '@/server/orders/common';
import { validateFieldValues } from '@/server/orders/validation';
import { slugFromNames } from '@/lib/ids';
import { isForever } from '@/catalog/lifetime';

export class InvitationAdminError extends Error {
  constructor(
    public readonly code: 'notFound' | 'stale' | 'notPublished' | 'notUnpublished' | 'invalidFields' | 'reason' | 'days' | 'music' | 'forever',
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(code);
  }
}

export type InvitationStatus = (typeof invitations.$inferSelect)['status'];
/** How the admin list groups invitations; "expired" is derived from the date, never stored. */
export type InvitationFilter = 'live' | 'expired' | 'unpublished' | 'awaiting' | 'draft';

export async function listInvitations(db: DbOrTx, f: { q?: string; filter?: InvitationFilter; limit?: number } = {}, now = new Date()) {
  const where: SQL[] = [];
  if (f.filter === 'live') where.push(and(eq(invitations.status, 'PUBLISHED'), gt(invitations.expiresAt, now))!);
  if (f.filter === 'expired') where.push(and(eq(invitations.status, 'PUBLISHED'), lte(invitations.expiresAt, now))!);
  if (f.filter === 'unpublished') where.push(eq(invitations.status, 'UNPUBLISHED'));
  if (f.filter === 'awaiting') where.push(eq(invitations.status, 'AWAITING_PAYMENT'));
  if (f.filter === 'draft') where.push(eq(invitations.status, 'DRAFT'));
  if (f.q) {
    const q = `%${f.q.replace(/[%_\\]/g, '\\$&')}%`;
    where.push(or(ilike(invitations.publicId, q), ilike(invitations.slug, q), sql`${invitations.fieldValues}::text ilike ${q}`, ilike(orders.orderNumber, q))!);
  }
  return db
    .select({ invitation: invitations, themeName: themes.name, packageName: packages.name, orderNumber: orders.orderNumber, orderStatus: orders.status })
    .from(invitations)
    .innerJoin(themes, eq(themes.id, invitations.themeId))
    .innerJoin(packages, eq(packages.id, invitations.packageId))
    .leftJoin(orders, and(eq(orders.invitationId, invitations.id), sql`${orders.status} in ('PENDING','AWAITING_PAYMENT','PAID')`))
    .where(where.length ? and(...where) : sql`${invitations.status} <> 'DRAFT'`)
    .orderBy(desc(invitations.createdAt))
    .limit(f.limit ?? 50);
}

export async function getInvitation(db: DbOrTx, id: string) {
  const [row] = await db
    .select({ invitation: invitations, themeName: themes.name, themeKey: themes.key, packageName: packages.name, music: musicTracks, occasionName: sections.name })
    .from(invitations)
    .innerJoin(themes, eq(themes.id, invitations.themeId))
    .innerJoin(packages, eq(packages.id, invitations.packageId))
    .leftJoin(musicTracks, eq(musicTracks.id, invitations.musicTrackId))
    .leftJoin(sections, eq(sections.id, invitations.sectionId))
    .where(eq(invitations.id, id));
  if (!row) return null;
  const orderRows = await db.select().from(orders).where(eq(orders.invitationId, id)).orderBy(desc(orders.createdAt));
  return { ...row, orders: orderRows };
}

async function lockFor(tx: DbOrTx, id: string, expectedVersion?: number) {
  const [inv] = await tx.select().from(invitations).where(eq(invitations.id, id)).for('update');
  if (!inv) throw new InvitationAdminError('notFound');
  if (expectedVersion !== undefined && inv.version !== expectedVersion) throw new InvitationAdminError('stale');
  return inv;
}

function requireReason(reason: string) {
  const r = reason.trim();
  if (r.length < 5 || r.length > 500) throw new InvitationAdminError('reason');
  return r;
}

/**
 * Corrects an invitation's details (customer asked for a fix). Same
 * validation as the order form, except a date that is already set may stay in
 * the past. The slug follows the names; old links redirect (the id is authoritative).
 */
export async function updateInvitationValues(
  db: DbOrTx,
  id: string,
  input: { values: Record<string, unknown>; expectedVersion: number; reason: string },
  actor: Actor,
  now = new Date(),
) {
  const reason = requireReason(input.reason);
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id, input.expectedVersion);
    const existingDate = inv.fieldValues.event_date;
    const unchangedPastDate = typeof existingDate === 'string' && input.values.event_date === existingDate;
    const validateAt = unchangedPastDate ? new Date(`${existingDate}T00:00:00Z`) : now;
    const result = validateFieldValues(input.values, inv.fieldKeys, await fieldDefs(tx, inv.fieldKeys, inv.themeVersionId), validateAt < now ? validateAt : now, {
      optionalPlace: await placeOptionalIn(tx, inv.sectionId),
      stored: inv.fieldValues,
    });
    if (!result.ok) throw new InvitationAdminError('invalidFields', result.errors);
    const slug = slugFromNames(invitationNames(result.values));
    await tx.update(invitations).set({ fieldValues: result.values, slug, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'invitation.edited',
      objectType: 'invitation',
      objectId: id,
      before: { values: inv.fieldValues, slug: inv.slug },
      after: { values: result.values, slug },
      reason,
    });
    return { slug };
  });
}

export const EXTEND_UNITS = ['days', 'months', 'years'] as const;
export type ExtendUnit = (typeof EXTEND_UNITS)[number];
/** The most Admin can add in one go, per unit (100 years either way). */
export const EXTEND_MAX: Record<ExtendUnit, number> = { days: 36_500, months: 1_200, years: 100 };

/** `from` plus whole days, or calendar months/years (31 Jan + 1 month = 28/29 Feb, never 3 Mar). */
export function addPeriod(from: Date, amount: number, unit: ExtendUnit) {
  if (unit === 'days') return new Date(from.getTime() + amount * 86400_000);
  const months = unit === 'years' ? amount * 12 : amount;
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

/**
 * Extends a published invitation by any number of days, months or years (owner, 2026-10-30) from its current end,
 * or from now if it already ended.
 */
export async function extendInvitation(db: DbOrTx, id: string, input: { amount: number; unit: ExtendUnit; reason: string }, actor: Actor, now = new Date()) {
  const reason = requireReason(input.reason);
  if (!EXTEND_UNITS.includes(input.unit) || !Number.isInteger(input.amount) || input.amount < 1 || input.amount > EXTEND_MAX[input.unit]) {
    throw new InvitationAdminError('days');
  }
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    if (!inv.publishedAt || !inv.expiresAt) throw new InvitationAdminError('notPublished');
    if (isForever(inv.expiresAt)) throw new InvitationAdminError('forever');
    const from = inv.expiresAt > now ? inv.expiresAt : now;
    const expiresAt = addPeriod(from, input.amount, input.unit);
    if (isForever(expiresAt)) throw new InvitationAdminError('days');
    await tx.update(invitations).set({ expiresAt, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'invitation.extended',
      objectType: 'invitation',
      objectId: id,
      before: { expiresAt: inv.expiresAt },
      after: { expiresAt, amount: input.amount, unit: input.unit },
      reason,
    });
    return { expiresAt };
  });
}

/** Takes a published invitation down (guests see the "ended" page) or puts it back. Dates are kept. */
export async function setInvitationPublished(db: DbOrTx, id: string, input: { published: boolean; reason: string }, actor: Actor) {
  const reason = requireReason(input.reason);
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    if (input.published && inv.status !== 'UNPUBLISHED') throw new InvitationAdminError('notUnpublished');
    if (!input.published && inv.status !== 'PUBLISHED') throw new InvitationAdminError('notPublished');
    const status = input.published ? 'PUBLISHED' : 'UNPUBLISHED';
    await tx.update(invitations).set({ status, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: input.published ? 'invitation.republished' : 'invitation.unpublished',
      objectType: 'invitation',
      objectId: id,
      before: { status: inv.status },
      after: { status },
      reason,
    });
  });
}

/** Changes this one invitation's song (decision G: the theme's song change never touches existing invitations). */
export async function changeInvitationMusic(db: DbOrTx, id: string, input: { musicTrackId: string | null; reason: string }, actor: Actor) {
  const reason = requireReason(input.reason);
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    if (input.musicTrackId) {
      const [track] = await tx.select().from(musicTracks).where(eq(musicTracks.id, input.musicTrackId));
      if (!track || track.status !== 'ACTIVE') throw new InvitationAdminError('music');
    }
    // A package without music, or an older version of the design (the museums' first ones): the song the owner chooses plays all the same.
    const version = input.musicTrackId && inv.publishedAt ? await ownVersionWith(tx, inv, (m) => m.features.includes('music')) : null;
    if (version) await freezeVersion(tx, version);
    const plays = version ? { themeVersionId: version.id, featureKeys: [...new Set([...inv.featureKeys, 'music'])] } : {};
    await tx.update(invitations).set({ ...plays, musicTrackId: input.musicTrackId, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.music_changed', objectType: 'invitation', objectId: id, before: { musicTrackId: inv.musicTrackId, themeVersionId: inv.themeVersionId }, after: { musicTrackId: input.musicTrackId, themeVersionId: version?.id ?? inv.themeVersionId }, reason });
  });
}

/** The state shown to admins ("ended" is derived from the date). */
export function invitationState(inv: { status: InvitationStatus; expiresAt: Date | null }, now = new Date()) {
  switch (inv.status) {
    case 'PUBLISHED':
      return inv.expiresAt && inv.expiresAt > now ? ('live' as const) : ('expired' as const);
    case 'UNPUBLISHED':
      return 'unpublished' as const;
    case 'AWAITING_PAYMENT':
      return 'awaiting' as const;
    case 'PAID':
      return 'paid' as const;
    default:
      return 'draft' as const;
  }
}

export async function activeMusicTracks(db: DbOrTx) {
  return db.select({ id: musicTracks.id, title: musicTracks.title }).from(musicTracks).where(eq(musicTracks.status, 'ACTIVE')).orderBy(musicTracks.title);
}

/** Takes one of the customer's photos off their invitation (e.g. an unsuitable picture). Audited with a reason. */
export async function removeInvitationPhoto(db: DbOrTx, id: string, input: { position: number; reason: string }, actor: Actor) {
  const reason = requireReason(input.reason);
  const removed = await db.transaction(async (tx) => {
    await lockFor(tx, id);
    const [row] = await tx
      .delete(invitationPhotos)
      .where(and(eq(invitationPhotos.invitationId, id), eq(invitationPhotos.position, input.position)))
      .returning();
    if (!row) throw new InvitationAdminError('notFound');
    await closeGap(tx, id, input.position);
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.photo_removed', objectType: 'invitation', objectId: id, before: { position: input.position }, reason });
    return row;
  });
  await deletePhotoFiles(db, [removed.assetId, removed.displayAssetId]);
}


/**
 * Takes the customer's own song off an invitation (e.g. a copyright complaint or an unsuitable song): the design's
 * song plays again and the file is deleted. Needs a reason; audited.
 */
export async function removeInvitationSong(db: DbOrTx, id: string, input: { reason: string }, actor: Actor) {
  const reason = requireReason(input.reason);
  const assetId = await db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    if (!inv.customMusicAssetId) throw new InvitationAdminError('notFound');
    await tx.update(invitations).set({ customMusicAssetId: null, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.custom_music_removed', objectType: 'invitation', objectId: id, reason });
    return inv.customMusicAssetId;
  });
  await deleteSongFiles(db, [assetId]);
}

/** At most this many text changes per invitation, each at most this long. */
export const MAX_TEXT_OVERRIDES = 50;
export const MAX_OVERRIDE_LENGTH = 500;

/**
 * The owner changes any text on this one invitation (owner, 2026-11-26): each text exactly as shown and what to show
 * instead (empty = hide it). Applied on the online invitation and its printed files (rebuilt: the version changes).
 * Rows with an empty «from» are dropped. Audited, before and after.
 */
export async function setInvitationTextOverrides(db: DbOrTx, id: string, input: { overrides: { from: string; to: string }[]; reason: string }, actor: Actor) {
  const reason = requireReason(input.reason);
  const clean = (s: string) => s.replace(/\r\n?/g, '\n').trim();
  const overrides = input.overrides.map((o) => ({ from: clean(o.from), to: clean(o.to) })).filter((o) => o.from);
  if (overrides.length > MAX_TEXT_OVERRIDES || overrides.some((o) => o.from.length > MAX_OVERRIDE_LENGTH || o.to.length > MAX_OVERRIDE_LENGTH)) {
    throw new InvitationAdminError('invalidFields');
  }
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    await tx.update(invitations).set({ textOverrides: overrides, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'invitation.texts_changed',
      objectType: 'invitation',
      objectId: id,
      before: { textOverrides: inv.textOverrides },
      after: { textOverrides: overrides },
      reason,
    });
  });
}

/**
 * The owner moves the design's pieces on this one invitation (owner, 2026-12-03: a customer asks for one detail placed
 * otherwise; the design and every other invitation stay as they are). Saves, for one surface (the invitation, a card
 * side or a shape's side, `~photos` for the two-QR card), only what differs from the design's own placement; the
 * printed files are made again (the version changes). Audited, before and after.
 */
export async function setInvitationAssetEdits(db: DbOrTx, id: string, surface: string, edits: unknown, actor: Actor) {
  if (!parseSlot(surface)) throw new InvitationAdminError('invalidFields');
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    const [version] = await tx.select({ codeRef: themeVersions.codeRef }).from(themeVersions).where(eq(themeVersions.id, inv.themeVersionId));
    if (!version) throw new InvitationAdminError('notFound');
    const clean = parseAssetEdits({ [surface]: edits }, { keepNeutral: true })[surface] ?? {};
    // The separate card's sides (`xcard:front`) differ from the card's own placement, the rest from the design's.
    const card = surface.startsWith(OWN_PREFIX) && inv.extraCard ? await getExtraCard(tx, inv.extraCard.cardId) : null;
    if (surface.startsWith(OWN_PREFIX) && !card) throw new InvitationAdminError('notFound');
    const base = card ? Object.fromEntries(Object.entries(extraCardEdits(card)).map(([k, v]) => [`x${k}`, v])) : await assetEditsFor(version.codeRef);
    const changes = ownChanges(base, surface, clean);
    const before = parseAssetEdits(inv.assetEdits, { keepNeutral: true });
    const next: AssetEdits = { ...before };
    if (Object.keys(changes).length) next[surface] = changes;
    else delete next[surface];
    await tx.update(invitations).set({ assetEdits: next, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'invitation.asset_edits_changed',
      objectType: 'invitation',
      objectId: id,
      before: { surface, pieces: before[surface] ?? {} },
      after: { surface, pieces: changes },
    });
    return next;
  });
}

/** Everything on this invitation back where its design places it. Audited. */
export async function resetInvitationAssetEdits(db: DbOrTx, id: string, actor: Actor) {
  return db.transaction(async (tx) => {
    const inv = await lockFor(tx, id);
    await tx.update(invitations).set({ assetEdits: {}, version: inv.version + 1 }).where(eq(invitations.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'invitation.asset_edits_reset', objectType: 'invitation', objectId: id, before: { assetEdits: inv.assetEdits }, after: { assetEdits: {} } });
  });
}

/** How many pieces this invitation places otherwise than its design. */
export const ownPieceCount = (raw: unknown) => Object.values(parseAssetEdits(raw, { keepNeutral: true }) as Record<string, Record<string, AssetEdit>>).reduce((n, p) => n + Object.keys(p).length, 0);
