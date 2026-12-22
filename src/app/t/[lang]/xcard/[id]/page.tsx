import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { invitationMessages } from '@/server/invitation/theme-props';
import { getSettings } from '@/server/settings/service';
import { cardOnSale, cardParagraphs, extraCardEdits } from '@/server/extra-cards/cards';
import { extraCardSample } from '@/server/extra-cards/render';
import { PARAGRAPH_MAX } from '@/catalog/extra-cards';
import { EVENT_KINDS, EVENT_NAME_MAX } from '@/catalog/occasion-wording';
import { isLocale } from '@/i18n/config';
import { CardPages } from '@/app/print/CardPages';

const line = (max: number) => z.string().max(max).optional();
const query = z.object({
  side: z.enum(['front', 'back']).default('front'),
  /** QR codes on the card: none, the invitation's, the guests' photos', or both. */
  qi: z.enum(['0', '1']).default('1'),
  qp: z.enum(['0', '1']).default('0'),
  /** The paragraph: the n-th ready one, or the customer's own words (`p`). */
  r: z.coerce.number().int().min(0).max(100).optional(),
  p: line(PARAGRAPH_MAX),
  /** The customer's names, date and venue as typed so far (the sample's otherwise). */
  n1: line(60),
  n2: line(60),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().catch(undefined),
  v: line(120),
  /** The order's occasion (section key), and a wedding's Nishani / henna night / own words. */
  o: z.string().regex(/^[a-z_-]{1,40}$/).optional().catch(undefined),
  ek: z.enum(EVENT_KINDS).optional().catch(undefined),
  ew: line(EVENT_NAME_MAX),
  /** How many signatures the customer drew (they go on the back in place of the names): sample ones are shown. */
  sg: z.enum(['0', '1', '2']).default('0').catch('0'),
});

/**
 * Public preview of a separate printable card (the order form's card picker, owner 2026-12-06): sample names, or the
 * customer's as typed, the chosen paragraph and QR codes, always with the «sample» watermark. Only cards on sale.
 */
export default async function ExtraCardSamplePage({ params, searchParams }: PageProps<'/t/[lang]/xcard/[id]'>) {
  await connection();
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const q = query.safeParse(await searchParams);
  if (!q.success) notFound();
  if (!(await getSettings(db())).extraCards.enabled) notFound();
  const card = await cardOnSale(db(), id);
  if (!card) notFound();
  const ready = await cardParagraphs(db(), card, lang, q.data.o ?? null);
  const paragraph = q.data.p?.trim() || ready[q.data.r ?? 0] || '';
  const values = Object.fromEntries(
    Object.entries({ person_1_name: q.data.n1, person_2_name: q.data.n2, event_date: q.data.d, venue_name: q.data.v }).filter(([, v]) => v?.trim()),
  ) as Record<string, string>;
  const data = await extraCardSample(card, lang, {
    paragraph,
    qr: { invitation: q.data.qi === '1', photos: q.data.qp === '1' },
    values,
    occasion: { key: q.data.o ?? null, eventKind: q.data.ek ?? null, eventName: q.data.ew ?? null },
    signatures: Number(q.data.sg),
  });
  const { print } = invitationMessages(lang) as unknown as { print: { watermark: string; watermarkNote: string } };
  return <CardPages codeRef="extra-card" data={data} view={q.data.side} edits={extraCardEdits(card)} watermark={{ watermark: print.watermark, watermarkNote: print.watermarkNote }} />;
}
