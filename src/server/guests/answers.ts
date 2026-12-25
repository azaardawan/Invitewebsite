import 'server-only';
import { and, desc, eq, gt } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { guestAnswers, invitations, themeVersions } from '@/server/db/schema';
import { consumeRateLimit } from '@/server/rate-limit';
import { isLive } from '@/server/orders/payment';
import { resolveWording } from '@/server/invitation/theme-props';
import { sha256 } from '@/lib/crypto';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import type { GuestAnswer, GuestSubmitResult } from '@/theme-sdk/types';

/** Generous (mobile carriers put many people behind one address), but nobody can fill a customer's receipt. */
export const ANSWER_RATE_LIMITS = { perIpPerHour: 30, perInvitationPerHour: 60 } as const;
/** The same answer again from the same phone this soon is the same press sent twice. */
const TWICE_MS = 60_000;

type Asked = Pick<typeof invitations.$inferSelect, 'wording' | 'locale'>;

/** The question the customer asks their guest (manifest `asks`), or null when the design asks none or it was left empty. */
export function askedQuestion(manifest: Pick<ThemeManifest, 'asks' | 'wording'> | null | undefined, inv: Asked): string | null {
  if (!manifest?.asks) return null;
  return resolveWording(manifest.wording ?? [], inv.wording, inv.locale)[manifest.asks]?.trim() || null;
}

/** Keeps a guest's answer. The question comes from the invitation itself, never from the browser. */
export async function submitGuestAnswer(
  db: DbOrTx,
  input: { invitationId: string; answer: GuestAnswer; ipHash: string | null; clientToken: string },
  now = new Date(),
): Promise<GuestSubmitResult> {
  const [row] = await db
    .select({ inv: invitations, manifest: themeVersions.manifest })
    .from(invitations)
    .innerJoin(themeVersions, eq(themeVersions.id, invitations.themeVersionId))
    .where(eq(invitations.id, input.invitationId));
  const question = row && isLive(row.inv, now) ? askedQuestion(row.manifest as ThemeManifest, row.inv) : null;
  if (!row || !question) return { ok: false, error: 'closed' };
  if (input.clientToken.length < 16) return { ok: false, error: 'invalid' };

  const clientTokenHash = sha256(input.clientToken);
  const [twice] = await db
    .select({ id: guestAnswers.id })
    .from(guestAnswers)
    .where(
      and(
        eq(guestAnswers.invitationId, row.inv.id),
        eq(guestAnswers.clientTokenHash, clientTokenHash),
        eq(guestAnswers.answer, input.answer),
        eq(guestAnswers.question, question),
        gt(guestAnswers.createdAt, new Date(now.getTime() - TWICE_MS)),
      ),
    )
    .limit(1);
  if (twice) return { ok: true };

  if (input.ipHash && !(await consumeRateLimit(db, `answer:ip:${input.ipHash}`, ANSWER_RATE_LIMITS.perIpPerHour, 3600, now))) return { ok: false, error: 'rateLimited' };
  if (!(await consumeRateLimit(db, `answer:inv:${row.inv.id}`, ANSWER_RATE_LIMITS.perInvitationPerHour, 3600, now))) return { ok: false, error: 'rateLimited' };
  await db.insert(guestAnswers).values({ invitationId: row.inv.id, question, answer: input.answer, clientTokenHash, createdAt: now });
  return { ok: true };
}

/** Every answer, newest first (the customer's receipt). */
export async function listGuestAnswers(db: DbOrTx, invitationId: string) {
  return db
    .select({ id: guestAnswers.id, question: guestAnswers.question, answer: guestAnswers.answer, createdAt: guestAnswers.createdAt })
    .from(guestAnswers)
    .where(eq(guestAnswers.invitationId, invitationId))
    .orderBy(desc(guestAnswers.createdAt), desc(guestAnswers.id));
}
