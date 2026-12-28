/**
 * E2E fixture: puts «Museum for Two» on sale (allowed in development) with one package (its photo and a voice note),
 * then creates an empty English draft. Prints { previewToken }.
 */
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { closeDb, db } from '../../src/server/db/client';
import { themes } from '../../src/server/db/schema';
import { createPackage } from '../../src/server/catalog/packages';
import { packagesWithShape, transitionTheme, updateThemeSettings } from '../../src/server/catalog/themes';
import { storeImage } from '../../src/server/media/assets';
import { createDraft } from '../../src/server/orders/drafts';
import { randomToken } from '../../src/lib/crypto';

/** Another edition of it: MUSEUM=christmas-museum. */
const KEY = process.env.MUSEUM ?? 'museum-for-two';

try {
  const actor = { adminId: null, ipHash: null };
  const [t] = await db().select().from(themes).where(eq(themes.key, KEY));
  if (!t) throw new Error(`${KEY} not registered (run db:seed)`);
  const cover = await storeImage(db(), await sharp({ create: { width: 420, height: 600, channels: 3, background: '#103932' } }).png().toBuffer(), { uploadedBy: null });
  await updateThemeSettings(db(), t.id, { name: t.name, sectionId: t.sectionId, coverAssetId: t.coverAssetId ?? cover.id, musicTrackId: t.musicTrackId }, actor);
  const packageId =
    (await packagesWithShape(db(), t.id)).find((p) => p.status === 'ACTIVE')?.id ??
    (await createPackage(db(), t.id, { name: { ar: 'المتحف', en: 'The museum' }, priceIqd: 50000, fieldKeys: ['person_1_name', 'person_2_name'], featureKeys: ['photos', 'voice_note'] }, actor)).id;
  if (t.status === 'DEVELOPMENT') await transitionTheme(db(), t.id, 'READY_FOR_REVIEW', actor);
  if (t.status !== 'ACTIVE') await transitionTheme(db(), t.id, 'ACTIVE', actor);
  const d = await createDraft(db(), { themeKey: KEY, packageId, locale: 'en', values: {} }, { ipHash: randomToken(8), userAgent: 'e2e' });
  console.log(JSON.stringify({ previewToken: d.previewToken }));
} finally {
  await closeDb();
}
