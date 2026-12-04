import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { invitations } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { invitationAssetEdits, namesAreLong } from '@/server/catalog/asset-edits';
import { printData } from '@/server/documents/data';
import { CardPages } from '@/app/print/CardPages';
import { TextOverrides } from '@/components/invitation/TextOverrides';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { ownArrangerLabels } from '@/app/admin/preview/arranger-labels';
import { saveInvitationAssetEditsAction } from '@/app/admin/_actions/invitation-asset-edits';
import { qrPrint, variantOf } from '@/lib/asset-edits';

/**
 * Admin → the invitation → Move pieces on this invitation: one of the customer's printed cards (`card=`: `a5` or a
 * shape key; their first without it), both sides, with the decoration editor. Saved for this invitation only; the
 * card's files are made again.
 */
export default async function InvitationCardArrangePage({ params, searchParams }: PageProps<'/admin/preview/[lang]/invitation/[id]/card'>) {
  const { lang, id } = await params;
  await requireAdmin({ permission: 'invitations.edit' });
  if (!z.uuid().safeParse(id).success) notFound();
  const [inv] = await db().select().from(invitations).where(eq(invitations.id, id));
  if (!inv) notFound();
  const card = (await searchParams).card;
  const pick = typeof card === 'string' && /^[a-z0-9-]{1,40}$/.test(card) ? card : null;
  if (inv.locale !== lang) redirect(`/admin/preview/${inv.locale}/invitation/${id}/card${pick ? `?card=${pick}` : ''}`);
  const data = await printData(db(), inv, 'card', { card: pick });
  if (data.kind !== 'card') notFound();
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start', paddingBottom: 160 }}>
        <CardPages codeRef={data.codeRef} data={data} placeAssets={false} />
      </div>
      <TextOverrides overrides={inv.textOverrides} />
      <AssetArranger
        initial={await invitationAssetEdits(data.codeRef, inv.assetEdits)}
        save={saveInvitationAssetEditsAction.bind(null, inv.id)}
        labels={await ownArrangerLabels()}
        qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]}
        // This card's own state: two QR codes when the customer bought guest photo sharing; their names' length.
        variant={variantOf({ photos: Boolean(data.props.photoQrDataUrl), long: await namesAreLong(data.codeRef, data.props.fields) })}
      />
    </>
  );
}
