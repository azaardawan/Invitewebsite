import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { invitations } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { invitationAssetEdits } from '@/server/catalog/asset-edits';
import { invitationRenderData } from '@/server/invitation/load';
import { invitationMessages } from '@/server/invitation/theme-props';
import { manifestByCodeRef } from '@/theme-registry';
import { InvitationView } from '@/components/invitation/InvitationView';
import { TextOverrides } from '@/components/invitation/TextOverrides';
import { AssetArranger } from '@/components/admin/AssetArranger';
import { ownArrangerLabels, screenStates } from '@/app/admin/preview/arranger-labels';
import { PhoneStage, framedSrc } from '@/components/admin/PhoneStage';
import { oneLayout } from '@/lib/asset-edits';
import { saveInvitationAssetEditsAction } from '@/app/admin/_actions/invitation-asset-edits';

/**
 * Admin → the invitation → Move pieces on this invitation (owner, 2026-12-03): the customer's own online invitation, its
 * real texts and photos, with the decoration editor; what is saved changes this invitation only, never its design.
 */
export default async function InvitationArrangePage({ params, searchParams }: PageProps<'/admin/preview/[lang]/invitation/[id]'>) {
  const { lang, id } = await params;
  const search = await searchParams;
  await requireAdmin({ permission: 'invitations.edit' });
  if (!z.uuid().safeParse(id).success) notFound();
  const [inv] = await db().select().from(invitations).where(eq(invitations.id, id));
  if (!inv) notFound();
  // The page's language and direction are the invitation's.
  if (inv.locale !== lang) redirect(`/admin/preview/${inv.locale}/invitation/${id}${search.screen === 'phone' ? '?screen=phone' : ''}`);
  const { codeRef, props } = await invitationRenderData(db(), inv, 'live', { drawSignatures: true });
  if (manifestByCodeRef(codeRef)?.onlineInvitation === false) notFound();
  const msgs = invitationMessages(inv.locale);
  const labels = await ownArrangerLabels();
  // The phone view (owner, 2026-12-08): this page again, in a phone-sized frame (the editor's toolbar is drawn under it).
  const phone = search.screen === 'phone';
  if (phone && search.framed !== '1') return <PhoneStage src={framedSrc(`/admin/preview/${lang}/invitation/${id}`, search)} caption={labels.phoneFrame} />;
  return (
    <>
      {/* The editor places the pieces itself (with the changes not saved yet). */}
      <InvitationView codeRef={codeRef} props={props} ribbon={null} errorText={{ message: msgs.renderError, retry: msgs.retry }} />
      <TextOverrides overrides={inv.textOverrides} />
      <AssetArranger initial={await invitationAssetEdits(codeRef, inv.assetEdits)} save={saveInvitationAssetEditsAction.bind(null, inv.id)} labels={labels} lang={lang} screen={phone ? 'phone' : 'computer'} one={oneLayout(manifestByCodeRef(codeRef)?.sections)} states={[screenStates(search, phone, labels)]} />
    </>
  );
}
