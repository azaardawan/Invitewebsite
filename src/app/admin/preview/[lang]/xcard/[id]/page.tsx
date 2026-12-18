import { sampleValues } from '@/server/invitation/theme-props';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { isLocale } from '@/i18n/config';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { arrangerLabels, langStates, ownLangs, textsStates } from '@/app/admin/preview/arranger-labels';
import { saveExtraCardEditsAction } from '@/app/admin/_actions/extra-cards';
import { CardPages } from '@/app/print/CardPages';
import { TEST_WORDS, textOfLength } from '@/catalog/test-orders';
import { NAME_CEILING } from '@/catalog/text-limits';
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
  texts: z.literal('usual').optional(),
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
  const longest = arrange && q.data.texts !== 'usual';
  const words = TEST_WORDS[lang];
  const qr = { invitation: q.data.qr !== '0', photos: q.data.qr === '2' };
  const paragraph = longest ? textOfLength(words.text.split(' '), PARAGRAPH_MAX) : ((await cardParagraphs(db(), card, lang, q.data.o))[0] ?? words.text);
  const values = longest
    ? { ...sampleValues(lang, 'short', { seed: card.number }), person_1_name: textOfLength(words.names, NAME_CEILING.person_1_name!), person_2_name: textOfLength([...words.names].reverse(), NAME_CEILING.person_2_name!), venue_name: textOfLength(words.text.split(' '), 60) }
    : undefined;
  // Longest texts: a wedding in the customer's own words at their limit (the longest welcome).
  const occasion = longest ? { key: 'wedding', eventKind: 'custom', eventName: textOfLength(words.text.split(' '), EVENT_NAME_MAX) } : { key: q.data.o, eventKind: q.data.ek ?? null, eventName: q.data.ew ?? null };
  const data = await extraCardSample(card, lang, { paragraph, qr, values, occasion });
  const edits = extraCardEdits(card);
  if (!arrange) return <CardPages codeRef="extra-card" data={data} view={q.data.side} edits={edits} />;
  const labels = await arrangerLabels();
  // The arrangement's languages (owner, 2026-12-08): this page in each language.
  const langs = langStates((l) => `/admin/preview/${l}/xcard/${id}`, search, lang, ownLangs(edits, () => true), labels);
  const link = (n: '0' | '1' | '2') => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(search).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : []))), qr: n })}`;
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start', paddingBottom: 160 }}>
        <CardPages codeRef="extra-card" data={data} placeAssets={false} edits={edits} />
      </div>
      <AssetArranger
        initial={edits}
        save={saveExtraCardEditsAction.bind(null, card.id)}
        labels={labels}
        qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]}
        variant={qr.photos ? PHOTOS_VARIANT : null}
        lang={lang}
        texts={longest ? 'longest' : 'usual'}
        note={langs.note}
        states={[
          langs.states,
          textsStates(search, longest, labels),
          [
            { label: labels.stateOne, href: link('1'), active: q.data.qr === '1' },
            { label: labels.stateTwo, href: link('2'), active: q.data.qr === '2' },
          ],
        ]}
      />
    </>
  );
}
