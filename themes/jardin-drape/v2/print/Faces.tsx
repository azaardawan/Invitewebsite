import type { InvitationLocale, PrintLabels } from '@/theme-sdk';
import a5Back from '../assets/card-a5-back.webp';
import a5Front from '../assets/card-a5-front.webp';
import scallopBack from '../assets/card-scallop-back.webp';
import scallopFront from '../assets/card-scallop-front.webp';
import { copyFor } from '../copy';
import { sealLetters } from '../initials';
import type { EventWords } from '@/theme-sdk';
import p from './print.module.css';

/**
 * The two sides of the owner's cards (Jardin-A53.pdf, the A5 card; Jardin-Scallop3.pdf, the scalloped card), each
 * 148 × 210 mm: the owner's artwork without its words (wisteria or the «C & A» monogram at the top, ribbons or jewels
 * at the sides, the villa or the swans at the bottom, the gold rules), and the customer's words where the owner set
 * them, in the same sizes (Playfair Display; Amiri for Arabic and Kurdish).
 */
export type Variant = 'a5' | 'scallop';

const ART = {
  a5: { front: a5Front.src, back: a5Back.src },
  scallop: { front: scallopFront.src, back: scallopBack.src },
} as const;

type Fields = Readonly<Partial<Record<string, string>>>;

/** A line at most `room` letters long keeps the owner's size; a longer one gets smaller letters. */
function fit(text: string, room: number, least = 0.5): string {
  const n = Array.from(text).length;
  return `${Math.max(least, Math.min(1, room / Math.max(1, n))).toFixed(3)}em`;
}

function Monogram({ variant, fields, join }: { variant: Variant; fields: Fields; join: string | undefined }) {
  if (variant !== 'scallop') return null;
  const letters = sealLetters(fields, join ?? '&', ' ');
  return letters ? (
    <p className={p.monogram} dir="auto">
      {letters}
    </p>
  ) : null;
}

export function Front({
  variant,
  locale,
  fields,
  event,
  labels,
  extraLine,
  join,
  eventWording,
}: {
  variant: Variant;
  locale: InvitationLocale;
  fields: Fields;
  event: { date: { full: string } | null; time: string | null };
  labels: PrintLabels;
  extraLine: string | null;
  join: string | undefined;
  eventWording: EventWords | null;
}) {
  const t = copyFor(locale, eventWording);
  const one = fields.person_1_name;
  const two = fields.person_2_name;
  const when = [event.date?.full, event.time].filter(Boolean).join(' · ');
  return (
    <div className={p.face} style={{ backgroundImage: `url("${ART[variant].front}")` }}>
      <Monogram variant={variant} fields={fields} join={join} />
      <p className={p.together}>{t.together}</p>
      <p className={`${p.name} ${p.name1}`}>{one ? <span style={{ fontSize: fit(one, 12) }}>{one}</span> : null}</p>
      {one && two ? <p className={p.and}>{labels.and}</p> : null}
      <p className={`${p.name} ${one ? p.name2 : p.name1}`}>{two ? <span style={{ fontSize: fit(two, 12) }}>{two}</span> : null}</p>
      <p className={p.invite}>
        <span style={{ fontSize: fit(t.cardInvite, 40, 0.7) }}>{t.cardInvite}</span>
      </p>
      {when ? (
        <p className={p.date}>
          <span style={{ fontSize: fit(when, 40, 0.6) }}>{when}</span>
        </p>
      ) : null}
      <div className={p.place}>
        {fields.venue_name ? <p className={p.venue}>{fields.venue_name}</p> : null}
        {extraLine ? <p className={p.extra}>{extraLine}</p> : null}
      </div>
    </div>
  );
}

export function Back({
  variant,
  fields,
  labels,
  title,
  message,
  qrDataUrl,
  photoQrDataUrl,
  join,
}: {
  variant: Variant;
  fields: Fields;
  labels: PrintLabels;
  title: string;
  message: string | null;
  qrDataUrl: string | null;
  photoQrDataUrl: string | null;
  join: string | undefined;
}) {
  const names = [fields.person_1_name, fields.person_2_name].filter(Boolean).join(` ${labels.and} `);
  const codes = [
    qrDataUrl ? { src: qrDataUrl, caption: labels.scanToOpen } : null,
    photoQrDataUrl ? { src: photoQrDataUrl, caption: labels.scanToSharePhotos } : null,
  ].filter((c) => c !== null);
  const long = (message?.length ?? 0) > 150;
  return (
    <div className={p.face} style={{ backgroundImage: `url("${ART[variant].back}")` }}>
      <Monogram variant={variant} fields={fields} join={join} />
      {/* Above the artwork's gold rule: a long title gets smaller letters and may take two lines. */}
      <div className={p.titleBox}>
        <h1 className={p.title} style={{ fontSize: fit(title, 24, 0.55) }}>
          {title}
        </h1>
      </div>
      <div className={p.words} data-long={long ? '' : undefined}>
        {message ? <p className={p.message}>{message}</p> : null}
        {names ? <p className={p.backNames}>{names}</p> : null}
        {codes.length ? (
          <div className={p.qrs}>
            {codes.map((c) => (
              <figure key={c.caption} className={p.qr}>
                {/* eslint-disable-next-line @next/next/no-img-element -- print document, data URL */}
                <img src={c.src} alt="" width={80} height={80} />
                <figcaption>{c.caption}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
