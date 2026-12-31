import { beforeAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { and, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { assets, auditLogs, invitations, themes, themeVersions } from '@/server/db/schema';
import { storage } from '@/server/storage';
import { syncThemesFromRegistry, transitionTheme, updateThemeSettings } from '@/server/catalog/themes';
import { createPackage } from '@/server/catalog/packages';
import { createMusicTrack } from '@/server/catalog/music';
import { changeInvitationMusic } from '@/server/invitation/admin';
import { storeAudio, storeImage } from '@/server/media/assets';
import { createDraft } from '@/server/orders/drafts';
import { makeTestOrder } from '@/server/orders/test-orders';
import { invitationRenderData } from '@/server/invitation/load';
import { runHousekeeping } from '@/server/housekeeping';
import { deleteOrphanStatueFiles, ownStatue, removeStatue, setReadyBeast, setStatue, setStatueLook, statuePossible } from '@/server/statue/statue';
import { randomToken } from '@/lib/crypto';
import museum from '../../themes/museum-for-two/v6/manifest';
import { activeTheme } from '../fixtures';
import { ctx, makeMp3, uniqueKey } from '../helpers';

/** A statue made for one customer, put in their museum by the owner (2026-12-31). */
const key = uniqueKey('statue');
const sold = { ...museum, key, version: 1, statue: undefined, beast: undefined, features: ['photos' as const, 'voice_note' as const], validStates: museum.validStates.filter((v) => !(v.features as readonly string[]).includes('music')) };
const able = { ...museum, key, version: 2 };
const BOX = Buffer.from('v 0 0 0\nv 2 0 0\nv 0 6 0\nv 0 0 2\nf 1 3 2\nf 1 2 4\nf 1 4 3\nf 2 3 4\n');
let shop: { themeId: string; packageId: string; actor: { adminId: string; ipHash: null } };
const fresh = async (id: string) => (await db().select().from(invitations).where(eq(invitations.id, id)))[0]!;
const paid = async () => fresh((await makeTestOrder(db(), { themeId: shop.themeId, level: 'small', locale: 'ar' }, shop.actor)).invitationId);
const codeOf = async (id: string) => (await invitationRenderData(db(), await fresh(id), 'live')).codeRef;

beforeAll(async () => {
  const base = await activeTheme();
  await syncThemesFromRegistry(db(), [sold], base.actor, { complete: false });
  const [t] = await db().select().from(themes).where(eq(themes.key, key));
  const cover = await storeImage(db(), await sharp({ create: { width: 331, height: 431, channels: 3, background: '#130' } }).png().toBuffer(), { uploadedBy: null });
  await updateThemeSettings(db(), t!.id, { name: t!.name, sectionId: t!.sectionId, coverAssetId: cover.id, musicTrackId: null }, base.actor);
  const p = await createPackage(db(), t!.id, { name: { ar: 'Full', en: 'Full' }, priceIqd: 25000, fieldKeys: ['person_1_name', 'person_2_name'], featureKeys: ['photos', 'voice_note'] }, base.actor);
  await transitionTheme(db(), t!.id, 'READY_FOR_REVIEW', base.actor);
  await transitionTheme(db(), t!.id, 'ACTIVE', base.actor);
  shop = { themeId: t!.id, packageId: p.id, actor: { adminId: base.actor.adminId!, ipHash: null } };
}, 60_000);

describe('a customer’s own statue', () => {
  it('needs a version of the design that has a place for it', async () => {
    const inv = await paid();
    expect(await statuePossible(db(), inv)).toBe(false);
    await expect(setStatue(db(), inv.id, BOX, 'a.obj', shop.actor)).rejects.toMatchObject({ code: 'notSupported' });
    await syncThemesFromRegistry(db(), [sold, able], shop.actor, { complete: false });
    expect(await statuePossible(db(), inv)).toBe(true);
  }, 60_000);

  it('only that order moves to it, with its statue; its size is kept; everyone else’s museum stays as it was', async () => {
    const [inv, other] = [await paid(), await paid()];
    await setStatue(db(), inv.id, BOX, 'a.obj', shop.actor);
    expect([await codeOf(inv.id), await codeOf(other.id)]).toEqual([`${key}@2`, `${key}@1`]);
    const [v] = await db().select().from(themeVersions).where(and(eq(themeVersions.themeId, shop.themeId), eq(themeVersions.version, 2)));
    expect(v!.frozenAt).not.toBeNull();
    await setStatueLook(db(), inv.id, { size: 1.1, turn: -90, colours: true }, shop.actor);
    await expect(setStatueLook(db(), inv.id, { size: 9, turn: 0 }, shop.actor)).rejects.toMatchObject({ code: 'invalid' });
    const { props } = await invitationRenderData(db(), await fresh(inv.id), 'live');
    expect(props.statue).toEqual({ src: expect.stringMatching(/^\/media\/statues\/.+\.glb$/), size: 1.1, turn: -90, colours: true });
    expect(props.wording).toEqual((await invitationRenderData(db(), inv, 'live')).props.wording);
    expect((await invitationRenderData(db(), await fresh(other.id), 'live')).props.statue).toBeNull();
    const log = await db().select().from(auditLogs).where(eq(auditLogs.objectId, inv.id));
    expect(log.map((l) => l.action)).toEqual(expect.arrayContaining(['invitation.statue_set', 'invitation.statue_look']));
  }, 60_000);

  it('another replaces it, and taking it away brings the usual one back; no file stays behind', async () => {
    const inv = await paid();
    const file = async () => {
      const [a] = await db().select().from(assets).where(eq(assets.id, (await fresh(inv.id)).statueAssetId!));
      return a!.storageKey;
    };
    await setStatue(db(), inv.id, BOX, 'a.obj', shop.actor);
    const first = await file();
    await setStatue(db(), inv.id, BOX, 'b.obj', shop.actor);
    const second = await file();
    expect(await storage().get(first)).toBeNull();
    await expect(setStatue(db(), inv.id, Buffer.from('no'), 'c.glb', shop.actor)).rejects.toMatchObject({ code: 'notModel' });
    expect(await file()).toBe(second);
    await removeStatue(db(), inv.id, shop.actor);
    expect(await storage().get(second)).toBeNull();
    expect(await ownStatue(db(), await fresh(inv.id))).toBeNull();
  }, 60_000);

  it('something else may stand in place of the dinosaur, beside the statue and without it', async () => {
    const inv = await paid();
    await setStatue(db(), inv.id, BOX, 'duck.obj', shop.actor, 'beast');
    let now = await fresh(inv.id);
    expect([now.statueAssetId, await codeOf(inv.id)]).toEqual([null, `${key}@2`]);
    expect((await invitationRenderData(db(), now, 'live')).props).toMatchObject({ statue: null, beast: { src: expect.stringMatching(/^\/media\/statues\/.+\.glb$/), size: 1, turn: 0, colours: true } });
    await setStatue(db(), inv.id, BOX, 'a.obj', shop.actor);
    await setStatueLook(db(), inv.id, { size: 1.2, turn: 30, colours: true }, shop.actor, 'beast');
    now = await fresh(inv.id);
    expect((await invitationRenderData(db(), now, 'live')).props).toMatchObject({ statue: { size: 1, turn: 0 }, beast: { size: 1.2, turn: 30 } });
    // Nobody's leftovers: both files are in use.
    await deleteOrphanStatueFiles(db(), new Date(Date.now() + 7_200_000));
    expect((await fresh(inv.id)).beastAssetId).toBe(now.beastAssetId);
    // Our own duck, chosen without uploading, at the owner's size.
    await setReadyBeast(db(), inv.id, 'duck', shop.actor);
    expect(await ownStatue(db(), await fresh(inv.id), 'beast')).toMatchObject({ name: 'duck.glb', size: 1.2, turn: 0, colours: true });
    await removeStatue(db(), inv.id, shop.actor, 'beast');
    now = await fresh(inv.id);
    expect([now.beastAssetId, Boolean(now.statueAssetId)]).toEqual([null, true]);
  }, 60_000);

  it('an order not paid yet stays on the version on sale', async () => {
    const d = await createDraft(db(), { themeKey: key, packageId: shop.packageId, locale: 'en', values: {} }, { ...ctx, ipHash: randomToken(8) });
    await expect(setStatue(db(), d.invitationId, BOX, 'a.obj', shop.actor)).rejects.toMatchObject({ code: 'notPaid' });
    expect((await fresh(d.invitationId)).statueAssetId).toBeNull();
  }, 60_000);

  it('a song the owner chooses plays though the order’s package has none', async () => {
    const inv = await paid();
    const song = await storeAudio(db(), makeMp3(3), { uploadedBy: null });
    const track = await createMusicTrack(db(), { title: uniqueKey('museum-song'), assetId: song.id }, shop.actor);
    await changeInvitationMusic(db(), inv.id, { musicTrackId: track.id, reason: 'asked for a song' }, shop.actor);
    expect(await codeOf(inv.id)).toBe(`${key}@2`);
    expect((await invitationRenderData(db(), await fresh(inv.id), 'live')).props.music?.src).toBeTruthy();
    await changeInvitationMusic(db(), inv.id, { musicTrackId: null, reason: 'no song after all' }, shop.actor);
    expect((await invitationRenderData(db(), await fresh(inv.id), 'live')).props.music).toBeNull();
  }, 60_000);

  it('is deleted with the customer’s photos', async () => {
    const inv = await paid();
    await setStatue(db(), inv.id, BOX, 'a.obj', shop.actor);
    await setStatue(db(), inv.id, BOX, 'duck.obj', shop.actor, 'beast');
    await db().update(invitations).set({ expiresAt: new Date(Date.now() - 400 * 86_400_000) }).where(eq(invitations.id, inv.id));
    await runHousekeeping(db(), new Date(), { prepareKeepsakes: false });
    expect(await fresh(inv.id)).toMatchObject({ statueAssetId: null, beastAssetId: null });
  }, 60_000);
});
