import { sampleValues } from '@/server/invitation/theme-props';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { isLocale } from '@/i18n/config';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { arrangerLabels, langStates, ownLangs } from '@/app/admin/preview/arranger-labels';
import { saveExtraCardEditsAction } from '@/app/admin/_actions/extra-cards';
import { CardPages } from '@/app/print/CardPages';
import { TEST_WORDS } from '@/catalog/test-orders';
import { NAME_CEILING } from '@/catalog/text-limits';
import { STANDARD_FIELDS } from '@/catalog/fields';
import { parseTextProbe } from '@/server/invitation/probe';
import type { LiveField } from '@/components/admin/AssetArranger';
import { PARAGRAPH_MAX } from '@/catalog/extra-cards';
import { EVENT_KINDS, EVENT_NAME_MAX } from '@/catalog/occasion-wording';
import { PHOTOS_VARIANT, qrPrint } from '@/lib/asset-edits';
import { cardParagraphs, extraCardEdits, getExtraCard } from '@/server/extra-cards/cards';
import { extraCardSample } from '@/server/extra-cards/render';

const query = z.object({
  side: z.enum(['front', 'back']).default('front'),
  /** QR codes on the card: none, the invitation's, or both (with the guests' photo QR). */
  qr: z.enum(['0', '1', '2']).default('1'),
  arrange: z.literal('1').optional(),
  /** Texts the owner types to try in the editor (JSON, `parseTextProbe`): names, venue, the paragraph. Never saved. */
  try: z.string().max(4000).optional(),
  /** The occasion its wording follows (White roses' welcome): a wedding unless asked. */
  o: z.string().regex(/^[a-z_-]{1,40}$/).default('wedding').catch('wedding'),
  ek: z.enum(EVENT_KINDS).optional().catch(undefined),
  ew: z.string().max(EVENT_NAME_MAX).optional().catch(undefined),
  /** Cache-buster after a save. */
  t: z.string().max(20).optional(),
});

/**
 * Admin sample of a separate printable card (Admin → Cards): its artwork with sample names and its first ready
 * paragraph, exactly as printed; with `arrange=1`, the owner moves its texts and QR codes (the design editor).
 */
export default async function ExtraCardPreview({ params, searchParams }: PageProps<'/admin/preview/[lang]/xcard/[id]'>) {
  const { lang, id } = await params;
  const search = await searchParams;
  const arrange = search.arrange === '1';
  await requireAdmin({ permission: arrange ? 'themes.manage' : 'themes.view' });
  if (!isLocale(lang)) notFound();
  const q = query.safeParse(search);
  if (!q.success) notFound();
  const card = await getExtraCard(db(), id);
  if (!card) notFound();
  const words = TEST_WORDS[lang];
  const qr = { invitation: q.data.qr !== '0', photos: q.data.qr === '2' };
  const probe = parseTextProbe(q.data.try);
  const paragraph = probe.message ?? (await cardParagraphs(db(), card, lang, q.data.o))[0] ?? words.text;
  const tried = Object.fromEntries(Object.entries(probe.values ?? {}).filter(([k]) => k in LIMITS));
  const values = Object.keys(tried).length ? { ...sampleValues(lang, 'short', { seed: card.number }), ...tried } : undefined;
  const occasion = { key: q.data.o, eventKind: q.data.ek ?? null, eventName: q.data.ew ?? null };
  const data = await extraCardSample(card, lang, { paragraph, qr, values, occasion });
  const edits = extraCardEdits(card);
  if (!arrange) return <CardPages codeRef="extra-card" data={data} view={q.data.side} edits={edits} />;
  const labels = await arrangerLabels();
  // The arrangement's languages (owner, 2026-12-08): this page in each language.
  const langs = langStates((l) => `/admin/preview/${l}/xcard/${id}`, search, lang, ownLangs(edits, () => true), labels);
  const link = (n: '0' | '1' | '2') => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(search).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : []))), qr: n })}`;
  return (
    <>
      <div data-arranger-sides="" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', paddingBottom: 160 }}>
        <CardPages codeRef="extra-card" data={data} placeAssets={false} edits={edits} />
      </div>
      <AssetArranger
        initial={edits}
        save={saveExtraCardEditsAction.bind(null, card.id)}
        labels={labels}
        qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]}
        variant={qr.photos ? PHOTOS_VARIANT : null}
        lang={lang}
        live={live(data.props.fields as Record<string, unknown>, paragraph)}
        note={langs.note}
        states={[
          langs.states,
          [
            { label: labels.stateOne, href: link('1'), active: q.data.qr === '1' },
            { label: labels.stateTwo, href: link('2'), active: q.data.qr === '2' },
          ],
        ]}
      />
    </>
  );
}

/** The customer's texts on a separate card, with their limits (owner, 2026-12-19: typed in the editor to try). */
const LIMITS: Record<string, number> = {
  person_1_name: NAME_CEILING.person_1_name!,
  person_2_name: NAME_CEILING.person_2_name!,
  venue_name: STANDARD_FIELDS.venue_name.maxLength,
};

function live(fields: Record<string, unknown>, paragraph: string): LiveField[] {
  const out: LiveField[] = [];
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = fields[key];
    if (typeof v === 'string' && v) out.push({ key, value: v, max });
  }
  if (paragraph) out.push({ key: '@message', value: paragraph, max: PARAGRAPH_MAX, long: true });
  return out;
}
