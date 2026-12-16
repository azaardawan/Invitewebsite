import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { CardSideDesign, I18nContent } from './catalog';

/** One language's ready paragraphs for the separate cards. */
export type CardParagraphs = Partial<Record<'ar' | 'en' | 'ckb' | 'bdn', string[]>>;

/**
 * A card's own ready paragraphs: added to the general ones (Admin → Cards), or instead of them (`replace`).
 */
export type ExtraCardParagraphs = { replace: boolean; list: CardParagraphs };

export const extraCardStatus = pgEnum('extra_card_status', ['ACTIVE', 'HIDDEN']);

/**
 * Separate printable cards (owner, 2026-12-06): the owner's own card artwork, not any design's, sold as an add-on with
 * every design and on their own (Add ons → Cards). The platform writes the customer's names, details, chosen paragraph
 * and QR codes on it (src/components/print/ArtworkCard.tsx); the owner moves the texts in the same editor as a design's
 * (`asset_edits`, surfaces `card:front` / `card:back`, src/lib/asset-edits.ts), and one customer's own placement is
 * kept on their invitation (`invitations.asset_edits`, the same surfaces under `xcard:`).
 */
export const extraCards = pgTable('extra_cards', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Its permanent number (#C1, #C2…; never reused). */
  number: integer('number').generatedAlwaysAsIdentity().notNull().unique(),
  name: jsonb('name').$type<I18nContent>().notNull(),
  /** The front's artwork and how the text is written on it (a card goes on sale only with one); the back is optional: without it the paragraph is written on the front. */
  front: jsonb('front').$type<CardSideDesign | null>(),
  back: jsonb('back').$type<CardSideDesign | null>(),
  /**
   * One of the card styles built from the owner's references (src/catalog/card-styles.ts, owner 2026-12-16): the
   * card's texts in that style's layout and typefaces; null = the plain artwork layout above.
   */
  style: text('style'),
  priceIqd: integer('price_iqd').notNull(),
  status: extraCardStatus('status').notNull().default('HIDDEN'),
  paragraphs: jsonb('paragraphs').$type<ExtraCardParagraphs>().notNull().default({ replace: false, list: {} }),
  assetEdits: jsonb('asset_edits').$type<Record<string, Record<string, unknown>>>().notNull().default({}),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/**
 * The separate card a customer chose (stored on the invitation): which card, the paragraph's text as chosen (a ready
 * one copied, so a later change to the ready paragraphs never changes it, or their own), and the QR codes it shows.
 */
export type ExtraCardChoice = {
  cardId: string;
  /** `ready:<n>`: the n-th ready paragraph when chosen; `own`: written by the customer. */
  choice: string;
  paragraph: string;
  qr: { invitation: boolean; photos: boolean };
};

