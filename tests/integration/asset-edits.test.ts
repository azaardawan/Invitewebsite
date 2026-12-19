import { describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { auditLogs, themeVersions } from '@/server/db/schema';
import { saveAssetEdits } from '@/server/catalog/asset-edits';
import { editsFor } from '@/lib/asset-edits';
import { activeTheme } from '../fixtures';

describe('moving a design’s decorations (owner, 2026-12-02)', () => {
  it('saves per surface, keeps the other surfaces, cleans the values and audits', async () => {
    const shop = await activeTheme();
    const actor = { adminId: shop.admin.id, ipHash: null };
    const [v] = await db().select().from(themeVersions).where(eq(themeVersions.themeId, shop.theme.id));
    await saveAssetEdits(db(), v!.codeRef, 'invitation', { 'deco#0': { x: 0.05, y: 0, s: 1, r: 0 } }, actor);
    const after = await saveAssetEdits(db(), v!.codeRef, 'card:front', { 'bottle#0': { x: 0, y: -0.04, s: 9, r: 0 }, 'x#0': { x: 0, y: 0, s: 1, r: 0 } }, actor);
    expect(after).toEqual({ invitation: { 'deco#0': { x: 0.05, y: 0, s: 1, r: 0 } }, 'card:front': { 'bottle#0': { x: 0, y: -0.04, s: 4, r: 0 } } });
    // Resetting a surface removes it.
    const reset = await saveAssetEdits(db(), v!.codeRef, 'invitation', {}, actor);
    expect(Object.keys(reset)).toEqual(['card:front']);
    const [row] = await db().select().from(themeVersions).where(eq(themeVersions.id, v!.id));
    // Stored marked as kept in the language hierarchy's way (owner, 2026-12-19).
    expect(row!.assetEdits).toEqual({ ...reset, '@chain': 1 });
    const logs = await db().select().from(auditLogs).where(and(eq(auditLogs.objectId, shop.theme.id), eq(auditLogs.action, 'theme.asset_edits_updated')));
    expect(logs).toHaveLength(3);
    await expect(saveAssetEdits(db(), 'nope@1', 'invitation', {}, actor)).rejects.toThrow();
    await expect(saveAssetEdits(db(), v!.codeRef, 'Bad!', {}, actor)).rejects.toThrow();
  });

  it('keeps a piece put back in place in Sorani against the same piece moved in English (owner, 2026-12-19)', async () => {
    const shop = await activeTheme();
    const actor = { adminId: shop.admin.id, ipHash: null };
    const [v] = await db().select().from(themeVersions).where(eq(themeVersions.themeId, shop.theme.id));
    await saveAssetEdits(db(), v!.codeRef, 'card:back@en', { 'deco#0': { x: 0.1, y: 0, s: 1, r: 0 } }, actor);
    const after = await saveAssetEdits(db(), v!.codeRef, 'card:back@ckb', { 'deco#0': { x: 0, y: 0, s: 1, r: 0 }, 'x#0': { x: 0, y: 0, s: 1, r: 0 } }, actor);
    // In place in Sorani (Badini follows it); the other piece in place says nothing and is dropped.
    expect(after['card:back@ckb']).toEqual({ 'deco#0': { x: 0, y: 0, s: 1, r: 0 } });
    expect(editsFor(after, 'card:back', null, 'bdn')!['deco#0']).toEqual({ x: 0, y: 0, s: 1, r: 0 });
    expect(editsFor(after, 'card:back', null, 'ar')!['deco#0']).toEqual({ x: 0.1, y: 0, s: 1, r: 0 });
  });
});
