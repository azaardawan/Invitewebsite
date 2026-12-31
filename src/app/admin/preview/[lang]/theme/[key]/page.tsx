import { assetEditsFor } from '@/server/catalog/asset-edits';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { saveAssetEditsAction } from '@/app/admin/_actions/asset-edits';
import { arrangerLabels, langStates, ownLangs, screenStates } from '@/app/admin/preview/arranger-labels';
import { PhoneStage, framedSrc } from '@/components/admin/PhoneStage';
import { oneLayout } from '@/lib/asset-edits';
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
  /** While arranging: the invitation's phone arrangement (in a phone-sized frame, `PhoneStage`). */
  screen: z.literal('phone').optional(),
  /** `1`: a design walked room by room, with a strip of its rooms (`props.inspect`). */
  rooms: z.literal('1').optional(),
  /** The page inside that frame. */
  framed: z.literal('1').optional(),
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
  const phone = arrange && q.data?.screen === 'phone';
  // The phone view: this page again, in a phone-sized frame (the editor's toolbar is drawn under it).
  if (phone && !q.data?.framed) return <PhoneStage src={framedSrc(`/admin/preview/${lang}/theme/${key}`, await searchParams)} caption={(await arrangerLabels()).phoneFrame} />;
  const sample = await resolveSample(db(), {
    themeKey: key,
    locale: lang,
    version: q.data?.v,
    packageId: q.data?.pkg,
    stateIndex: q.data?.state,
    custom: q.data?.features !== undefined || q.data?.fields !== undefined ? { features: list(q.data?.features) ?? [], fields: list(q.data?.fields) ?? [] } : undefined,
    names: q.data?.names,
    occasion: q.data?.occasion,
    values: probe.values,
    wording: probe.wording,
    colors: q.data?.palette ? (await db().select({ colors: themePalettes.colors }).from(themePalettes).where(eq(themePalettes.id, q.data.palette)))[0]?.colors : undefined,
  });
  if (!sample) notFound();
  // Code for this version must be in the deployed build.
  if (!manifestByCodeRef(sample.version.codeRef)) notFound();
  const msgs = invitationMessages(lang);

  const edits = await assetEditsFor(sample.version.codeRef);
  const labels = arrange ? await arrangerLabels() : null;
  // The arrangement's languages (owner, 2026-12-08): this page in each language.
  const langs = labels ? langStates((l) => `/admin/preview/${l}/theme/${key}`, await searchParams, lang, ownLangs(edits, (s) => s === 'invitation'), labels) : null;
  return (
    <>
      <InvitationView
        codeRef={sample.version.codeRef}
        // While arranging, the editor places the pieces itself (with the changes not saved yet).
        assetEdits={arrange ? undefined : edits}
        props={q.data?.rooms ? { ...sample.props, inspect: true } : sample.props}
        ribbon={arrange || q.data?.rooms ? null : msgs.sampleRibbon}
        errorText={{ message: msgs.renderError, retry: msgs.retry }}
      />
      {labels ? (
        <AssetArranger
          initial={edits}
          save={saveAssetEditsAction.bind(null, sample.version.codeRef)}
          labels={labels}
          lang={lang}
          screen={phone ? 'phone' : 'computer'}
          one={oneLayout(manifestByCodeRef(sample.version.codeRef)?.sections)}
          states={[langs!.states, screenStates(await searchParams, phone, labels)]}
          note={langs!.note}
        />
      ) : null}
    </>
  );
}
