/**
 * Idempotent setup, run on every deploy after migrations:
 * permissions/roles, the field library, starter sections, and theme
 * versions found in the deployed code.
 */
import { closeDb, db } from '../src/server/db/client';
import { seedRbac } from '../src/server/rbac/seed';
import { seedCatalog } from '../src/server/catalog/seed';
import { seedLegalDrafts, updatePoliciesForUploads, updatePrivacyDraftForAds, updateTermsLifetimeLine } from '../src/server/legal/seed';
import { backfillAccessCodes } from '../src/server/orders/access';
import { syncThemesFromRegistry } from '../src/server/catalog/themes';
import { themeManifests } from '../src/theme-registry';
import { addKurdishNames } from '../src/server/catalog/kurdish-names';
import { applyOwnerSetups } from '../src/server/catalog/owner-setup';
import { applyOwnerTours } from '../src/server/tours/owner-tours';
import { applyOwnerBoards } from '../src/server/board/owner-boards';
import { ensureAddons } from '../src/server/catalog/addons';
import { applyOwnerCards } from '../src/server/extra-cards/owner-cards';

try {
  await seedRbac(db());
  await seedCatalog(db());
  // Before the drafts: an untouched starter draft gets the new sentence first, so its Kurdish is then added as usual.
  await updateTermsLifetimeLine(db());
  await seedLegalDrafts(db());
  // Customers' own songs and photos: who answers for them, and how long they are kept.
  await updatePoliciesForUploads(db());
  await updatePrivacyDraftForAds(db());
  await backfillAccessCodes(db());
  const report = await syncThemesFromRegistry(db(), themeManifests(), { adminId: null, ipHash: null });
  console.log('Seeded permissions, roles, field library and starter sections.');
  console.log('Theme sync:', JSON.stringify(report));
  console.log(`Kurdish added to ${await addKurdishNames(db())} design/package name(s).`);
  for (const line of await applyOwnerSetups(db(), { adminId: null, ipHash: null })) console.log(`Owner setup: ${line}`);
  for (const line of await ensureAddons(db(), { adminId: null, ipHash: null })) console.log(`Add ons: ${line}`);
  for (const line of await applyOwnerTours(db())) console.log(`Owner tour: ${line}`);
  for (const line of await applyOwnerBoards(db())) console.log(`Owner board: ${line}`);
  for (const line of await applyOwnerCards(db())) console.log(`Separate card: ${line}`);
  if (report.conflicts.length) {
    console.error(`ERROR: activated theme versions changed in code: ${report.conflicts.join(', ')}. Create a new version folder instead.`);
    process.exitCode = 1;
  }
} finally {
  await closeDb();
}
