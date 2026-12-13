import { ThemeBorder, type KeepsakeProps } from '@/theme-sdk';
import { PEARL_BORDER } from '../border';
import { copyFor } from '../copy';
import fonts from '../fonts.module.css';
import p from './print.module.css';

/**
 * Keepsake of guest messages, A4 portrait, on the owner's keepsake artwork (2026-12-13): the cover is the page of rose
 * garlands, pearls and swans, with the couple's names and the date between them; the messages follow on the framed
 * page with rosebuds in the corners (repeated on every page), along the design's stitched line, never split inside a
 * message, then a closing line.
 */
export default function Keepsake({ locale, dir, lang, fields, event, labels, messages, border, eventWording }: KeepsakeProps) {
  const t = copyFor(locale, eventWording);
  const one = fields.person_1_name;
  const two = fields.person_2_name;
  return (
    <div className={`${fonts.fonts} ${fonts.print} ${p.keepsake}`} dir={dir} lang={lang}>
      <div className={p.paper} aria-hidden="true" />
      <ThemeBorder border={border} fallback={PEARL_BORDER} medium="print" />
      <section className={p.cover}>
        <div className={p.coverWords}>
          <p className={p.coverEyebrow}>{labels.keepsakeTitle}</p>
          <h1 className={p.coverNames}>
            {one ? <span>{one}</span> : null}
            {one && two ? <span className={p.coverAnd}>{labels.and}</span> : null}
            {two ? <span>{two}</span> : null}
          </h1>
          <span className={p.coverRule} aria-hidden="true" />
          {event.date ? <p className={p.coverDate}>{event.date.full}</p> : null}
          <p className={p.coverSub}>{t.keepsakeSubtitle}</p>
        </div>
      </section>

      <section className={p.book}>
        <h2 className={p.bookTitle}>{labels.keepsakeTitle}</h2>
        {messages.length === 0 ? (
          <p className={p.empty}>{labels.keepsakeEmpty}</p>
        ) : (
          <div className={p.timeline}>
            {messages.map((m, i) => (
              <article key={i} className={p.entry}>
                <p className={p.entryText} dir="auto">
                  {m.message}
                </p>
                <p className={p.entryFrom} dir="auto">
                  {m.guestName}
                </p>
              </article>
            ))}
          </div>
        )}
        <footer className={p.closing}>
          <span className={p.coverRule} aria-hidden="true" />
          <p>{t.keepsakeClosing}</p>
        </footer>
      </section>
    </div>
  );
}
