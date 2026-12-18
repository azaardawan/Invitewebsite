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
    await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(extraCards)
        .values({ name: style.name, style: key, front: side, back: side, priceIqd: 0, sortOrder: 100 + i, status: 'HIDDEN' })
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
  return done;
}
