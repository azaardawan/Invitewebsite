'use client';

import { useEffect, useRef, useState } from 'react';
import { GuestFormSlot, ThemeBorder, hasFeature, useMusic, useReducedMotion, type GuestAttendance, type GuestFormApi, type InvitationLocale, type ThemeLabels, type ThemeProps } from '@/theme-sdk';
import { BORDER } from './border';
import { FORM_COPY } from './copy';
import { CoverArt } from './cover';
import { Lettering, StoryDesign, designData, fitLettering } from './designs';
import { useDrift, useImagesReady, useReveal } from './motion';
import { Clothesline, DovePair, FallingFlowers, Hoop, OpeningBurst, PerchedDove, Seam, Spray } from './ornaments';
import s from './invitation.module.css';
import o from './ornaments.module.css';

/** closed (the cover) → opening (the artwork parts, the invitation settles) → open. */
type Phase = 'closed' | 'opening' | 'open';
/** The opening's length (the CSS keyframes end by then); with reduced motion the cover only fades. */
const OPENING_MS = 2700;
const FADE_MS = 350;

/**
 * Embroidered Garden: the online invitation (owner, 2026-10-28: newborn designs get one too). A cover built from the
 * design's own artwork with the baby's name and the open button; tapping it starts the music while the artwork
 * parts and the design's invitation (the story composition) settles in. Below: the date of birth, the guest form
 * with congratulations, the guests' messages and a closing with the name, all in the design's fonts and colours.
 * No venue, time, map or countdown: a birth has no event to travel to.
 */
export default function EmbroideredGardenTheme(props: ThemeProps) {
  const { labels, dir, lang, birthDate } = props;
  const reduced = useReducedMotion();
  const music = useMusic();
  const [phase, setPhase] = useState<Phase>('closed');
  const d = designData(props);
  const copy = FORM_COPY[props.locale] ?? FORM_COPY.ar;
  const pageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLElement>(null);
  // The cover's artwork grows in once all its pictures are ready (never one by one as they arrive).
  const ready = useImagesReady(coverRef);
  // v5: the parts rise into view as the guest scrolls, the decorations drift at their own pace.
  useReveal(pageRef, phase !== 'closed' && !reduced);
  useDrift(pageRef, phase === 'open' && !reduced);

  useEffect(() => {
    if (phase !== 'opening') return;
    const t = window.setTimeout(() => setPhase('open'), reduced ? FADE_MS : OPENING_MS);
    return () => window.clearTimeout(t);
  }, [phase, reduced]);

  const open = () => {
    if (phase !== 'closed') return;
    music.start();
    setPhase('opening');
  };

  const closed = phase === 'closed';
  const withMusic = hasFeature(props, 'music') && music.available;
  return (
    <div ref={pageRef} className={`${s.page} ${reduced ? o.still : ''}`} data-phase={phase} data-ready={ready ? '' : undefined} data-reduced={reduced ? '' : undefined} dir={dir} lang={lang}>
      {phase !== 'open' ? (
        <section ref={coverRef} className={s.cover} aria-label={d.name || labels.openInvitation}>
          <CoverArt />
          <div className={s.coverText}>
            {d.name ? (
              <div className={s.coverName}>
                <Lettering text={d.name} size={fitLettering(d.name, 92, '26cqw')} d={d} />
              </div>
            ) : null}
            {d.birthLines?.length ? (
              <p className={s.coverDate} dir="auto">
                {d.birthLines.join(' · ')}
              </p>
            ) : null}
            <button type="button" className={s.openButton} onClick={open} disabled={!closed}>
              {labels.openInvitation}
            </button>
          </div>
          {/* v5: as the artwork parts, embroidery is thrown out from the name while the stitched dove (PerchedDove) flies in. */}
          {phase === 'opening' && !reduced ? <OpeningBurst /> : null}
        </section>
      ) : null}

      <div className={s.content} hidden={closed} inert={closed}>
        {phase === 'open' && !reduced ? <FallingFlowers /> : null}
        <div className={s.storyBox}>
          <StoryDesign d={d} variant="story" />
        </div>
        <Seam />

        <div className={s.sheet}>
          <ThemeBorder border={props.border} fallback={BORDER} medium="screen" />

          {birthDate ? (
            <section className={s.section} aria-label={labels.bornOn}>
              <Spray />
              <p className={`${s.eyebrow} ${o.reveal}`} data-reveal="">
                {labels.bornOn}
              </p>
              {/* v5: the date stitched in an embroidery hoop. */}
              <div className={o.reveal} data-reveal="">
                <div data-drift="-0.12">
                  <Hoop>
                    <span className={s.hoopWeekday}>{birthDate.weekday}</span>
                    <span className={s.hoopDay}>{birthDate.day}</span>
                    <span className={s.hoopMonth}>
                      {birthDate.month} {birthDate.year}
                    </span>
                  </Hoop>
                </div>
              </div>
            </section>
          ) : null}

          <GuestFormSlot
            render={(form) => (
              <section className={`${s.section} ${s.congrats}`}>
                <Clothesline />
                <div className={o.reveal} data-reveal="">
                  <Cradle />
                </div>
                <h2 className={s.congratsTitle}>{form.withMessage ? copy.title : labels.guestFormTitle}</h2>
                <Bow />
                {form.withMessage ? <p className={s.intro}>{copy.intro}</p> : null}
                <div className={o.reveal} data-reveal="">
                  <GuestForm form={form} labels={labels} locale={props.locale} />
                </div>
              </section>
            )}
          />

          {props.guestbook ? (
            <section className={s.section}>
              <Spray flip />
              <h2 className={`${s.heading} ${o.reveal}`} data-reveal="">
                {copy.messagesTitle}
              </h2>
              {props.guestbook.length ? (
                <ul className={s.messages}>
                  {props.guestbook.map((m, i) => (
                    <li key={i} className={`${s.message} ${o.reveal}`} data-reveal="" style={{ transitionDelay: `${(i % 2) * 120}ms` }}>
                      <p dir="auto">{m.message}</p>
                      <p className={s.from} dir="auto">
                        {m.guestName}
                      </p>
                      <Sprig />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={s.muted}>{labels.guestbookEmpty}</p>
              )}
            </section>
          ) : null}

          <footer className={s.closing}>
            <DovePair />
            {d.name ? (
              <div className={s.closingName}>
                <Lettering text={d.name} size={fitLettering(d.name, 80, '18cqw')} d={d} />
              </div>
            ) : null}
            {withMusic ? (
              <button type="button" className={s.textButton} onClick={music.toggle} aria-pressed={music.playing}>
                {music.playing ? labels.musicPause : labels.musicPlay}
              </button>
            ) : null}
          </footer>
        </div>
      </div>

      {/* v5: the dove of the opening lands on the seam's vine and stays there. */}
      {closed ? null : <PerchedDove />}

      {withMusic && phase === 'open' ? (
        <button type="button" className={s.musicFab} onClick={music.toggle} aria-pressed={music.playing} aria-label={music.playing ? labels.musicPause : labels.musicPlay}>
          <span aria-hidden="true">{music.playing ? '❚❚' : '♪'}</span>
        </button>
      ) : null}
    </div>
  );
}

/** The name and the optional relationship travel together («سارة · خالة»), within the platform's name length. */
const NAME_MAX = 46;
const RELATION_MAX = 30;

/**
 * The congratulations form in the owner's design: name, relationship (optional) and the message (no "are you
 * coming": a birth has no event); the platform adds the signature pad under the message and validates, stores and shows everything.
 */
function GuestForm({ form, labels, locale }: { form: GuestFormApi; labels: ThemeLabels; locale: InvitationLocale }) {
  const copy = FORM_COPY[locale] ?? FORM_COPY.ar;
  // Only a package without congratulations (replies alone) still asks whether the guest is coming.
  const [attendance, setAttendance] = useState<GuestAttendance | null>(null);
  if (form.status === 'sent') {
    return (
      <p role="status" className={s.sent}>
        {form.isPreview ? labels.sentPreview : labels.sent}
      </p>
    );
  }
  return (
    <form
      className={s.form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const name = String(data.get('name') ?? '').trim();
        const relation = String(data.get('relation') ?? '').trim();
        // Congratulations only: a birth has no event to attend, so no "are you coming" (owner, 2026-11-28).
        void form.submit({ name: name && relation ? `${name} · ${relation}` : name, attendance: form.withMessage ? null : attendance, message: String(data.get('message') ?? '') });
      }}
    >
      <label className={s.field}>
        <span>{labels.guestName}</span>
        <input name="name" maxLength={Math.min(NAME_MAX, form.limits.name)} autoComplete="name" aria-invalid={Boolean(form.fieldErrors.name)} />
        {form.fieldErrors.name ? <span className={s.error}>{form.fieldErrors.name}</span> : null}
      </label>
      {form.withMessage ? (
        <label className={s.field}>
          <span>{copy.relation}</span>
          <input name="relation" maxLength={RELATION_MAX} autoComplete="off" />
        </label>
      ) : null}
      {form.withMessage ? null : (
        <fieldset className={s.choices}>
          <legend>{labels.attendanceQuestion}</legend>
          <div className={s.choiceRow}>
            {(['ATTENDING', 'NOT_ATTENDING'] as const).map((value) => (
              <label key={value} className={s.choice}>
                <input type="radio" name="attendance" value={value} checked={attendance === value} onChange={() => setAttendance(value)} />
                <span>{value === 'ATTENDING' ? labels.attending : labels.notAttending}</span>
              </label>
            ))}
          </div>
          {form.fieldErrors.attendance ? <span className={s.error}>{form.fieldErrors.attendance}</span> : null}
        </fieldset>
      )}
      {form.withMessage ? (
        <label className={s.field}>
          <span>{labels.message}</span>
          <textarea name="message" rows={5} maxLength={form.limits.message} aria-invalid={Boolean(form.fieldErrors.message)} />
          {form.fieldErrors.message ? <span className={s.error}>{form.fieldErrors.message}</span> : null}
        </label>
      ) : null}
      {form.error ? (
        <p role="alert" className={s.error}>
          {form.error}
        </p>
      ) : null}
      <button type="submit" className={s.submit} disabled={form.status === 'sending'}>
        {form.status === 'sending' ? labels.sending : labels.submit}
      </button>
    </form>
  );
}

/** The little embroidered cradle above the congratulations heading (gold thread, a sage bow, a heart). */
function Cradle() {
  return (
    <svg className={`${s.cradle} ${o.rock}`} viewBox="0 0 120 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38 30 C38 14, 52 8, 62 8 C70 8, 76 12, 79 18" />
        <path d="M30 30 H90 C88 44, 78 52, 60 52 C42 52, 32 44, 30 30 Z" fill="rgb(255 255 255 / 0.7)" />
        <path d="M34 36 H86 M37 42 H83" strokeDasharray="2 3" />
        <path d="M44 31 V50 M52 31 V52 M60 31 V52 M68 31 V52 M76 31 V50" strokeDasharray="2 2.5" opacity="0.7" />
        <path d="M46 56 L42 61 M74 56 L78 61" />
      </g>
      <g fill="none" stroke="var(--sage)" strokeWidth="1.5" strokeLinecap="round">
        <path d="M60 36 C54 31, 50 36, 55 39 C57 40, 59 38, 60 36 C61 38, 63 40, 65 39 C70 36, 66 31, 60 36 Z" />
        <path d="M59 37 L55 46 M61 37 L65 46" />
        <path d="M6 32 C14 30, 18 26, 22 20 M12 30 C11 26, 13 24, 16 24 M18 26 C19 22, 22 21, 24 22 M114 32 C106 30, 102 26, 98 20 M108 30 C109 26, 107 24, 104 24 M102 26 C101 22, 98 21, 96 22" />
      </g>
      <path d="M86 10 C84 6, 79 8, 82 12 L86 16 L90 12 C93 8, 88 6, 86 10 Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** The thread divider with a small sage bow under the heading. */
function Bow() {
  return (
    <svg className={s.bow} viewBox="0 0 240 24" aria-hidden="true">
      <path d="M8 12 H96 M144 12 H232" stroke="var(--gold)" strokeWidth="1.2" />
      <g fill="none" stroke="var(--sage)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M120 12 C110 2, 100 6, 104 13 C107 18, 114 15, 120 12 C126 15, 133 18, 136 13 C140 6, 130 2, 120 12 Z" />
        <path d="M118 13 L110 23 M122 13 L130 23" />
      </g>
    </svg>
  );
}

/** An embroidered sprig in the corner of each guest's card (white flower, sage leaves). */
function Sprig() {
  return (
    <svg className={s.sprig} viewBox="0 0 48 40" aria-hidden="true">
      <g fill="var(--sage)" opacity="0.9">
        <path d="M6 36 C14 30, 22 28, 30 22" stroke="var(--sage)" strokeWidth="1.4" fill="none" />
        <ellipse cx="14" cy="27" rx="6" ry="2.6" transform="rotate(-40 14 27)" />
        <ellipse cx="22" cy="31" rx="6" ry="2.6" transform="rotate(15 22 31)" />
        <ellipse cx="36" cy="10" rx="6" ry="2.4" transform="rotate(-70 36 10)" />
      </g>
      <g fill="#fffdf6" stroke="var(--gold)" strokeWidth="0.8">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="32" cy="15" rx="3.4" ry="6" transform={`rotate(${a} 32 21)`} />
        ))}
      </g>
      <circle cx="32" cy="21" r="2.4" fill="var(--gold)" />
    </svg>
  );
}
