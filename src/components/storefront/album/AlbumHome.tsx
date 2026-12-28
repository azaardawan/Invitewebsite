'use client';

import { startTransition, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Price } from '../currency';
import { whenSettled } from './settled';
import { startShowcase } from './showcase';
import { startMotion } from './motion';
import { FAVOURITES_CHANGED, FAVOURITES_KEY, SHOW_FAVOURITES } from '../HeaderShell';
import type { SeasonKey } from '@/lib/seasons';
import './album.css';
import './campaign.css';

/**
 * The home page (owner, 2026-12-18): the album home page from the owner's designer, on the real catalogue. The opening's covers
 * are the designs' own covers; the scenes and desks are the designer's, the closest set per design
 * (`src/catalog/album-scenes.ts`). Previews open the design's real invitation (`/t/<lang>/<key>`), and «Design your
 * invitation» goes to its real order form. Favourites stay in this browser.
 * Owner, 2026-12-23: the designer's «Bahja · New Year 2027» edition (`campaign.css`, `motion.ts`): engraved emblems on
 * the occasion stamps, sections that dissolve into each other (silk ribbon, wax seal, dry flowers, the bow), the
 * add-ons as arched prints, and the seasonal layer (`season`, `src/lib/seasons.ts`) drawn over it.
 */
export type AlbumDesign = {
  key: string;
  name: string;
  description: string;
  occasion: string;
  occasionName: string;
  occasions: string[];
  coverUrl: string;
  focus: string;
  minPriceIqd: number | null;
  rank: number | null;
  scene: string;
  /** The owner's own background picture (Admin → the design → Website background), in place of the set's. */
  sceneUrl?: string;
  shade: string;
  focal: number;
  soft: boolean;
};
export type AlbumOccasion = { key: string; name: string; count: number; photo: string; art: boolean; emblem?: string };
/** The add-ons sold alone (only those on offer). */
export type AlbumAddons = { card: { priceIqd: number } | null; qr: { priceIqd: number } | null };

const FAVOURITES = FAVOURITES_KEY;
/** The picture behind a design's pages further down: the owner's own background when there is one (owner, 2026-12-28:
 * «it only applies to the first page»), else its set's desk. */
const deskOf = (d: Pick<AlbumDesign, 'scene' | 'sceneUrl'>) => d.sceneUrl ?? `/album/desk-${d.scene}.webp`;
const PATHS: Record<string, string> = {
  gallery: 'M5 5h15v15H5zM28 5h15v15H28zM5 28h15v15H5zM28 28h15v15H28z',
  book: 'M24 13Q13 5 4 9v30q9-4 20 3 11-7 20-3V9q-9-4-20 4Zm0 0v29M10 15l8 2m12 0 8-2',
  photo: 'M10 6h28q6 0 6 6v24q0 6-6 6H10q-6 0-6-6V12q0-6 6-6ZM6 37l10-12 8 7 11-14 9 10',
  love: 'M24 41 6 23C-4 9 14-1 24 13 34-1 52 9 42 23Z',
  expand: 'M6 18V6h12m12 0h12v12m0 12v12H30m-12 0H6V30',
  arch: 'M10 42V20a14 14 0 0 1 28 0v22ZM15 37V20a9 9 0 0 1 18 0v17ZM20 28h8M20 32h8',
  pen: 'm11 34 2-9L35 3l10 10-22 22-12 2Zm4-10 10 10M30 8l10 10M4 43h39M15 30l4 4',
  envelope: 'M4 11h40v28H4Zm0 0 20 17 20-17M4 39l14-14m26 14L30 25',
};
const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <span data-icon={name}>
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  </span>
);
const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 4.8a5.1 5.1 0 0 0-7.3 0L12 6l-1.2-1.2a5.1 5.1 0 0 0-7.3 7.2L12 20l8.5-8a5.1 5.1 0 0 0 0-7.2Z" />
  </svg>
);
const Mark = () => (
  <svg aria-hidden="true" viewBox="0 0 42 23">
    <path d="M21 21C19 16 13 9 21 1c8 8 2 15 0 20Z" />
    <path d="M18 21C9 20 5 15 6 9c8 1 11 6 12 12Z" />
    <path d="M24 21c1-6 4-11 12-12 1 6-3 11-12 12Z" />
    <path d="M0 16c4 0 7 3 10 5-6 0-8-2-10-5Z" />
    <path d="M42 16c-4 0-7 3-10 5 6 0 8-2 10-5Z" />
  </svg>
);

/** An engraved firework (the designer's, drawn from a seed): trails and sparks in groups by weight. */
function fireworkPaths(seed: number) {
  const trails = Array<string>(6).fill(''), dots = Array<string>(4).fill('');
  const r = (x: number) => Math.round(x * 10) / 10;
  for (let i = 0; i < 49; i++) {
    const theta = ((i + seed / 11) * Math.PI * 2) / 49;
    const reach = 58 + 28 * Math.sin(i * 17 + seed) + 10 * Math.cos(7 * i);
    const x = reach * Math.cos(theta), y = reach * Math.sin(theta);
    const fall = ((i % 2 === 0 ? 14 : 27) * reach) / 85;
    trails[i % 6] += `M${r(x * 0.11)} ${r(y * 0.11)}Q${r(x * 0.6)} ${r(y * 0.6)} ${r(x)} ${r(y + fall)}`;
    for (let j = 0; j < 3; j++) {
      const d = 1.04 + j * 0.065;
      dots[j === 0 && i % 4 === 0 ? 3 : j] += `M${r(x * d)} ${r(y * d + fall * d * d)}h.01`;
    }
  }
  return { trails, dots };
}
const FIREWORKS = [fireworkPaths(5), fireworkPaths(16)];
const Fireworks = ({ className }: { className: string }) => (
  <div className={className} aria-hidden="true">
    {FIREWORKS.map((f, k) => (
      <svg key={k} className="ny-burst" viewBox="-121 -112 242 252" stroke="currentColor" fill="none" strokeLinecap="round">
        <g className="ny-trails" strokeWidth=".92">
          {f.trails.map((d, i) => (
            <path key={i} opacity={(0.45 + i * 0.1).toFixed(2)} d={d} />
          ))}
        </g>
        <g className="ny-sparks">
          {f.dots.map((d, i) => (
            <path key={i} strokeWidth={[1.9, 1.5, 1.2, 3.3][i]} d={d} />
          ))}
          <path stroke="none" fill="currentColor" d="M0-8Q.5-.5 7 0Q.5.5 0 8Q-.5.5-7 0Q-.5-.5 0-8Z" />
        </g>
      </svg>
    ))}
  </div>
);

export function AlbumHome({
  lang,
  dir,
  designs,
  featured,
  occasions,
  faq,
  lookPicture,
  lookColours,
  addons,
  season = null,
}: {
  /** A website look's top picture: the opening's backdrop while the look is on. */
  lookPicture?: { computer?: string; phone?: string };
  /** A website look changes colours: the album then wears the site's colours instead of each design's. */
  lookColours?: boolean;
  /** The add-ons sold alone (a separate card, the photo QR code). */
  addons?: AlbumAddons;
  /** The seasonal edition drawn over the page (Admin → Website looks), null = classic. */
  season?: SeasonKey | null;
  lang: string;
  dir: 'rtl' | 'ltr';
  designs: AlbumDesign[];
  featured: string[];
  occasions: AlbumOccasion[];
  faq: { q: string; a: string }[];
}) {
  const t = useTranslations('album');
  const th = useTranslations('home');
  const byKey = useMemo(() => new Map(designs.map((d) => [d.key, d])), [designs]);
  const hero = useMemo(() => featured.map((k) => byKey.get(k)!).filter(Boolean), [featured, byKey]);

  const [look, setLook] = useState(hero[0]?.key ?? '');
  const [playing, setPlaying] = useState(true);
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'album' | 'cards' | 'covers'>('album');
  const [favourites, setFavourites] = useState<Set<string>>(() => new Set());
  const [leaf, setLeaf] = useState(hero[0]?.key ?? designs[0]?.key ?? '');
  const [turn, setTurn] = useState(0);
  const [studio, setStudio] = useState(hero[0]?.key ?? designs[0]?.key ?? '');
  const [studioLive, setStudioLive] = useState(false);
  const [preview, setPreview] = useState<AlbumDesign | null>(null);
  const [toast, setToast] = useState('');
  const albumUsed = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Favourites are a convenience kept in this browser only.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVOURITES) ?? '[]');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage is only readable after hydration
      if (Array.isArray(saved)) setFavourites(new Set(saved.filter((k) => byKey.has(k))));
    } catch {
      /* private mode */
    }
  }, [byKey]);
  const toastTimer = useRef(0);
  const toggleFavourite = useCallback((key: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      const had = next.delete(key);
      if (!had) next.add(key);
      try {
        localStorage.setItem(FAVOURITES, JSON.stringify([...next]));
        window.dispatchEvent(new Event(FAVOURITES_CHANGED));
      } catch {
        /* not remembered */
      }
      setToast(had ? t('removed') : t('saved'));
      clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(''), 2800);
      return next;
    });
  }, [t]);

  const results = useMemo(
    () => designs.filter((d) => filter === 'all' || (filter === 'favourites' ? favourites.has(d.key) : d.occasions.includes(filter))),
    [designs, filter, favourites],
  );
  const current = results.find((d) => d.key === leaf) ?? results[0];

  // ------------------------------------------------------------------ the opening
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const previewOpen = useRef(false);
  useEffect(() => {
    previewOpen.current = !!preview;
  }, [preview]);
  const engine = useRef<ReturnType<typeof startShowcase> | null>(null);
  useEffect(() => {
    const root = heroRef.current, stage = stageRef.current;
    if (!root || !stage || !hero.length) return;
    const e = startShowcase({
      hero: root,
      stage,
      covers: [...stage.querySelectorAll<HTMLButtonElement>('.showcase-card')],
      scenes: [...root.querySelectorAll<HTMLImageElement>('.backdrops img')],
      ink: inkRef.current!,
      play: playRef.current!,
      steps: [...root.querySelectorAll<HTMLButtonElement>('[data-step]')],
      index: indexRef.current!,
      meter: meterRef.current!,
      soft: hero.map((d) => d.soft),
      busy: () => previewOpen.current,
      onActive: (i) => startTransition(() => setLook(hero[i]!.key)),
      onOpen: (i) => setPreview(hero[i]!),
      onPlaying: setPlaying,
      dir: dir === 'rtl' ? -1 : 1,
    });
    engine.current = e;
    return () => e.cleanup();
  }, [hero, dir]);
  const lookDesign = byKey.get(look);

  // The header and footer take the colour of the design in the middle of the opening, like the page (audit 2026-12-23).
  useEffect(() => {
    const deep = rootRef.current && getComputedStyle(rootRef.current).getPropertyValue('--deep').trim();
    if (deep) document.documentElement.style.setProperty('--album-deep', deep);
  }, [look]);
  useEffect(() => () => void document.documentElement.style.removeProperty('--album-deep'), []);

  // The album opens on the design left in the middle of the opening, until the visitor turns its pages.
  const albumRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = albumRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => {
      if (en!.isIntersecting && !albumUsed.current && look) setLeaf(look);
    }, { rootMargin: '120px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [look]);

  // The writing desk's live invitation loads only when it comes near.
  const studioRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = studioRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => en!.isIntersecting && setStudioLive(true), { rootMargin: '300px 0px' });
    io.observe(el);
    // The phone shows the invitation at a phone's width (390px), scaled to fit.
    const phone = el.querySelector<HTMLElement>('.live-phone');
    const ro = new ResizeObserver(() => phone && phone.style.setProperty('--phone-scale', String(phone.clientWidth / 390)));
    if (phone) ro.observe(phone);
    return () => (io.disconnect(), ro.disconnect());
  }, []);

  const turnTo = (key: string, by: number) => {
    albumUsed.current = true;
    setTurn(by);
    setLeaf(key);
  };
  const leafBy = (by: number) => {
    if (results.length < 2 || !current) return;
    const i = results.indexOf(current);
    turnTo(results[(i + by + results.length) % results.length]!.key, Math.sign(by));
  };
  const chooseFilter = (f: string, scroll = false) => {
    albumUsed.current = true;
    setFilter(f);
    if (scroll) document.getElementById('collections')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);

  // The header's heart (and `/#favourites` from other pages) opens the favourites in the collection.
  useEffect(() => {
    const show = () => {
      albumUsed.current = true;
      setFilter('favourites');
      document.getElementById('collections')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    window.addEventListener(SHOW_FAVOURITES, show);
    if (location.hash === '#favourites') requestAnimationFrame(show);
    return () => window.removeEventListener(SHOW_FAVOURITES, show);
  }, []);

  // The pictures and textures further down come after the opening itself: 2.5 s after everything of it is in, or at the visitor's
  // first move.
  const [opened, setOpened] = useState(false);
  const later = (src: string) => (opened ? src : undefined);
  useEffect(() => {
    const events = ['scroll', 'pointerdown', 'wheel', 'keydown', 'focusin'] as const;
    let hold = () => {};
    const show = () => {
      hold();
      setOpened(true);
      for (const e of events) window.removeEventListener(e, show);
    };
    if (window.scrollY > 0 || location.hash) show();
    else {
      for (const e of events) window.addEventListener(e, show, { passive: true });
      hold = whenSettled(show);
    }
    return () => {
      hold();
      for (const e of events) window.removeEventListener(e, show);
    };
  }, []);

  // The designer's motion: silk ribbons ripple, the seal presses, emblems unveil, the bell rings (once each).
  useEffect(() => (rootRef.current ? startMotion(rootRef.current) : undefined), []);

  // ------------------------------------------------------------------ the preview dialog
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (preview && !d.open) d.showModal();
    if (!preview && d.open) d.close();
    document.body.style.overflow = preview ? 'hidden' : '';
  }, [preview]);

  const count = (n: number) => t('count', { count: n });
  const heartButton = (d: AlbumDesign, className = 'favorite') => (
    <button
      type="button"
      className={className}
      aria-pressed={favourites.has(d.key)}
      aria-label={favourites.has(d.key) ? t('unsave', { name: d.name }) : t('save', { name: d.name })}
      onClick={() => toggleFavourite(d.key)}
    >
      <Heart />
    </button>
  );
  const price = (d: AlbumDesign): ReactNode =>
    d.minPriceIqd ? (
      <>
        {t('from')} <Price iqd={d.minPriceIqd} />
      </>
    ) : null;
  const studioDesign = byKey.get(studio) ?? designs[0];
  const newYear = season === 'new-year';
  const title = <h1 id="hero-heading">{t('heroTitle')}</h1>;
  const heading = newYear ? (
    <>
      <div className="ny-sky" aria-hidden="true">
        <div className="ny-dust" />
        <Fireworks className="ny-horizon" />
        <div className="ny-fringe">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="ny-intro">
        <div className="ny-year">
          <span className="sr-only">{t('newYear')} </span>
          <bdi dir="ltr">2027</bdi>
        </div>
        {title}
      </div>
    </>
  ) : (
    title
  );

  return (
    <div
      ref={rootRef}
      className="bh-album"
      data-opening={opened ? undefined : ''}
      dir={dir}
      data-locale={lang}
      data-season={season ?? 'classic'}
      data-look={lookDesign?.scene}
      data-site-look={lookColours ? '' : undefined}
    >
      {hero.length ? (
        <section className="hero" ref={heroRef} aria-labelledby="hero-heading" aria-roledescription={t('showcase')}>
          <div className="hero-landscape" aria-hidden="true">
            <div className="backdrops">
              {hero.map((d, i) => (
                <picture key={d.key}>
                  {/* The others come when their design is near (showcase.ts), after the page itself. */}
                  {d.sceneUrl ? null : <source media="(max-width: 700px) and (max-aspect-ratio: 3/5)" {...{ [i === 0 ? 'srcSet' : 'data-srcset']: `/album/scene-${d.scene}-phone.webp` }} />}
                  <img
                    {...{ [i === 0 ? 'src' : 'data-src']: d.sceneUrl ?? `/album/scene-${d.scene}.webp` }}
                    alt=""
                    decoding="async"
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    style={{ opacity: i === 0 ? 1 : 0, ['--focal' as string]: d.sceneUrl ? '50%' : `${d.focal}%` }}
                  />
                </picture>
              ))}
            </div>
            {lookPicture ? (
              <picture data-look-hero className="look-hero">
                {lookPicture.computer ? <source media="(min-width: 1024px)" srcSet={lookPicture.computer} /> : null}
                <img src={lookPicture.phone ?? lookPicture.computer} alt="" />
              </picture>
            ) : null}
            <div className="scene-ink" ref={inkRef} />
          </div>
          {heading}
          <div className="showcase" id="showcase" ref={stageRef} role="group" aria-label={t('showcase')}>
            {hero.map((d, i) => (
              <button
                key={d.key}
                type="button"
                className="showcase-card"
                style={{ ['--shade' as string]: d.shade }}
                aria-label={d.name}
                tabIndex={i === 0 ? 0 : -1}
                // Every design is here (owner, 2026-12-28): those far from the middle wait hidden (their covers not
                // downloaded) until the strip brings them near (showcase.ts).
                hidden={Math.min(i, hero.length - i) > 2 || undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- moved by hand */}
                <img alt="" draggable={false} src={d.coverUrl} style={{ objectPosition: d.focus }} fetchPriority={i === 0 ? 'high' : 'auto'} loading={Math.min(i, hero.length - i) > 2 ? 'lazy' : undefined} />
                <span className="caption" aria-hidden="true">
                  <span className="cover-rule">
                    <Mark />
                  </span>
                  {d.rank ? (
                    <span className="rank" data-rank={d.rank}>
                      {d.rank === 1 ? th('bestSeller') : th('topPick')}
                    </span>
                  ) : null}
                  <span className="occasion">{d.occasionName}</span>
                  <strong>{d.name}</strong>
                </span>
              </button>
            ))}
          </div>
          <div className="hero-toolbar">
            <a className="explore" href="#occasions">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 10V6.5a3.5 3.5 0 0 1 7 0V10ZM14 10V6.5a3.5 3.5 0 0 1 7 0V10ZM3 14h7v7H3zM14 14h7v7h-7z" />
              </svg>
              {t('explore')}
            </a>
            <div className="controls">
              <button type="button" className="glass-circle" data-step="-1" aria-controls="showcase" aria-label={t('previous')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button type="button" className="preview-current" aria-haspopup="dialog" onClick={() => engine.current?.openCurrent()}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="3" />
                  <path d="m3.3 6.5 7.3 5.7q1.4 1 2.8 0l7.3-5.7" />
                </svg>
                {t('preview')}
              </button>
              <button type="button" className="glass-circle" data-step="1" aria-controls="showcase" aria-label={t('next')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
            </div>
            <div className="slide-count" dir="ltr">
              <button ref={playRef} className={`playback${playing ? '' : ' paused'}`} type="button" aria-label={playing ? t('pause') : t('play')} aria-controls="showcase">
                <svg viewBox="0 0 24 24" className="pause-icon" aria-hidden="true">
                  <path d="M8.5 5v14M15.5 5v14" />
                </svg>
                <svg viewBox="0 0 24 24" className="play-icon" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
              <span ref={indexRef}>01</span>
              <span className="meter">
                <span ref={meterRef} />
              </span>
              <span>{String(hero.length).padStart(2, '0')}</span>
            </div>
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {!playing && lookDesign ? `${lookDesign.name}، ${lookDesign.occasionName}` : ''}
          </span>
        </section>
      ) : (
        // No design on sale yet: the opening keeps its words and a way into the collection.
        <section className="hero hero-empty" aria-labelledby="hero-heading">
          <div className="hero-landscape" aria-hidden="true">
            <div className="backdrops">
              {/* eslint-disable-next-line @next/next/no-img-element -- the designer's scene */}
              <img src="/album/scene-ivory.webp" alt="" style={{ opacity: 1 }} />
            </div>
            <div className="scene-ink" />
          </div>
          {heading}
          <div className="hero-toolbar">
            <a className="explore" href="#collections">
              {t('browse')}
            </a>
          </div>
        </section>
      )}

      <section className="occasions-section" id="occasions" aria-labelledby="occasions-heading">
        {newYear ? <div className="ny-foil" aria-hidden="true" /> : null}
        <div className="ribbon-pass" aria-hidden="true">
          <div className="silk">
            {/* eslint-disable-next-line @next/next/no-img-element -- the silk ribbon (rippled by motion.ts) */}
            <img src="/album/trail.webp" width={1254} height={218} alt="" />
          </div>
        </div>
        <div className="page-width">
          <h2 id="occasions-heading">
            {t('occasionsTitle')} <em>{t('occasionsTitleEm')}</em>
          </h2>
          <div className="occasion-list" role="group" aria-label={t('occasionsTitle')}>
            {occasions.map((o) => (
              <button
                key={o.key}
                className={`occasion-button${lookDesign?.occasion === o.key ? ' featured' : ''}`}
                data-occasion={o.key}
                type="button"
                aria-pressed={filter === o.key}
                aria-controls="collections"
                onClick={() => chooseFilter(o.key, true)}
              >
                <span className="stamp-paper">
                  {o.emblem ? (
                    <span className="stamp-window">
                      <span className="emblem" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the designer's engraved emblem */}
                        <img src={later(o.emblem)} srcSet={later(`${o.emblem.replace('.webp', '-300.webp')} 300w, ${o.emblem} 418w`)} sizes="(max-width: 800px) 100px, 12vw" width={418} height={418} alt="" decoding="async" loading="lazy" />
                        <i className="lights" />
                      </span>
                    </span>
                  ) : (
                    <span className={`stamp-window${o.art ? ' art' : ''}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- small decorative stamp */}
                      <img src={later(o.photo)} alt="" loading="lazy" />
                    </span>
                  )}
                  <span className="occasion-name">{o.name}</span>
                  <span className="occasion-count">{count(o.count)}</span>
                </span>
              </button>
            ))}
          </div>
          <a className="browse-all" href="#collections" onClick={() => chooseFilter('all')}>
            <Icon name="gallery" />
            {t('allDesigns')}
          </a>
        </div>
      </section>

      <div className="wax-joint" aria-hidden="true">
        <div className="seal-rule">
          <div className={`impression${newYear ? ' ny-watch' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the wax seal */}
            <img src={later('/album/seal.webp')} alt="" loading="lazy" />
          </div>
        </div>
      </div>
      <section className="collections" id="collections" aria-labelledby="collection-heading">
        <div className="page-width">
          <div className="section-top">
            <h2 id="collection-heading">
              {t('collectionTitle')} <em>{t('collectionTitleEm')}</em>
            </h2>
            <div className="view-switch" role="group" aria-label={t('viewsLabel')}>
              {(
                [
                  ['album', 'book', t('viewAlbum')],
                  ['cards', 'arch', t('viewCards')],
                  ['covers', 'photo', t('viewCovers')],
                ] as const
              ).map(([v, icon, label]) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => ((albumUsed.current = true), setView(v))}>
                  <Icon name={icon} />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="collection-toolbar">
            <div className="filter-list" role="group" aria-label={t('filtersLabel')}>
              {[{ key: 'all', name: t('all') }, ...occasions].map((o) => (
                <button key={o.key} className={`filter${filter === o.key ? ' active' : ''}`} aria-pressed={filter === o.key} onClick={() => chooseFilter(o.key)}>
                  {o.name}
                </button>
              ))}
              <button className={`filter favorites-filter${filter === 'favourites' ? ' active' : ''}`} aria-pressed={filter === 'favourites'} onClick={() => chooseFilter('favourites')}>
                <Icon name="love" />
                {t('favourites')}
              </button>
            </div>
            <span className="result-count" aria-live="polite">
              {count(results.length)}
            </span>
          </div>

          {current && view === 'album' ? (
            <div className="album" id="album" ref={albumRef} role="group" aria-label={t('viewAlbum')}>
              <div className="binding">
                <div
                  key={current.key}
                  className={`spread${turn ? ' turning' : ''}`}
                  style={{ ['--turn' as string]: turn }}
                  aria-live="polite"
                  aria-atomic="true"
                  onPointerDown={(e) => {
                    if (e.isPrimary && e.button === 0) swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
                  }}
                  onPointerUp={(e) => {
                    const g = swipe.current;
                    swipe.current = null;
                    if (!g || g.id !== e.pointerId) return;
                    const dx = e.clientX - g.x, dy = e.clientY - g.y;
                    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) leafBy(dir === 'rtl' ? Math.sign(dx) : -Math.sign(dx));
                  }}
                >
                  <div className="page-art shape-arch" style={{ ['--desk' as string]: `url(${deskOf(current)})` }}>
                    <button type="button" className="art-preview" aria-haspopup="dialog" aria-label={`${t('preview')}: ${current.name}`} onClick={() => setPreview(current)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- the designer's desk photograph */}
                      <img className="flatlay" src={later(deskOf(current))} alt="" loading="lazy" />
                      <span className="mini-invitation real-cover" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the design's own cover */}
                        <img src={current.coverUrl} alt="" style={{ objectPosition: current.focus }} />
                      </span>
                    </button>
                  </div>
                  <div className="page-copy">
                    <div className="page-rosette" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element -- ornament */}
                      <img src="/album/peony-gold.webp" alt="" loading="lazy" />
                    </div>
                    <p className="edition-type">{current.occasionName}</p>
                    <h3>{current.name}</h3>
                    {current.description ? <p className="letter">{current.description}</p> : null}
                    {current.minPriceIqd ? <p className="album-price book-price">{price(current)}</p> : null}
                    <div className="book-actions">
                      <button type="button" className="button dark" aria-haspopup="dialog" onClick={() => setPreview(current)}>
                        {t('preview')}
                      </button>
                      <Link href={`/themes/${current.key}/order`} className="edit-design">
                        <Icon name="pen" /> <span>{t('start')}</span>
                      </Link>
                      {heartButton(current)}
                    </div>
                  </div>
                </div>
              </div>
              {results.length > 1 ? (
                <div className="book-controls">
                  <button className="leaf" type="button" onClick={() => leafBy(-1)} aria-label={t('prevPage')}>
                    {t('prevPage')}
                  </button>
                  <div className="contact-sheet" role="group" aria-label={t('pagesLabel')}>
                    {results.map((d) => (
                      <button key={d.key} type="button" aria-pressed={d.key === current.key} aria-label={d.name} onClick={() => d.key !== current.key && turnTo(d.key, results.indexOf(d) > results.indexOf(current) ? 1 : -1)}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail */}
                        <img alt="" src={later(d.coverUrl)} draggable={false} loading="lazy" style={{ objectPosition: d.focus }} />
                      </button>
                    ))}
                  </div>
                  <button className="leaf" type="button" onClick={() => leafBy(1)} aria-label={t('nextPage')}>
                    {t('nextPage')}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {results.length && view !== 'album' ? (
            <div className={`design-grid${results.length < 3 ? ' compact-set' : ''}`} data-view={view}>
              {results.map((d) => (
                <article key={d.key} className="design-item shape-arch">
                  <div className="design-art">
                    {heartButton(d)}
                    <button type="button" className="art-preview" aria-haspopup="dialog" aria-label={`${t('preview')}: ${d.name}`} onClick={() => setPreview(d)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- the designer's desk photograph */}
                      <img className="flatlay" src={deskOf(d)} loading="lazy" alt="" />
                      <span className="portrait-print" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the design's own cover */}
                        <img src={d.coverUrl} loading="lazy" alt="" style={{ objectPosition: d.focus }} />
                      </span>
                      <span className="mini-invitation real-cover" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the design's own cover */}
                        <img src={d.coverUrl} loading="lazy" alt="" style={{ objectPosition: d.focus }} />
                      </span>
                      <span className="preview-hint">
                        <Icon name="expand" /> {t('preview')}
                      </span>
                    </button>
                  </div>
                  <div className="design-meta">
                    <div>
                      <h3>{d.name}</h3>
                      <p>
                        {d.occasionName}
                        {d.minPriceIqd ? <> · {price(d)}</> : null}
                      </p>
                    </div>
                    <Link href={`/themes/${d.key}/order`} className="edit-design">
                      <Icon name="pen" /> <span>{t('start')}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!results.length ? (
            <div className="empty-state">
              <Icon name="love" />
              <h3>{t('emptyTitle')}</h3>
              <p>{t('emptyText')}</p>
              <button className="button dark" onClick={() => chooseFilter('all')}>
                {t('emptyAction')}
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <div className="paper-joint" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- dried flowers over the fold */}
        <img className="dry-flowers" src={later('/album/spray.webp')} width={260} height={384} alt="" loading="lazy" />
      </div>
      {studioDesign ? (
        <section id="atelier" className="atelier" aria-labelledby="atelier-heading">
          <div className="page-width">
            <div className="section-top">
              <h2 id="atelier-heading">
                {t('atelierTitle')} <em>{t('atelierTitleEm')}</em>
              </h2>
              <a className="browse-all" href="#collections">
                <Icon name="gallery" />
                {t('browse')}
              </a>
            </div>
            <div className="studio">
              <div className="atelier-stage" id="studio-stage" ref={studioRef}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the designer's desk photograph */}
                <img key={deskOf(studioDesign)} className="stage-image" src={later(deskOf(studioDesign))} loading="lazy" alt="" />
                <div className="live-phone">
                  {studioLive ? <iframe key={studioDesign.key} src={`/t/${lang}/${studioDesign.key}`} title={`${t('livePreview')}: ${studioDesign.name}`} loading="lazy" /> : null}
                </div>
                <div className="stage-tools">
                  <span className="preview-tag">{studioDesign.name}</span>
                  <button type="button" className="zoom-live" aria-label={`${t('preview')}: ${studioDesign.name}`} onClick={() => setPreview(studioDesign)}>
                    <Icon name="expand" />
                  </button>
                </div>
              </div>
              <div className="atelier-copy">
                <p className="studio-note">{t('studioNote')}</p>
                <div className="customize-form">
                  <fieldset className="theme-field">
                    <legend>{t('chooseDesign')}</legend>
                    <div className="style-rail" role="group" aria-label={t('chooseDesign')}>
                      {designs.map((d) => (
                        <button key={d.key} type="button" className="theme-thumb" title={d.name} aria-label={d.name} aria-pressed={d.key === studioDesign.key} onClick={() => setStudio(d.key)}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail */}
                          <img loading="lazy" src={d.coverUrl} alt="" style={{ objectPosition: d.focus }} />
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="studio-choice">
                    <p className="edition-type">{studioDesign.occasionName}</p>
                    <h3>{studioDesign.name}</h3>
                    {studioDesign.minPriceIqd ? <p className="album-price">{price(studioDesign)}</p> : null}
                  </div>
                  <div className="form-actions">
                    <Link className="button dark" href={`/themes/${studioDesign.key}/order`}>
                      <Icon name="envelope" />
                      {t('start')}
                    </Link>
                    <Link className="save-design" href={`/themes/${studioDesign.key}`}>
                      <Icon name="arch" />
                      <span className="save-label">{t('designPage')}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {addons && (addons.card || addons.qr) ? (
        <section id="add-ons" className="extras" aria-labelledby="add-ons-title" data-home-addons>
          <div className="page-width">
            <h2 id="add-ons-title">{th('addons.title')}</h2>
            <p>{th('addons.subtitle')}</p>
            <div className="products">
              {addons.card ? (
                <Link href="/add-ons/card" data-addon-tile="card">
                  <span className="arch-print">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the designer's print */}
                    <img src="/album/print-card.webp" alt="" loading="lazy" />
                  </span>
                  <span className="product-copy">
                    <strong>{th('addons.cardTitle')}</strong>
                    <span>
                      {th('addons.cardBody')} · {th('addons.from')} <Price iqd={addons.card.priceIqd} />
                    </span>
                    <span className="order-link">{t('chooseCard')}</span>
                  </span>
                </Link>
              ) : null}
              {addons.qr ? (
                <Link href="/add-ons/photo-qr" data-addon-tile="qr">
                  <span className="arch-print">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the designer's print */}
                    <img src="/album/photo-qr.webp" alt="" loading="lazy" />
                  </span>
                  <span className="product-copy">
                    <strong>{th('addons.qrTitle')}</strong>
                    <span>
                      {th('addons.qrBody')} · <Price iqd={addons.qr.priceIqd} />
                    </span>
                    <span className="order-link">{t('getQr')}</span>
                  </span>
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
      <div className="stationery-rule" aria-hidden="true">
        <div className="silk">
          {/* eslint-disable-next-line @next/next/no-img-element -- the silk bow (rippled by motion.ts) */}
          <img src="/album/bow.webp" width={920} height={275} alt="" loading="lazy" />
        </div>
      </div>

      <section className="faq page-width" id="questions" aria-labelledby="faq-heading">
        <div className="paper-story" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- the designer's photograph */}
          <img src="/album/concierge.webp" alt="" loading="lazy" />
          <div className="postmark">
            <svg viewBox="0 0 220 130" fill="none" stroke="currentColor">
              <circle cx="65" cy="65" r="61" strokeWidth="2" />
              <circle cx="65" cy="65" r="57" />
              <circle cx="65" cy="65" r="42" />
              <path id="post-circle" stroke="none" d="M65 15 a50 50 0 1 1-0.1 0" />
              <text fill="currentColor" stroke="none" fontFamily="Georgia,serif" fontSize="12" letterSpacing="3.3">
                <textPath href="#post-circle">BAHJA · BAHJA · BAHJA · BAHJA · </textPath>
              </text>
              <path id="wavy" d="M113 46q26 -13 52 0t52 0" strokeWidth="2" />
              <use href="#wavy" y="12" />
              <use href="#wavy" y="24" />
              <use href="#wavy" y="36" />
              <use href="#wavy" y="48" />
            </svg>
            <span lang="ar">بهجة</span>
          </div>
        </div>
        <div className="faq-content">
          <h2 id="faq-heading">
            {t('faqTitle')} <em>{t('faqTitleEm')}</em>
          </h2>
          <div className="faq-items">
            {faq.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>
                  {f.q}
                  <span />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="site-footer album-closing">
        <div className="page-width">
          <div className="closing">
            {newYear ? <Fireworks className="ny-finale" /> : null}
            <div className="farewell">
              {/* The Arabic mark in every language (the designer's), the greeting in the page's language. */}
              <a href="#main" lang="ar" aria-label={t('brand')}>
                بهجة
              </a>
              <p>{newYear ? t('newYear') : t('heroTitle')}</p>
            </div>
            <div className="lake" aria-hidden="true" />
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="invitation-dialog"
        aria-labelledby="dialog-title"
        onClose={() => setPreview(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPreview(null);
        }}
      >
        {preview ? (
          <>
            <div className="dialog-bar">
              <div>
                <p className="eyebrow">{t('dialogEyebrow')}</p>
                <h2 id="dialog-title">{preview.name}</h2>
              </div>
              {heartButton(preview, 'favorite icon-button dialog-favorite')}
              <button className="close-dialog icon-button" aria-label={t('close')} onClick={() => setPreview(null)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="modal-invitation-wrap real-preview">
              <iframe key={preview.key} src={`/t/${lang}/${preview.key}`} title={preview.name} />
            </div>
            <div className="dialog-actions">
              <Link className="button dark use-design" href={`/themes/${preview.key}/order`}>
                {t('start')}
              </Link>
              <Link className="text-link" href={`/themes/${preview.key}`}>
                {t('designPage')}
              </Link>
            </div>
          </>
        ) : null}
      </dialog>
      <div className={`toast${toast ? ' visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
