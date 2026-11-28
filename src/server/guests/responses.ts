import 'server-only';
import { and, asc, eq, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { guestResponses, invitations, sections } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, type Actor } from '@/server/catalog/common';
import { consumeRateLimit } from '@/server/rate-limit';
import { isLive } from '@/server/orders/payment';
import { trackEvent } from '@/server/analytics/events';
import { sha256 } from '@/lib/crypto';
import { parseSignatureStrokes } from '@/lib/signature-strokes';
import { GUEST_LIMITS, type GuestResponseInput, type GuestSubmitResult } from '@/theme-sdk/types';

/**
 * Per visitor (IP) across all invitations, per visitor on one invitation, and new replies per invitation across all
 * visitors. Mobile carriers put many users behind one address (CGNAT), so the per-IP limits stay generous.
 * A correction of an earlier reply (same device and name) never uses the invitation's budget, so filling that budget
 * cannot stop guests who already replied from changing their answer.
 */
export const GUEST_RATE_LIMITS = { perIpPerHour: 30, perIpPerInvitationPerHour: 10, perInvitationPerHour: 300 } as const;

export class GuestResponseError extends Error {
  constructor(public readonly code: 'notFound') {
    super(code);
  }
}

/** Case- and spacing-insensitive form of a guest name, so "Ahmed  Ali" and "ahmed ali" are one person. */
function nameKey(name: string) {
  return name.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Stores a guest's answer from the public invitation page. Only live
 * invitations whose package includes the guest form accept answers; the
 * message is required exactly when the package has `congratulations`. The
 * same device and name updates its earlier answer; a family sharing one phone
 * can still each leave their own reply.
 */
export async function submitGuestResponse(
  db: DbOrTx,
  input: { invitationId: string; response: GuestResponseInput; ipHash: string | null; clientToken: string },
  now = new Date(),
): Promise<GuestSubmitResult> {
  const [inv] = await db
    .select({ id: invitations.id, status: invitations.status, expiresAt: invitations.expiresAt, featureKeys: invitations.featureKeys, sectionId: invitations.sectionId })
    .from(invitations)
    .where(eq(invitations.id, input.invitationId));
  if (!inv || !isLive(inv, now) || !inv.featureKeys.includes('rsvp')) return { ok: false, error: 'closed' };

  const withMessage = inv.featureKeys.includes('congratulations');
  const name = String(input.response.name ?? '').trim();
  const message = withMessage ? String(input.response.message ?? '').trim() : '';
  const attendance = input.response.attendance ?? null;
  // A newborn has no event to come to: its guests may just send congratulations (owner, 2026-11-28).
  const attendanceOptional = withMessage && attendance === null && (await sectionKey(db, inv.sectionId)) === 'newborn';
  const partySize = input.response.partySize ?? 1;
  // A signature only comes with a message; a malformed one is simply left out (the message still counts).
  const signature = withMessage && input.response.signature ? parseSignatureStrokes(input.response.signature) : null;
  if (
    !Number.isInteger(partySize) ||
    partySize < 1 ||
    partySize > GUEST_LIMITS.party ||
    !name ||
    name.length > GUEST_LIMITS.name ||
    (attendance !== 'ATTENDING' && attendance !== 'NOT_ATTENDING' && !attendanceOptional) ||
    (withMessage && (!message || message.length > GUEST_LIMITS.message)) ||
    input.clientToken.length < 16
  ) {
    return { ok: false, error: 'invalid' };
  }

  if (input.ipHash && !(await consumeRateLimit(db, `guest:ip:${input.ipHash}`, GUEST_RATE_LIMITS.perIpPerHour, 3600, now))) {
    return { ok: false, error: 'rateLimited' };
  }
  if (input.ipHash && !(await consumeRateLimit(db, `guest:ip-inv:${input.ipHash}:${inv.id}`, GUEST_RATE_LIMITS.perIpPerInvitationPerHour, 3600, now))) {
    return { ok: false, error: 'rateLimited' };
  }

  // Same phone + same name = a correction (updates the earlier reply); another name on a shared phone is a new reply.
  const clientTokenHash = sha256(`${input.clientToken}:${nameKey(name)}`);
  const [earlier] = await db
    .select({ id: guestResponses.id })
    .from(guestResponses)
    .where(and(eq(guestResponses.invitationId, inv.id), eq(guestResponses.clientTokenHash, clientTokenHash)));
  if (!earlier && !(await consumeRateLimit(db, `guest:inv:${inv.id}`, GUEST_RATE_LIMITS.perInvitationPerHour, 3600, now))) {
    return { ok: false, error: 'rateLimited' };
  }

  const values = {
    invitationId: inv.id,
    guestName: name,
    attendance,
    partySize,
    message: withMessage ? message : null,
    signature,
    ipHash: input.ipHash,
    clientTokenHash,
  };
  await db
    .insert(guestResponses)
    .values(values)
    .onConflictDoUpdate({
      target: [guestResponses.invitationId, guestResponses.clientTokenHash],
      // A corrected message is visible again only if it wasn't hidden by the team.
      // A correction without a new signature keeps the one given before.
      set: {
        guestName: values.guestName,
        attendance: values.attendance,
        partySize: values.partySize,
        message: values.message,
        ...(signature ? { signature } : {}),
        ipHash: values.ipHash,
        updatedAt: now,
      },
    });
  await trackEvent(db, { name: 'guest_reply', invitationId: inv.id, occurredAt: now });
  return { ok: true };
}

export async function listGuestResponses(db: DbOrTx, invitationId: string) {
  return db.select().from(guestResponses).where(eq(guestResponses.invitationId, invitationId)).orderBy(asc(guestResponses.createdAt));
}

export async function guestResponseCounts(db: DbOrTx, invitationId: string) {
  const [row] = await db
    .select({
      // People, not replies: one reply can be for a whole family.
      attending: sql<number>`coalesce(sum(${guestResponses.partySize}) filter (where ${guestResponses.attendance} = 'ATTENDING'), 0)::int`,
      notAttending: sql<number>`coalesce(sum(${guestResponses.partySize}) filter (where ${guestResponses.attendance} = 'NOT_ATTENDING'), 0)::int`,
    })
    .from(guestResponses)
    .where(eq(guestResponses.invitationId, invitationId));
  return { attending: row?.attending ?? 0, notAttending: row?.notAttending ?? 0 };
}

/** Hides or restores a guest message (moderation). Audited; the message text itself is not copied into the log. */
export async function setGuestMessageStatus(db: DbOrTx, id: string, status: 'VISIBLE' | 'HIDDEN', actor: Actor) {
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(guestResponses).where(eq(guestResponses.id, id)).for('update');
    if (!row) throw new GuestResponseError('notFound');
    if (row.messageStatus === status) return;
    await tx.update(guestResponses).set({ messageStatus: status }).where(eq(guestResponses.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: status === 'HIDDEN' ? 'guest_message.hide' : 'guest_message.restore',
      objectType: 'guest_response',
      objectId: id,
      before: { messageStatus: row.messageStatus, invitationId: row.invitationId },
      after: { messageStatus: status, invitationId: row.invitationId },
    });
  });
}

async function sectionKey(db: DbOrTx, sectionId: string | null) {
  if (!sectionId) return null;
  const [s] = await db.select({ key: sections.key }).from(sections).where(eq(sections.id, sectionId));
  return s?.key ?? null;
}
