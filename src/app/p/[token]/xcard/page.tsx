import { notFound } from 'next/navigation';
import { db } from '@/server/db/client';
import { invitationMessages } from '@/server/invitation/theme-props';
import { extraCardEdits, getExtraCard } from '@/server/extra-cards/cards';
import { extraCardData } from '@/server/extra-cards/render';
import { CardPages } from '@/app/print/CardPages';
import { previewInvitation } from '../data';

/** The customer's separate card before payment (the order's review step): their details, always watermarked. */
export default async function ExtraCardPreviewPage({ params, searchParams }: PageProps<'/p/[token]/xcard'>) {
  const { token } = await params;
  const side = (await searchParams).side === 'back' ? 'back' : 'front';
  const inv = await previewInvitation(token);
  const card = inv?.extraCard ? await getExtraCard(db(), inv.extraCard.cardId) : null;
  if (!inv || !card) notFound();
  const { print } = invitationMessages(inv.locale) as unknown as { print: { watermark: string; watermarkNote: string } };
  return <CardPages codeRef="extra-card" data={await extraCardData(db(), inv, card)} view={side} edits={extraCardEdits(card, inv.assetEdits)} watermark={print} />;
}
