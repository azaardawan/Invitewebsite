'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import { resetInvitationAssetEdits, setInvitationAssetEdits } from '@/server/invitation/admin';
import type { AssetEdit } from '@/lib/asset-edits';

const uuid = z.uuid();

/** Admin → the invitation → Move pieces on this invitation: saves one surface for this invitation only. Audited. */
export async function saveInvitationAssetEditsAction(id: string, surface: string, edits: Record<string, AssetEdit>): Promise<boolean> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  if (!uuid.safeParse(id).success || typeof surface !== 'string') return false;
  await setInvitationAssetEdits(db(), id, surface, edits, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath(`/admin/invitations/${id}`);
  return true;
}

/** Puts every piece of this invitation back where its design places it. Audited. */
export async function resetInvitationAssetEditsAction(id: string): Promise<void> {
  const { user } = await requireAdmin({ permission: 'invitations.edit' });
  if (!uuid.safeParse(id).success) return;
  await resetInvitationAssetEdits(db(), id, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  revalidatePath(`/admin/invitations/${id}`);
}

/** The same for the customer's separate card: its sides are kept as `xcard:front` / `xcard:back`. Audited. */
export async function saveInvitationExtraCardEditsAction(id: string, surface: string, edits: Record<string, AssetEdit>): Promise<boolean> {
  if (typeof surface !== 'string' || !/^card:(front|back)(?:@(?:en|ckb|bdn))?(?:~photos)?$/.test(surface)) return false;
  return saveInvitationAssetEditsAction(id, `x${surface}`, edits);
}
