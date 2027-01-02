'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { formatNumber, type GuideProps } from '@/theme-sdk';
import { COPY, dateWords, fill } from './copy';
import { COLOURS, DANCES, FRIENDS_DANCES, FRIENDS_POSES, GIANTS, LIGHTS, PAPERS, POSES, SHAKES, SHAPES, TITLES, giftsOf, SCARVES, SKINS, TONES, initials, lightWord, skyLines, skinOf, type ColourKey, type GiftKey, type PoseKey, type ScarfKey, type SkinKey, type ToneKey } from './engine/data';
import { loadPicture, oil } from './engine/pixels';
import { guideFor } from './friends-guide';
import { LANGUAGES, type GuideCopy } from './guide-copy';
import { Fitting } from './Fitting';
import { Head } from './Head';
import { DREAM_SPANS, museumOf, roomPicture } from './museum';
import { DREAM_PLACES } from './dream-places';
import { PAINTING, PANES, PICTURES, PLATES, type PictureKey } from './pictures';
import { between, FRIENDS_JOKES, FRIENDS_TEXTS, startOf, startsAnew, wordsFor } from './friends-words';
import { BEARDS, DREAMS, JOKES, LETTER, MEN_HAIR, TEXTS, WEAR, WOMEN_HAIR } from './texts';
import fonts from './fonts.module.css';
import s from './guide.module.css';

/** The voice note is at most this long (the platform cuts longer ones). */
const VOICE_SECONDS = 60;
const STEPS = 13;
const CHECK = STEPS - 1;
/** The steps the order can't do without: the names, the photo, the letter, a dream. */
const NEEDED = [0, 2, 6, 7];

// The step is in the address (#step-3), so the browser's Back button and a reload keep the customer's place.
function subscribeHash(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}
/** Sets the address; the page itself is moved by the caller. */
const openStep = (i: number) => {
  window.location.hash = `step-${Math.min(CHECK, Math.max(0, i)) + 1}`;
};
/** Opened again from their link, days later: the step they were at (the address has none then). */
const stepKey = () => `mft-form:${window.location.pathname}`;
const stepNow = () => Math.min(STEPS, Math.max(1, Number(/^#step-(\d+)$/.exec(window.location.hash)?.[1] ?? 1))) - 1;

/**
 * The customer's form (approved by the owner, 2026-12-24): thirteen steps, one a room, each with the room's picture above
 * it, their words appearing on its plate as they type. Everything but the names, the photo, the letter and one dream is
 * ready from the start.
 */
export default function MuseumGuide(props: GuideProps) {
  const { locale, designLocale, values, limits, set } = props;
  const two = values['wording:mode'] === 'friends';
  const copy = guideFor(locale, two);
  const number = useCallback((n: number) => formatNumber(n, locale), [locale]);
  const step = useSyncExternalStore(subscribeHash, stepNow, () => 0);
  useEffect(() => {
    if (window.location.hash) return;
    try {
      const kept = Number(window.localStorage.getItem(stepKey()));
      if (!(kept > 0 && kept < STEPS)) return;
      window.history.replaceState(window.history.state, '', `#step-${kept + 1}`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } catch {
      // A private window: from the first step.
    }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(stepKey(), String(step));
    } catch {
      // Not kept.
    }
  }, [step]);
  const [views, setViews] = useState<Record<number, number>>({});
  const view = views[step] ?? 0;
  const [who, setWho] = useState<0 | 1>(0);
  const [all, setAll] = useState(false);
  const [shelf, setShelf] = useState<GiftKey | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const painting = usePainting(props.photos[0]);

  const get = (key: string) => (two && key.startsWith('wording:') ? between(key.slice(8), values[key] ?? '') : (values[key] ?? ''));
  const w = (key: string) => get(`wording:${key}`);
  const you = get('field:person_1_name').trim();
  const guest = get('field:person_2_name').trim();
  const date = dateWords(w('date'), designLocale, (n) => formatNumber(n, designLocale));
  const museum = museumOf(w, { you, guest }, date, designLocale === 'en' ? 'ltr' : 'rtl');
  const shown = { ...museum, you: you || copy.yourNameHere, guest: guest || copy.guestNameHere };
  const photo = props.photos[0];
  const voiced = props.features.includes('voice_note');
  const pictured = props.features.includes('photos');
  const gifts = giftsOf(museum);
  const gift = museum.gift ?? (shelf && gifts.includes(shelf) ? shelf : gifts[0]!);
  const friends = museum.friends;
  const words = wordsFor(locale, two);
  const jokes = two ? FRIENDS_JOKES : JOKES;
  const startLetter = (l: typeof designLocale) => (two ? FRIENDS_TEXTS.letter! : LETTER)[l];

  const filled = (i: number) => (i === 0 ? Boolean(you && guest) : i === 2 ? Boolean(photo) : i === 6 ? Boolean(museum.letter) : i === 7 ? museum.dreams.some(Boolean) : true);
  const missing = NEEDED.filter((i) => !filled(i));

  // The first thing asked (owner, 2027-01-02): for a couple, or for friends. An order already made stays as it is.
  const mode = w('mode');
  const [asking, setAsking] = useState(false);
  const ask = asking || (mode !== 'couples' && mode !== 'friends' && !props.published);

  const go = (i: number) => {
    setAll(false);
    openStep(i);
    window.requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };
  const setView = (v: number) => setViews((x) => ({ ...x, [step]: v }));

  const changeLanguage = (next: typeof designLocale) => {
    // A ready joke or letter the customer picked is said in the new language too (the first joke follows by itself).
    const joke = jokes.findIndex((j) => j[designLocale] === museum.joke);
    if (joke > 0) set('wording:joke', jokes[joke]![next]);
    if (museum.letter && museum.letter === startLetter(designLocale).trim()) set('wording:letter', startLetter(next));
    // A friends' text still as the museum wrote it, too.
    if (two) for (const [key, t] of Object.entries(FRIENDS_TEXTS)) if (w(key).trim() === t[designLocale]) set(`wording:${key}`, t[next]);
    props.setDesignLocale?.(next);
  };

  const summary = (i: number): string => {
    const m = museum;
    const c = copy;
    const wear = (p: 'A' | 'B') => {
      const him = (w(`person${p}`) === 'man') as boolean;
      return c.wear[him ? 'man' : 'woman'][w(`wear${p}`) === 'kurdish' ? 'kurdish' : 'classic'];
    };
    return [
      you || guest ? `${shown.you} & ${shown.guest}` : c.addNames,
      `${c.you}: ${wear('A')} · ${c.guest}: ${wear('B')}`,
      photo ? m.portrait : c.addPhoto,
      [m.plinthNames, m.plinth].filter(Boolean).join(' · '),
      m.joke,
      `${lightWord(shown)} · ${m.glow}`,
      m.letter || c.writeLetter,
      m.dreams.filter(Boolean).join(' · ') || c.writeDream,
      [...skyLines(shown), m.garden].filter(Boolean).join(' · '),
      words.dances[m.dance],
      m.gift ? fill(c.fromYou, { gift: words.gifts[m.gift] }) : c.guestWillChoose,
      m.closing,
    ][i]!;
  };
  const thumb = (i: number): PictureKey =>
    i < 2 ? (i ? (two ? 'for-friends' : 'couple') : 'doors') : roomPicture([2, 3, 4, 6, 8, 9, 11, 12, 13, 14][i - 2]!, museum, gift).key;

  const tag = (i: number, long = false) => {
    const ok = filled(i);
    const text = NEEDED.includes(i) ? (ok ? copy.done : copy.needs) : long ? copy.readyLong : copy.ready;
    return <span className={ok ? `${s.tag} ${s.ok}` : s.tag}>{text}</span>;
  };
  const list = (
    <ul className={s.list}>
      {Array.from({ length: CHECK }, (_, i) => (
        <li key={i}>
          <button type="button" onClick={() => go(i)} data-guide-go={i + 1}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
            <img src={PICTURES[thumb(i)]} alt="" />
            <span>
              <b>{copy.steps[i]!.name}</b>
              <span dir="auto">{summary(i)}</span>
            </span>
            {tag(i)}
          </button>
        </li>
      ))}
    </ul>
  );

  /** A text of the design: typed here, shown on the picture at once. One that has a start gets it back when left empty. */
  const text = (key: string, label: string, opts: { help?: string; optional?: boolean; area?: boolean; big?: boolean; example?: string; view?: number } = {}) => {
    const id = `museum-${key.replace(/\W/g, '-')}`;
    const start = startOf(key.replace('wording:', ''), two)?.[designLocale];
    const common = {
      id,
      value: get(key),
      maxLength: limits[key],
      dir: 'auto' as const,
      placeholder: opts.example,
      'aria-describedby': opts.help ? `${id}-help` : undefined,
      onChange: (e: { target: { value: string } }) => set(key, e.target.value),
      onFocus: () => opts.view !== undefined && setView(opts.view),
      onBlur: () => start && !get(key).trim() && set(key, start),
    };
    return (
      <div className={s.field}>
        <label htmlFor={id}>
          {label}
          {opts.optional ? <i> ({copy.optional})</i> : null}
        </label>
        {opts.area ? <textarea {...common} className={opts.big ? s.big : undefined} /> : <input type="text" {...common} />}
        {opts.help ? <p id={`${id}-help`}>{opts.help}</p> : null}
      </div>
    );
  };
  const chips = <T extends string>(label: string, items: readonly (readonly [T, string])[], current: T, pick: (v: T) => void, help?: string) => (
    <Group label={label} help={help}>
      <div className={s.chips}>
        {items.map(([v, name]) => (
          <button key={v} type="button" className={s.chip} aria-pressed={v === current} onClick={() => pick(v)} data-choice={v}>
            {name}
          </button>
        ))}
      </div>
    </Group>
  );
  const options = <T extends string>(keys: readonly T[], names: Record<NoInfer<T>, string>) => keys.map((k): readonly [T, string] => [k, names[k]!]);
  const example = (t: { [k in typeof designLocale]: string }) => fill(copy.example, { text: t[designLocale] });

  const room = (n: number, more?: ReactNode, empty = false) => {
    const p = roomPicture(n, shown, gift);
    return (
      <Picture name={p.key} text={p.text} empty={empty}>
        {more}
      </Picture>
    );
  };
  const bubble = (small: string, words: string) => (
    <div className={s.bubble} dir="auto">
      <small>{small}</small>
      {words}
    </div>
  );

  const side = who ? 'B' : 'A';
  const man = w(`person${side}`) === 'man';
  const tone = skinOf(w(`skin${side}`), man);
  const dressed = { man, hair: w(`hair${man ? 'Man' : 'Woman'}${side}`), beard: w(`beard${side}`), glasses: w(`glasses${side}`) === 'yes', colour: COLOURS[w(`colour${side}`) as ColourKey] ?? '#793b50', tone: TONES[w(`tone${side}`) as ToneKey]?.[0] ?? TONES.espresso[0], scarfColour: SCARVES[w(`scarf${side}`) as ScarfKey] ?? SCARVES.rose, skin: SKINS[tone][0] };
  const colourNumber = (k: ColourKey) => Object.keys(COLOURS).indexOf(k);
  const letter = museum.letter.replace(/\s+/g, ' ');

  const steps: { views?: string[]; picture: () => ReactNode; form: () => ReactNode }[] = [
    {
      picture: () => (
        <Picture name="doors" text={[wordsFor(designLocale, two).name, [shown.you, shown.guest].filter(Boolean).join('  &  '), shown.date || COPY[designLocale].openDate, COPY[designLocale].admit.join(' ')].join('\n')} empty={!you && !guest}>
          {bubble(copy.line, museum.line)}
        </Picture>
      ),
      form: () => (
        <>
          {props.published ? null : (
            <p className={s.chosen}>
              <b>{copy.forWhom[two ? 'friends' : 'couples']}</b>
              <button type="button" className={s.chip} onClick={() => setAsking(true)} data-guide-whom>
                {copy.forWhom.change}
              </button>
            </p>
          )}
          {text('field:person_1_name', copy.yourName, { example: fill(copy.example, { text: designLocale === 'en' ? 'Aram' : 'ئارام' }) })}
          {text('field:person_2_name', copy.guestName, { help: copy.guestNameHelp, example: fill(copy.example, { text: designLocale === 'en' ? 'Noor' : 'نور' }) })}
          {props.setDesignLocale ? chips(copy.language, LANGUAGES, designLocale, changeLanguage) : null}
          <div className={s.field}>
            <label htmlFor="museum-date">
              {copy.date}
              <i> ({copy.optional})</i>
            </label>
            <input id="museum-date" type="date" value={w('date')} onChange={(e) => set('wording:date', e.target.value)} />
            <p>{copy.dateHelp}</p>
          </div>
          {text('wording:line', copy.line, { help: copy.lineHelp })}
        </>
      ),
    },
    {
      // Live in 3D; without it, his picture and hers (each cut out) together.
      picture: () => (
        <Fitting museum={museum} who={two ? (who ? 'woman' : 'man') : man ? 'man' : 'woman'} name={(who ? guest : you) || (who ? copy.guest : copy.you)} copy={copy}>
          {two ? <Picture name="for-friends" text="" /> : <Picture name={`${museum.outfits.man === 'kurdish' ? 'suit' : 'coat'}${colourNumber(museum.coat)}` as PictureKey} text="">
            {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
            <img src={PICTURES[`${museum.outfits.woman === 'kurdish' ? 'gown' : 'dress'}${colourNumber(museum.dress)}` as PictureKey]} alt="" />
          </Picture>}
        </Fitting>
      ),
      form: () => (
        <>
          <div className={`${s.chips} ${s.field}`}>
            {([0, 1] as const).map((i) => {
              const name = i ? guest : you;
              return (
                <button key={i} type="button" className={s.chip} aria-pressed={i === who} onClick={() => setWho(i)}>
                  {i ? copy.guest : copy.you}
                  {name ? `: ${name}` : ''}
                </button>
              );
            })}
          </div>
          {chips(copy.character, options(['man', 'woman'] as const, copy.characters), man ? 'man' : 'woman', (v) => set(`wording:person${side}`, v))}
          {chips(copy.clothes, options(WEAR, copy.wear[man ? 'man' : 'woman']), w(`wear${side}`) === 'kurdish' ? ('kurdish' as const) : ('classic' as const), (v) => set(`wording:wear${side}`, v))}
          <Group label={copy.colour}>
            <div className={s.chips}>
              {(Object.keys(COLOURS) as ColourKey[]).map((k) => (
                <button key={k} type="button" className={s.swatch} aria-label={copy.colours[k]} title={copy.colours[k]} aria-pressed={k === w(`colour${side}`)} style={{ background: COLOURS[k] }} onClick={() => set(`wording:colour${side}`, k)} />
              ))}
            </div>
          </Group>
          <Group label={copy.skin}>
            <div className={s.chips}>
              {(Object.keys(SKINS) as SkinKey[]).map((k) => (
                <button key={k} type="button" className={s.swatch} aria-label={copy.skins[k]} title={copy.skins[k]} aria-pressed={k === tone} style={{ background: SKINS[k][0] }} onClick={() => set(`wording:skin${side}`, k)} />
              ))}
            </div>
          </Group>
          <Heads label={copy.hair} columns={4}>
            {(man ? MEN_HAIR : WOMEN_HAIR).map((k) => (
              <button key={k} type="button" className={s.card} aria-pressed={k === dressed.hair} onClick={() => set(`wording:hair${man ? 'Man' : 'Woman'}${side}`, k)} data-choice={k}>
                <Head {...dressed} hair={k} />
                {(man ? copy.menHair : copy.womenHair)[k as never]}
              </button>
            ))}
          </Heads>
          {!man && dressed.hair === 'scarf' ? (
            <Group label={copy.scarfColour}>
              <div className={s.chips}>
                {(Object.keys(SCARVES) as ScarfKey[]).map((k) => (
                  <button key={k} type="button" className={s.swatch} aria-label={copy.scarves[k]} title={copy.scarves[k]} aria-pressed={dressed.scarfColour === SCARVES[k]} style={{ background: SCARVES[k] }} onClick={() => set(`wording:scarf${side}`, k)} />
                ))}
              </div>
            </Group>
          ) : null}
          <Group label={copy.tone}>
            <div className={s.chips}>
              {(Object.keys(TONES) as ToneKey[]).map((k) => (
                <button key={k} type="button" className={s.swatch} aria-label={copy.tones[k]} title={copy.tones[k]} aria-pressed={dressed.tone === TONES[k][0]} style={{ background: TONES[k][0] }} onClick={() => set(`wording:tone${side}`, k)} data-choice={k} />
              ))}
            </div>
          </Group>
          {man ? (
            <Heads label={copy.beard} columns={3}>
              {(['none', ...BEARDS.filter((b) => b !== 'none')] as const).map((k) => (
                <button key={k} type="button" className={s.card} aria-pressed={k === dressed.beard} onClick={() => set(`wording:beard${side}`, k)} data-choice={k}>
                  <Head {...dressed} beard={k} />
                  {copy.beards[k]}
                </button>
              ))}
            </Heads>
          ) : null}
          {chips(copy.glasses, options(['no', 'yes'] as const, copy.glassesOptions), dressed.glasses ? 'yes' : 'no', (v) => set(`wording:glasses${side}`, v))}
          {friends ? chips(copy.shake, options(SHAKES, copy.shakes), friends.shake, (v) => set('wording:shake', v), copy.shakeHelp) : null}
        </>
      ),
    },
    {
      picture: () => {
        const [x, y, width, height] = PAINTING;
        return room(
          2,
          <div className={s.painting} style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}>
            {painting ? (
              // eslint-disable-next-line @next/next/no-img-element -- painted in the browser
              <img src={painting} alt="" />
            ) : (
              <span>{props.busy || photo ? copy.uploading : copy.photoHere}</span>
            )}
          </div>,
        );
      },
      form: () => (
        <>
          <Group label={copy.photo} help={copy.photoHelp}>
            <FileButton primary accept="image/*" disabled={props.busy} label={props.busy ? copy.uploading : photo ? copy.changePhoto : copy.choosePhoto} onFile={(f) => void props.uploadPhoto(0, f)} />
          </Group>
          {photo ? <Framing copy={copy} focus={photo.focus} onChange={(f) => props.setPhotoFocus(0, f)} /> : null}
          {text('wording:portrait', copy.title)}
          {voiced ? <VoiceNote props={props} copy={copy} number={number} /> : null}
        </>
      ),
    },
    {
      picture: () => room(3),
      form: () => (
        <>
          {chips(copy.pose, options<PoseKey>(two ? FRIENDS_POSES : POSES, copy.poses), museum.pose, (v) => set('wording:pose', v))}
          {text('wording:plinthNames', copy.plinthNames, { help: copy.plinthNamesHelp, optional: true, example: example(TEXTS.find((t) => t.key === 'plinthNames')!.text) })}
          {text('wording:plinth', copy.plinth, { help: copy.poseNote })}
        </>
      ),
    },
    {
      picture: () => room(4, bubble(copy.onPlate, museum.joke)),
      form: () => (
        <>
          {friends ? (
            <Group label={copy.giant}>
              <div className={s.grid}>
                {GIANTS.map((k) => (
                  <button key={k} type="button" className={s.card} aria-pressed={friends.giant === k} onClick={() => set('wording:giant', k)} data-choice={k}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
                    <img src={PICTURES[k === 'dinosaur' ? ('dino' as const) : (`giant-${k}` as const)]} alt="" />
                    {copy.giants[k]}
                  </button>
                ))}
              </div>
            </Group>
          ) : null}
          <Group label={copy.pickJoke} help={friends ? copy.jokeHelp : undefined}>
            {jokes.map((j, i) => (
              <button key={i} type="button" className={s.option} aria-pressed={museum.joke === j[designLocale]} onClick={() => set('wording:joke', j[designLocale])} dir="auto">
                {j[designLocale]}
              </button>
            ))}
          </Group>
          {text('wording:joke', copy.ownJoke, { area: true })}
          {text('wording:city', copy.city, { help: copy.cityHelp, optional: true })}
        </>
      ),
    },
    {
      views: copy.shieldViews,
      picture: () => (view === 0 ? room(5) : view === 1 ? room(6, bubble(copy.glowBubble, museum.glow)) : room(7)),
      form: () => (
        <>
          <Group label={copy.shieldViews[0]!} help={copy.shieldNote}>{null}</Group>
          <Group label={copy.lights} help={copy.lightsHelp}>
            <div className={s.chips}>
              {Object.entries(LIGHTS).map(([k, [a, b]], i) => (
                <button
                  key={k}
                  type="button"
                  className={s.swatch}
                  aria-label={fill(copy.lightPair, { n: number(i + 1) })}
                  aria-pressed={i === museum.pair}
                  style={{ background: `linear-gradient(90deg, ${a} 50%, ${b} 50%)` }}
                  onClick={() => {
                    set('wording:lights', k);
                    if (!view) setView(1);
                  }}
                />
              ))}
            </div>
          </Group>
          {text('wording:glow', copy.glow, { help: copy.glowHelp, view: 1 })}
          {friends ? chips(copy.shape, options(SHAPES, copy.shapes), friends.shape, (v) => (set('wording:shape', v), setView(2))) : null}
          {text('wording:word', copy.word, { help: copy.wordHelp, optional: true, example: initials(shown), view: 2 })}
        </>
      ),
    },
    {
      picture: () => room(8, letter ? bubble(copy.inside, letter.length > 90 ? `${letter.slice(0, 90)}…` : letter) : null),
      form: () => (
        <>
          {friends ? chips(copy.paper, options(PAPERS, copy.papers), friends.paper, (v) => set('wording:paper', v)) : null}
          {text('wording:letter', copy.letter, { help: copy.letterHelp, area: true, big: true, example: guideFor(designLocale, two).letterStart })}
          {museum.letter ? null : (
            <button type="button" className={s.button} onClick={() => set('wording:letter', startLetter(designLocale))}>
              {copy.suggestLetter}
            </button>
          )}
        </>
      ),
    },
    {
      picture: () => (
        <Picture name="dreams" text="">
          {DREAM_PLACES.map((place, i) => {
            const own = props.photos[place];
            const [left, top, width, height] = PANES[i]!;
            if (!own || !museum.dreams[i]) return null;
            const { x, y, zoom } = own.focus;
            return (
              <span key={place} className={s.pane} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the customer's own photo */}
                <img src={own.src} alt="" style={{ objectPosition: `${x}% ${y}%`, transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }} />
              </span>
            );
          })}
          {DREAM_SPANS.map(([left, width], i) =>
            museum.dreams[i] ? (
              <div key={i} className={`${s.bubble} ${s.dream}`} dir="auto" style={{ left: `${left + 1}%`, width: `${width - 2}%` }}>
                {museum.dreams[i]}
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- the design's own pictures
              <img key={i} src={PICTURES.dreamsEmpty} alt="" style={{ clipPath: `inset(0 ${100 - left - width}% 0 ${left}%)` }} />
            ),
          )}
        </Picture>
      ),
      form: () => (
        <>
          <p className={s.dreamHelp}>{copy.dreamsHelp}</p>
          {(['dreamHome', 'dreamJourney', 'dreamCompanion'] as const).map((key, i) => {
            const place = DREAM_PLACES[i]!;
            const own = props.photos[place];
            return (
              <div key={key} className={s.dreamField} data-guide-dream={i + 1}>
                {text(`wording:${key}`, copy.dreams[i]!, { optional: true, example: example((two && FRIENDS_TEXTS[key]) || DREAMS[key]) })}
                {/* A photo is behind a curtain too: only for a dream that has its words. */}
                {pictured && (museum.dreams[i] || own) ? (
                  <div className={s.dreamPhoto}>
                    <FileButton accept="image/*" disabled={props.busy} label={props.busy ? copy.uploading : own ? copy.changePhoto : copy.dreamPhoto} onFile={(f) => void props.uploadPhoto(place, f)} />
                    {own ? (
                      <button type="button" className={s.button} disabled={props.busy} onClick={() => void props.removePhoto(place)}>
                        {copy.removePhoto}
                      </button>
                    ) : null}
                  </div>
                ) : null}
                {own ? <Framing copy={copy} focus={own.focus} onChange={(f) => props.setPhotoFocus(place, f)} /> : null}
              </div>
            );
          })}
        </>
      ),
    },
    {
      views: copy.skyViews,
      picture: () => room(view === 0 ? 10 : 11),
      form: () => (
        <>
          {text('wording:sky', copy.sky, { help: copy.skyHelp, optional: true, view: 0, example: example(TEXTS.find((t) => t.key === 'sky')!.text) })}
          {text('wording:garden', copy.garden, { help: copy.gardenHelp, optional: true, view: 1, example: example((two && FRIENDS_TEXTS.garden) || TEXTS.find((t) => t.key === 'garden')!.text) })}
        </>
      ),
    },
    {
      picture: () => room(12),
      form: () => (
        <Group label={copy.chooseDance} help={copy.danceHelp}>
          <div className={s.grid}>
            {(two ? FRIENDS_DANCES : DANCES).map((k) => (
              <button key={k} type="button" className={s.card} aria-pressed={museum.dance === k} onClick={() => set('wording:dance', k)} data-choice={k}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
                <img src={PICTURES[(two ? `friends-${k}` : `dance-${k}`) as PictureKey]} alt="" />
                {words.dances[k]}
              </button>
            ))}
          </div>
        </Group>
      ),
    },
    {
      picture: () => room(13),
      form: () => (
        <>
          {chips(copy.whoChooses, [['guest', copy.guestPicks], ['me', copy.iChoose]] as const, museum.gift ? 'me' : 'guest', (v) => set('wording:gift', v === 'me' ? gift : 'guest'))}
          <Group label={museum.gift ? copy.chooseGift : copy.onShelf}>
            <div className={s.grid}>
              {gifts.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={s.card}
                  aria-pressed={gift === k}
                  onClick={() => {
                    setShelf(k);
                    if (museum.gift) set('wording:gift', k);
                  }}
                  data-choice={k}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
                  <img src={PICTURES[`gift-${k}`]} alt="" />
                  {words.gifts[k]}
                </button>
              ))}
            </div>
          </Group>
        </>
      ),
    },
    {
      views: copy.lastViews,
      picture: () => room(14, view === 0 ? bubble(copy.closing, museum.closing) : bubble(copy.yourQuestion, museum.question || copy.noQuestion)),
      form: () => (
        <>
          {friends ? chips(copy.passport, options(TITLES, copy.titles), friends.title, (v) => set('wording:title', v), copy.passportHelp) : null}
          {text('wording:closing', copy.closing, { area: true, view: 0, help: copy.closingHelp })}
          {text('wording:question', copy.question, { help: copy.questionHelp, optional: true, view: 1, example: example((two && FRIENDS_TEXTS.question) || TEXTS.find((t) => t.key === 'question')!.text) })}
        </>
      ),
    },
  ];

  if (ask)
    return (
      <section className={`${fonts.root} ${s.root}`} dir={props.dir} lang={locale} data-guide-step="0" ref={top}>
        <div className={s.whom}>
          <h1>{copy.forWhom.title}</h1>
          <p className={s.sub}>{copy.forWhom.sub}</p>
          <div>
            {(['couples', 'friends'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === mode}
                data-choice={k}
                onClick={() => {
                  for (const [key, start] of startsAnew(w, k === 'friends')) set(`wording:${key}`, start);
                  set('wording:mode', k);
                  setAsking(false);
                  go(0);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
                <img src={PICTURES[k === 'friends' ? 'for-friends' : 'couple']} alt="" />
                <b>{copy.forWhom[k]}</b>
                <span>{copy.forWhom[`${k}Sub`]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );

  const now = steps[step];
  const names = copy.steps[step]!;
  const count = missing.length;
  return (
    <section className={`${fonts.root} ${s.root}`} dir={props.dir} lang={locale} data-guide-step={step + 1} ref={top}>
      <div className={s.top}>
        <div className={s.bar}>
          <i style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
        </div>
        <div className={s.row}>
          <p>
            {step < CHECK ? fill(copy.stepOf, { i: number(step + 1), n: number(STEPS) }) : copy.lastStep} {count === 0 ? copy.allIn : count === 1 ? copy.needOne : fill(copy.needMany, { n: number(count) })}
          </p>
          <button type="button" className={s.chip} onClick={() => setAll(true)}>
            {copy.allSteps}
          </button>
        </div>
        <p className={s.status} role="status" data-guide-saving={props.saving}>
          {props.saving === 'saving' ? copy.saving : props.saving === 'saved' ? copy.saved : props.saving === 'failed' ? copy.notSaved : ''}
        </p>
        {props.error ? (
          <p className={s.error} role="alert">
            {props.error}
          </p>
        ) : null}
      </div>
      {now ? (
        <div className={s.columns}>
          <div className={s.stage}>
            <div role="img" aria-label={fill(copy.picture, { name: names.name })}>
              {now.picture()}
            </div>
            {now.views ? (
              <div className={`${s.chips} ${s.views}`}>
                {now.views.map((v, i) => (
                  <button key={v} type="button" className={s.chip} aria-pressed={i === view} onClick={() => setView(i)}>
                    {v}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            {tag(step, true)}
            <h1>{names.name}</h1>
            <p className={s.sub}>{names.sub}</p>
            {now.form()}
          </div>
        </div>
      ) : (
        <div className={s.check}>
          <h1>{names.name}</h1>
          <p className={s.sub}>{names.sub}</p>
          {count ? (
            <div className={s.box} role="status">
              <b>{fill(copy.missing, { list: missing.map((i) => copy.steps[i]!.name).join(locale === 'en' ? ', ' : '، ') })}</b>
              <p>{copy.restReady}</p>
            </div>
          ) : null}
          {list}
          <div className={s.box}>
            <b>{copy.tryTitle}</b>
            <p>{copy.tryText}</p>
            <a className={s.button} href={props.previewUrl} target="_blank" rel="noopener">
              {copy.walk}
            </a>
          </div>
          {props.published ? null : (
            <div className={s.box}>
              <b>{copy.afterTitle}</b>
              <p>{copy.afterText}</p>
            </div>
          )}
        </div>
      )}
      <div className={s.nav}>
        {step ? (
          <button type="button" className={s.button} onClick={() => go(step - 1)}>
            {copy.back}
          </button>
        ) : null}
        {now ? (
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => go(step + 1)} data-guide-next>
            {step + 1 === CHECK ? copy.steps[CHECK]!.name : fill(copy.next, { name: copy.steps[step + 1]!.name })}
          </button>
        ) : (
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => (count ? go(missing[0]!) : props.finish())} data-guide-next>
            {count ? copy.toMissing : props.published ? copy.finish : copy.toPay}
          </button>
        )}
      </div>
      {all ? (
        <AllSteps title={copy.allSteps} close={copy.close} onClose={() => setAll(false)}>
          {list}
          <button type="button" className={`${s.button} ${s.primary} ${s.wide}`} onClick={() => go(CHECK)}>
            {copy.steps[CHECK]!.name}
          </button>
        </AllSteps>
      ) : null}
    </section>
  );
}

function Group({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <fieldset className={s.field}>
      <legend>{label}</legend>
      {children}
      {help ? <p>{help}</p> : null}
    </fieldset>
  );
}
function Heads({ label, columns, children }: { label: string; columns: number; children: ReactNode }) {
  return (
    <Group label={label}>
      <div className={`${s.grid} ${s.heads}`} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {children}
      </div>
    </Group>
  );
}

/** A room's picture with the customer's words on its plate. */
function Picture({ name, text, empty = false, children }: { name: PictureKey; text: string; empty?: boolean; children?: ReactNode }) {
  const lines = text.split('\n');
  return (
    <div className={s.picture} data-room-picture={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the design's own pictures */}
      <img src={PICTURES[name]} alt="" />
      {PLATES[name]?.map((plate, i) => (lines[i] ? <PlateText key={name + i} text={lines[i]} at={plate.at} ink={plate.ink} empty={empty} /> : null))}
      {children}
    </div>
  );
}
/** Words on a plate, as big as the plate allows. */
function PlateText({ text, at: [x, y, width, height], ink, empty }: { text: string; at: readonly [number, number, number, number]; ink: string; empty: boolean }) {
  const words = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = words.current;
    if (!el) return;
    const fit = () => {
      // Measured at 100px; the size is then a share of the picture's width, so it follows the picture.
      el.style.fontSize = '100px';
      const wide = Math.max(1, el.offsetWidth) / 100;
      el.style.fontSize = `${Math.min(height * 0.75 * 0.6, (width * 0.9) / wide)}cqw`;
    };
    fit();
    let gone = false;
    void document.fonts.ready.then(() => !gone && fit());
    return () => {
      gone = true;
    };
  }, [text, width, height]);
  return (
    <span className={s.plate} dir="auto" style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%`, color: ink, opacity: empty ? 0.6 : 1 }}>
      <span ref={words}>{text}</span>
    </span>
  );
}

/** The photo as the museum paints it, painted again shortly after it is moved. */
function usePainting(photo: GuideProps['photos'][number] | undefined): string | null {
  const [painting, setPainting] = useState<{ src: string; image: string } | null>(null);
  const src = photo?.src;
  const { x, y, zoom } = photo?.focus ?? { x: 50, y: 50, zoom: 1 };
  useEffect(() => {
    if (!src) return;
    let gone = false;
    const timer = window.setTimeout(async () => {
      const img = await loadPicture(src);
      if (img && !gone) setPainting({ src, image: oil(img, { x, y, zoom }).toDataURL('image/jpeg', 0.9) });
    }, 120);
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, [src, x, y, zoom]);
  return painting && painting.src === src ? painting.image : null;
}

function Framing({ copy, focus, onChange }: { copy: GuideCopy; focus: { x: number; y: number; zoom: number }; onChange: (f: { x: number; y: number; zoom: number }) => void }) {
  return (
    <div className={s.field}>
      {(
        [
          ['zoom', copy.zoom, 1, 3, 0.05],
          ['x', copy.across, 0, 100, 1],
          ['y', copy.updown, 0, 100, 1],
        ] as const
      ).map(([k, label, min, max, by]) => (
        <label key={k} className={s.range}>
          {label}
          {/* Left to right in every language: the photo moves the way the thumb does. */}
          <input type="range" dir="ltr" min={min} max={max} step={by} value={focus[k]} onChange={(e) => onChange({ ...focus, [k]: Number(e.target.value) })} />
        </label>
      ))}
    </div>
  );
}

function FileButton({ label, accept, onFile, primary, disabled }: { label: string; accept: string; onFile: (f: File) => void; primary?: boolean; disabled?: boolean }) {
  return (
    <label className={`${s.button} ${primary ? s.primary : ''} ${s.file}`} aria-disabled={disabled}>
      {label}
      <input
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) onFile(f);
        }}
      />
    </label>
  );
}

/** The voice note: recorded here (up to a minute), or a file. */
function VoiceNote({ props, copy, number }: { props: GuideProps; copy: GuideCopy; number: (n: number) => string }) {
  const [left, setLeft] = useState<number | null>(null);
  const [refused, setRefused] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const { uploadVoice } = props;

  useEffect(() => {
    if (left === null) return;
    const timer = window.setTimeout(() => (left > 1 ? setLeft(left - 1) : recorder.current?.stop()), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);
  // Leaving the step ends the recording and lets the microphone go.
  useEffect(
    () => () => {
      const r = recorder.current;
      if (!r) return;
      r.onstop = null;
      if (r.state !== 'inactive') r.stop();
      r.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  const record = async () => {
    setRefused(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        recorder.current = null;
        setLeft(null);
        void uploadVoice(new Blob(parts, { type: r.mimeType }));
      };
      recorder.current = r;
      r.start();
      setLeft(VOICE_SECONDS);
    } catch {
      setRefused(true);
    }
  };

  return (
    <Group label={`${copy.voice} (${copy.optional})`} help={copy.voiceHelp}>
      {left !== null ? (
        <div className={s.recording} role="status">
          <span>{fill(copy.recording, { s: number(left) })}</span>
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => recorder.current?.stop()}>
            {copy.stop}
          </button>
        </div>
      ) : props.voice ? (
        <div className={s.recording}>
          <audio controls preload="metadata" src={props.voice.src} />
          <button type="button" className={s.button} disabled={props.busy} onClick={() => void props.removeVoice()}>
            {copy.removeVoice}
          </button>
        </div>
      ) : (
        <div className={s.chips}>
          <button type="button" className={s.button} disabled={props.busy} onClick={() => void record()}>
            {props.busy ? copy.uploading : copy.record}
          </button>
          <FileButton accept="audio/*,video/*" disabled={props.busy} label={copy.uploadVoice} onFile={(f) => void uploadVoice(f)} />
        </div>
      )}
      {refused ? (
        <p className={s.error} role="alert">
          {copy.micRefused}
        </p>
      ) : null}
    </Group>
  );
}

function AllSteps({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={box} className={s.dialog} aria-label={title} onCancel={(e) => (e.preventDefault(), onClose())}>
      <div className={s.row}>
        <h2>{title}</h2>
        <button type="button" className={s.button} onClick={onClose}>
          {close}
        </button>
      </div>
      {children}
    </dialog>
  );
}

