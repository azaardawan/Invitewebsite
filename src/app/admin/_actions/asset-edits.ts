'use server';

import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import { saveAssetEdits } from '@/server/catalog/asset-edits';
import type { AssetEdit } from '@/lib/asset-edits';

/** Admin → the design → Move decorations: saves one surface's placement for a design version. Audited. */
export async function saveAssetEditsAction(codeRef: string, surface: string, edits: Record<string, AssetEdit>): Promise<boolean> {
  const { user } = await requireAdmin({ permission: 'themes.manage' });
  if (typeof codeRef !== 'string' || !/^[a-z0-9-]+@\d+$/.test(codeRef)) return false;
  await saveAssetEdits(db(), codeRef, surface, edits, { adminId: user.id, ipHash: (await requestContext()).ipHash });
  return true;
}
