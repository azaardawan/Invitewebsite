'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { formatNumber, Joystick, useGuestAnswer, useMusic, useTouchScreen, webglAvailable, type InvitationLocale, type ThemePhoto, type ThemeVoice } from '@/theme-sdk';
import { fill, type Copy } from './copy';
import { Ahead } from './engine/ahead';
import { skyLines, type Museum } from './engine/data';
import { CAST, standsIn } from './engine/models';
import { avatar, expand, loadArt, loadPicture, namedGift, oil, outlined, passport, scenery, stamp, stampsFor, type Cover } from './engine/pixels';
import type { Scene } from './engine/scene';
import { skyPicture } from './engine/sky';
import { Visit, type Ui } from './engine/visit';
import { Entrance } from './Entrance';
import e from './entrance.module.css';
import { Fan } from './Fan';
import { chooseTongue, TONGUES } from './language';
import s from './theme.module.css';

const never = () => () => {};
const PORTRAIT = '(orientation: portrait)';
function onTurn(tell: () => void) {
  const q = window.matchMedia(PORTRAIT);
  q.addEventListener('change', tell);
  return () => q.removeEventListener('change', tell);
}
const KEYS: Record<string, readonly [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };

type Props = { museum: Museum; copy: Copy; locale: InvitationLocale; photo: ThemePhoto | null; scenes: readonly (ThemePhoto | null)[]; voice: ThemeVoice | null; reduced: boolean; /** Admin: the owner looks at any room straight away. */ inspect: boolean; /** The guest's «Yes», the tap itself. */ onTap: () => void };

/** How long the ticket and whoever asks are given before the 3D is built (it holds a slow phone up), and the veil to close. */
const ARRIVE_MS = 800;
const VEIL_MS = 340;

/** The visit: the museum (3D, or pictures where there is none), the panel beside it and the passport. */
export function MuseumVisit({ museum, copy, locale, photo, scenes, voice, reduced, inspect, onTap }: Props) {
  const music = useMusic();
  // Stopped by the voice note: it goes on after it.
  const hushed = useRef(false);
  const number = useCallback((n: number) => formatNumber(n, locale), [locale]);
  const supported = useSyncExternalStore(never, webglAvailable, () => true);
  const [failed, setFailed] = useState(false);
  const flat = failed || !supported;
  // A phone held upright: the museum waits until it is turned sideways (owner, 2026-12-24).
  const upright = useSyncExternalStore(onTurn, () => window.matchMedia(PORTRAIT).matches, () => false);
  const turn = useTouchScreen() && upright && !flat;
  const [still, setStill] = useState(false);
  const calm = reduced || still;
  const [progress, setProgress] = useState<number | null>(0);
  const [flying, setFlying] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const seal = useRef<HTMLDivElement>(null);
  const passportButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const scene = useRef<Scene | null>(null);
  const calmNow = useRef(calm);
  // A button held down fills; a short tap, a key or a screen reader lets it fill by itself.
  const pressed = useRef(0);
  const holding = {
    onPointerDown: (ev: PointerEvent<HTMLButtonElement>) => {
      ev.currentTarget.setPointerCapture(ev.pointerId);
      pressed.current = ev.timeStamp;
      visit?.hold(true);
    },
    onPointerUp: (ev: PointerEvent) => (ev.timeStamp - pressed.current < 350 ? visit?.hold(true, true) : visit?.hold(false)),
    onPointerCancel: () => visit?.hold(false),
    onClick: (ev: MouseEvent) => void (ev.detail === 0 && visit?.hold(true, true)),
    onContextMenu: (ev: MouseEvent) => ev.preventDefault(),
  };
  const answer = useGuestAnswer();

  // What the visit starts from: a change of the customer's texts (their preview) starts it again on the next load.
  const [start] = useState(() => ({ museum, copy, photo, scenes, voice: Boolean(voice), answer, opened: performance.now() + (reduced ? 0 : ARRIVE_MS) }));
  const [ui, setUi] = useState<Ui | null>(null);
  const [visit, setVisit] = useState<Visit | null>(null);

  const fly = useCallback(async (room: number) => {
    const el = seal.current;
    const to = passportButton.current;
    if (calmNow.current || !el || !to) return;
    setFlying(stamp(room - 1).toDataURL());
    const a = el.parentElement!.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height / 2 - (a.top + a.height / 2);
    const flight = el
      .animate(
        [
          { transform: 'translate(-50%, -50%) scale(.35) rotateY(-540deg)' },
          { transform: 'translate(-50%, -50%) scale(1.16) rotateY(0deg)', offset: 0.5 },
          { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.14) rotateY(0deg)`, opacity: 0.35 },
        ],
        { duration: 1000, easing: 'ease-in-out' },
      )
      .finished.catch(() => {});
    // Never waited for longer than it takes, whatever the browser makes of it.
    await Promise.race([flight, new Promise((done) => setTimeout(done, 1600))]);
    setFlying(null);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    const v = new Visit({
      museum: start.museum,
      copy: start.copy,
      number,
      voice: start.voice,
      storageKey: `mft:${window.location.pathname}`,
      photo: async () => {
        const img = start.photo ? await loadPicture(start.photo.src) : null;
        return img ? oil(img, start.photo!.focus) : null;
      },
      // One that doesn't load leaves its stage as it is made.
      scenes: () =>
        Promise.all(
          start.scenes.map(async (p) => {
            const img = p && (await loadPicture(p.src));
            return img ? scenery(img, p.focus) : null;
          }),
        ),
      onChange: setUi,
      answer: start.answer,
      fly,
    });
    setVisit(v);
    setUi(v.state);
    let made: Scene | null = null;
    const files = new Ahead();
    stampsFor(start.museum.friends ? { duck: /duck/.test(standsIn(start.museum)?.src ?? '') } : null);
    (async () => {
      try {
        // Building the 3D museum holds the page up, on a slow phone for seconds: only its files come while the ticket arrives.
        if (!flat) files.bring(CAST.couple);
        const [engine] = await Promise.all([flat ? import('./engine/flat') : import('./engine/stage'), new Promise((r) => setTimeout(r, start.opened - performance.now()))]);
        if (gone) return;
        made = 'Stage' in engine ? new engine.Stage(el, start.museum.dir, files) : new engine.FlatScene(el);
        made.reduced = calmNow.current || flat;
        // The stamps and stickers aren't on the ticket (`Visit.enter` waits for them), unless some were already given.
        await Promise.all([made.init((share) => !gone && setProgress(share)), v.state.count ? loadArt().catch(() => {}) : null]);
        if (gone) return;
        scene.current = made;
        v.attach(made);
        setProgress(null);
      } catch {
        made?.dispose();
        // No 3D after all (an old phone, or its files didn't arrive): the museum in pictures.
        if (!gone && !flat) setFailed(true);
      }
    })();
    return () => {
      gone = true;
      files.close();
      v.close();
      scene.current = null;
      made?.dispose();
    };
  }, [flat, start, number, fly]);

  useEffect(() => {
    calmNow.current = calm;
    if (scene.current) {
      scene.current.reduced = calm || scene.current.flat;
      scene.current.redraw();
    }
  }, [calm]);

  // Walking freely: the joystick, the arrow keys (or WASD), and a finger or the mouse on the view to look around.
  const roaming = Boolean(ui?.roaming) && !flat;
  const steer = useCallback((x: number, y: number) => {
    scene.current?.steer?.(x, y);
  }, []);
  const free = Boolean(ui?.free) && !flat;
  const sheet = Boolean(ui?.sheet);
  useEffect(() => {
    if (!roaming || sheet || turn) return;
    const down = new Set<string>();
    const push = () => {
      const [x, y] = [...down].reduce<[number, number]>(([a, b], k) => [a + KEYS[k]![0], b + KEYS[k]![1]], [0, 0]);
      const length = Math.max(1, Math.hypot(x, y));
      steer(x / length, y / length);
    };
    const press = (ev: KeyboardEvent) => {
      if (!KEYS[ev.code] || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target as HTMLElement).closest?.('input, textarea, select, audio')) return;
      ev.preventDefault();
      if (down.has(ev.code)) return;
      down.add(ev.code);
      push();
    };
    const lift = (ev: KeyboardEvent) => down.delete(ev.code) && push();
    const stop = () => {
      down.clear();
      push();
    };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', lift);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', lift);
      window.removeEventListener('blur', stop);
      steer(0, 0);
    };
  }, [roaming, sheet, turn, steer]);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  // A new screen starts at its top.
  const title = ui?.title;
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [title]);

  // The ticket is torn: the first room is lit behind the veil, as soon as the museum is there.
  const [going, setGoing] = useState<{ resume: boolean } | null>(null);
  const ready = progress === null;
  useEffect(() => {
    if (!going || !ready || !visit) return;
    let gone = false;
    const t = window.setTimeout(() => void visit.begin(going.resume).finally(() => !gone && setGoing(null)), calm ? 0 : VEIL_MS);
    return () => {
      gone = true;
      window.clearTimeout(t);
    };
  }, [going, ready, visit]); // eslint-disable-line react-hooks/exhaustive-deps -- only when they go
  const lobby = useRef<HTMLElement>(null);
  const motion = !flat && !reduced;
  const doors = !ui?.room;
  const book = (
    <button ref={passportButton} type="button" className={doors ? undefined : s.passportButton} hidden={doors && !ui?.count} aria-label={copy.passport} disabled={!ui || ui.busy} onClick={() => visit?.open('passport')} data-museum-count={ui?.count ?? 0}>
      {number(ui?.count ?? 0)} / {number(14)}
    </button>
  );

  return (
    <main className={doors ? `${e.doors} ${start.museum.friends ? e.dusk : ''} ${calm ? e.still : ''}` : free ? `${s.visit} ${s.free}` : s.visit}>
      {doors ? (
        <div className={e.top}>
          {book}
          <label className={e.language}>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="12" r="9.200" />
              <path d="M2.800 12h18.400M12 2.800c5.200 5.600 5.200 12.800 0 18.400M12 2.800c-5.200 5.600-5.200 12.800 0 18.400" />
            </svg>
            <select value={locale} aria-label={copy.language} disabled={Boolean(going)} onChange={(ev) => chooseTongue(ev.target.value as InvitationLocale)} data-museum-language>
              {Object.entries(TONGUES).map(([k, v]) => (
                <option key={k} value={k} lang={v.lang}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          {motion ? (
            <button type="button" onClick={() => setStill(!still)}>
              {still ? copy.moreMotion : copy.stillMotion}
            </button>
          ) : null}
        </div>
      ) : (
      <header className={s.header}>
        <p className={s.brand}>
          <Fan />
          <span>{copy.museum}</span>
        </p>
        {music.available ? (
          <button type="button" className={s.music} aria-pressed={music.playing} aria-label={music.playing ? copy.musicOff : copy.musicOn} title={music.playing ? copy.musicOff : copy.musicOn} onClick={music.toggle}>
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" aria-hidden="true">
              <path d="M9 17.500V5l10-2v12.500" />
              <circle cx="6.300" cy="17.500" r="2.700" />
              <circle cx="16.300" cy="15.500" r="2.700" />
              {music.playing ? null : <path d="M3 3l18 18" />}
            </svg>
          </button>
        ) : null}
        {book}
      </header>
      )}
      <div className={doors ? e.within : s.layout}>
        <section ref={lobby} className={doors ? `${e.lobby} ${ready && !flat ? '' : e.empty}` : roaming ? `${s.scene} ${s.roaming}` : s.scene} data-museum-roaming={roaming} aria-label={ui?.place || copy.entrance}>
          <canvas
            key={flat ? 'flat' : '3d'}
            ref={canvas}
            className={doors ? `${e.sender} ${ready && !flat ? e.here : ''}` : s.canvas}
            aria-hidden="true"
            onClick={() => visit?.tap()}
            onPointerMove={(ev) => {
              const d = drag.current;
              if (d?.id !== ev.pointerId) return;
              scene.current?.turnView?.(ev.clientX - d.x, ev.clientY - d.y);
              drag.current = { id: d.id, x: ev.clientX, y: ev.clientY };
            }}
            onPointerDown={(ev) => {
              if (!roaming) return;
              ev.currentTarget.setPointerCapture(ev.pointerId);
              drag.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          />
          {doors ? null : progress !== null ? (
            <div className={s.loading} role="status">
              <span>{copy.loading}</span>
              <span className={s.bar}>
                <i style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
              </span>
            </div>
          ) : (
            <>
              {free ? null : <p className={s.place}>{ui?.place}</p>}
              {roaming && !ui?.reading ? (
                <Joystick className={s.joystick} knobClassName={s.knob} onMove={steer} />
              ) : null}
              {flat || reduced || free ? null : (
                <button type="button" className={s.motion} aria-label={still ? copy.moreMotion : copy.stillMotion} title={still ? copy.moreMotion : copy.stillMotion} onClick={() => setStill(!still)}>
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d={still ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z'} />
                  </svg>
                </button>
              )}
            </>
          )}
          <div ref={seal} className={s.seal} hidden={!flying}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a stamp drawn in the browser */}
            {flying ? <img src={flying} alt="" /> : null}
          </div>
        </section>
        <section className={doors ? e.within : free ? `${s.card} ${ui?.card ? '' : s.away} ${ui?.reading ? s.reading : ''}` : s.panel} ref={panel} data-museum-room={ui?.room ?? 0} data-museum-busy={Boolean(going) || (ui?.busy ?? true)}>
          {doors ? (
            <Entrance museum={start.museum} copy={copy} number={number} calm={calm} lobby={lobby} resume={visit?.resumes ?? null} onAnswer={(n) => visit?.plead(n)} onTap={onTap} onEnter={(resume) => setGoing({ resume })} />
          ) : (
            <>
          <div className={s.words} aria-live="polite">
            {ui?.small ? <p className={s.eyebrow}>{ui.small}</p> : null}
            <h1 className={s.title} dir="auto">
              {ui?.title}
            </h1>
            {/* On the paper in the picture; here for those who listen. */}
            <p className={s.text} dir="auto">
              {ui?.reading ? start.museum.letter : ui?.text}
            </p>
          </div>
          {ui?.voice && voice ? <audio
            className={s.audio}
            controls
            preload="none"
            src={voice.src}
            onPlay={() => {
              if (!music.playing) return;
              hushed.current = true;
              music.toggle();
            }}
            onEnded={() => {
              if (hushed.current && !music.playing) music.toggle();
              hushed.current = false;
            }}
          /> : null}
          {ui?.shelf ? (
            <div className={s.shelf} role="group" aria-label={copy.chooseGift}>
              {ui.shelf.map((g) => (
                <button key={g} type="button" className={s.chip} aria-pressed={g === ui.gift} disabled={ui.busy} onClick={() => visit?.pick(g)}>
                  {copy.gifts[g]}
                </button>
              ))}
            </div>
          ) : null}
          <div className={s.actions}>
            {ui?.actions.map((a) =>
              a.href ? (
                <a key={a.label} className={`${s.button} ${s[a.kind]}`} href={a.href} target="_blank" rel="noopener noreferrer">
                  {a.label}
                </a>
              ) : (
                <button
                  key={a.label}
                  type="button"
                  className={`${s.button} ${s[a.kind]} ${free && a.assist ? s.assist : ''}`}
                  disabled={ui.busy && a.hold === undefined}
                  {...(a.hold === undefined ? { onClick: () => a.run?.() } : holding)}
                >
                  {a.hold === undefined ? null : <i className={s.filled} style={{ '--full': a.hold } as CSSProperties} />}
                  {a.label}
                </button>
              ),
            )}
          </div>
          {ui?.foot && !free ? (
            <p className={s.foot} dir="auto">
              {ui.foot}
            </p>
          ) : null}
          {ui && ui.room > 0 && !ui.busy && !free ? (
            <button type="button" className={s.over} onClick={() => visit?.open('reset')}>
              {copy.startOver}
            </button>
          ) : null}
            </>
          )}
        </section>
      </div>
      {inspect ? (
        <nav className={s.rooms} dir="ltr" data-museum-rooms>
          {copy.stops.map((stop, i) => (
            <button key={i} type="button" title={stop.title} aria-current={ui?.room === i + 1 || undefined} disabled={!ready || !ui || ui.busy || Boolean(going)} onClick={() => void visit?.jump(i + 1)}>
              {i + 1}
            </button>
          ))}
        </nav>
      ) : null}
      <div className={`${e.veil} ${going ? e.down : ''}`} role="status">
        {going && !ready ? (
          <>
            <span>{copy.loading}</span>
            <span className={s.bar}>
              <i style={{ transform: `scaleX(${Math.max(0.04, progress ?? 1)})` }} />
            </span>
          </>
        ) : null}
      </div>
      {turn && !doors ? (
        <div className={s.turn} role="status" data-museum-turn>
          <span className={s.turnPhone} aria-hidden />
          <p className={s.turnText}>{copy.rotate}</p>
        </div>
      ) : null}
      {ui && visit && ui.sheet ? <Sheets ui={ui} visit={visit} museum={start.museum} copy={copy} number={number} /> : null}
    </main>
  );
}

function Sheets({ ui, visit, museum, copy, number }: { ui: Ui; visit: Visit; museum: Museum; copy: Copy; number: (n: number) => string }) {
  const close = () => visit.open(null);
  if (ui.sheet === 'passport') {
    return (
      <SheetBox title={copy.passport} close={copy.close} onClose={close}>
        <p className={s.sheetText}>{fill(copy.passportCount, { n: number(ui.count) })}</p>
        <ul className={s.stamps}>
          {copy.stops.map((stop, i) => (
            <li key={i}>
              {i < ui.count ? <Drawn draw={() => stamp(i)} alt="" className={s.coin} /> : <span className={s.empty}>{number(i + 1)}</span>}
              <span>{stop.stamp}</span>
            </li>
          ))}
        </ul>
        {ui.count === 14 && ui.still ? (
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => visit.open('keepsakes')}>
            {copy.openKeepsakes}
          </button>
        ) : null}
        {ui.free ? (
          <button type="button" className={s.over} onClick={() => visit.open('reset')}>
            {copy.startOver}
          </button>
        ) : null}
      </SheetBox>
    );
  }
  if (ui.sheet === 'letter') {
    return (
      <SheetBox title={visit.letterTitle()} close={copy.close} onClose={ui.free ? () => visit.foldLetter() : close}>
        <div className={s.paper}>
          <svg viewBox="0 0 32 30" width="34" height="32" fill="#c8363a" aria-hidden="true">
            <path d="M16 29C5 20 1 14 1 8.500A7.500 7.500 0 0 1 16 6a7.500 7.500 0 0 1 15 2.500C31 14 27 20 16 29z" />
          </svg>
          <p className={s.letter} dir="auto">
            {museum.letter}
          </p>
        </div>
        <div className={s.letterFoot}>
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => visit.foldLetter()}>
            {copy.fold}
          </button>
        </div>
      </SheetBox>
    );
  }
  if (ui.sheet === 'reset') {
    return (
      <SheetBox title={copy.startOver} close={copy.close} onClose={close}>
        <p className={s.sheetText}>{copy.startOverText}</p>
        <div className={s.actions}>
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => visit.restart()}>
            {copy.startOverYes}
          </button>
          <button type="button" className={`${s.button} ${s.plain}`} onClick={close}>
            {copy.startOverNo}
          </button>
        </div>
      </SheetBox>
    );
  }
  if (ui.sheet === 'sky') {
    return (
      <SheetBox title={copy.saveSky} close={copy.close} onClose={close}>
        <Keepsake draw={() => skyPicture(skyLines(museum), museum.dir, copy.museum, Boolean(museum.friends))} alt={[copy.constellation, ...skyLines(museum)].filter(Boolean).join(', ')} save={copy.saveSky} file="sky" />
        <p className={s.hint}>{copy.saveNote}</p>
      </SheetBox>
    );
  }
  if (ui.sheet === 'souvenir') {
    return (
      <SheetBox title={copy.souvenir} close={copy.close} onClose={close}>
        <Keepsake draw={() => namedGift(ui.gift, museum.guest || copy.gifts[ui.gift], museum)} alt={copy.gifts[ui.gift]} save={copy.savePixels} file="souvenir" clear />
        <p className={s.hint}>{copy.saveNote}</p>
      </SheetBox>
    );
  }
  if (ui.sheet === 'review') {
    return (
      <SheetBox title={copy.review} close={copy.close} onClose={close}>
        {ui.still ? <Drawn draw={() => ui.still!} alt={copy.review} className={s.picture} /> : null}
        <div className={s.actions}>
          <button type="button" className={`${s.button} ${s.primary}`} onClick={() => visit.keepPhoto()}>
            {copy.keep}
          </button>
          <button type="button" className={`${s.button} ${s.plain}`} onClick={() => visit.retake()}>
            {copy.retake}
          </button>
        </div>
      </SheetBox>
    );
  }
  if (!ui.still && ui.count < 14) return null;
  return (
    <SheetBox title={copy.keepsakes} close={copy.close} onClose={close}>
      {ui.still ? <Keepsake draw={() => ui.still!} alt={copy.review} save={copy.savePhoto} file="photograph" /> : null}
      {ui.couple ? <Keepsake heading={copy.twoOfYou} draw={() => expand(outlined(ui.couple!), 9)} alt={copy.twoOfYou} save={copy.savePixels} file="couple" clear /> : null}
      {ui.faces ? (
        <>
          <h3>{copy.avatars}</h3>
          <div className={s.pair}>
            {ui.faces.map((face, i) => {
              const name = [museum.you, museum.guest][i]!;
              return <Keepsake key={i} draw={() => avatar(face, i as 0 | 1, name, museum.dir)} alt={name || copy.avatars} save={fill(copy.saveAvatar, { name })} file={`friend-${i + 1}`} />;
            })}
          </div>
        </>
      ) : null}
      <Keepsake heading={copy.souvenir} draw={() => namedGift(ui.gift, museum.guest || copy.gifts[ui.gift], museum)} alt={copy.gifts[ui.gift]} save={copy.savePixels} file="souvenir" clear />
      <Passport ui={ui} museum={museum} copy={copy} number={number} />
      <p className={s.hint}>{copy.saveNote}</p>
    </SheetBox>
  );
}

/** The passport to keep: its front with their photograph, its page of stamps, and both; in either colour. */
function Passport({ ui, museum, copy, number }: { ui: Ui; museum: Museum; copy: Copy; number: (n: number) => string }) {
  const [cover, setCover] = useState<Cover>('jade');
  const text = {
    front: copy.passportFront,
    back: copy.passportBack,
    names: [museum.you, museum.guest].filter(Boolean).join(' & '),
    occasion: museum.friends ? copy.titles[museum.friends.title] : copy.occasion,
    date: museum.date || copy.admission,
    done: ui.count === 14 ? copy.allMemories : fill(copy.memories, { n: number(ui.count) }),
    number,
    dir: museum.dir,
  };
  const pages = [['front', copy.stamped, copy.savePassport], ['back', copy.passportBack, copy.saveStamps], ['both', copy.passport, copy.saveBoth]] as const;
  return (
    <>
      <div className={s.covers} role="group" aria-label={copy.covers}>
        {(['jade', 'night'] as const).map((k) => (
          <button key={k} type="button" className={s.chip} aria-pressed={cover === k} onClick={() => setCover(k)}>
            {copy[k]}
          </button>
        ))}
      </div>
      {pages.map(([page, alt, save]) => (
        <Keepsake
          key={page + cover}
          heading={page === 'front' ? copy.stamped : undefined}
          draw={() => passport(text, page, ui.count, ui.still, { glance: ui.glance, side: museum.guestIs === 'woman' ? 1 : -1, cover })}
          alt={alt}
          save={save}
          file={`passport-${page}`}
        />
      ))}
    </>
  );
}

function SheetBox({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={box} className={s.sheet} aria-label={title} onCancel={(e) => (e.preventDefault(), onClose())}>
      <div className={s.sheetHead}>
        <h2 dir="auto">{title}</h2>
        <button type="button" className={s.closeButton} aria-label={close} onClick={onClose}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </button>
      </div>
      {children}
    </dialog>
  );
}

/** A picture drawn in the browser, as an image (so it can be pressed and saved). */
function Drawn({ draw, alt, className }: { draw: () => HTMLCanvasElement; alt: string; className?: string }) {
  // Drawn once: what it shows doesn't change while it is open.
  const [src] = useState(() => draw().toDataURL('image/png'));
  // eslint-disable-next-line @next/next/no-img-element -- drawn in the browser
  return <img src={src} alt={alt} className={className} />;
}
function Keepsake({ heading, draw, alt, save, file, clear }: { heading?: string; draw: () => HTMLCanvasElement; alt: string; save: string; file: string; clear?: boolean }) {
  const src = useMemo(() => draw().toDataURL('image/png'), []); // eslint-disable-line react-hooks/exhaustive-deps -- drawn once
  return (
    <section className={s.keepsake}>
      {heading ? <h3>{heading}</h3> : null}
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser */}
      <img src={src} alt={alt} className={clear ? `${s.picture} ${s.clear}` : s.picture} />
      <a className={`${s.button} ${s.plain}`} href={src} download={`museum-${file}.png`}>
        {save}
      </a>
    </section>
  );
}
