import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { invitations } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { extraCardEdits, getExtraCard } from '@/server/extra-cards/cards';
import { extraCardData } from '@/server/extra-cards/render';
import { CardPages } from '@/app/print/CardPages';
import { TextOverrides } from '@/components/invitation/TextOverrides';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { ownArrangerLabels } from '@/app/admin/preview/arranger-labels';
import { saveInvitationExtraCardEditsAction } from '@/app/admin/_actions/invitation-asset-edits';
import { PHOTOS_VARIANT, qrPrint } from '@/lib/asset-edits';

/**
 * Admin → the invitation → Move pieces on this invitation, for the customer's separate card (add-on): both sides with
 * the decoration editor. Saved for this invitation only (`xcard:front` / `xcard:back` on the invitation).
 */
export default async function InvitationExtraCardArrangePage({ params }: PageProps<'/admin/preview/[lang]/invitation/[id]/xcard'>) {
  const { lang, id } = await params;
  await requireAdmin({ permission: 'invitations.edit' });
  if (!z.uuid().safeParse(id).success) notFound();
  const [inv] = await db().select().from(invitations).where(eq(invitations.id, id));
  if (!inv?.extraCard) notFound();
  if (inv.locale !== lang) redirect(`/admin/preview/${inv.locale}/invitation/${id}/xcard`);
  const card = await getExtraCard(db(), inv.extraCard.cardId);
  if (!card) notFound();
  const data = await extraCardData(db(), inv, card);
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start', paddingBottom: 160 }}>
        <CardPages codeRef="extra-card" data={data} placeAssets={false} edits={extraCardEdits(card, inv.assetEdits)} />
      </div>
      <TextOverrides overrides={inv.textOverrides} />
      <AssetArranger
        initial={extraCardEdits(card, inv.assetEdits)}
        save={saveInvitationExtraCardEditsAction.bind(null, inv.id)}
        labels={await ownArrangerLabels()}
        qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]}
        variant={data.props.photoQrDataUrl ? PHOTOS_VARIANT : null}
        lang={lang}
        texts="usual"
      />
    </>
  );
}
