import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { invitations } from '@/server/db/schema';
import { requireAdmin } from '@/server/auth/guard';
import { invitationRenderData } from '@/server/invitation/load';
import { ownVersionWith } from '@/server/invitation/version';
import { invitationMessages } from '@/server/invitation/theme-props';
import { InvitationView } from '@/components/invitation/InvitationView';
import { TextOverrides } from '@/components/invitation/TextOverrides';

/**
 * Admin → the invitation → Check the rooms (owner, 2026-12-31): the customer's own museum with a strip of its rooms, so the
 * owner goes straight to any of them. Nothing is sent or kept: no answer reaches the receipt, no stamp the guest's phone.
 */
export default async function InvitationRoomsPage({ params }: PageProps<'/admin/preview/[lang]/invitation/[id]/rooms'>) {
  const { lang, id } = await params;
  await requireAdmin({ permission: 'invitations.edit' });
  if (!z.uuid().safeParse(id).success) notFound();
  const [inv] = await db().select().from(invitations).where(eq(invitations.id, id));
  if (!inv) notFound();
  if (inv.locale !== lang) redirect(`/admin/preview/${inv.locale}/invitation/${id}/rooms`);
  // An order of an older version is looked at in the newest one that has the strip (the same rooms).
  const version = await ownVersionWith(db(), inv, (m) => Boolean(m.rooms));
  if (!version) notFound();
  const { codeRef, props } = await invitationRenderData(db(), { ...inv, themeVersionId: version.id }, 'live');
  const msgs = invitationMessages(inv.locale);
  return (
    <>
      <InvitationView codeRef={codeRef} props={{ ...props, inspect: true }} ribbon={null} errorText={{ message: msgs.renderError, retry: msgs.retry }} />
      <TextOverrides overrides={inv.textOverrides} />
    </>
  );
}
