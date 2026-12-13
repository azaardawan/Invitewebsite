import type { PrintCardBackProps } from '@/theme-sdk';
import fonts from '../fonts.module.css';
import { Back } from './Faces';
import p from './print.module.css';

/**
 * Back of the A5 card, upright like the front (manifest `print.card.back: 'portrait'`), the back of the owner's
 * Jardin-A53.pdf: the customer's title above the gold rule, their message, the couple's names in rose italics, then
 * the QR code (two side by side when the customer bought guest photo sharing), above the swans.
 */
export default function CardBack({ dir, lang, fields, labels, title, message, qrDataUrl, photoQrDataUrl, wording }: PrintCardBackProps) {
  return (
    <div className={`${fonts.fonts} ${fonts.print} ${p.card}`} dir={dir} lang={lang}>
      <div className={p.trim}>
        <Back
          variant="a5"
          fields={fields}
          labels={labels}
          title={title}
          message={message}
          qrDataUrl={qrDataUrl}
          photoQrDataUrl={photoQrDataUrl}
          join={wording.sealJoin}
        />
      </div>
    </div>
  );
}
