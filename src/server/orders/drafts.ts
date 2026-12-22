import 'server-only';
import { invitationNames } from '@/catalog/fields';
import { and, eq, gt, inArray, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { invitations, themeVersions } from '@/server/db/schema';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import type { Locale } from '@/i18n/config';
import { invitationPublicId, slugFromNames } from '@/lib/ids';
import type { RequestContext } from '@/server/auth/request-context';
import { consumeRateLimit } from '@/server/rate-limit';
import { OrderError, PREVIEW_TTL_MS, fieldDefs, loadPurchasable } from './common';
import { newPreviewToken, previewTokenHash } from './tokens';
import { trackEvent } from '@/server/analytics/events';
import { validateFieldValues } from './validation';
import { extrasUpdate, prestoreSignatures, type OrderExtras } from './extras';
import { occasionSectionId, placeOptionalIn, themeOccasions } from '@/server/catalog/occasions';

/** `occasion`: which occasion (section key) the invitation is for, for a design sold in several. */
export type DraftInput = { themeKey: string; packageId: string; locale: Locale; values: Record<string, unknown>; extras?: OrderExtras; occasion?: string };

/** Step 1 of buying: the customer's details become a private draft with a preview link. */
/** `test`: the owner's test order (src/server/orders/test-orders.ts): any design and package, not counted in analytics. */
export async function createDraft(db: DbOrTx, input: DraftInput, ctx: RequestContext, now = new Date(), opts: { test?: boolean } = {}) {
  if (ctx.ipHash && !(await consumeRateLimit(db, `draft:${ctx.ipHash}`, 30, 3600, now))) throw new OrderError('rateLimited');
  const p = await loadPurchasable(db, input.themeKey, input.packageId, opts);
  // A design sold in several occasions needs to know which one this is; one occasion needs nothing.
  const occasions = await themeOccasions(db, p.theme.id, p.theme.sectionId);
  let sectionId = p.theme.sectionId;
  let occasionMissing = false;
  if (occasions.length > 1) {
    const chosen = input.occasion && occasions.includes(input.occasion) ? await occasionSectionId(db, p.theme.id, p.theme.sectionId, input.occasion) : null;
    if (chosen) sectionId = chosen;
    else occasionMissing = true;
  }
  // A birthday's place is the customer's choice.
  const optionalPlace = !occasionMissing && (await placeOptionalIn(db, sectionId));
  // A template design is filled in place after this step: its texts may all still be empty (checkout needs them).
  const partial = (p.version.manifest as ThemeManifest).editor === 'template';
  const result = validateFieldValues(input.values, p.pkg.fieldKeys, p.defs, now, { optionalPlace, partial });
  if (occasionMissing) throw new OrderError('invalidFields', { ...(result.ok ? {} : result.errors), occasion: 'required' });
  if (!result.ok) throw new OrderError('invalidFields', result.errors);
  // Card back, signature and colour set (only what the package includes).
  const extra = await extrasUpdate(
    db,
    {
      themeId: p.theme.id,
      sectionId,
      featureKeys: p.pkg.featureKeys,
      fieldKeys: p.pkg.fieldKeys,
      cardOptions: {},
      signatureAssetId: null,
      signature2AssetId: null,
      colors: null,
      paletteIds: p.pkg.paletteIds,
      wordingLines: (p.version.manifest as ThemeManifest).wording,
      wording: {},
      switchDefs: (p.version.manifest as ThemeManifest).switches,
      switches: {},
      cardShapes: (p.version.manifest as ThemeManifest).print?.shapes?.map((x) => x.key),
      online: (p.version.manifest as ThemeManifest).onlineInvitation !== false,
      locale: input.locale,
    },
    input.extras ?? {},
  );

  const token = newPreviewToken();
  for (let attempt = 0; attempt < 5; attempt++) {
    const inserted = await db
      .insert(invitations)
      .values({
        publicId: invitationPublicId(),
        slug: slugFromNames(invitationNames(result.values)),
        themeId: p.theme.id,
        themeVersionId: p.version.id,
        packageId: p.pkg.id,
        sectionId,
        locale: input.locale,
        fieldValues: result.values,
        fieldKeys: p.pkg.fieldKeys,
        featureKeys: p.pkg.featureKeys,
        lifetime: p.pkg.lifetime,
        photoLimit: p.pkg.photoLimit,
        videoLimit: p.pkg.videoLimit,
        paletteIds: p.pkg.paletteIds,
        musicTrackId: p.theme.musicTrackId,
        ...extra,
        previewTokenHash: previewTokenHash(token),
        previewExpiresAt: new Date(now.getTime() + PREVIEW_TTL_MS),
      })
      .onConflictDoNothing({ target: invitations.publicId })
      .returning({ id: invitations.id, publicId: invitations.publicId });
    if (inserted[0]) {
      if (!opts.test) await trackEvent(db, { name: 'order_started', locale: input.locale, themeId: p.theme.id, packageId: p.pkg.id, invitationId: inserted[0].id, occurredAt: now });
      return { previewToken: token, invitationId: inserted[0].id };
    }
  }
  throw new Error('Could not allocate a unique invitation id');
}

/** Finds a draft/awaiting-payment invitation by its preview token (valid and unexpired). */
export async function findByPreviewToken(db: DbOrTx, token: string, now = new Date()) {
  if (!token || token.length > 100) return null;
  const [row] = await db
    .select()
    .from(invitations)
    .where(
      and(
        eq(invitations.previewTokenHash, previewTokenHash(token)),
        gt(invitations.previewExpiresAt, now),
        inArray(invitations.status, ['DRAFT', 'AWAITING_PAYMENT']),
      ),
    );
  return row ?? null;
}

/** Edits of one draft per hour, and from one visitor per hour (each can carry two signature drawings to process). */
export const DRAFT_EDIT_LIMITS = { perDraftPerHour: 60, perIpPerHour: 120 } as const;

/** The customer corrects their details before paying; each edit extends the preview window. */
export async function updateDraft(
  db: DbOrTx,
  token: string,
  input: { values: Record<string, unknown>; locale?: Locale; extras?: OrderExtras },
  now = new Date(),
  ctx: { ipHash: string | null } = { ipHash: null },
) {
  const found = await findByPreviewToken(db, token, now);
  if (!found) throw new OrderError('previewExpired');
  if (found.status !== 'DRAFT') throw new OrderError('locked');
  if (
    !(await consumeRateLimit(db, `draft-edit:${found.id}`, DRAFT_EDIT_LIMITS.perDraftPerHour, 3600, now)) ||
    (ctx.ipHash && !(await consumeRateLimit(db, `draft-edit:ip:${ctx.ipHash}`, DRAFT_EDIT_LIMITS.perIpPerHour, 3600, now)))
  ) {
    throw new OrderError('rateLimited');
  }
  // New signatures are processed and stored first, outside the transaction (see prestoreSignatures).
  const stored = await prestoreSignatures(db, found.featureKeys, input.extras ?? {}, input.extras?.extraCard ? input.extras.extraCard.on : found.extraCard !== null);

  return db.transaction(async (tx) => {
    // Never wait long for another edit of the same draft while holding a connection.
    await tx.execute(sql`set local lock_timeout = '5s'`);
    const draft = await findByPreviewToken(tx, token, now);
    if (!draft) throw new OrderError('previewExpired');
    const [locked] = await tx.select().from(invitations).where(eq(invitations.id, draft.id)).for('update');
    if (locked!.status !== 'DRAFT') throw new OrderError('locked');
    const [version] = await tx.select({ manifest: themeVersions.manifest }).from(themeVersions).where(eq(themeVersions.id, locked!.themeVersionId));
    const result = validateFieldValues(input.values, locked!.fieldKeys, await fieldDefs(tx, locked!.fieldKeys, locked!.themeVersionId), now, {
      optionalPlace: await placeOptionalIn(tx, locked!.sectionId),
      partial: (version?.manifest as ThemeManifest | undefined)?.editor === 'template',
      stored: locked!.fieldValues,
    });
    if (!result.ok) throw new OrderError('invalidFields', result.errors);
    const extra = await extrasUpdate(
      tx,
      {
        ...locked!,
        wordingLines: (version?.manifest as ThemeManifest | undefined)?.wording,
        switchDefs: (version?.manifest as ThemeManifest | undefined)?.switches,
        cardShapes: (version?.manifest as ThemeManifest | undefined)?.print?.shapes?.map((x) => x.key),
        online: (version?.manifest as ThemeManifest | undefined)?.onlineInvitation !== false,
        locale: input.locale ?? locked!.locale,
      },
      input.extras ?? {},
      stored,
    );
    await tx
      .update(invitations)
      .set({
        ...extra,
        fieldValues: result.values,
        slug: slugFromNames(invitationNames(result.values)),
        locale: input.locale ?? locked!.locale,
        previewExpiresAt: new Date(now.getTime() + 24 * 3600_000),
      })
      .where(eq(invitations.id, locked!.id));
  });
}
