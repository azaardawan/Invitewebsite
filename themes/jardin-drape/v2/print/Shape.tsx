import type { PrintShapeProps } from '@/theme-sdk';
import fonts from '../fonts.module.css';
import { Back, Front } from './Faces';
import p from './print.module.css';

/**
 * The owner's scalloped card (manifest `print.shapes` `arch`, feature `card_arch`; Jardin-Scallop3.pdf): the
 * monogram at the top, jewels at the sides, the villa (front) or the swans (back). The outline is symmetric, so the
 * back's mirrored cut line is the same. The artwork is transparent outside the scallops.
 */
export default function Shape({ side, locale, dir, lang, fields, event, labels, title, message, qrDataUrl, photoQrDataUrl, extraLine, wording, eventWording }: PrintShapeProps) {
  return (
    <div className={`${fonts.fonts} ${fonts.print} ${p.shape}`} dir={dir} lang={lang}>
      {side === 'front' ? (
        <Front
          variant="scallop"
          locale={locale}
          fields={fields}
          event={event}
          labels={labels}
          extraLine={extraLine}
          join={wording.sealJoin}
          eventWording={eventWording}
        />
      ) : (
        <Back
          variant="scallop"
          fields={fields}
          labels={labels}
          title={title}
          message={message}
          qrDataUrl={qrDataUrl}
          photoQrDataUrl={photoQrDataUrl}
          join={wording.sealJoin}
        />
      )}
    </div>
  );
}
