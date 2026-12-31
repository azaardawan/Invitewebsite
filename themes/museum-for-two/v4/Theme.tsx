'use client';

import { useMemo } from 'react';
import { Photo, ThemeBorder, formatNumber, hasFeature, useReducedMotion, useTouchScreen, webglAvailable, type ThemeProps } from '@/theme-sdk';
import { FAN_BORDER } from './border';
import { COPY, dateWords } from './copy';
import { DREAM_PLACES } from './dream-places';
import { museumOf } from './museum';
import { MuseumVisit } from './Visit';
import fonts from './fonts.module.css';
import s from './theme.module.css';

/** Full screen, turned sideways (only from a tap; refused quietly where the browser doesn't allow it, e.g. iPhone). */
function landscape() {
  const lock = () => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape');
  document.documentElement
    .requestFullscreen?.({ navigationUI: 'hide' })
    .then(lock)
    .catch(() => {});
}

export default function MuseumForTwo(props: ThemeProps) {
  const reduced = useReducedMotion();
  const touch = useTouchScreen();
  const copy = COPY[props.locale];
  const museum = useMemo(
    () => ({
      ...museumOf(
        (key) => props.wording[key] ?? '',
        { you: props.fields.person_1_name ?? '', guest: props.fields.person_2_name ?? '' },
        dateWords(props.wording.date, props.locale, (n) => formatNumber(n, props.locale)),
        props.dir,
      ),
      statue: props.statue,
    }),
    [props.wording, props.fields, props.locale, props.dir, props.statue],
  );
  const photo = hasFeature(props, 'photos') ? (props.photos.find((p) => p.index === 0) ?? null) : null;
  // A photo in place of a dream's little world.
  const scenes = DREAM_PLACES.map((place) => (hasFeature(props, 'photos') ? (props.photos.find((p) => p.index === place) ?? null) : null));
  // Phones walk the museum held sideways: full screen and locked that way where the browser allows it (Android);
  // elsewhere the museum asks the guest to turn the phone. The ticket is read either way.
  const enter = () => {
    if (touch && webglAvailable()) landscape();
  };
  return (
    <div className={`${fonts.root} ${s.root} ${reduced ? s.reduced : ''}`} dir={props.dir} lang={props.lang}>
      <ThemeBorder border={props.border} fallback={FAN_BORDER} medium="screen" />
      <MuseumVisit museum={museum} copy={copy} locale={props.locale} photo={photo} scenes={scenes} voice={props.voice} reduced={reduced} onTap={enter} />
      {/* The photos, fetched ahead: the visit paints them. */}
      {[photo, ...scenes].map((p) =>
        p ? (
          <div key={p.index} hidden>
            <Photo photo={p} />
          </div>
        ) : null,
      )}
    </div>
  );
}
