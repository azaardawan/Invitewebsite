'use client';

import { useEffect, useRef, useState } from 'react';
import { GuestFormSlot, ThemeBorder, hasFeature, useMusic, useReducedMotion, type GuestAttendance, type GuestFormApi, type InvitationLocale, type ThemeLabels, type ThemeProps } from '@/theme-sdk';
import { BORDER } from './border';
import { FORM_COPY, HANDLE } from './copy';
import { CoverArt } from './cover';
import { Lettering, StoryDesign, designData, fitLettering } from './designs';
import { useDrift, useImagesReady, useReveal } from './motion';
import { FallingPetals, Mirror, OpeningBurst, Pond, Seam, Spray, SwanHeart } from './ornaments';
import s from './invitation.module.css';
import o from './ornaments.module.css';
import swan from './assets/swan.webp';
import swanBow from './assets/swan-bow.webp';

/** closed (the cover) → opening (the artwork parts, the invitation settles) → open. */
type Phase = 'closed' | 'opening' | 'open';
/** The opening's length (the CSS keyframes end by then); with reduced motion the cover only fades. */
const OPENING_MS = 2700;
const FADE_MS = 350;

/**
 * Swan Garden: the online invitation (owner, 2026-10-28: newborn designs get one too). A cover built from the
 * design's own artwork with the baby's name and the open button; tapping it starts the music while the artwork
 * parts and the design's invitation (the story composition) settles in. Below: the date of birth, the guest form
 * with congratulations, the guests' messages and a closing with the name, all in the design's fonts and colours.
 * No venue, time, map or countdown: a birth has no event to travel to.
 */
export default function SwanGardenTheme(props: ThemeProps) {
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
  // v4: the parts rise into view as the guest scrolls, the decorations drift at their own pace.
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
                <Lettering text={d.name} size={fitLettering(d.name, 92, '26cqw')} dir={dir} />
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
          {/* v4: as the artwork parts, rings spread on the water and blossoms are thrown out from the name. */}
          {phase === 'opening' && !reduced ? <OpeningBurst /> : null}
        </section>
      ) : null}

      <div className={s.content} hidden={closed} inert={closed}>
        {phase === 'open' && !reduced ? <FallingPetals /> : null}
        <div className={s.storyBox}>
          {/* The design's Instagram handle would sit under the seam: it is written just below it instead. */}
          <StoryDesign d={d} variant="story" handle={false} />
        </div>
        <Seam />
        <p className={s.handle} dir="ltr" lang="en">
          {HANDLE}
        </p>

        <div className={s.sheet}>
          <ThemeBorder border={props.border} fallback={BORDER} medium="screen" />

          {/* v4: the swan and her cygnet glide on the pond under the design. */}
          <div data-drift="-0.1">
            <Pond />
          </div>

          {birthDate ? (
            <section className={s.section} aria-label={labels.bornOn}>
              <Spray />
              <p className={`${s.eyebrow} ${o.reveal}`} data-reveal="">
                {labels.bornOn}
              </p>
              {/* v4: the date in an oval mirror with a bow and swinging bell-flowers. */}
              <Mirror>
                <span className={s.mirrorWeekday}>{birthDate.weekday}</span>
                <span className={s.mirrorDay}>{birthDate.day}</span>
                <span className={s.mirrorMonth}>
                  {birthDate.month} {birthDate.year}
                </span>
              </Mirror>
            </section>
          ) : null}

          <GuestFormSlot
            render={(form) => (
              <section className={`${s.section} ${s.congrats}`}>
                <div className={o.reveal} data-reveal="">
                  <div className={o.drift}>
                    <Swans />
                  </div>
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
            <SwanHeart />
            {d.name ? (
              <div className={s.closingName}>
                <Lettering text={d.name} size={fitLettering(d.name, 80, '18cqw')} dir={dir} />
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

/** The design's two swans on the pond, the one with the pink bow in front, over the congratulations heading. */
function Swans() {
  return (
    <div className={s.swans} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- design artwork */}
      <img className={s.swanBack} src={swan.src} width={swan.width} height={swan.height} alt="" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element -- design artwork */}
      <img className={s.swanFront} src={swanBow.src} width={swanBow.width} height={swanBow.height} alt="" loading="lazy" />
    </div>
  );
}

/** A blossom in the design's pink, for the divider and the cards. */
function Blossom({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={x} cy={y - r * 0.9} rx={r * 0.6} ry={r} transform={`rotate(${a} ${x} ${y})`} fill="#f7c3d2" stroke="#e28aa8" strokeWidth="0.6" />
      ))}
      <circle cx={x} cy={y} r={r * 0.35} fill="#e9b64a" />
    </g>
  );
}

/** The thin rose line with a spray of blossoms and leaves in the middle. */
function Bow() {
  return (
    <svg className={s.bow} viewBox="0 0 300 30" aria-hidden="true">
      <path d="M6 15 H104 M196 15 H294" stroke="var(--gold)" strokeWidth="1.2" />
      <g fill="#9aa576">
        {[112, 126, 174, 188].map((x, i) => (
          <ellipse key={x} cx={x} cy={i % 2 ? 19 : 11} rx="7" ry="2.8" transform={`rotate(${i < 2 ? -20 : 20} ${x} ${i % 2 ? 19 : 11})`} />
        ))}
      </g>
      <Blossom x={150} y={15} r={8} />
      <Blossom x={134} y={14} r={5} />
      <Blossom x={166} y={14} r={5} />
      <circle cx="118" cy="15" r="3" fill="#f0a5bd" />
      <circle cx="182" cy="15" r="3" fill="#f0a5bd" />
    </svg>
  );
}

/** A little blossom spray in the corner of each guest's card. */
function Sprig() {
  return (
    <svg className={s.sprig} viewBox="0 0 48 40" aria-hidden="true">
      <path d="M4 38 C14 30, 24 24, 36 12" stroke="#8f9a6a" strokeWidth="1.3" fill="none" />
      <g fill="#9aa576">
        <ellipse cx="14" cy="30" rx="6" ry="2.4" transform="rotate(-40 14 30)" />
        <ellipse cx="24" cy="30" rx="6" ry="2.4" transform="rotate(15 24 30)" />
      </g>
      <Blossom x={34} y={14} r={7} />
      <Blossom x={22} y={22} r={4.5} />
      <ellipse cx="42" cy="6" rx="2.6" ry="4" transform="rotate(30 42 6)" fill="#f0a5bd" />
    </svg>
  );
}
