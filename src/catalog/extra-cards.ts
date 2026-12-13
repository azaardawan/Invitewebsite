/**
 * Separate printable cards (owner, 2026-12-06): the owner's own card artwork, not a design's, sold as an add-on with any
 * design (an extra card besides the design's own) and on its own (Add ons → Cards). Behind each card is a paragraph: a
 * ready one (per language, the general list in Admin → Cards, plus a card's own, or instead of it) or the customer's own.
 */
import { PARAGRAPH_LIMIT } from './fields';

export const CARD_LOCALES = ['ar', 'en', 'ckb', 'bdn'] as const;
export type CardLocale = (typeof CARD_LOCALES)[number];
export type CardParagraphList = Partial<Record<CardLocale, string[]>>;

/** The longest paragraph a customer may write (the card's back holds about this much). */
export const PARAGRAPH_MAX = PARAGRAPH_LIMIT;
/** The most ready paragraphs one language may hold. */
export const READY_MAX = 30;

/** The general ready paragraphs before the owner changes them (Admin → Cards). Kurdish: docs/translations/KURDISH_REVIEW.md. */
export const DEFAULT_READY_PARAGRAPHS: Record<CardLocale, string[]> = {
  ar: [
    'بكل الحب والفرح ندعوكم لمشاركتنا فرحتنا، فحضوركم يكمل سعادتنا.',
    'يسعدنا ويشرفنا حضوركم ومشاركتكم لنا هذا اليوم الذي ننتظره بشوق.',
    'وجعل بينكم مودة ورحمة. نتشرف بدعوتكم لحضور حفل زفافنا.',
  ],
  en: [
    'With joy in our hearts, we invite you to share our happiness. Your presence will make our day complete.',
    'We would be honoured to have you with us on the day we have long been waiting for.',
    'Together with our families, we invite you to celebrate the beginning of our new life.',
  ],
  ckb: [
    'بە هەموو خۆشەویستی و شادییەوە بانگهێشتتان دەکەین بۆ بەشداربوون لە خۆشیماندا، ئامادەبوونتان خۆشیمان تەواو دەکات.',
    'شانازی و خۆشحاڵیمانە کە لەو ڕۆژەدا لەگەڵمان بن کە بە تامەزرۆییەوە چاوەڕێی دەکەین.',
    'لەگەڵ خێزانەکانمان بانگهێشتتان دەکەین بۆ ئاهەنگگێڕان بە دەستپێکی ژیانی نوێمان.',
  ],
  bdn: [
    'ب هەمی حەژێکرن و شادیێ ڤە مە هوین داخوازکرن بۆ بەشداربوونێ د خۆشیا مە دا، هاتنا هەوە خۆشیا مە تەمام دکەت.',
    'شانازی و دلخۆشیا مەیە کو هوین د وێ ڕۆژێ دا دگەل مە بن یا ئەم ب هیڤی چاڤەڕێ دکەین.',
    'دگەل مالباتێن خۆ مە هوین داخوازکرن بۆ ئاهەنگگێڕانا دەستپێکا ژیانا مە یا نوو.',
  ],
};

/**
 * The ready paragraphs offered with one card in one language: the card's own instead of the general ones when the card
 * says so (`replace`), otherwise the general ones followed by the card's own.
 */
export function readyParagraphs(
  general: CardParagraphList,
  own: { replace: boolean; list: CardParagraphList },
  locale: CardLocale,
): string[] {
  const mine = own.list[locale] ?? [];
  if (own.replace) return mine;
  const base = general[locale] ?? DEFAULT_READY_PARAGRAPHS[locale];
  return [...base, ...mine.filter((p) => !base.includes(p))];
}

/** Admin's textareas: one paragraph per blank-line-separated block. */
export function parseParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, READY_MAX);
}

/** The paragraphs' language for an invitation's language (any other falls back to Arabic). */
export function cardLocale(locale: string | null | undefined): CardLocale {
  return (CARD_LOCALES as readonly string[]).includes(locale ?? '') ? (locale as CardLocale) : 'ar';
}
