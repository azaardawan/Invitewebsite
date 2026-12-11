'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { suggestedParagraphs, type SuggestionBox } from '@/catalog/suggested-paragraphs';

/**
 * «Suggest a paragraph» (owner, 2026-12-11): fills the box `target` (a textarea's id) with a ready paragraph in the
 * invitation's language, at once, replacing what is there; each press gives the next one, then round again. The
 * customer can change any word afterwards.
 */
export function SuggestParagraph({ target, box, occasion, lang, maxLength }: { target: string; box: SuggestionBox; occasion?: string | null; lang: string; maxLength?: number }) {
  const t = useTranslations('store');
  const next = useRef(0);
  const list = suggestedParagraphs(occasion, box, lang).filter((p) => !maxLength || p.length <= maxLength);
  if (!list.length) return null;
  const fill = () => {
    const el = document.getElementById(target);
    if (!(el instanceof HTMLTextAreaElement)) return;
    const text = list[next.current % list.length]!;
    next.current += 1;
    // Set as typing would, so the form (and anything listening) sees the change.
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(el, text);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  };
  return (
    <button
      type="button"
      onClick={fill}
      data-suggest={box}
      className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-accent/50 bg-surface px-4 text-sm font-medium text-accent transition hover:bg-blush"
    >
      <span aria-hidden>✦</span>
      {t('suggestParagraph')}
    </button>
  );
}
