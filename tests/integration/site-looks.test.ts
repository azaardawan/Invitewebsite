import { beforeAll, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { auditLogs, siteLooks } from '@/server/db/schema';
import { CatalogError } from '@/server/catalog/common';
import { getSettings } from '@/server/settings/service';
import { createLook, currentLook, deleteLook, setLookChoice, updateLook } from '@/server/looks/looks';
import { storeFont } from '@/server/media/assets';
import { makeAdmin } from '../helpers';

let actor: { adminId: string; ipHash: null };
beforeAll(async () => {
  actor = { adminId: (await makeAdmin()).id, ipHash: null };
});

describe('website looks (Admin → Website looks)', () => {
  it('saves a look with only its changed colours, audited without its preview key', async () => {
    const look = await createLook(db(), { name: 'Winter', startsOn: '', endsOn: '', design: { colors: { accent: '#6e1f33', canvas: '#eef4fa' } } }, actor);
    expect(look.design.colors).toEqual({ canvas: '#eef4fa' });
    expect(look.previewKey).toMatch(/^[0-9a-f]{32}$/);
    const [audit] = await db().select().from(auditLogs).where(and(eq(auditLogs.action, 'site_look.created'), eq(auditLogs.objectId, look.id)));
    expect(JSON.stringify(audit!.after)).not.toContain(look.previewKey);
    await deleteLook(db(), look.id, actor);
  });

  it('refuses an end before the start, and pictures or fonts that are not there', async () => {
    await expect(createLook(db(), { name: 'x', startsOn: '2027-01-10', endsOn: '2027-01-01', design: {} }, actor)).rejects.toBeInstanceOf(CatalogError);
    await expect(
      createLook(db(), { name: 'x', startsOn: '', endsOn: '', design: { art: { logo: '11111111-1111-4111-8111-111111111111' } } }, actor),
    ).rejects.toBeInstanceOf(CatalogError);
    // a font where a picture belongs
    const font = await storeFont(db(), Buffer.concat([Buffer.from('wOF2'), Buffer.from(String(Date.now()).padEnd(60, 'x'))]), { uploadedBy: null });
    await expect(createLook(db(), { name: 'x', startsOn: '', endsOn: '', design: { art: { logo: font.id } } }, actor)).rejects.toBeInstanceOf(CatalogError);
    const ok = await createLook(db(), { name: 'Font', startsOn: '', endsOn: '', design: { fonts: { heading: { asset: font.id } } } }, actor);
    expect(font.storageKey).toMatch(/^fonts\/.+\.woff2$/);
    await deleteLook(db(), ok.id, actor);
  });

  it('switches a look on now, back to the dates, and deleting the look switched on goes back to the dates', async () => {
    const now = new Date();
    const day = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
    const dated = await createLook(db(), { name: 'Dated', startsOn: day(new Date(now.getTime() - 86400_000)), endsOn: day(new Date(now.getTime() + 86400_000)), design: {} }, actor);
    const manual = await createLook(db(), { name: 'Manual', startsOn: '', endsOn: '', design: {} }, actor);

    await setLookChoice(db(), { choice: 'auto' }, actor);
    expect((await currentLook(db()))?.id).toBe(dated.id);
    await setLookChoice(db(), { choice: manual.id }, actor);
    expect((await currentLook(db()))?.id).toBe(manual.id);
    await setLookChoice(db(), { choice: 'default' }, actor);
    expect(await currentLook(db())).toBeNull();

    await setLookChoice(db(), { choice: manual.id }, actor);
    await deleteLook(db(), manual.id, actor);
    expect((await getSettings(db())).looks.choice).toBe('auto');
    expect((await currentLook(db()))?.id).toBe(dated.id);

    // its dates moved into the past: off by itself
    await updateLook(db(), dated.id, { name: 'Dated', startsOn: '2020-01-01', endsOn: '2020-01-31', design: {} }, actor);
    expect(await currentLook(db())).toBeNull();
    await expect(setLookChoice(db(), { choice: manual.id }, actor)).rejects.toBeInstanceOf(CatalogError);
    await deleteLook(db(), dated.id, actor);
    expect(await db().select().from(siteLooks).where(eq(siteLooks.id, dated.id))).toHaveLength(0);
  });
});
