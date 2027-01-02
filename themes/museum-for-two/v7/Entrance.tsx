'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { Copy } from './copy';
import type { Museum } from './engine/data';
import s from './entrance.module.css';

/** Where «No» flies to each time, as shares of the picture of the doors (the designer's). */
const SPOTS = [[0.83, 0.57], [0.17, 0.36], [0.75, 0.77], [0.5, 0.105], [0.15, 0.66], [0.16, 0.26], [0.31, 0.87], [0.86, 0.49], [0.5, 0.11], [0.14, 0.49], [0.73, 0.89], [0.22, 0.73]] as const;
const FLIGHTS = [680, 720, 780, 710, 845];
const { PI, sin, abs, min, max } = Math;
const clip = (n: number, lo: number, hi: number) => max(lo, min(hi, n));

/** Arabic letters are never slanted. */
const upright = (text: string) => (/[\u0600-\u06ff]/.test(text) ? s.upright : '');

type Props = {
  museum: Museum;
  copy: Copy;
  number: (n: number) => string;
  calm: boolean;
  /** The picture of the doors, where «No» flies about. */
  lobby: React.RefObject<HTMLElement | null>;
  /** They have been here before: the words for going on from the room they left. */
  resume: string | null;
  /** The `n`th «No», or the «Yes»: whoever asks answers with a pose. */
  onAnswer: (answer: number | 'yes') => void;
  /** The tap itself (full screen, only from a tap). */
  onTap: () => void;
  /** The ticket is torn: into the museum. */
  onEnter: (resume: boolean) => void;
};

/** The ticket (owner, 2026-12-26, their own design): a «No» that runs away, a «Yes» that tears the ticket. */
export function Entrance({ museum, copy, number, calm, lobby, resume, onAnswer, onTap, onEnter }: Props) {
  const { dir } = museum;
  const [taps, setTaps] = useState(0);
  const [later, setLater] = useState(false);
  const [closed, setClosed] = useState(false);
  const no = useRef<HTMLButtonElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLDivElement>(null);
  const flight = useRef<{ from: DOMRect; at: number } | null>(null);
  const flying = useRef<Animation | null>(null);

  const land = useEffectEvent(() => {
    const [button, z] = [no.current, zone.current?.getBoundingClientRect()];
    if (!button || !z) return;
    const w = button.offsetWidth;
    const l = lobby.current?.getBoundingClientRect();
    let [x, y] = [dir === 'rtl' ? z.width * 0.38 - w : z.width * 0.62, 11];
    if (taps && !calm && l) {
      const [u, v] = SPOTS[(taps - 1) % SPOTS.length]!;
      const wide = document.documentElement.clientWidth;
      // Over a small picture, never on their face.
      x = clip(l.left + l.width * (u === 0.5 && l.height < 460 ? 0.18 : u) - w / 2, 8, wide - w - 8) - z.left;
      y = max(44, l.top + v * l.height - 22) - z.top;
    }
    button.style.left = `${clip(x, -z.left, 9999)}px`;
    button.style.top = `${y}px`;
  });

  useLayoutEffect(() => {
    land();
    const was = flight.current;
    flight.current = null;
    const button = no.current;
    if (!was || calm || !button) return;
    const a = was.from;
    const b = button.getBoundingClientRect();
    const [dx, dy] = [a.left - b.left + (a.width - b.width) / 2, a.top - b.top];
    const sign = dx > 0 ? 1 : -1;
    const mode = taps % 5;
    const [wide, tall] = [window.innerWidth, window.innerHeight];
    const arc = min(102, wide * 0.2);
    const path = Array.from({ length: 43 }, (_, i) => {
      const q = i / 42;
      const t = clip((q - 0.09) / 0.78, 0, 1);
      const u = t * t * (3 - 2 * t);
      const sw = sin(PI * u);
      let [x, y, turn, size] = [dx * (1 - u), dy * (1 - u), sign * ((mode === 3 ? 360 : 0) * u + sw * 18), 1];
      if (mode === 0) [x, y] = [x + arc * sw * sin(u * 10), y - arc * sw * 0.6];
      if (mode === 1) [x, y] = [x - sign * arc * sw, y - arc * abs(sin(2 * PI * u)) * (1 - u)];
      if (mode === 2) [x, y, size] = [x + sign * arc * sw, y + arc * sin(u * 6) * sw, 1 - 0.38 * sw];
      if (mode === 3) y -= arc * sw;
      if (mode === 4) [x, y, turn] = [x + arc * sin(u * 14) * sw * 0.42, y - arc * sw, turn + 35 * sin(u * 16) * sw];
      const squash = q < 0.1 ? sin(q * 31.416) : q > 0.87 ? sin((q - 0.87) * 24.166) : 0;
      x = clip(x, 5 - b.left, wide - b.right - 5);
      y = clip(y + squash * 5, 5 - b.top, tall - b.bottom - 5);
      return { transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size * (1 + 0.12 * squash) * (1 + (a.width / b.width - 1) * (1 - u))}, ${size * (1 - 0.26 * squash)})` };
    });
    flying.current = button.animate(path, { duration: FLIGHTS[mode] });
    ticket.current?.animate([{ transform: 'none' }, { transform: `rotate(${-sign * 0.75}deg) translateY(-2px)` }, { transform: 'none' }], { duration: 525, easing: 'ease-in-out' });
  }, [taps, calm]);
  useEffect(() => {
    const o = new ResizeObserver(() => land());
    if (zone.current) o.observe(zone.current);
    if (lobby.current) o.observe(lobby.current);
    return () => o.disconnect();
  }, [lobby, later]);

  const refuse = () => {
    const t = performance.now();
    if (closed || (flight.current && t - flight.current.at < 95)) return;
    const from = no.current!.getBoundingClientRect();
    flying.current?.cancel();
    flight.current = { from, at: t };
    setTaps(taps + 1);
    onAnswer(taps + 1);
  };
  const accept = async (on: boolean) => {
    if (closed) return;
    setClosed(true);
    onTap();
    onAnswer('yes');
    if (!calm) {
      try {
        seal.current!.style.opacity = '1';
        await seal.current!.animate([{ opacity: 0, transform: 'rotate(-19deg) scale(2.4)' }, { opacity: 1, transform: 'rotate(-13deg) scale(.92)', offset: 0.75 }, { transform: 'rotate(-13deg) scale(1)' }], { duration: 300, easing: 'ease-in' }).finished;
        ticket.current!.animate([{ transform: 'translateY(2px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], 170);
        const side = museum.dir === 'rtl' ? -1 : 1;
        await stub.current!.animate(
          [
            { transform: 'none' },
            { transform: `translate(${3 * side}%, 6%) rotate(${4 * side}deg)`, offset: 0.34 },
            { transform: `translate(${11 * side}%, 23%) rotate(${9 * side}deg)`, offset: 0.56 },
            { opacity: 0, transform: `translate(${28 * side}%, 130%) rotate(${18 * side}deg)` },
          ],
          { duration: 660, fill: 'forwards', easing: 'ease-in-out' },
        ).finished;
      } catch {
        // Left meanwhile.
      }
    }
    onEnter(on);
  };

  const names = [museum.you, museum.guest].filter(Boolean).join('  &  ');
  const asked = later ? copy.laterText : resume ? copy.welcomeBack : museum.line;
  // Only a decoration: it opens nothing.
  const serial = String([...names, ...museum.date].reduce((a, c) => (31 * a + c.codePointAt(0)!) % 1_000_000, 173)).padStart(6, '0');
  const digits = (t: string) => [...t].map((d) => number(Number(d))).join('');
  return (
    <div className={`${s.column} ${museum.friends ? s.pals : ''}`} data-museum-ticket={closed ? 'torn' : 'open'}>
      <div className={s.piece}>
        <div ref={ticket} className={s.ticket}>
          <section className={`${s.main} ${s.paper}`}>
            <p className={s.mast}>
              <bdi>BAHJAAA</bdi> <span aria-hidden="true">✦</span> <span>{copy.admission}</span>
            </p>
            <h1 className={s.title} style={{ fontSize: `${min(8, 134 / copy.name.length)}cqw` }}>
              {copy.name}
            </h1>
            <p className={`${s.pair} ${upright(names)}`} dir="auto" style={{ fontSize: `${min(6, 108 / max(1, names.length))}cqw` }}>
              {names}
            </p>
            <p className={s.row}>
              <span>{copy.occasion}</span>
              <span>{museum.date || copy.openDate}</span>
            </p>
            <div ref={seal} className={s.seal} aria-hidden="true">
              ✓<span>{copy.admitted}</span>
            </div>
          </section>
          <section ref={stub} className={`${s.stub} ${s.paper}`} aria-hidden="true">
            {museum.friends ? (
              <span className={s.bars} />
            ) : (
              <span className={s.two}>
                {copy.admit[0]}
                <b>{copy.admit[1]}</b>
              </span>
            )}
            <span className={s.serial} dir="ltr">
              {museum.friends ? 'F •' : '№'} {digits(serial.slice(0, 3))} {digits(serial.slice(3))}
            </span>
          </section>
        </div>
      </div>
      <p className={`${s.ask} ${upright(asked)}`} dir="auto" role="status">
        {asked}
      </p>
      <div ref={zone} className={s.zone} hidden={later}>
        <button type="button" className={`${s.yes} ${resume ? s.on : ''}`} disabled={closed} onClick={() => void accept(Boolean(resume))}>
          {resume ?? copy.yes}
          <svg viewBox="0 0 18 12" width="16" height="11" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M1 6h15M11 1l5 5-5 5" />
          </svg>
        </button>
        <button ref={no} type="button" className={s.no} hidden={closed || Boolean(resume)} aria-live="polite" onClick={refuse}>
          {taps ? copy.pleas[(taps - 1) % copy.pleas.length] : copy.no}
        </button>
      </div>
      <div className={s.links}>
        {resume ? (
          <button type="button" disabled={closed} onClick={() => void accept(false)}>
            {copy.fromStart}
          </button>
        ) : null}
        <button type="button" disabled={closed} onClick={() => setLater(!later)}>
          {later ? copy.openTicket : copy.later}
        </button>
      </div>
    </div>
  );
}
