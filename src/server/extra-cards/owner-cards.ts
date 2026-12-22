import 'server-only';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { and, eq } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { auditLogs, extraCards } from '@/server/db/schema';
import { storeImage } from '@/server/media/assets';
import { recordAudit } from '@/server/audit/audit';
import { CARD_SIDE_DEFAULTS } from '@/server/catalog/card-design';
import { auditActor, type Actor } from '@/server/catalog/common';
import { CARD_STYLES, CARD_STYLE_KEYS } from '@/catalog/card-styles';

/**
 * The separate cards the owner chose from their references (owner, 2026-12-16: "All 6 are separate cards"; then White
 * roses, from Jegr & Rand's card), added on deploy (seed) with their artwork (public/card-styles/) on both sides and their style. Each is added once, ever
 * (remembered by its audit entry, so a card the owner later changes or restyles is never added again), hidden and
 * priced 0: the owner sets the price and puts it on sale in Admin → Cards.
 */
export async function applyOwnerCards(db: DbOrTx, actor: Actor = { adminId: null, ipHash: null }): Promise<string[]> {
  const done: string[] = [];
  for (const [i, key] of CARD_STYLE_KEYS.entries()) {
    const style = CARD_STYLES[key];
    const file = path.join(process.cwd(), 'public', 'card-styles', style.art);
    if (!existsSync(file)) continue;
    const [seen] = await db
      .select({ id: auditLogs.id })
      .from(auditLogs)
      .where(and(eq(auditLogs.action, 'extra_card.style_card_added'), eq(auditLogs.objectType, 'extra_card'), eq(auditLogs.reason, key)))
      .limit(1);
    if (seen) continue;
    const art = await storeImage(db, readFileSync(file), { filename: style.art, uploadedBy: null });
    const side = { ...CARD_SIDE_DEFAULTS, assetId: art.id, ink: style.ink, accent: style.ink };
    const frontFile = style.frontArt ? path.join(process.cwd(), 'public', 'card-styles', style.frontArt) : null;
    const frontArt = frontFile && existsSync(frontFile) ? await storeImage(db, readFileSync(frontFile), { filename: style.frontArt!, uploadedBy: null }) : null;
    const front = frontArt ? { ...side, assetId: frontArt.id } : side;
    await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(extraCards)
        .values({ name: style.name, style: key, front, back: side, priceIqd: 0, sortOrder: 100 + i, status: 'HIDDEN' })
        .returning();
      await recordAudit(tx, {
        ...auditActor(actor),
        action: 'extra_card.style_card_added',
        objectType: 'extra_card',
        objectId: row!.id,
        reason: key,
        after: { number: row!.number, name: style.name, style: key, status: 'HIDDEN' },
      });
      done.push(`#C${row!.number} ${style.name.en} added (hidden, price 0)`);
    });
  }
  done.push(...(await applyFrontArt(db, actor)));
  return done;
}

/**
 * A style card added before its front got its own artwork (owner, 2026-12-22: C3's front): its front takes it, once, and
 * only while the owner hasn't changed that front (still the same picture as the back). Audited.
 */
async function applyFrontArt(db: DbOrTx, actor: Actor): Promise<string[]> {
  const done: string[] = [];
  for (const key of CARD_STYLE_KEYS) {
    const style = CARD_STYLES[key];
    if (!style.frontArt) continue;
    const file = path.join(process.cwd(), 'public', 'card-styles', style.frontArt);
    if (!existsSync(file)) continue;
    const reason = `${key}:${style.frontArt}`;
    const [seen] = await db
      .select({ id: auditLogs.id })
      .from(auditLogs)
      .where(and(eq(auditLogs.action, 'extra_card.style_front_art'), eq(auditLogs.objectType, 'extra_card'), eq(auditLogs.reason, reason)))
      .limit(1);
    if (seen) continue;
    const [added] = await db
      .select({ id: auditLogs.objectId })
      .from(auditLogs)
      .where(and(eq(auditLogs.action, 'extra_card.style_card_added'), eq(auditLogs.objectType, 'extra_card'), eq(auditLogs.reason, key)))
      .limit(1);
    if (!added?.id) continue;
    const [card] = await db.select().from(extraCards).where(eq(extraCards.id, added.id)).limit(1);
    if (!card) continue;
    const front = card.front;
    const back = card.back;
    // The owner gave this front their own picture (or took it away): left as it is.
    if (!front?.assetId || front.assetId !== back?.assetId) continue;
    const art = await storeImage(db, readFileSync(file), { filename: style.frontArt, uploadedBy: null });
    await db.transaction(async (tx) => {
      await tx.update(extraCards).set({ front: { ...front, assetId: art.id } }).where(eq(extraCards.id, card.id));
      await recordAudit(tx, {
        ...auditActor(actor),
        action: 'extra_card.style_front_art',
        objectType: 'extra_card',
        objectId: card.id,
        reason,
        before: { frontAssetId: front.assetId },
        after: { frontAssetId: art.id },
      });
    });
    done.push(`#C${card.number} ${style.name.en}: the front's own artwork`);
  }
  return done;
}
