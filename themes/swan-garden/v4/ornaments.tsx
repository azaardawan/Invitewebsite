import type { CSSProperties, ReactNode } from 'react';
import { seeded } from './motion';
import o from './ornaments.module.css';

/**
 * v4 (owner, 2026-12-09): the design's own world, drawn for the online invitation — white swans with pink bows on a
 * still pond, pink blossoms with yellow hearts, white bell-flowers on sage stems, rose-gold lines. Every piece is
 * drawn here (no cut-outs of the artwork) and moves in ornaments.module.css.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const PINK = '#f7c3d2';
const PINK_EDGE = '#e28aa8';
const YELLOW = '#e9b64a';
const LEAF = '#9aa576';

/** A five-petal blossom in the design's pink with a yellow heart. */
export function Blossom({ size = 26, yellow = false, className }: { size?: number; yellow?: boolean; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-14 -14 28 28" aria-hidden="true">
      <g className={o.petals}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy="-6.4" rx="4.6" ry="6.8" transform={`rotate(${a})`} fill={yellow ? '#fbe3a0' : PINK} stroke={yellow ? YELLOW : PINK_EDGE} strokeWidth="0.7" />
        ))}
      </g>
      <circle r="2.8" fill={yellow ? '#f0a3bb' : YELLOW} />
    </svg>
  );
}

/** A single pink petal, curled. */
export function Petal({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d="M0 -8 C6 -6, 8 2, 2 8 C-2 6, -6 0, 0 -8 Z" fill={PINK} stroke={PINK_EDGE} strokeWidth="0.6" />
      <path d="M0 -6 C2 -2, 2 2, 1 6" fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.7" />
    </svg>
  );
}

/** A white swan facing left (a pink bow at its neck when `bow`); drawn in a 100 × 80 box. */
export function Swan({ className, bow = true, small = false, at }: { className?: string; bow?: boolean; small?: boolean; at?: [number, number, number] }) {
  const edge = small ? '#d9c3c9' : '#e7b9c6';
  // `at`: [x, y, width] when the swan sits inside another drawing.
  const place = at ? { x: at[0], y: at[1], width: at[2], height: at[2] * 0.8 } : {};
  return (
    <svg className={className} viewBox="0 0 100 80" aria-hidden="true" {...place}>
      <path d="M30 60 C30 48, 44 42, 60 44 C72 45, 82 42, 94 30 C97 46, 90 64, 68 70 C50 75, 30 73, 30 60 Z" fill="#fff" stroke={edge} strokeWidth="1.2" />
      <path d="M38 55 C28 43, 26 30, 33 20 C39 12, 36 5, 29 5 C23 5, 20 9, 20 12" fill="none" stroke={edge} strokeWidth="10" strokeLinecap="round" />
      <path d="M38 55 C28 43, 26 30, 33 20 C39 12, 36 5, 29 5 C23 5, 20 9, 20 12" fill="none" stroke="#fff" strokeWidth="7.6" strokeLinecap="round" />
      <circle cx="26" cy="9" r="5.6" fill="#fff" />
      <path d="M21 7 L10 11.5 L21 13 Z" fill="#ec9a62" />
      <path d="M21 7 L18 8 L18 12.6 L21 13 Z" fill="#3c3236" />
      <circle cx="26" cy="7.6" r="1.2" fill="#3c3236" />
      <path className={o.swanWing} d="M46 56 C52 44, 68 42, 84 46 C78 58, 62 64, 46 56 Z" fill="#fff" stroke={edge} strokeWidth="1" />
      <path d="M52 55 C60 50, 70 49, 78 49 M56 58 C64 55, 70 54, 76 53" fill="none" stroke={edge} strokeWidth="0.8" strokeLinecap="round" />
      {bow ? (
        <g transform="translate(35 44) rotate(-18)">
          <path d="M0 0 C-8 -7, -14 -2, -10 3 C-7 6, -3 3, 0 0 C3 3, 7 6, 10 3 C14 -2, 8 -7, 0 0 Z" fill="#f0a3bb" stroke={PINK_EDGE} strokeWidth="0.7" />
          <path d="M-1 1 L-5 12 M1 1 L4 12" stroke="#f0a3bb" strokeWidth="2.2" strokeLinecap="round" />
          <circle r="2" fill={PINK_EDGE} />
        </g>
      ) : null}
    </svg>
  );
}

/** A sprig of white bell-flowers on a sage stem. */
function Bells({ className }: { className?: string }) {
  const bells = [
    [14, 18],
    [24, 28],
    [32, 40],
    [38, 53],
  ];
  return (
    <g className={className}>
      <path d="M2 2 C14 8, 28 20, 36 44 C38 52, 38 58, 36 64" fill="none" stroke={LEAF} strokeWidth="1.4" />
      <path d="M8 6 C2 16, 4 30, 14 38 C16 26, 14 14, 8 6 Z" fill={LEAF} opacity="0.9" />
      {bells.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 -6 C2 -4, 2 -2, 0 0" fill="none" stroke={LEAF} strokeWidth="0.9" />
          <path d="M-4.6 6 C-5 0, -3 -1, 0 -1 C3 -1, 5 0, 4.6 6 L5.6 8 Q0 6.4 -5.6 8 Z" fill="#fff" stroke="#d7c9b8" strokeWidth="0.7" />
        </g>
      ))}
    </g>
  );
}

/** The opening: pink and yellow blossoms and petals thrown out from the name, and rings spreading on the water. */
export function OpeningBurst() {
  const pieces = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2 + seeded(i, 1) * 0.5;
    const d = 120 + seeded(i, 2) * 200;
    return {
      kind: (['petal', 'blossom', 'petal', 'yellow', 'petal', 'bubble'] as const)[i % 6],
      x: Math.round(Math.cos(a) * d),
      y: Math.round(Math.sin(a) * d * 0.9 - 30),
      spin: Math.round((seeded(i, 3) - 0.5) * 540),
      delay: Math.round(seeded(i, 4) * 260),
      size: 0.6 + seeded(i, 5) * 0.7,
    };
  });
  return (
    <>
      <div className={o.ripples} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className={o.burst} aria-hidden="true">
        {pieces.map((p, i) => (
          <span key={i} className={o.burstPiece} style={vars({ '--x': `${p.x}px`, '--y': `${p.y}px`, '--spin': `${p.spin}deg`, '--delay': `${p.delay}ms`, '--size': p.size })}>
            {p.kind === 'petal' ? <Petal size={20} /> : p.kind === 'bubble' ? <i className={o.bubble} /> : <Blossom size={24} yellow={p.kind === 'yellow'} />}
          </span>
        ))}
      </div>
    </>
  );
}

/** The open page: petals and little blossoms drifting down behind the sections, slowly, all the time. */
export function FallingPetals() {
  return (
    <div className={o.fall} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className={o.faller}
          style={vars({
            left: `${Math.round(4 + seeded(i, 7) * 90)}%`,
            '--dur': `${(14 + seeded(i, 8) * 10).toFixed(1)}s`,
            '--delay': `${(-seeded(i, 9) * 22).toFixed(1)}s`,
            '--sway': `${Math.round(20 + seeded(i, 10) * 40)}px`,
            '--size': (0.6 + seeded(i, 11) * 0.5).toFixed(2),
          })}
        >
          {i % 4 === 3 ? <Blossom size={22} yellow={i % 8 === 7} /> : <Petal size={18} />}
        </span>
      ))}
    </div>
  );
}

/** The pond: the swan and her cygnet glide to and fro among lily pads and lotus, rings spreading under them. */
export function Pond() {
  const pad = (x: number, y: number, r: number, flower: boolean) => (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 L${r} -${r * 0.12} A${r} ${r * 0.42} 0 1 1 ${r} ${r * 0.12} Z`} fill="#a9b685" stroke="#8f9a6a" strokeWidth="0.8" />
      {flower ? (
        <g className={o.petals} transform={`translate(0 -${r * 0.12})`}>
          {[-50, -25, 0, 25, 50].map((a) => (
            <path key={a} d="M0 0 C-4 -6, -3 -13, 0 -16 C3 -13, 4 -6, 0 0 Z" fill={a ? PINK : '#f0a3bb'} stroke={PINK_EDGE} strokeWidth="0.6" transform={`rotate(${a})`} />
          ))}
        </g>
      ) : null}
    </g>
  );
  return (
    <div className={`${o.pond} ${o.reveal}`} data-reveal="" aria-hidden="true">
      <svg viewBox="0 0 360 130">
        <defs>
          <linearGradient id="sg4-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efe8f0" />
            <stop offset="1" stopColor="#dfe6ec" />
          </linearGradient>
        </defs>
        <path d="M10 84 C40 70, 90 66, 180 66 C270 66, 320 70, 350 84 C330 112, 260 122, 180 122 C100 122, 30 112, 10 84 Z" fill="url(#sg4-water)" />
        <g className={o.waves} fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.9">
          <path d="M60 96 q10 -4 20 0 t20 0" />
          <path d="M230 104 q10 -4 20 0 t20 0" />
          <path d="M140 112 q10 -4 20 0 t20 0" />
        </g>
        {pad(40, 92, 18, true)}
        {pad(310, 96, 16, false)}
        {pad(290, 108, 12, true)}
        <g className={o.glide}>
          <ellipse className={o.ring} cx="172" cy="94" rx="54" ry="6" fill="none" stroke="#fff" strokeWidth="1.2" />
          <ellipse className={`${o.ring} ${o.ringLate}`} cx="172" cy="94" rx="54" ry="6" fill="none" stroke="#fff" strokeWidth="1.2" />
          <g className={o.floatSwan}>
            <Swan at={[104, -6, 132]} />
          </g>
          <g className={`${o.floatSwan} ${o.cygnet}`}>
            <Swan at={[222, 46, 62]} bow={false} small />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * The date of birth in an oval mirror: rose-gold double frame, a pink bow at the top with bell-flowers swinging from
 * it, a cluster of blossoms at the foot; the date (children) sits in the middle.
 */
export function Mirror({ children }: { children: ReactNode }) {
  return (
    <div className={`${o.mirror} ${o.reveal}`} data-reveal="">
      <svg className={o.mirrorArt} viewBox="0 0 300 340" aria-hidden="true">
        <defs>
          <radialGradient id="sg4-glass" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#fffdfb" />
            <stop offset="1" stopColor="#f6e9ec" />
          </radialGradient>
        </defs>
        <ellipse cx="150" cy="186" rx="116" ry="138" fill="url(#sg4-glass)" stroke="#d89ab0" strokeWidth="3" />
        <ellipse cx="150" cy="186" rx="106" ry="128" fill="none" stroke="#e9c7d3" strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" />
        <g className={o.shine}>
          <path d="M70 120 C80 90, 100 72, 124 64" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
        </g>
        <Bells className={o.bellsL} />
        <g transform="translate(300 0) scale(-1 1)">
          <Bells className={o.bellsR} />
        </g>
        {/* The bow at the top. */}
        <g transform="translate(150 50)">
          <path d="M0 0 C-14 -16, -36 -10, -30 4 C-26 14, -10 8, 0 0 C10 8, 26 14, 30 4 C36 -10, 14 -16, 0 0 Z" fill="#f0a3bb" stroke={PINK_EDGE} strokeWidth="1" />
          <path className={o.tailL} d="M-2 2 C-8 14, -16 22, -14 34" fill="none" stroke="#f0a3bb" strokeWidth="5" strokeLinecap="round" />
          <path className={o.tailR} d="M2 2 C8 14, 16 22, 14 34" fill="none" stroke="#f0a3bb" strokeWidth="5" strokeLinecap="round" />
          <ellipse rx="6" ry="5" fill={PINK_EDGE} />
        </g>
        {/* Blossoms at the foot. */}
        {[
          [118, 316, 11, false],
          [150, 324, 14, false],
          [182, 316, 11, true],
          [100, 300, 8, true],
          [200, 300, 8, false],
        ].map(([x, y, r, yellow], i) => (
          <g key={i} className={o.footFlower} style={vars({ '--i': i })} transform={`translate(${x} ${y})`}>
            <g>
              <g className={o.petals}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cy={-(r as number) * 0.9} rx={(r as number) * 0.6} ry={r as number} transform={`rotate(${a})`} fill={yellow ? '#fbe3a0' : PINK} stroke={yellow ? YELLOW : PINK_EDGE} strokeWidth="0.7" />
                ))}
              </g>
              <circle r={(r as number) * 0.35} fill={yellow ? '#f0a3bb' : YELLOW} />
            </g>
          </g>
        ))}
      </svg>
      <div className={o.mirrorText}>{children}</div>
    </div>
  );
}

/** A spray of bell-flowers and blossoms beside a heading: it grows in, end to end, when it comes into view. */
export function Spray({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={`${o.spray} ${o.reveal} ${flip ? o.flip : ''}`} viewBox="0 0 120 40" aria-hidden="true" data-reveal="">
      <path d="M4 30 C30 30, 50 22, 70 14 C84 8, 100 8, 116 12" fill="none" stroke={LEAF} strokeWidth="1.3" />
      <ellipse cx="34" cy="22" rx="7" ry="3" fill={LEAF} transform="rotate(-30 34 22)" />
      <ellipse cx="50" cy="26" rx="7" ry="3" fill="#b4bd92" transform="rotate(20 50 26)" />
      {(
        [
          [80, 12],
          [92, 13],
          [104, 14],
        ] as const
      ).map(([x, y]) => (
        <path key={x} d={`M${x - 3.4} ${y + 6} C${x - 3.6} ${y + 1}, ${x - 2} ${y}, ${x} ${y} C${x + 2} ${y}, ${x + 3.6} ${y + 1}, ${x + 3.4} ${y + 6} L${x + 4.2} ${y + 7.4} Q${x} ${y + 6} ${x - 4.2} ${y + 7.4} Z`} fill="#fff" stroke="#d7c9b8" strokeWidth="0.7" />
      ))}
      <g transform="translate(64 16) scale(0.6)">
        <g className={o.petals}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-6.4" rx="4.6" ry="6.8" transform={`rotate(${a})`} fill={PINK} stroke={PINK_EDGE} strokeWidth="1" />
          ))}
        </g>
        <circle r="2.8" fill={YELLOW} />
      </g>
    </svg>
  );
}

/** The closing: two swans face each other, their necks drawing a heart, a little heart floating up between them. */
export function SwanHeart() {
  return (
    <div className={`${o.pair} ${o.reveal}`} aria-hidden="true" data-reveal="">
      <Swan className={`${o.pairSwan} ${o.flipX}`} bow={false} />
      <svg className={o.pairHeart} viewBox="-12 -12 24 24">
        <path d="M0 8 C-12 0, -8 -10, 0 -4 C8 -10, 12 0, 0 8 Z" fill="#f0a3bb" stroke={PINK_EDGE} strokeWidth="0.8" />
      </svg>
      <Swan className={o.pairSwan} />
    </div>
  );
}

/**
 * Where the design's invitation meets the page (owner, 2026-12-09: no cut, no plain fade): the swans' water runs on
 * over the foot of the design and fades into the page, with lily pads, a lotus or two and reeds at both sides.
 */
export function Seam() {
  const wave = 'M0 46 C40 38, 80 54, 120 46 S200 38, 240 46 S320 54, 360 46 S440 38, 480 46';
  const pad = (x: number, y: number, r: number) => (
    <path d={`M${x} ${y} L${x + r} ${y - r * 0.12} A${r} ${r * 0.42} 0 1 1 ${x + r} ${y + r * 0.12} Z`} fill="#a9b685" stroke="#8f9a6a" strokeWidth="0.8" />
  );
  const reeds = (x: number, flip: boolean) => (
    <g transform={flip ? `translate(${x * 2} 0) scale(-1 1)` : undefined} className={o.seamReeds}>
      <path d={`M${x} 96 C${x - 2} 70, ${x + 4} 44, ${x + 2} 14`} stroke="#8f9a6a" strokeWidth="1.6" fill="none" />
      <path d={`M${x + 12} 96 C${x + 12} 76, ${x + 16} 52, ${x + 20} 30`} stroke="#8f9a6a" strokeWidth="1.4" fill="none" />
      <ellipse cx={x + 2} cy="22" rx="3.2" ry="9" fill="#b08866" />
      <ellipse cx={x + 20} cy="37" rx="2.8" ry="7.5" fill="#b08866" />
      <path d={`M${x - 6} 96 C${x - 12} 70, ${x - 20} 54, ${x - 30} 44 C${x - 18} 58, ${x - 8} 72, ${x - 2} 96 Z`} fill="#a9b685" />
      <path d={`M${x + 6} 96 C${x + 14} 74, ${x + 26} 60, ${x + 36} 54 C${x + 26} 66, ${x + 16} 80, ${x + 12} 96 Z`} fill="#9aa576" />
    </g>
  );
  return (
    <div className={o.seam} aria-hidden="true">
      <svg viewBox="0 0 480 120" preserveAspectRatio="xMidYMin meet">
        <defs>
          <linearGradient id="sg4-seam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.3" stopColor="#ebe6ee" />
            <stop offset="0.62" stopColor="var(--page-bg)" />
          </linearGradient>
        </defs>
        <path className={o.seamWater} d={`${wave} V120 H0 Z`} fill="url(#sg4-seam)" />
        <path className={o.seamShine} d={wave} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <g className={o.waves} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.9">
          <path d="M150 62 q10 -4 20 0 t20 0" />
          <path d="M290 58 q10 -4 20 0 t20 0" />
          <path d="M228 74 q8 -3 16 0 t16 0" />
        </g>
        {pad(64, 62, 17)}
        {pad(104, 72, 11)}
        {pad(378, 66, 15)}
        <g transform="translate(64 55)">
          <Blossom size={22} className={o.seamFlower} />
        </g>
        <g transform="translate(378 59)">
          <Blossom size={18} yellow className={o.seamFlower} />
        </g>
        {reeds(26, false)}
        {reeds(454, true)}
      </svg>
    </div>
  );
}
