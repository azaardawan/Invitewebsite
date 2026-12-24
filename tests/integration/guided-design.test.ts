import { beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { and, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { assets, auditLogs, invitations, themes } from '@/server/db/schema';
import { storage } from '@/server/storage';
import { syncThemesFromRegistry, transitionTheme, updateThemeSettings } from '@/server/catalog/themes';
import { createPackage } from '@/server/catalog/packages';
import { storeImage } from '@/server/media/assets';
import { createDraft } from '@/server/orders/drafts';
import { createOrder } from '@/server/orders/checkout';
import { makeTestOrder } from '@/server/orders/test-orders';
import { invitationRenderData } from '@/server/invitation/load';
import { templateState } from '@/server/storefront/order';
import { setTemplateText } from '@/server/template/text';
import { setPhoto } from '@/server/photos/photos';
import { handleVoiceRequest } from '@/server/voice/http';
import { deleteOrphanVoiceFiles } from '@/server/voice/voice';
import { runHousekeeping } from '@/server/housekeeping';
import { randomToken } from '@/lib/crypto';
import museum from '../../themes/museum-for-two/v1/manifest';
import { activeTheme } from '../fixtures';
import { ctx, uniqueKey } from '../helpers';

/** Guided designs (Museum for Two, 2026-12-24): filled in the design's own form, with a letter, choices and a voice note. */
const dir = mkdtempSync(path.join(tmpdir(), 'bahja-guided-test-'));
const manifest = { ...museum, key: uniqueKey('guided') };
let shop: { themeId: string; full: string; silent: string; adminId: string };
let sound: Buffer;

const fresh = async (id: string) => (await db().select().from(invitations).where(eq(invitations.id, id)))[0]!;
async function draft(packageId = shop.full) {
  const d = await createDraft(db(), { themeKey: manifest.key, packageId, locale: 'en', values: {} }, { ...ctx, ipHash: randomToken(8) });
  return { ...d, inv: await fresh(d.invitationId) };
}
const voice = (inv: typeof invitations.$inferSelect, body: Buffer | string = sound) =>
  handleVoiceRequest(db(), new Request('http://localhost/p/x/voice', { method: 'POST', body: body as BodyInit }), inv, { ipHash: null, published: false });

beforeAll(async () => {
  const file = path.join(dir, 'voice.webm');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=300:duration=75', '-c:a', 'libopus', file]);
  sound = readFileSync(file);
  const base = await activeTheme();
  await syncThemesFromRegistry(db(), [manifest], base.actor, { complete: false });
  const [t] = await db().select().from(themes).where(eq(themes.key, manifest.key));
  const cover = await storeImage(db(), await sharp({ create: { width: 331, height: 431, channels: 3, background: '#130' } }).png().toBuffer(), { uploadedBy: null });
  await updateThemeSettings(db(), t!.id, { name: t!.name, sectionId: t!.sectionId, coverAssetId: cover.id, musicTrackId: null }, base.actor);
  const pkg = (name: string, priceIqd: number, featureKeys: ('photos' | 'voice_note')[]) => createPackage(db(), t!.id, { name: { ar: name, en: name }, priceIqd, fieldKeys: ['person_1_name', 'person_2_name'], featureKeys }, base.actor);
  const full = await pkg('Full', 50000, ['photos', 'voice_note']);
  const silent = await pkg('Silent', 40000, ['photos']);
  await transitionTheme(db(), t!.id, 'READY_FOR_REVIEW', base.actor);
  await transitionTheme(db(), t!.id, 'ACTIVE', base.actor);
  shop = { themeId: t!.id, full: full.id, silent: silent.id, adminId: base.actor.adminId! };
}, 60_000);

describe('the form’s texts', () => {
  it('ready lines follow the language; the customer’s own stay; the letter keeps its lines', async () => {
    const { inv } = await draft();
    const before = (await templateState(inv, manifest)).guide!;
    expect(before.values['wording:letter']).toBe('');
    expect(before.values['wording:gift']).toBe('guest');
    await setTemplateText(db(), inv, 'wording:letter', 'My love,\n\nThank you.');
    await setTemplateText(db(), inv, 'wording:plinth', 'Us, in marble');
    await setTemplateText(db(), await fresh(inv.id), 'language', 'ckb');
    const now = await fresh(inv.id);
    const after = (await templateState(now, manifest)).guide!;
    expect(after.designLocale).toBe('ckb');
    expect(after.values['wording:portrait']).not.toBe(before.values['wording:portrait']);
    expect(after.values['wording:plinth']).toBe('Us, in marble');
    const { props } = await invitationRenderData(db(), now, 'preview');
    expect(props.wording.letter).toBe('My love,\n\nThank you.');
    expect(props.wording.dreamHome).toBe('');
  });

  it('only its own choices, and no language change once published', async () => {
    const { inv } = await draft();
    await expect(setTemplateText(db(), inv, 'wording:gift', 'a pony')).rejects.toMatchObject({ code: 'invalidChoice' });
    await expect(setTemplateText(db(), inv, 'language', 'fr')).rejects.toMatchObject({ code: 'invalidChoice' });
    await expect(setTemplateText(db(), inv, 'language', 'ar', new Date(), { published: true })).rejects.toMatchObject({ code: 'unknownKey' });
    await setTemplateText(db(), inv, 'wording:gift', 'bear');
    expect((await fresh(inv.id)).wording.gift).toBe('bear');
  });

  it('cannot be ordered without the letter and a dream', async () => {
    const { inv, previewToken } = await draft();
    const order = () =>
      createOrder(db(), { previewToken, customer: { name: 'Sara', phone: '0770 123 4567', email: 'sara@example.com' }, acceptedTerms: true, idempotencyKey: randomToken(18) }, { ...ctx, ipHash: randomToken(8) });
    await setTemplateText(db(), inv, 'field:person_1_name', 'Aram');
    await setTemplateText(db(), inv, 'field:person_2_name', 'Noor');
    await setPhoto(db(), inv, 0, await sharp({ create: { width: 900, height: 900, channels: 3, background: '#a86' } }).jpeg().toBuffer());
    await expect(order()).rejects.toMatchObject({ code: 'textsMissing' });
    await setTemplateText(db(), inv, 'wording:letter', 'Hello');
    await expect(order()).rejects.toMatchObject({ code: 'textsMissing' });
    await setTemplateText(db(), inv, 'wording:dreamJourney', 'The sea');
    await expect(order()).resolves.toBeTruthy();
  });
});

describe('the voice note', () => {
  it('is cut to a minute, replaced and removed with its file; audited without its content', async () => {
    const { inv } = await draft();
    const res = await voice(inv);
    expect(res.status).toBe(200);
    const saved = ((await res.json()) as { voice: { src: string; durationSeconds: number } }).voice;
    expect(saved.durationSeconds).toBe(60);
    expect((await invitationRenderData(db(), await fresh(inv.id), 'preview')).props.voice).toEqual(saved);
    const first = (await fresh(inv.id)).voiceAssetId!;
    const [file] = await db().select().from(assets).where(eq(assets.id, first));
    expect((await voice(await fresh(inv.id))).status).toBe(200);
    expect(await storage().get(file!.storageKey)).toBeNull();
    const logs = await db().select().from(auditLogs).where(and(eq(auditLogs.objectId, inv.id), eq(auditLogs.action, 'voice.set')));
    expect(logs[0]?.after).toEqual({ published: false });
    await handleVoiceRequest(db(), new Request('http://localhost/p/x/voice', { method: 'DELETE' }), await fresh(inv.id), { ipHash: null, published: false });
    expect((await fresh(inv.id)).voiceAssetId).toBeNull();
  }, 30_000);

  it('only for packages that have it, and only sound', async () => {
    expect((await voice((await draft(shop.silent)).inv)).status).toBe(400);
    const bad = await voice((await draft()).inv, 'not a recording at all '.repeat(100));
    expect(await bad.json()).toEqual({ error: 'unsupportedAudio' });
  });

  it('is deleted with the guest data, and when nothing uses it', async () => {
    const { inv } = await draft();
    await voice(inv);
    const result = await runHousekeeping(db(), new Date(Date.now() + 32 * 86400_000), { prepareKeepsakes: false });
    expect(result.voicesDeleted).toBeGreaterThanOrEqual(1);
    expect((await fresh(inv.id)).voiceAssetId).toBeNull();
    const other = (await draft()).inv;
    await voice(other);
    await db().update(invitations).set({ voiceAssetId: null }).where(eq(invitations.id, other.id));
    expect(await deleteOrphanVoiceFiles(db())).toBe(0);
    expect(await deleteOrphanVoiceFiles(db(), new Date(Date.now() + 2 * 3600_000))).toBeGreaterThanOrEqual(1);
  }, 30_000);
});

describe('test orders', () => {
  it.each(['small', 'medium', 'max'] as const)('%s: ordered and paid like a customer’s', async (level) => {
    const made = await makeTestOrder(db(), { themeId: shop.themeId, level, locale: 'ar' }, { adminId: shop.adminId, ipHash: null });
    const inv = await fresh(made.invitationId);
    expect(inv.wording.letter).toBeTruthy();
    expect(Boolean(inv.voiceAssetId)).toBe(level !== 'small');
  }, 60_000);
});
