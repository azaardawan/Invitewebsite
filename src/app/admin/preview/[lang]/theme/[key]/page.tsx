import { assetEditsFor, namesAreLong } from '@/server/catalog/asset-edits';
import { longSampleNames } from '@/server/catalog/long-names-sample';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { saveAssetEditsAction } from '@/app/admin/_actions/asset-edits';
import { arrangerLabels } from '@/app/admin/preview/arranger-labels';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { themePalettes } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { resolveSample } from '@/server/invitation/preview';
import { parseTextProbe } from '@/server/invitation/probe';
import { invitationMessages } from '@/server/invitation/theme-props';
import { isLocale } from '@/i18n/config';
import { manifestByCodeRef } from '@/theme-registry';
import { InvitationView } from '@/components/invitation/InvitationView';

const query = z.object({
  v: z.coerce.number().int().min(1).optional(),
  pkg: z.uuid().optional(),
  state: z.coerce.number().int().min(0).max(20).optional(),
  names: z.enum(['short', 'long']).optional(),
  /** Comma-separated custom combination (used by the automatic theme checks). */
  features: z.string().max(500).optional(),
  fields: z.string().max(500).optional(),
  /** A colour set to try on the theme. */
  palette: z.uuid().optional(),
  /** Which occasion's wording, for a design sold in several. */
  occasion: z.string().max(40).optional(),
  /** Texts to try (JSON, `parseTextProbe`): the automatic text-length checks. */
  try: z.string().max(8000).optional(),
  /** `1`: move the design's decorations (Admin → the design → Move decorations). */
  arrange: z.literal('1').optional(),
});

const list = (v: string | undefined) => (v === undefined ? undefined : v.split(',').filter(Boolean));

/**
 * Admin sample preview of any theme version (including ones not yet on sale).
 * Embedded in an iframe on the theme page, and used by automated theme validation.
 */
export default async function ThemeSamplePreview({ params, searchParams }: PageProps<'/admin/preview/[lang]/theme/[key]'>) {
  const { lang, key } = await params;
  const arrange = (await searchParams).arrange === '1';
  await requireAdmin({ permission: arrange ? 'themes.manage' : 'themes.view' });
  if (!isLocale(lang)) notFound();
  const q = query.safeParse(await searchParams);
  const probe = parseTextProbe(q.data?.try);
  // Arranging for long names: every name at the most the design takes (the owner arranges the most crowded case).
  const longState = arrange && q.data?.names === 'long';
  const codeRefGuess = longState ? (await resolveSample(db(), { themeKey: key, locale: lang, version: q.data?.v }))?.version.codeRef : undefined;
  const sample = await resolveSample(db(), {
    themeKey: key,
    locale: lang,
    version: q.data?.v,
    packageId: q.data?.pkg,
    stateIndex: q.data?.state,
    custom: q.data?.features !== undefined || q.data?.fields !== undefined ? { features: list(q.data?.features) ?? [], fields: list(q.data?.fields) ?? [] } : undefined,
    names: q.data?.names,
    occasion: q.data?.occasion,
    values: codeRefGuess ? { ...(await longSampleNames(codeRefGuess, lang)), ...probe.values } : probe.values,
    wording: probe.wording,
    colors: q.data?.palette ? (await db().select({ colors: themePalettes.colors }).from(themePalettes).where(eq(themePalettes.id, q.data.palette)))[0]?.colors : undefined,
  });
  if (!sample) notFound();
  // Code for this version must be in the deployed build.
  if (!manifestByCodeRef(sample.version.codeRef)) notFound();
  const msgs = invitationMessages(lang);

  const edits = await assetEditsFor(sample.version.codeRef);
  // Short / long names (owner, 2026-12-04): arranged separately; elsewhere chosen by the names' length.
  const sp = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])));
  const names = (long: boolean) => {
    const u = new URLSearchParams(sp);
    if (long) u.set('names', 'long');
    else u.delete('names');
    return `?${u}`;
  };
  const labels = arrange ? await arrangerLabels() : null;
  return (
    <>
      <InvitationView
        codeRef={sample.version.codeRef}
        // While arranging, the editor places the pieces itself (with the changes not saved yet).
        assetEdits={arrange ? undefined : edits}
        assetVariant={(await namesAreLong(sample.version.codeRef, sample.props.fields)) ? 'long' : null}
        props={sample.props}
        ribbon={arrange ? null : msgs.sampleRibbon}
        errorText={{ message: msgs.renderError, retry: msgs.retry }}
      />
      {labels ? (
        <AssetArranger
          initial={edits}
          save={saveAssetEditsAction.bind(null, sample.version.codeRef)}
          labels={labels}
          variant={longState ? 'long' : null}
          states={[
            [
              { label: labels.namesShort, href: names(false), active: !longState },
              { label: labels.namesLong, href: names(true), active: longState },
            ],
          ]}
        />
      ) : null}
    </>
  );
}
