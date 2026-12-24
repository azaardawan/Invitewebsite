'use client';

import { useMemo, useState } from 'react';
import { Photo, ThemeBorder, formatNumber, hasFeature, useReducedMotion, type ThemeProps } from '@/theme-sdk';
import { FAN_BORDER } from './border';
import { COPY, dateWords, fill } from './copy';
import { Fan } from './Fan';
import { museumOf } from './museum';
import { PICTURES } from './pictures';
import { MuseumVisit } from './Visit';
import fonts from './fonts.module.css';
import s from './theme.module.css';

type Phase = 'closed' | 'opening' | 'open';
const OPENING_MS = 1300;
const REDUCED_MS = 50;

export default function MuseumForTwo(props: ThemeProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('closed');
  const copy = COPY[props.locale];
  const museum = useMemo(
    () =>
      museumOf(
        (key) => props.wording[key] ?? '',
        { you: props.fields.person_1_name ?? '', guest: props.fields.person_2_name ?? '' },
        dateWords(props.wording.date, props.locale, (n) => formatNumber(n, props.locale)),
        props.dir,
      ),
    [props.wording, props.fields, props.locale, props.dir],
  );
  const photo = hasFeature(props, 'photos') ? (props.photos[0] ?? null) : null;
  const open = () => {
    if (phase !== 'closed') return;
    setPhase('opening');
    window.setTimeout(() => setPhase('open'), reduced ? REDUCED_MS : OPENING_MS);
  };
  return (
    <div className={`${fonts.root} ${s.root} ${reduced ? s.reduced : ''}`} dir={props.dir} lang={props.lang} data-phase={phase}>
      <ThemeBorder border={props.border} fallback={FAN_BORDER} medium="screen" />
      {phase === 'closed' ? null : <MuseumVisit museum={museum} copy={copy} locale={props.locale} photo={photo} voice={props.voice} reduced={reduced} />}
      {phase === 'open' ? null : (
        <div className={s.cover} data-phase={phase}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the design's own artwork */}
          <img className={s.coverArt} src={PICTURES.ticket} alt="" />
          <div className={s.coverCard}>
            <Fan />
            <p className={s.eyebrow}>{copy.occasion}</p>
            <h1 className={s.coverTitle}>{copy.museum}</h1>
            <p className={s.coverText}>{museum.guest ? fill(copy.invite, { guest: museum.guest }) : copy.cover}</p>
            <button type="button" className={`${s.button} ${s.primary}`} onClick={open} disabled={phase !== 'closed'}>
              {props.labels.openInvitation}
            </button>
          </div>
        </div>
      )}
      {/* The photo, fetched ahead: the visit paints it in oils. */}
      {photo ? (
        <div hidden>
          <Photo photo={photo} />
        </div>
      ) : null}
    </div>
  );
}
