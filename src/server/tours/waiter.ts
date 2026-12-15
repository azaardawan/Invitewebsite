import 'server-only';
import { randomInt, randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { DbOrTx } from '@/server/db/client';
import { tours } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { auditActor, CatalogError, type Actor } from '@/server/catalog/common';
import { consumeRateLimit, rateLimited } from '@/server/rate-limit';
import { baghdadDay, normCode, WAITER_ACTS, WAITER_TOPICS, waiterWords, type WaiterAct, type WaiterCode, type WaiterTalk, type WaiterWords } from '@/catalog/waiter-talk';

/**
 * Talking to a tour's waiter (owner, 2026-12-15; `src/catalog/waiter-talk.ts`): the owner's words and codes, saved
 * from Admin (audited), and the check of a visitor's code. The codes stay on the server: the visitor's browser gets
 * the words only.
 */

const line = z.string().max(400);
const lines = z.array(line).max(30);
const codeText = z
  .string()
  .transform(normCode)
  .pipe(z.string().regex(/^[0-9A-Z؀-ۿ-]{3,24}$/));

export const waiterInput = z.object({
  topics: z.object(Object.fromEntries(WAITER_TOPICS.map((k) => [k, z.object({ ask: line, say: line })])) as Record<(typeof WAITER_TOPICS)[number], z.ZodObject<{ ask: typeof line; say: typeof line }>>),
  other: line,
  again: line,
  wrong: lines,
  used: line,
  expired: line,
  plea: lines,
  spare: line,
  noMercy: line,
  thanks: line,
  after: lines,
  busy: line,
  codes: z
    .array(
      z.object({
        id: z.string().regex(/^[\w-]{1,40}$/).optional(),
        code: codeText,
        act: z.enum(WAITER_ACTS),
        once: z.boolean(),
        until: z.string().refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v)),
        on: z.boolean(),
      }),
    )
    .max(50),
});

/** A tour's words (defaults for what it hasn't saved). */
export function tourWaiterWords(t: { waiter: WaiterTalk | null }): WaiterWords {
  return waiterWords(t.waiter);
}

/** The words for the visitor's browser, and whether there is a code to type (never the codes themselves). */
export function publicWaiter(t: { waiter: WaiterTalk | null }) {
  return { words: tourWaiterWords(t), codes: (t.waiter?.codes ?? []).some((c) => c.on) };
}

/** A random five-digit code (owner: "start as a 5 digit random number"), not one of `taken`. */
export function randomCode(taken: string[] = []): string {
  for (;;) {
    const c = String(randomInt(10000, 100000));
    if (!taken.includes(c)) return c;
  }
}

/** The owner's starting codes for a tour that has a boss: one punch, one kick, each once per visitor. */
export function startingCodes(): WaiterCode[] {
  const punch = randomCode();
  return [
    { id: randomUUID(), code: punch, act: 'punch', once: true, until: '', on: true },
    { id: randomUUID(), code: randomCode([punch]), act: 'kick', once: true, until: '', on: true },
  ];
}

/** Saves the owner's words and codes. Audited: what changed (the codes' texts are not written in the log). */
export async function setTourWaiter(db: DbOrTx, id: string, raw: unknown, actor: Actor) {
  const r = waiterInput.safeParse(raw);
  if (!r.success) throw new CatalogError('invalidWaiter', r.error.issues.map((i) => i.path.join('.')));
  const { codes, ...words } = r.data;
  const seen = new Set<string>();
  for (const c of codes) {
    if (seen.has(c.code)) throw new CatalogError('duplicateCode');
    seen.add(c.code);
  }
  const value: WaiterTalk = { ...waiterWords(words), codes: codes.map((c) => ({ ...c, id: c.id ?? randomUUID() })) };
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(tours).where(eq(tours.id, id)).for('update');
    if (!before) throw new CatalogError('notFound');
    await tx.update(tours).set({ waiter: value }).where(eq(tours.id, id));
    const was = before.waiter;
    const wasWords = was ? JSON.stringify(waiterWords(was)) : null;
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'tour.waiter_saved',
      objectType: 'tour',
      objectId: id,
      before: { codes: was?.codes.length ?? 0 },
      after: { codes: value.codes.length, codesOn: value.codes.filter((c) => c.on).length, wordsChanged: wasWords !== JSON.stringify(waiterWords(value)) },
    });
    return value;
  });
}

/** Gives a tour the starting codes when it has none yet (the seed, for a tour whose model has a boss). */
export async function ensureStartingCodes(db: DbOrTx, id: string, actor: Actor) {
  return db.transaction(async (tx) => {
    const [t] = await tx.select().from(tours).where(eq(tours.id, id)).for('update');
    if (!t || t.waiter) return false;
    const value: WaiterTalk = { ...waiterWords(null), codes: startingCodes() };
    await tx.update(tours).set({ waiter: value }).where(eq(tours.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'tour.waiter_saved', objectType: 'tour', objectId: id, after: { codes: 2, starting: true } });
    return true;
  });
}

/** Wrong codes a visitor may try per hour (then every code is «wrong» to them). */
const TRIES_PER_HOUR = 20;

export type CodeAnswer = { ok: true; act: WaiterAct; once: boolean } | { ok: false; why: 'wrong' | 'used' | 'expired' };

/**
 * A visitor's code (`use`: false = only checked, before the waiter's plea; true = played, «no mercy»). A code meant
 * once per visitor is used up when played: their connection can't play it again that day (the browser remembers it
 * for good). Wrong tries are limited per connection.
 */
export async function checkWaiterCode(db: DbOrTx, tourId: string, typed: string, ipHash: string | null, use: boolean, now = new Date()): Promise<CodeAnswer> {
  const who = ipHash ?? 'none';
  const triesKey = `tour-code:${tourId}:${who}`;
  if (await rateLimited(db, triesKey, TRIES_PER_HOUR, 3600, now)) return { ok: false, why: 'wrong' };
  const [t] = await db.select({ waiter: tours.waiter, live: tours.live, modelAssetId: tours.modelAssetId, endsAt: tours.endsAt }).from(tours).where(eq(tours.id, tourId));
  const code = normCode(typed);
  const live = t && t.live && t.modelAssetId && (!t.endsAt || t.endsAt.getTime() >= now.getTime());
  const found = live ? t.waiter?.codes.find((c) => c.on && normCode(c.code) === code) : undefined;
  if (!found) {
    await consumeRateLimit(db, triesKey, TRIES_PER_HOUR, 3600, now);
    return { ok: false, why: 'wrong' };
  }
  if (found.until && found.until < baghdadDay(now)) return { ok: false, why: 'expired' };
  if (found.once) {
    const usedKey = `tour-code-used:${tourId}:${found.id}:${who}`;
    if (use ? !(await consumeRateLimit(db, usedKey, 1, 86400, now)) : await rateLimited(db, usedKey, 1, 86400, now)) return { ok: false, why: 'used' };
  }
  return { ok: true, act: found.act, once: found.once };
}
