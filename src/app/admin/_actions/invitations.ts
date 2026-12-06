'use server';

import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { getSettings } from '@/server/settings/service';
import { validCap, validPerGuest } from '@/catalog/guest-photos';
import { removeGuestPhoto, setGuestPhotosByAdmin, setUploadWindow } from '@/server/guest-photos/service';
import { requestContext } from '@/server/auth/request-context';
import {
  changeInvitationMusic,
  extendInvitation,
  type ExtendUnit,
  InvitationAdminError,
  removeInvitationPhoto,
  removeInvitationSong,
  setInvitationPublished,
  updateInvitationValues,
  setInvitationTextOverrides,
} from '@/server/invitation/admin';
import { GuestResponseError, setGuestMessageStatus } from '@/server/guests/responses';
import { setPublicGuestbook } from '@/server/guests/guestbook';
import { setPublicAttendance } from '@/server/guests/attendance';
import { DocumentError, ensurePreview, removeCustomCard, updateCardOptions } from '@/server/documents/documents';
import type { ActionState } from './state';
import { fieldValuesFromForm } from '@/catalog/fields';

const uuid = z.uuid();

function fail(e: unknown): ActionState {
  if (e instanceof InvitationAdminError) {
    return { error: `invitations.errors.${e.code}`, details: Object.entries(e.fieldErrors).map(([k, v]) => `${k}: ${v}`) };
  }
  throw e;
}

function ids(form: FormData) {
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) throw new InvitationAdminError('notFound');
  return id.data;
}

const reasonOf = (form: FormData) => String(form.get('reason') ?? '');

async function done(id: string): Promise<ActionState> {
  revalidatePath(`/admin/invitations/${id}`);
  revalidatePath('/admin/invitations');
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function editInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  try {
    const id = ids(form);
    const values = fieldValuesFromForm(form);
    await updateInvitationValues(db(), id, { values, expectedVersion: Number(form.get('version')), reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    // The link-preview picture shows the names and date: draw it again now, so the next share is right at once.
    after(() => ensurePreview(db(), id, 'og').then(() => undefined, (e) => console.error('[og] warm-up failed', e)));
    return done(id);
  } catch (e) {
    return fail(e);
  }
}

export async function extendInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.extend' });
  try {
    const id = ids(form);
    await extendInvitation(db(), id, { amount: Number(form.get('amount')), unit: String(form.get('unit')) as ExtendUnit, reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}

export async function publishInvitationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.publish' });
  try {
    const id = ids(form);
    await setInvitationPublished(db(), id, { published: form.get('published') === 'true', reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}

export async function invitationMusicAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  try {
    const id = ids(form);
    const raw = String(form.get('musicTrackId') ?? '');
    const track = raw ? uuid.safeParse(raw) : null;
    if (track && !track.success) throw new InvitationAdminError('music');
    await changeInvitationMusic(db(), id, { musicTrackId: track ? track.data! : null, reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}

export async function guestMessageStatusAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'guests.moderate' });
  const id = uuid.safeParse(form.get('responseId'));
  const invitationId = uuid.safeParse(form.get('id'));
  if (!id.success || !invitationId.success) return { error: 'invitations.errors.notFound' };
  try {
    const status = form.get('status') === 'HIDDEN' ? 'HIDDEN' : 'VISIBLE';
    await setGuestMessageStatus(db(), id.data, status, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch (e) {
    if (e instanceof GuestResponseError) return { error: 'invitations.errors.notFound' };
    throw e;
  }
  revalidatePath(`/admin/invitations/${invitationId.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function cardOptionsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'documents.generate' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  try {
    const useOwnMessage = form.get('messageMode') === 'custom';
    await updateCardOptions(
      db(),
      id.data,
      {
        message: useOwnMessage ? String(form.get('message') ?? '') : undefined,
        extraLine: String(form.get('extraLine') ?? ''),
        showQr: form.get('showQr') === 'on',
        backTitle: String(form.get('backTitle') ?? ''),
        backMessage: String(form.get('backMessage') ?? ''),
      },
      { adminId: user.id, ipHash: (await requestContext()).ipHash },
    );
  } catch (e) {
    if (e instanceof DocumentError) return { error: `invitations.cardErrors.${e.code}` };
    throw e;
  }
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function removeCustomCardAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'documents.generate' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  await removeCustomCard(db(), id.data, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function guestbookVisibilityAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  await setPublicGuestbook(db(), id.data, form.get('public') === 'true', { type: 'ADMIN', adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function attendanceVisibilityAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  await setPublicAttendance(db(), id.data, form.get('public') === 'true', { type: 'ADMIN', adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

export async function removeSongAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  try {
    const id = ids(form);
    await removeInvitationSong(db(), id, { reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}

export async function removePhotoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  try {
    const id = ids(form);
    await removeInvitationPhoto(db(), id, { position: Number(form.get('position')), reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}


/** Add guest photo sharing to an order (or change its size, or take it off). */
export async function guestPhotosAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  const off = form.get('off') === '1';
  const cap = Number(form.get('cap'));
  const perGuest = Number(form.get('perGuest'));
  const { guestPhotos: pricing } = await getSettings(db());
  if (!off && (!validCap(cap, pricing) || !validPerGuest(perGuest))) return { error: 'invitations.guestPhotosInvalid' };
  await setGuestPhotosByAdmin(db(), id.data, off ? null : { cap, perGuest }, { adminId: user.id, ipHash: (await requestContext()).ipHash }, reasonOf(form));
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

/** A `datetime-local` value read as Baghdad time (UTC+3 all year), or null. */
function baghdadTime(v: FormDataEntryValue | null): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(String(v ?? ''));
  if (!m) return null;
  const t = Date.parse(`${m[1]}T${m[2]}:00Z`) - 3 * 3600_000;
  return Number.isFinite(t) ? new Date(t) : null;
}

/** One customer's own guest-photo upload times (owner, 2026-12-06), or back to the general ones. Audited. */
export async function guestPhotosWindowAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  const id = uuid.safeParse(form.get('id'));
  if (!id.success) return { error: 'invitations.errors.notFound' };
  const reset = form.get('reset') === '1';
  const opensAt = baghdadTime(form.get('opensAt'));
  const closesAt = baghdadTime(form.get('closesAt'));
  if (!reset && (!opensAt || !closesAt || opensAt >= closesAt)) return { error: 'invitations.guestPhotosWindowInvalid' };
  try {
    await setUploadWindow(db(), id.data, reset ? null : { opensAt: opensAt!, closesAt: closesAt! }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch {
    return { error: 'invitations.errors.notFound' };
  }
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

/** Remove one guest photo (e.g. reported). Audited. */
export async function removeGuestPhotoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  const id = uuid.safeParse(form.get('id'));
  const photo = uuid.safeParse(form.get('photo'));
  if (!id.success || !photo.success) return { error: 'invitations.errors.notFound' };
  try {
    await removeGuestPhoto(db(), id.data, photo.data, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  } catch {
    return { error: 'invitations.errors.notFound' };
  }
  revalidatePath(`/admin/invitations/${id.data}`);
  return { ok: true, message: 'invitations.saved', nonce: Date.now() };
}

/** «Change any text» on one invitation (owner, 2026-11-26): rows `from` / `to`, in order. */
export async function invitationTextsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  try {
    const id = ids(form);
    const from = form.getAll('from').map(String);
    const to = form.getAll('to').map(String);
    await setInvitationTextOverrides(db(), id, { overrides: from.map((f, i) => ({ from: f, to: to[i] ?? '' })), reason: reasonOf(form) }, { adminId: user.id, ipHash: (await requestContext()).ipHash });
    return done(id);
  } catch (e) {
    return fail(e);
  }
}
