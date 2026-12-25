import type { AbstractIntlMessages } from 'next-intl';

/**
 * The groups of texts sent to the visitor's browser on every customer page: only those its interactive parts write
 * themselves (`useTranslations` in a client component). Everything else is written on the server; the Admin's texts never
 * travel to customers. `tests/unit/client-texts.test.ts` fails when a customer component uses a group that isn't sent.
 */
export const SITE_TEXTS = ['album', 'common', 'errors', 'home', 'quickLook', 'rewards'] as const;
/** Besides those, on the pages with a design's preview or an order form (`StoreTexts`). */
export const STORE_TEXTS = [...SITE_TEXTS, 'store'] as const;

export function pickTexts(messages: AbstractIntlMessages, groups: readonly string[]): AbstractIntlMessages {
  return Object.fromEntries(groups.filter((g) => g in messages).map((g) => [g, messages[g]!]));
}
