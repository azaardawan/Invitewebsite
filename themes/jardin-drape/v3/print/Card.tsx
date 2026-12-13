import { ThemeBorder, type PrintCardProps } from '@/theme-sdk';
import { PEARL_BORDER } from '../border';
import fonts from '../fonts.module.css';
import { Front } from './Faces';
import p from './print.module.css';

/**
 * Printable invitation, A5 portrait (the platform sets the page to 154 × 216 mm with the bleed): the front of the
 * owner's Jardin-A53.pdf, on linen out to the bleed. The QR codes are printed on the back, between the names and the
 * swans. The invitation's paragraph is never printed on a card (owner rule).
 */
export default function Card({ locale, dir, lang, fields, event, labels, extraLine, border, wording, eventWording }: PrintCardProps) {
  return (
    <div className={`${fonts.fonts} ${fonts.print} ${p.card}`} dir={dir} lang={lang}>
      <ThemeBorder border={border} fallback={PEARL_BORDER} medium="print" />
      <div className={p.trim}>
        <Front
          variant="a5"
          locale={locale}
          fields={fields}
          event={event}
          labels={labels}
          extraLine={extraLine}
          join={wording.sealJoin}
          eventWording={eventWording}
        />
      </div>
    </div>
  );
}
