'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CARD_LOCALES, PARAGRAPH_MAX, parseParagraphs, type CardParagraphList } from '@/catalog/extra-cards';

const DIR = { ar: 'rtl', en: 'ltr', ckb: 'rtl', bdn: 'rtl' } as const;
type Locale = (typeof CARD_LOCALES)[number];

/**
 * One box per language: each ready paragraph on its own, a blank line between paragraphs. Under each box, every
 * paragraph's number of characters out of the limit (owner, 2026-12-19), in red when it is longer.
 */
export function ParagraphBoxes({ value, labels }: { value: CardParagraphList; labels: Record<Locale, string> }) {
  const t = useTranslations('admin.cards');
  const [text, setText] = useState<Record<Locale, string>>(() => Object.fromEntries(CARD_LOCALES.map((l) => [l, (value[l] ?? []).join('\n\n')])) as Record<Locale, string>);
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted" data-admin-paragraph-limit>
        {t('paragraphLimit', { max: PARAGRAPH_MAX })}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {CARD_LOCALES.map((l) => {
          const counts = parseParagraphs(text[l]).map((p) => p.length);
          return (
            <label key={l} className="block">
              <span className="mb-1 block text-sm font-medium">{labels[l]}</span>
              <textarea
                name={`p.${l}`}
                dir={DIR[l]}
                rows={7}
                value={text[l]}
                onChange={(e) => setText((s) => ({ ...s, [l]: e.target.value }))}
                className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm leading-6"
              />
              {counts.length ? (
                <ol className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums" data-admin-paragraph-counts={l}>
                  {counts.map((n, i) => (
                    <li key={i} className={n > PARAGRAPH_MAX ? 'font-semibold text-danger' : 'text-muted'}>
                      {t('paragraphCount', { n: i + 1 })}{' '}
                      <bdi dir="ltr">
                        {n} / {PARAGRAPH_MAX}
                      </bdi>
                    </li>
                  ))}
                </ol>
              ) : null}
            </label>
          );
        })}
      </div>
    </div>
  );
}
