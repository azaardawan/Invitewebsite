import { CARD_LOCALES, type CardParagraphList } from '@/catalog/extra-cards';

const DIR = { ar: 'rtl', en: 'ltr', ckb: 'rtl', bdn: 'rtl' } as const;

/** One box per language: each ready paragraph on its own, a blank line between paragraphs. */
export function ParagraphBoxes({ value, labels }: { value: CardParagraphList; labels: Record<(typeof CARD_LOCALES)[number], string> }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {CARD_LOCALES.map((l) => (
        <label key={l} className="block">
          <span className="mb-1 block text-sm font-medium">{labels[l]}</span>
          <textarea
            name={`p.${l}`}
            dir={DIR[l]}
            rows={7}
            defaultValue={(value[l] ?? []).join('\n\n')}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm leading-6"
          />
        </label>
      ))}
    </div>
  );
}
