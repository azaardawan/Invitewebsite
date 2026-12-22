import { AssetArranger } from '@/components/admin/AssetArranger';
import { saveAssetEditsAction } from '@/app/admin/_actions/asset-edits';
import { arrangerLabels, langStates, ownLangs } from '@/app/admin/preview/arranger-labels';
import { TEST_WORDS, textUpTo } from '@/catalog/test-orders';
import { fieldDefs } from '@/server/orders/common';
import type { LiveField } from '@/components/admin/AssetArranger';
import { cardBackLimits } from '@/catalog/text-limits';
import { CARD_BACK_LIMITS } from '@/server/orders/extras';
import { assetEditsFor } from '@/server/catalog/asset-edits';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { resolveSample } from '@/server/invitation/preview';
import { parseTextProbe } from '@/server/invitation/probe';
import { cardData } from '@/server/documents/data';
import { themeCardDesign } from '@/server/catalog/card-design';
import { isLocale } from '@/i18n/config';
import { manifestByCodeRef } from '@/theme-registry';
import { CardPages } from '@/app/print/CardPages';
import { PHOTOS_VARIANT, qrPrint } from '@/lib/asset-edits';

const query = z.object({
  side: z.enum(['front', 'back']).default('front'),
  /** One of the design's shaped cards (leaf, heart…) instead of the card. */
  shape: z.string().max(40).optional(),
  /** With `shape`: the print-shop version (with the cut line). */
  cut: z.literal('1').optional(),
  /** With `shape`: just the shape on a transparent page (what the PNG shows). */
  png: z.literal('1').optional(),
  /** The design's long sample names, to check they fit. */
  names: z.enum(['short', 'long']).optional(),
  /** `1`: a sample message on the back (the long one with `names=long`), to check it fits. */
  msg: z.literal('1').optional(),
  /** `1`: also the guests' photo QR code (customers who bought guest photo sharing have two). */
  photos: z.literal('1').optional(),
  v: z.coerce.number().int().min(1).optional(),
  /** Texts to try (JSON, `parseTextProbe`): the automatic text-length checks. */
  try: z.string().max(8000).optional(),
  /** `1`: move the design's decorations on this side (Admin → the design → Move decorations). */
  arrange: z.literal('1').optional(),
});

/**
 * Admin sample of one side of a theme's printable card (front portrait, back landscape or upright), with the owner's
 * artwork when set: exactly what the PDF prints, with sample names. Embedded on the theme page.
 */
export default async function CardSamplePreview({ params, searchParams }: PageProps<'/admin/preview/[lang]/card/[key]'>) {
  const { lang, key } = await params;
  const arrange = (await searchParams).arrange === '1';
  await requireAdmin({ permission: arrange ? 'themes.manage' : 'themes.view' });
  if (!isLocale(lang)) notFound();
  const q = query.safeParse(await searchParams);
  if (!q.success) notFound();
  const probe = parseTextProbe(q.data.try);
  const sample = await resolveSample(db(), { themeKey: key, locale: lang, version: q.data.v, names: q.data.names, values: probe.values, wording: probe.wording });
  if (!sample) notFound();
  const manifest = manifestByCodeRef(sample.version.codeRef);
  if (!manifest) notFound();
  const shape = q.data.shape ? manifest.print?.shapes?.find((x) => x.key === q.data.shape) : null;
  if (q.data.shape && !shape) notFound();
  const data = await cardData(
    sample.props,
    manifest,
    q.data.cut ? 'cardBleed' : 'card',
    arrange
      ? editorBack(key, lang, probe)
      : probe.title !== undefined || probe.message !== undefined
      ? { backTitle: probe.title, backMessage: probe.message }
      : q.data.msg && sample.props.fields.invitation_message
        ? { backMessage: sample.props.fields.invitation_message }
        : {},
    'https://bahjaaa.com/i/sample',
    await themeCardDesign(db(), sample.theme.id),
    null,
    shape ?? null,
    q.data.photos ? 'https://bahjaaa.com/g/sample' : null,
  );
  if (!arrange) return <CardPages codeRef={sample.version.codeRef} data={data} view={q.data.side} png={q.data.png === '1'} />;
  // Moving pieces: both sides at once (a piece can be dragged onto the other side), for the card with one QR code or,
  // with `photos=1`, the card of a customer who bought guest photo sharing (two QR codes).
  const sp = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])));
  const state = (photos: boolean) => {
    const u = new URLSearchParams(sp);
    if (photos) u.set('photos', '1');
    else u.delete('photos');
    return `?${u}`;
  };
  const labels = await arrangerLabels();
  const edits = await assetEditsFor(sample.version.codeRef);
  // The arrangement's languages (owner, 2026-12-08): this page in each language.
  const langs = langStates((l) => `/admin/preview/${l}/card/${key}`, await searchParams, lang, ownLangs(edits, (s) => s !== 'invitation'), labels);
  return (
    <>
      <div data-arranger-sides="" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', paddingBottom: 160 }}>
        <CardPages codeRef={sample.version.codeRef} data={data} placeAssets={false} />
      </div>
      <AssetArranger
        initial={edits}
        save={saveAssetEditsAction.bind(null, sample.version.codeRef)}
        note={langs.note}
        labels={labels}
        qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]}
        variant={q.data.photos ? PHOTOS_VARIANT : null}
        lang={lang}
        live={await liveFields(sample, data.back, key)}
        states={[
          langs.states,
          ...(data.props.qrDataUrl
            ? [
                [
                  { label: labels.stateOne, href: state(false), active: !q.data.photos },
                  { label: labels.stateTwo, href: state(true), active: !!q.data.photos },
                ],
              ]
            : []),
        ]}
      />
    </>
  );
}

/**
 * The card back's title and message in the editor (owner, 2026-12-19): what the owner typed to try, else the design's
 * title and a sample message (about 60% of its limit, room to type more or less), so both can be typed in.
 */
function editorBack(themeKey: string, lang: keyof typeof TEST_WORDS, probe: { title?: string; message?: string }) {
  const limits = cardBackLimits(themeKey, CARD_BACK_LIMITS);
  return { backTitle: probe.title, backMessage: probe.message ?? textUpTo(TEST_WORDS[lang].text.split(' '), Math.round(limits.message * 0.6)) };
}

/** The customer's texts on the card to try in place, each with its limit for this design. */
async function liveFields(sample: NonNullable<Awaited<ReturnType<typeof resolveSample>>>, back: { title: string | null; message: string | null }, themeKey: string): Promise<LiveField[]> {
  const fields = sample.props.fields as Record<string, string | null | undefined>;
  const defs = await fieldDefs(db(), Object.keys(fields), sample.version.id);
  const out: LiveField[] = [];
  for (const [k, v] of Object.entries(fields)) {
    const def = defs.get(k);
    if (!v || !def || (def.type !== 'text' && def.type !== 'longtext') || def.maxLength == null) continue;
    out.push({ key: k, value: v, max: def.maxLength, long: def.type === 'longtext' });
  }
  const limits = cardBackLimits(themeKey, CARD_BACK_LIMITS);
  if (back.title) out.push({ key: '@title', value: back.title, max: limits.title });
  if (back.message) out.push({ key: '@message', value: back.message, max: limits.message, long: true });
  return out;
}
