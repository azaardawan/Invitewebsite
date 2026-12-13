'use client';

import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  GuestFormSlot,
  ThemeBorder,
  formatNumber,
  hasFeature,
  useCountdown,
  useMusic,
  useReducedMotion,
  type GuestAttendance,
  type GuestFormApi,
  type InvitationLocale,
  type ThemeLabels,
  type ThemeProps,
} from '@/theme-sdk';
import attireArabic from './assets/attire-iraqi.webp';
import attireKurdish from './assets/attire-kurdish.webp';
import curtainsOpen from './assets/curtains-open.webp';
import guests from './assets/guests.webp';
import swans from './assets/swans.webp';
import villa from './assets/villa.webp';
import wisteria from './assets/wisteria.webp';
import { PEARL_BORDER } from './border';
import { calendarHref } from './calendar';
import { copyFor, type Copy } from './copy';
import { attireOf } from './dress';
import { Drape } from './Drape';
import { sealLetters } from './initials';
import fonts from './fonts.module.css';
import s from './theme.module.css';

/**
 * closed (the doors, sealed) → opening (the doors swing open, the curtains gather, the names appear) → done.
 * Owner's design: about 6.8 s; here within the platform's 4 s (doors 1.75 s, curtains from 1.45 s for 2.2 s, names
 * fading in from 2.95 s).
 */
type Stage = 'closed' | 'opening' | 'done';
const OPENING_MS = 3800;

const noop = () => () => {};

/** A heading broken where the design breaks it (`\n` in the copy). */
function lines(text: string): ReactNode {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 ? <br /> : null}
      {line}
    </Fragment>
  ));
}

/** Between the curtains a name of up to nine letters keeps the design's size; a longer one gets smaller letters. */
function titleScale(name: string): string {
  return `${Math.max(0.5, Math.min(1, 9 / Array.from(name).length)).toFixed(3)}em`;
}

function twoDigits(n: number, locale: InvitationLocale): string {
  return n < 10 ? formatNumber(0, locale) + formatNumber(n, locale) : formatNumber(n, locale);
}

/** The owner's embroidered pieces between the pages; decoration only. */
function Art({ src, className }: { src: { src: string; width: number; height: number }; className: string | undefined }) {
  // eslint-disable-next-line @next/next/no-img-element -- the design's own artwork, sized by its stylesheet
  return <img className={`${s.art} ${className ?? ''}`} src={src.src} width={src.width} height={src.height} alt="" loading="lazy" decoding="async" />;
}

export default function JardinDrape(props: ThemeProps) {
  const { locale, dir, lang, fields, labels, event, mapUrl, wording, switches } = props;
  const t = copyFor(locale, props.eventWording);
  const reduced = useReducedMotion();
  const music = useMusic();
  const [stage, setStage] = useState<Stage>('closed');
  // The page is only made inert once JavaScript runs; without it the doors are hidden and the page must stay usable.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  const open = () => {
    if (stage !== 'closed') return;
    music.start();
    setStage(reduced ? 'done' : 'opening');
  };

  useEffect(() => {
    if (stage !== 'opening') return;
    const id = window.setTimeout(() => setStage('done'), OPENING_MS);
    return () => window.clearTimeout(id);
  }, [stage]);

  const replay = () => {
    window.scrollTo({ top: 0 });
    setStage('closed');
  };

  const showCountdown = hasFeature(props, 'countdown') && event.startsAt !== null;
  const showMap = hasFeature(props, 'map') && mapUrl !== null;
  const one = fields.person_1_name;
  const two = fields.person_2_name;
  const both = one && two;
  const names = [one, two].filter(Boolean).join(` ${labels.and} `);
  const seal = sealLetters(fields, wording.sealJoin ?? '&');
  const calendar = calendarHref(event.startsAt, names || t.inviteLine, fields.venue_name);
  const dress = switches.dressCode !== false && wording.dressCode ? wording.dressCode : null;
  const attire = attireOf(dress ?? undefined);
  const closed = stage === 'closed';

  return (
    <div className={`${fonts.fonts} ${s.root}`} dir={dir} lang={lang} data-stage={stage} data-reduced={reduced ? '' : undefined}>
      {music.available && !closed && (
        <button
          type="button"
          className={s.audio}
          onClick={music.toggle}
          aria-pressed={music.playing}
          aria-label={music.playing ? labels.musicPause : labels.musicPlay}
          title={music.playing ? labels.musicPause : labels.musicPlay}
        >
          <SpeakerIcon on={music.playing} />
        </button>
      )}

      <main className={s.page}>
        <div className={s.stage}>
          <header className={s.header}>
            {reduced ? (
              // eslint-disable-next-line @next/next/no-img-element -- the design's own artwork
              <img className={s.cloth} src={curtainsOpen.src} width={curtainsOpen.width} height={curtainsOpen.height} alt="" />
            ) : (
              <>
                <div className={s.linen} />
                <Drape phase={stage} />
              </>
            )}
            <div className={s.title} inert={hydrated && closed ? true : undefined}>
              <h1 className={s.titleNames}>
                {one ? (
                  <span className={s.titleName} style={{ fontSize: titleScale(one) }}>
                    {one}
                  </span>
                ) : null}
                {both ? <span className={s.titleAnd}>{labels.and}</span> : null}
                {two ? (
                  <span className={s.titleName} style={{ fontSize: titleScale(two) }}>
                    {two}
                  </span>
                ) : null}
              </h1>
              {event.date ? <small className={s.small}>{event.date.full}</small> : null}
            </div>
          </header>
          <Art src={villa} className={s.villa} />
          {stage !== 'done' ? (
            <div className={s.gate}>
              <div className={s.panel} />
              <div className={`${s.panel} ${s.second}`}>
                <div className={s.seal}>{seal ? <span dir="auto">{seal}</span> : null}</div>
              </div>
              {closed ? (
                <button type="button" className={`${s.button} ${s.openButton}`} onClick={open} autoFocus>
                  {labels.openInvitation}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
        {/* Without JavaScript the doors cannot open; show the invitation instead. */}
        <noscript>
          <style>{`.${s.gate}{display:none!important}.${s.title}{opacity:1!important;transform:none!important}`}</style>
        </noscript>

        <div className={s.content} inert={hydrated && closed ? true : undefined}>
          <Art src={wisteria} className={s.vine} />
          <section className={s.section}>
            <h2 className={s.h2}>{lines(t.welcomeTitle)}</h2>
            {fields.invitation_message ? (
              <p className={s.p}>
                <i>{fields.invitation_message}</i>
              </p>
            ) : null}
          </section>

          {showCountdown ? (
            <>
              <Art src={swans} className={s.birds} />
              <section className={s.count}>
                <Countdown startsAt={event.startsAt} t={t} labels={labels} locale={locale} />
              </section>
            </>
          ) : null}

          <Art src={wisteria} className={s.vine} />
          <section className={s.section}>
            <small className={s.small}>{t.together}</small>
            <hr className={s.hr} />
            <h2 className={s.h2}>
              {one}
              {both ? (
                <>
                  <br />
                  <i>{labels.and}</i>
                  <br />
                </>
              ) : null}
              {two}
            </h2>
            <p className={s.p}>{t.inviteLine}</p>
            {event.date ? <small className={s.small}>{event.date.full}</small> : null}
          </section>

          {fields.venue_name || event.date || event.time || showMap ? (
            <section className={s.venue}>
              <div className={s.trim} />
              <h2 className={s.h2}>{lines(t.venueTitle)}</h2>
              <small className={s.small}>{t.venueSub}</small>
              <hr className={s.hr} />
              {fields.venue_name ? <h3 className={s.h3}>{fields.venue_name}</h3> : null}
              {event.date ? (
                <p className={s.p}>
                  <i>{event.date.full}</i>
                </p>
              ) : null}
              {event.time ? <p className={s.p}>{event.time}</p> : null}
              {showMap ? (
                <a className={s.frameLink} href={mapUrl} target="_blank" rel="noopener noreferrer">
                  {labels.openMap}
                </a>
              ) : null}
              {calendar ? (
                <a className={s.frameLink} href={calendar} download="invitation.ics">
                  {t.addToCalendar}
                </a>
              ) : null}
            </section>
          ) : null}

          {dress ? (
            <>
              <Art src={wisteria} className={s.vine} />
              <section className={s.section}>
                <h2 className={s.h2}>{t.dressTitle}</h2>
                <hr className={s.hr} />
                <h3 className={s.h3}>{dress}</h3>
                {wording.dressNote ? (
                  <p className={s.p}>
                    <i>{wording.dressNote}</i>
                  </p>
                ) : null}
              </section>
              {attire === 'formal' ? (
                <Art src={guests} className={s.guests} />
              ) : (
                <Art src={attire === 'kurdish' ? attireKurdish : attireArabic} className={s.look} />
              )}
            </>
          ) : null}

          {fields.letter ? (
            // The couple's story under the wisteria arch, drawn at its own proportions: a headline (theirs, «Our Story»
            // by default) and a paragraph, like the other pages.
            <section className={s.story}>
              <div className={s.storyWords}>
                {wording.storyTitle ? <h2 className={`${s.h2} ${s.storyTitle}`}>{wording.storyTitle}</h2> : null}
                <hr className={s.hr} />
                <p className={`${s.p} ${s.storyText}`}>{fields.letter}</p>
              </div>
            </section>
          ) : null}

          <div className={s.finale}>
            <ThemeBorder border={props.border} fallback={PEARL_BORDER} medium="screen" />
            {hasFeature(props, 'rsvp') ? (
              <>
                <Art src={swans} className={s.birds} />
                <section className={s.section}>
                  <GuestFormSlot render={(api) => <GuestForm api={api} labels={labels} locale={locale} />} />
                </section>
              </>
            ) : null}

            {props.guestbook ? (
              <section className={s.section}>
                <h2 className={s.h2}>{labels.guestbookTitle}</h2>
                {props.guestbook.length === 0 ? (
                  <p className={s.p}>
                    <i>{labels.guestbookEmpty}</i>
                  </p>
                ) : (
                  <div className={s.timeline}>
                    {props.guestbook.map((m, i) => (
                      <article key={i} className={s.entry}>
                        <p className={s.entryText} dir="auto">
                          <i>{m.message}</i>
                        </p>
                        <small className={s.small} dir="auto">
                          {m.guestName}
                        </small>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ) : null}

            <Art src={swans} className={s.birds} />
            <footer className={s.footer}>
              <h2 className={s.h2}>{t.thanks}</h2>
              <p className={s.p}>
                <i>{t.thanksNote}</i>
              </p>
              {names ? (
                <p className={s.p}>
                  {t.withLove}
                  <br />
                  {names}
                </p>
              ) : null}
              <small className={s.small}>{[names, t.brand].filter(Boolean).join(' · ')}</small>
              <br />
              <button type="button" className={s.button} onClick={replay}>
                {t.replay}
              </button>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}

function Countdown({ startsAt, t, labels, locale }: { startsAt: string | null; t: Copy; labels: ThemeLabels; locale: InvitationLocale }) {
  const left = useCountdown(startsAt);
  if (left?.started) {
    return <h2 className={s.h2}>{labels.eventStarted}</h2>;
  }
  const units: [number | null, string][] = [
    [left?.days ?? null, labels.countdownDays],
    [left?.hours ?? null, labels.countdownHours],
    [left?.minutes ?? null, labels.countdownMinutes],
    [left?.seconds ?? null, labels.countdownSeconds],
  ];
  return (
    <>
      <h2 className={s.h2}>{t.countdownTitle}</h2>
      <div className={s.clock} role="timer" aria-live="off">
        {units.map(([n, label]) => (
          <div key={label} className={s.unit}>
            <b className={s.ring}>{n === null ? '–' : twoDigits(n, locale)}</b>
            <small className={s.unitLabel}>{label}</small>
          </div>
        ))}
      </div>
    </>
  );
}

/** The design's reply form: its pill fields and buttons. The platform adds the party size and the signature pad. */
function GuestForm({ api, labels, locale }: { api: GuestFormApi; labels: ThemeLabels; locale: InvitationLocale }) {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState<GuestAttendance | null>(null);
  const [message, setMessage] = useState('');

  if (api.status === 'sent') {
    return (
      <div className={s.sent} role="status">
        <h2 className={s.h2}>{labels.sent}</h2>
        {api.isPreview ? (
          <p className={s.p}>
            <i>{labels.sentPreview}</i>
          </p>
        ) : null}
      </div>
    );
  }
  const sending = api.status === 'sending';
  const e = api.fieldErrors;
  const left = api.limits.message - message.length;

  return (
    <form
      className={s.form}
      onSubmit={(ev) => {
        ev.preventDefault();
        void api.submit({ name, attendance, message });
      }}
      noValidate
      aria-busy={sending}
    >
      <h2 className={s.h2}>{labels.guestFormTitle}</h2>

      <div className={s.field}>
        <label className={s.label} htmlFor="jds-guest-name">
          {labels.guestName}
        </label>
        <input
          id="jds-guest-name"
          className={s.input}
          name="name"
          autoComplete="name"
          value={name}
          maxLength={api.limits.name}
          onChange={(ev) => setName(ev.target.value)}
          disabled={sending}
          aria-invalid={e.name ? true : undefined}
          aria-describedby={e.name ? 'jds-guest-name-error' : undefined}
        />
        {e.name ? <FieldError id="jds-guest-name-error">{e.name}</FieldError> : null}
      </div>

      <fieldset className={s.field} disabled={sending} aria-describedby={e.attendance ? 'jds-attending-error' : undefined}>
        <legend className={s.label}>{labels.attendanceQuestion}</legend>
        <div className={s.choices}>
          {(['ATTENDING', 'NOT_ATTENDING'] as const).map((value) => (
            <label key={value} className={s.choice} data-checked={attendance === value ? '' : undefined}>
              <input type="radio" name="attendance" className={s.choiceInput} checked={attendance === value} onChange={() => setAttendance(value)} />
              <span>{value === 'ATTENDING' ? labels.attending : labels.notAttending}</span>
            </label>
          ))}
        </div>
        {e.attendance ? <FieldError id="jds-attending-error">{e.attendance}</FieldError> : null}
      </fieldset>

      {api.withMessage ? (
        <div className={s.field}>
          <label className={s.label} htmlFor="jds-message">
            {labels.message}
          </label>
          <textarea
            id="jds-message"
            className={s.textarea}
            name="message"
            rows={4}
            value={message}
            maxLength={api.limits.message}
            onChange={(ev) => setMessage(ev.target.value)}
            disabled={sending}
            aria-invalid={e.message ? true : undefined}
            aria-describedby={`jds-message-count${e.message ? ' jds-message-error' : ''}`}
          />
          <div className={s.fieldFoot}>
            {e.message ? <FieldError id="jds-message-error">{e.message}</FieldError> : <span />}
            <span id="jds-message-count" className={s.counter} data-over={left < 0 ? '' : undefined}>
              {formatNumber(left, locale)}
            </span>
          </div>
        </div>
      ) : null}

      {api.error ? (
        <p className={s.error} role="alert">
          {api.error}
        </p>
      ) : null}

      <button type="submit" className={s.button} disabled={sending}>
        {sending ? labels.sending : labels.submit}
      </button>
    </form>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className={s.error} role="alert">
      {children}
    </p>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity={on ? 1 : 0.2} />
      {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
    </svg>
  );
}
