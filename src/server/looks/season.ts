import 'server-only';
import { cache } from 'react';
import { createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { db, type DbOrTx } from '@/server/db/client';
import { websiteSettings } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import { getSettings } from '@/server/settings/service';
import { settingsData, seasonSettings, type SeasonSettings } from '@/server/settings/schema';
import { secretKey } from '@/server/env';
import { safeEqual } from '@/lib/crypto';
import { activeSeason, isSeasonChoice, type SeasonChoice, type SeasonKey } from '@/lib/seasons';

/** An admin's preview of a seasonal edition (`<choice>.<signature>`), one hour, this browser only. */
export const SEASON_PREVIEW_COOKIE = 'bahja_season_preview';

const sign = (choice: SeasonChoice) => createHmac('sha256', secretKey('TOKEN_SECRET')).update(`season-preview:${choice}`).digest('base64url');
export const seasonPreviewValue = (choice: SeasonChoice) => `${choice}.${sign(choice)}`;

/** Sets the home page's seasonal edition (Admin → Website looks), audited. */
export async function setSeasonChoice(dbx: DbOrTx, input: SeasonSettings, actor: Actor) {
  const next = seasonSettings.parse(input);
  return dbx.transaction(async (tx) => {
    await tx.insert(websiteSettings).values({ id: 1 }).onConflictDoNothing();
    const [row] = await tx.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).for('update');
    const before = settingsData.parse(row?.data ?? {});
    await tx.update(websiteSettings).set({ data: { ...before, season: next }, updatedAt: new Date(), updatedBy: actor.adminId }).where(eq(websiteSettings.id, 1));
    await recordAudit(tx, { ...auditActor(actor), action: 'site_season.choice', objectType: 'website_settings', objectId: '1', before: before.season, after: next });
  });
}

/** The seasonal edition this request's home page shows: an admin's preview, else Settings' choice. Never throws. */
export const seasonForRequest = cache(async (): Promise<SeasonKey | null> => {
  try {
    const [choice, sig] = ((await cookies()).get(SEASON_PREVIEW_COOKIE)?.value ?? '').split('.');
    if (isSeasonChoice(choice) && sig && safeEqual(sig, sign(choice))) return activeSeason(choice, new Date())?.key ?? null;
    const { season } = await getSettings(db());
    return activeSeason(season.choice, new Date())?.key ?? null;
  } catch {
    return null;
  }
});
