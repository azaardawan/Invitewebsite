'use client';

import { useMemo } from 'react';
import { Photo, ThemeBorder, formatNumber, hasFeature, useMusic, useReducedMotion, useTouchScreen, webglAvailable, type ThemeProps } from '@/theme-sdk';
import { FAN_BORDER } from './border';
import { dateWords } from './copy';
import { DREAM_PLACES } from './dream-places';
import { wordsFor } from './friends-words';
import { inTongue, TONGUES, useTongue } from './language';
import { standsIn } from './engine/models';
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
  const music = useMusic();
  // The visitor may read the museum in another language than the customer made it in (chosen at the doors).
  const locale = useTongue(props.locale);
  const { dir, lang } = TONGUES[locale];
  const museum = useMemo(
    () => ({
      ...museumOf(
        (key) => inTongue(props.wording[key] ?? '', props.locale, locale),
        { you: props.fields.person_1_name ?? '', guest: props.fields.person_2_name ?? '' },
        dateWords(props.wording.date, locale, (n) => formatNumber(n, locale)),
        dir,
      ),
      statue: props.statue,
      beast: props.beast,
    }),
    [props.wording, props.fields, props.locale, locale, dir, props.statue, props.beast],
  );
  const copy = useMemo(() => wordsFor(locale, Boolean(museum.friends), Boolean(museum.friends && standsIn(museum))), [locale, museum]);
  const photo = hasFeature(props, 'photos') ? (props.photos.find((p) => p.index === 0) ?? null) : null;
  // A photo in place of a dream's little world.
  const scenes = DREAM_PLACES.map((place) => (hasFeature(props, 'photos') ? (props.photos.find((p) => p.index === place) ?? null) : null));
  // Phones walk the museum held sideways: full screen and locked that way where the browser allows it (Android);
  // elsewhere the museum asks the guest to turn the phone. The ticket is read either way.
  const enter = () => {
    music.start();
    if (touch && webglAvailable()) landscape();
  };
  return (
    <div className={`${fonts.root} ${s.root} ${reduced ? s.reduced : ''}`} dir={dir} lang={lang} data-reads={dir}>
      <ThemeBorder border={props.border} fallback={FAN_BORDER} medium="screen" />
      {/* Another language: the doors again, in it. */}
      <MuseumVisit key={locale} inspect={props.inspect} museum={museum} copy={copy} locale={locale} photo={photo} scenes={scenes} voice={props.voice} reduced={reduced} onTap={enter} />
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
