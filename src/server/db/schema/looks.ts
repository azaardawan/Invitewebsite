import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * What a website look changes (validated by `lookDesign` in src/server/looks/design.ts): colours (the storefront's
 * `--color-*` tokens), fonts, the owner's pictures and a moving effect. Anything left out stays as the normal look.
 */
export type LookDesign = {
  colors?: Partial<Record<string, string>>;
  fonts?: { heading?: LookFont; body?: LookFont };
  art?: {
    logo?: string;
    header?: string;
    hero?: string;
    heroPhone?: string;
    heroMode?: 'behind' | 'replace';
    background?: string;
    backgroundMode?: 'tile' | 'cover';
    backgroundOpacity?: number;
  };
  effect?: { kind: LookEffectKind; picture?: string; amount: 'few' | 'some' | 'many'; phones: boolean };
};
/** A font: one of the site's own, or a font file the owner uploaded (an asset). */
export type LookFont = { builtin: 'vazirmatn' | 'noto' | 'aref' } | { asset: string };
export type LookEffectKind = 'none' | 'snow' | 'petals' | 'confetti' | 'stars' | 'hearts' | 'leaves' | 'picture';

/**
 * Website looks (owner, 2026-12-12): seasonal looks for the customer pages (home, designs, order form, receipt, add-ons,
 * contact), never Admin or the invitations. Which one shows: the one the owner switched on now (Settings `looks.choice`),
 * else one whose dates cover today, else the normal look. `preview_key` lets a signed-in admin see a look before it is live.
 */
export const siteLooks = pgTable('site_looks', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  design: jsonb('design').$type<LookDesign>().notNull().default({}),
  /** Shown by itself from the start of this day … */
  startsAt: timestamp('starts_at', { withTimezone: true }),
  /** … to the end of this one (Baghdad time); a look with no dates only shows when switched on. */
  endsAt: timestamp('ends_at', { withTimezone: true }),
  previewKey: text('preview_key').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
