/**
 * Load test (owner, 2026-12-29), on a TEST COPY only: never point DATABASE_URL at the live database. Puts two designs on
 * sale with a complete package (a couple's design with many photos, a wedding design with photos and a printable card)
 * and makes CUSTOMERS unpaid drafts, half of each. Writes them to OUT (JSON) for `drive.mjs`.
 */
import { writeFileSync } from 'node:fs';
import { eq } from 'drizzle-orm';
import { closeDb, db } from '../../src/server/db/client';
import { adminUsers, invitations, musicTracks, themeVersions, themes } from '../../src/server/db/schema';
import { createPackage } from '../../src/server/catalog/packages';
import sharp from 'sharp';
import { packagesWithShape, transitionTheme, updateThemeSettings } from '../../src/server/catalog/themes';
import { storeAudio, storeImage } from '../../src/server/media/assets';
import { createMusicTrack } from '../../src/server/catalog/music';
import { makeTestOrder } from '../../src/server/orders/test-orders';
import { createDraft } from '../../src/server/orders/drafts';
import type { ThemeManifest } from '../../src/theme-sdk/manifest';

const url = process.env.DATABASE_URL ?? '';
if (!/localhost|127\.0\.0\.1/.test(url) || !/load/.test(url)) throw new Error('Load tests run on a local test copy (a database named …load…) only.');

const KINDS = [
  { kind: 'couple', theme: 'bahjaflix', photos: 12 },
  { kind: 'wedding', theme: 'erbil-hewler', photos: 3 },
] as const;
const customers = Number(process.env.CUSTOMERS ?? 100);

try {
  const actor = { adminId: null, ipHash: null };
  const [admin] = (await db().select().from(adminUsers).limit(1)).length
    ? await db().select().from(adminUsers).limit(1)
    : await db().insert(adminUsers).values({ email: 'owner@bahja.test', name: 'Owner', passwordHash: 'x', mustChangePassword: false }).returning();
  const out: { kind: string; theme: string; photos: number; previewToken: string; packageId: string }[] = [];
  for (const k of KINDS) {
    const [row] = await db().select({ theme: themes, version: themeVersions }).from(themes).innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId)).where(eq(themes.key, k.theme));
    if (!row) throw new Error(`${k.theme} not registered`);
    const m = row.version.manifest as ThemeManifest;
    let pkg = (await packagesWithShape(db(), row.theme.id)).find((p) => p.status === 'ACTIVE');
    pkg ??= { ...(await createPackage(db(), row.theme.id, { name: { ar: 'الكاملة', en: 'Complete' }, priceIqd: 90000, fieldKeys: [...m.fields], featureKeys: [...m.features] }, actor)) } as never;
    if (!row.theme.coverAssetId || !row.theme.musicTrackId) {
      const cover = await storeImage(db(), await sharp({ create: { width: 420, height: 600, channels: 3, background: '#d8c3a5' } }).png().toBuffer(), { uploadedBy: null });
      const frame = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x64]), Buffer.alloc(413)]);
      const audio = await storeAudio(db(), Buffer.concat(Array.from({ length: 90 }, () => frame)), { uploadedBy: null });
      const [had] = await db().select().from(musicTracks).where(eq(musicTracks.assetId, audio.id));
      const song = had ?? (await createMusicTrack(db(), { title: `load-${k.theme}-${Date.now()}`, assetId: audio.id }, actor));
      await updateThemeSettings(db(), row.theme.id, { name: row.theme.name, sectionId: row.theme.sectionId, coverAssetId: cover.id, musicTrackId: song.id }, actor);
    }
    if (row.theme.status === 'DEVELOPMENT') await transitionTheme(db(), row.theme.id, 'READY_FOR_REVIEW', actor);
    if (row.theme.status !== 'ACTIVE') await transitionTheme(db(), row.theme.id, 'ACTIVE', actor);
    // A test order gives words that pass every check of this design; the customers' drafts use the same.
    const sample = await makeTestOrder(db(), { themeId: row.theme.id, level: 'small', locale: 'en' }, { adminId: admin!.id, ipHash: null });
    const [inv] = await db().select().from(invitations).where(eq(invitations.id, sample.invitationId));
    for (let i = 0; i < customers / KINDS.length; i++) {
      const d = await createDraft(db(), { themeKey: k.theme, packageId: pkg!.id, locale: 'en', values: inv!.fieldValues as Record<string, string> }, { ipHash: null, userAgent: 'load' });
      out.push({ kind: k.kind, theme: k.theme, photos: k.photos, previewToken: d.previewToken, packageId: pkg!.id });
    }
  }
  writeFileSync(process.env.OUT ?? 'load-customers.json', JSON.stringify(out));
  console.log(`${out.length} customers ready`);
} finally {
  await closeDb();
}
