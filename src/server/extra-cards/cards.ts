import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import type { DbOrTx } from '@/server/db/client';
import { assets, extraCards, type CardSideDesign, type ExtraCardParagraphs } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { publicMediaUrl } from '@/server/storage';
import { CatalogError, auditActor, i18nContent, type Actor } from '@/server/catalog/common';
import { cardSideInput } from '@/server/catalog/card-design';
import { getSettings } from '@/server/settings/service';
import type { ArtworkSide } from '@/components/print/ArtworkCard';
import { CARD_LOCALES, PARAGRAPH_MAX, READY_MAX, readyParagraphs, type CardLocale } from '@/catalog/extra-cards';
import { layerEdits, parseAssetEdits, storedEdits, type AssetEdits } from '@/lib/asset-edits';
import { CARD_STYLE_KEYS, isCardStyle, type CardStyleKey } from '@/catalog/card-styles';
import { suggestedParagraphs } from '@/catalog/suggested-paragraphs';

export type ExtraCardRow = typeof extraCards.$inferSelect;

/** A card ready to show or print: its sides with picture URLs (a side is null without artwork). */
export type ResolvedExtraCard = Omit<ExtraCardRow, 'front' | 'back'> & {
  front: ArtworkSide | null;
  back: ArtworkSide | null;
  /** The sides as stored (Admin's forms). */
  stored: { front: CardSideDesign | null; back: CardSideDesign | null };
};

export const extraCardInput = z.object({
  name: i18nContent(80),
  priceIqd: z.coerce.number().int().min(0).max(100_000_000),
  sortOrder: z.coerce.number().int().min(-1000).max(1000).default(0),
  /** The card style (src/catalog/card-styles.ts); null = the plain artwork layout; left out = unchanged. */
  style: z.enum(CARD_STYLE_KEYS).nullable().optional(),
});

const paragraphList = z.array(z.string().trim().min(1).max(PARAGRAPH_MAX)).max(READY_MAX);
export const paragraphsInput = z.object({
  replace: z.boolean(),
  list: z.object(Object.fromEntries(CARD_LOCALES.map((l) => [l, paragraphList.optional()])) as Record<CardLocale, z.ZodOptional<typeof paragraphList>>),
});

async function lock(tx: DbOrTx, id: string) {
  const [row] = await tx.select().from(extraCards).where(eq(extraCards.id, id)).for('update');
  if (!row) throw new CatalogError('notFound');
  return row;
}

function sideOf(input: z.output<typeof cardSideInput>): CardSideDesign {
  const { assetId, ink, accent, headingFont, bodyFont, align, insetMm, scale } = input;
  return { assetId, ink, accent, headingFont, bodyFont, align, insetMm, scale };
}

/** Every card (hidden ones too, for Admin), in the owner's order, oldest first. */
export async function listExtraCards(db: DbOrTx, opts: { onSale?: boolean } = {}): Promise<ResolvedExtraCard[]> {
  const rows = await db
    .select()
    .from(extraCards)
    .where(opts.onSale ? eq(extraCards.status, 'ACTIVE') : undefined)
    .orderBy(asc(extraCards.sortOrder), asc(extraCards.number));
  return resolve(db, rows);
}

export async function getExtraCard(db: DbOrTx, id: string): Promise<ResolvedExtraCard | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const [row] = await db.select().from(extraCards).where(eq(extraCards.id, id));
  return row ? ((await resolve(db, [row]))[0] ?? null) : null;
}

/** A card a customer may choose now: on sale, with its front artwork. */
export async function cardOnSale(db: DbOrTx, id: string): Promise<ResolvedExtraCard | null> {
  const card = await getExtraCard(db, id);
  return card && card.status === 'ACTIVE' && card.front ? card : null;
}

async function resolve(db: DbOrTx, rows: ExtraCardRow[]): Promise<ResolvedExtraCard[]> {
  const ids = rows.flatMap((r) => [r.front?.assetId, r.back?.assetId]).filter((x): x is string => !!x);
  const keys = ids.length ? new Map((await db.select({ id: assets.id, key: assets.storageKey }).from(assets).where(inArray(assets.id, ids))).map((a) => [a.id, a.key])) : new Map<string, string>();
  const side = (d: CardSideDesign | null, style: CardStyleKey | undefined): ArtworkSide | null => {
    const key = d?.assetId ? keys.get(d.assetId) : undefined;
    if (!d || !key) return null;
    return { src: publicMediaUrl(key), ink: d.ink, accent: d.accent, headingFont: d.headingFont, bodyFont: d.bodyFont, align: d.align, insetMm: d.insetMm, scale: d.scale, ...(style ? { style } : {}) };
  };
  return rows.map((r) => {
    // A styled card always has its back in its style: on the front's artwork when it has none of its own.
    const style = isCardStyle(r.style) ? r.style : undefined;
    const front = side(r.front, style);
    return { ...r, front, back: side(r.back, style) ?? (style ? front : null), stored: { front: r.front, back: r.back } };
  });
}

/** The ready paragraphs offered with a card in one language (the general ones and/or the card's own). */
export async function cardParagraphs(db: DbOrTx, card: Pick<ExtraCardRow, 'paragraphs'>, locale: CardLocale, occasion?: string | null): Promise<string[]> {
  const general = (await getSettings(db)).extraCards.paragraphs;
  const ready = readyParagraphs(Object.fromEntries(Object.entries(general).filter(([, v]) => v)) as Record<CardLocale, string[]>, card.paragraphs, locale);
  // The owner's suggested paragraphs for a card's back (owner, 2026-12-18: on every card), after the ready ones so a
  // choice made by its number keeps pointing at the same paragraph; a newborn's order gets the newborn ones.
  return [...ready, ...suggestedParagraphs(occasion, 'card', locale, PARAGRAPH_MAX).filter((p) => !ready.includes(p))];
}

/**
 * The owner's placement of a card's texts, with one invitation's own changes over it: those are kept with the
 * invitation's other placements (`invitations.asset_edits`), under `xcard:front` / `xcard:back`.
 */
export function extraCardEdits(card: Pick<ExtraCardRow, 'assetEdits'>, invitationEdits: unknown = null): AssetEdits {
  const base = parseAssetEdits(card.assetEdits);
  const own = Object.fromEntries(
    Object.entries(parseAssetEdits(invitationEdits, { keepNeutral: true }))
      .filter(([k]) => k.startsWith(OWN_PREFIX))
      .map(([k, v]) => [k.slice(1), v]),
  );
  return Object.keys(own).length ? layerEdits(base, own) : base;
}

/** An invitation's own placement of its separate card: `xcard:front` is the card's `card:front`. */
export const OWN_PREFIX = 'xcard:';

/** A new card (hidden until it has its front artwork and the owner puts it on sale). Audited. */
export async function createExtraCard(db: DbOrTx, input: z.input<typeof extraCardInput>, actor: Actor) {
  const data = extraCardInput.parse(input);
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(extraCards).values({ name: data.name, priceIqd: data.priceIqd, sortOrder: data.sortOrder, style: data.style ?? null, status: 'HIDDEN' }).returning();
    await recordAudit(tx, { ...auditActor(actor), action: 'extra_card.created', objectType: 'extra_card', objectId: row!.id, after: { number: row!.number, name: data.name, priceIqd: data.priceIqd, style: data.style ?? null } });
    return row!;
  });
}

export async function updateExtraCard(db: DbOrTx, id: string, input: z.input<typeof extraCardInput>, actor: Actor) {
  const data = extraCardInput.parse(input);
  await db.transaction(async (tx) => {
    const before = await lock(tx, id);
    await tx.update(extraCards).set(data).where(eq(extraCards.id, id));
    await recordAudit(tx, {
      ...auditActor(actor),
      action: 'extra_card.updated',
      objectType: 'extra_card',
      objectId: id,
      before: { name: before.name, priceIqd: before.priceIqd, sortOrder: before.sortOrder, ...(data.style !== undefined ? { style: before.style } : {}) },
      after: data,
    });
  });
}

/** On sale or hidden. A card goes on sale only with its front artwork. Hidden cards stay on the orders that have them. */
export async function setExtraCardStatus(db: DbOrTx, id: string, status: 'ACTIVE' | 'HIDDEN', actor: Actor) {
  await db.transaction(async (tx) => {
    const before = await lock(tx, id);
    if (status === 'ACTIVE' && !before.front?.assetId) throw new CatalogError('cardNeedsArtwork');
    await tx.update(extraCards).set({ status }).where(eq(extraCards.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'extra_card.status_changed', objectType: 'extra_card', objectId: id, before: { status: before.status }, after: { status } });
  });
}

/** One side's artwork and text style; `remove` takes the side off (the front only while the card is hidden). Audited. */
export async function updateExtraCardSide(db: DbOrTx, id: string, side: 'front' | 'back', input: z.input<typeof cardSideInput>, actor: Actor, opts: { remove?: boolean } = {}) {
  const data = cardSideInput.parse(input);
  await db.transaction(async (tx) => {
    const before = await lock(tx, id);
    if (data.assetId) {
      const [a] = await tx.select({ kind: assets.kind }).from(assets).where(eq(assets.id, data.assetId));
      if (a?.kind !== 'IMAGE') throw new CatalogError('invalidAsset');
    }
    const value = opts.remove || !data.assetId ? null : sideOf(data);
    if (side === 'front' && !value && before.status === 'ACTIVE') throw new CatalogError('cardNeedsArtwork');
    await tx.update(extraCards).set({ [side]: value }).where(eq(extraCards.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'extra_card.side_updated', objectType: 'extra_card', objectId: id, before: { [side]: before[side] }, after: { [side]: value } });
  });
}

/** A card's own ready paragraphs, added to the general ones or instead of them. Audited. */
export async function updateExtraCardParagraphs(db: DbOrTx, id: string, input: z.input<typeof paragraphsInput>, actor: Actor) {
  const data: ExtraCardParagraphs = paragraphsInput.parse(input);
  await db.transaction(async (tx) => {
    const before = await lock(tx, id);
    await tx.update(extraCards).set({ paragraphs: data }).where(eq(extraCards.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'extra_card.paragraphs_updated', objectType: 'extra_card', objectId: id, before: before.paragraphs, after: data });
  });
}

/** Saves the owner's placement of one side's texts (Move texts), for every customer of the card. Audited. */
export async function saveExtraCardEdits(db: DbOrTx, id: string, surface: string, edits: unknown, actor: Actor) {
  if (!/^card:(front|back)(?:@(?:en|ckb|bdn))?(?:~photos)?$/.test(surface)) throw new CatalogError('notFound');
  // Read with the languages above it (a piece put back in place here may stand against one moved above).
  const only = parseAssetEdits(storedEdits({ [surface]: edits as AssetEdits[string] }), { keepNeutral: true })[surface] ?? {};
  await db.transaction(async (tx) => {
    const row = await lock(tx, id);
    const before = parseAssetEdits(row.assetEdits);
    const next: AssetEdits = parseAssetEdits(storedEdits({ ...before, [surface]: only }));
    const clean = next[surface] ?? {};
    // A two-QR, phone or language's own arrangement is kept even empty ("nothing moved there", not "as the other").
    if (Object.keys(clean).length || /[~@]/.test(surface)) next[surface] = clean;
    else delete next[surface];
    await tx.update(extraCards).set({ assetEdits: storedEdits(next) }).where(eq(extraCards.id, id));
    await recordAudit(tx, { ...auditActor(actor), action: 'extra_card.asset_edits_updated', objectType: 'extra_card', objectId: id, before: { surface, pieces: before[surface] ?? {} }, after: { surface, pieces: clean } });
  });
}
