import type { CSSProperties, ReactNode } from 'react';
import { seeded } from './motion';
import o from './ornaments.module.css';

/**
 * v3 (owner, 2026-12-09): the design's own embroidery, drawn for the online invitation — pink satin-stitch roses,
 * olive leaves, strings of pearls and a stitched dove, on linen like the owner's artwork. Every piece is drawn here
 * (no cut-outs of the artwork) and moves in ornaments.module.css.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const ROSE = '#e3a29b';
const ROSE_DEEP = '#c97c76';
const ROSE_LIGHT = '#f2c9c1';
const LEAF = '#8f9670';

/** One pearl, lit from the top left (the gradient is defined once by <PearlDefs>). */
function Pearl({ x = 0, y = 0, r = 5, className, style }: { x?: number; y?: number; r?: number; className?: string; style?: CSSProperties }) {
  return (
    <g className={className} style={style}>
      <circle cx={x} cy={y} r={r} fill="url(#pg3-pearl)" stroke="#d9cbbf" strokeWidth={r * 0.12} />
      <circle cx={Math.round((x - r * 0.35) * 100) / 100} cy={Math.round((y - r * 0.38) * 100) / 100} r={Math.round(r * 28) / 100} fill="#fff" opacity="0.9" />
    </g>
  );
}

/** The pearl's sheen, shared by every pearl on the page. */
export function PearlDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="pg3-pearl" cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f6efe8" />
          <stop offset="1" stopColor="#e2d3c8" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** A satin-stitch rose seen from above: rings of pink petals round a deep centre, two olive leaves. */
function Rose({ r = 12, leaves = true }: { r?: number; leaves?: boolean }) {
  const k = r / 12;
  return (
    <g transform={`scale(${k})`}>
      {leaves ? (
        <g fill={LEAF}>
          <path d="M8 6 C16 4, 22 8, 24 14 C17 16, 11 12, 8 6 Z" />
          <path d="M-8 6 C-16 4, -22 8, -24 14 C-17 16, -11 12, -8 6 Z" />
        </g>
      ) : null}
      <g className={o.petalsOut}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 0 C-8 -4, -9 -12, 0 -13 C9 -12, 8 -4, 0 0 Z" fill={ROSE_LIGHT} stroke={ROSE} strokeWidth="0.8" transform={`rotate(${a})`} />
        ))}
      </g>
      <g className={o.petalsIn}>
        {[36, 108, 180, 252, 324].map((a) => (
          <path key={a} d="M0 0 C-5 -3, -6 -8, 0 -9 C6 -8, 5 -3, 0 0 Z" fill={ROSE} stroke={ROSE_DEEP} strokeWidth="0.6" transform={`rotate(${a})`} />
        ))}
      </g>
      <path d="M-3 0 C-3 -4, 3 -4, 3 0 C3 3, -2 3, -2 0 C-2 -2, 1 -2, 1 0" fill="none" stroke={ROSE_DEEP} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** A rose on its own, as an icon (for the burst and the falling petals). */
export function RoseIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-15 -15 30 30" aria-hidden="true">
      <Rose r={12} leaves={false} />
    </svg>
  );
}

function PetalIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d="M0 -8 C7 -6, 8 3, 1 8 C-4 5, -7 -2, 0 -8 Z" fill={ROSE_LIGHT} stroke={ROSE} strokeWidth="0.7" />
    </svg>
  );
}

function PearlIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-6 -6 12 12" aria-hidden="true">
      <Pearl r={5.2} />
    </svg>
  );
}

/** Pearls on a thread along a quadratic curve from (x1, y1) to (x2, y2) sagging by `sag`. */
function Strand({ x1, y1, x2, y2, sag, n, r = 4 }: { x1: number; y1: number; x2: number; y2: number; sag: number; n: number; r?: number }) {
  const cx = (x1 + x2) / 2,
    cy = (y1 + y2) / 2 + sag;
  // Rounded, so the server and the browser write the same numbers.
  const round = (n: number) => Math.round(n * 100) / 100;
  const at = (t: number) => [round((1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2), round((1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2)] as const;
  return (
    <g>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke="#d9cbbf" strokeWidth="0.8" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n);
        return <Pearl key={i} x={x} y={y} r={r} />;
      })}
    </g>
  );
}

/** The opening: strings of pearls drop from the top of the cover and swing, while pearls, petals and roses fly out. */
export function OpeningBurst() {
  const pieces = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2 + seeded(i, 1) * 0.5;
    const d = 120 + seeded(i, 2) * 200;
    return {
      kind: (['pearl', 'petal', 'pearl', 'rose', 'petal', 'pearl'] as const)[i % 6],
      x: Math.round(Math.cos(a) * d),
      y: Math.round(Math.sin(a) * d * 0.9 - 30),
      spin: Math.round((seeded(i, 3) - 0.5) * 540),
      delay: Math.round(seeded(i, 4) * 260),
      size: 0.6 + seeded(i, 5) * 0.7,
    };
  });
  return (
    <>
      <div className={o.curtain} aria-hidden="true">
        {[8, 26, 50, 74, 92].map((left, i) => (
          <svg key={left} className={o.drop} viewBox="0 0 20 300" style={vars({ left: `${left}%`, '--i': i, '--len': `${[0.6, 0.85, 1, 0.8, 0.55][i]}` })}>
            <line x1="10" y1="0" x2="10" y2="290" stroke="#d9cbbf" strokeWidth="0.8" />
            {Array.from({ length: 18 }, (_, k) => (
              <Pearl key={k} x={10} y={8 + k * 16} r={k === 17 ? 7 : 5} />
            ))}
          </svg>
        ))}
      </div>
      <div className={o.burst} aria-hidden="true">
        {pieces.map((p, i) => (
          <span key={i} className={o.burstPiece} style={vars({ '--x': `${p.x}px`, '--y': `${p.y}px`, '--spin': `${p.spin}deg`, '--delay': `${p.delay}ms`, '--size': p.size })}>
            {p.kind === 'pearl' ? <PearlIcon size={14} /> : p.kind === 'petal' ? <PetalIcon size={18} /> : <RoseIcon size={24} />}
          </span>
        ))}
      </div>
    </>
  );
}

/** The open page: pearls and petals drifting down behind the sections, slowly, all the time. */
export function FallingPearls() {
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
            '--size': (0.7 + seeded(i, 11) * 0.5).toFixed(2),
          })}
        >
          {i % 3 === 0 ? <PearlIcon size={12} /> : i % 5 === 4 ? <RoseIcon size={20} /> : <PetalIcon size={16} />}
        </span>
      ))}
    </div>
  );
}

/** Swags of pearls hung between roses, swaying a little — across the top of the page under the design. */
export function PearlSwag() {
  return (
    <div className={`${o.swag} ${o.reveal}`} data-reveal="" aria-hidden="true">
      <svg viewBox="0 0 360 90">
        <g className={o.swayA}>
          <Strand x1={20} y1={14} x2={180} y2={14} sag={70} n={17} r={4.2} />
        </g>
        <g className={o.swayB}>
          <Strand x1={180} y1={14} x2={340} y2={14} sag={70} n={17} r={4.2} />
        </g>
        <g className={o.swayC}>
          <Strand x1={56} y1={14} x2={304} y2={14} sag={40} n={22} r={3} />
        </g>
        {[20, 180, 340].map((x) => (
          <g key={x} transform={`translate(${x} 14)`}>
            <Rose r={x === 180 ? 14 : 11} />
          </g>
        ))}
        <g className={o.charm}>
          <Strand x1={180} y1={26} x2={180} y2={62} sag={0} n={4} r={3.2} />
          <Pearl x={180} y={72} r={8} />
        </g>
      </svg>
    </div>
  );
}

/** The date of birth in a ring of pearls (they are strung one by one when it comes into view), a pink bow on top. */
export function PearlRing({ children }: { children: ReactNode }) {
  const n = 30;
  return (
    <div className={`${o.ring} ${o.reveal}`} data-reveal="">
      <svg className={o.ringArt} viewBox="0 0 300 310" aria-hidden="true">
        <circle cx="150" cy="164" r="128" fill="rgb(255 252 247 / 0.78)" />
        <circle cx="150" cy="164" r="116" fill="none" stroke={ROSE} strokeWidth="1" strokeDasharray="3 4" />
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return <Pearl key={i} x={Math.round((150 + Math.cos(a) * 130) * 100) / 100} y={Math.round((164 + Math.sin(a) * 130) * 100) / 100} r={7} className={o.ringPearl} style={vars({ '--i': i })} />;
        })}
        <g transform="translate(150 34)">
          <path d="M0 0 C-14 -16, -38 -10, -32 4 C-28 14, -10 8, 0 0 C10 8, 28 14, 32 4 C38 -10, 14 -16, 0 0 Z" fill={ROSE_LIGHT} stroke={ROSE_DEEP} strokeWidth="1.1" />
          <path d="M-14 -4 C-20 -6, -24 -4, -26 0 M14 -4 C20 -6, 24 -4, 26 0" fill="none" stroke={ROSE_DEEP} strokeWidth="0.8" strokeDasharray="2 1.6" />
          <path className={o.tailL} d="M-2 2 C-8 14, -16 22, -14 36" fill="none" stroke={ROSE_LIGHT} strokeWidth="5" strokeLinecap="round" />
          <path className={o.tailR} d="M2 2 C8 14, 16 22, 14 36" fill="none" stroke={ROSE_LIGHT} strokeWidth="5" strokeLinecap="round" />
          <Pearl r={6} />
        </g>
        <g transform="translate(150 292)">
          <g transform="translate(-26 4)">
            <Rose r={10} leaves={false} />
          </g>
          <g transform="translate(26 4)">
            <Rose r={10} leaves={false} />
          </g>
          <Rose r={14} />
        </g>
      </svg>
      <div className={o.ringText}>{children}</div>
    </div>
  );
}

/** A sprig of roses and pearl berries beside a heading: it is stitched in, end to end, when it comes into view. */
export function Spray({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={`${o.spray} ${o.reveal} ${flip ? o.flip : ''}`} viewBox="0 0 120 40" aria-hidden="true" data-reveal="">
      <path d="M4 30 C30 30, 50 22, 70 16 C84 11, 100 10, 116 14" fill="none" stroke={LEAF} strokeWidth="1.3" strokeDasharray="3 2" />
      <ellipse cx="34" cy="23" rx="7" ry="3" fill={LEAF} transform="rotate(-30 34 23)" />
      <ellipse cx="52" cy="26" rx="7" ry="3" fill="#a9ae8a" transform="rotate(20 52 26)" />
      <Pearl x={88} y={8} r={3.2} />
      <Pearl x={96} y={18} r={3.2} />
      <Pearl x={108} y={8} r={3} />
      <g transform="translate(70 16)">
        <Rose r={9} leaves={false} />
      </g>
    </svg>
  );
}

/** The closing: a stitched dove flies in holding a string of pearls, its wing beating. */
export function DoveWithPearls() {
  return (
    <div className={`${o.dove} ${o.reveal}`} aria-hidden="true" data-reveal="">
      <svg viewBox="0 0 200 110">
        <g className={o.hover}>
          <path
            d="M14 50 L4 44 L8 54 L2 62 L16 58 C26 62, 48 66, 66 60 C78 56, 88 50, 94 42 L104 40 L112 38 L104 35 C103 29, 99 25, 93 25 C85 25, 80 31, 78 37 C68 40, 50 40, 36 44 C28 46, 20 48, 14 50 Z"
            fill="#fffdf8"
            stroke={ROSE}
            strokeWidth="1.2"
            strokeLinejoin="round"
            transform="translate(40 4)"
          />
          <path d="M60 58 C74 60, 92 60, 106 56" fill="none" stroke={ROSE} strokeWidth="0.9" strokeDasharray="2.4 2" transform="translate(0 0)" />
          <circle cx="136" cy="35" r="1.7" fill="#55543f" />
          <g className={o.wing}>
            <path d="M84 48 C76 34, 78 16, 90 6 C94 14, 98 10, 102 17 C106 12, 111 16, 112 23 C117 20, 121 26, 119 33 C114 42, 102 48, 90 50 Z" fill="#fffdf8" stroke={ROSE} strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M88 44 C86 32, 88 20, 92 12 M93 46 C94 36, 98 26, 102 19 M98 48 C102 40, 108 32, 112 25" fill="none" stroke={ROSE} strokeWidth="0.9" strokeDasharray="2.2 1.8" />
          </g>
          <Strand x1={150} y1={42} x2={196} y2={58} sag={34} n={9} r={3.2} />
        </g>
      </svg>
    </div>
  );
}

/**
 * Where the design's invitation meets the page (owner, 2026-12-09: no cut, no plain fade): the page's edge is a lace
 * hem laid over the foot of the design, eyelets in every scallop, with swags of pearls caught up by roses along it.
 */
export function Seam() {
  const scallops = Array.from({ length: 12 }, (_, i) => i * 40);
  const edge = `M0 44 ${scallops.map((x) => `Q${x + 20} 20 ${x + 40} 44`).join(' ')} V120 H0 Z`;
  const hem = scallops.map((x) => `M${x + 6} 48 Q${x + 20} 31 ${x + 34} 48`).join(' ');
  return (
    <div className={o.seam} aria-hidden="true">
      <svg viewBox="0 0 480 120" preserveAspectRatio="xMidYMin meet">
        <path className={o.seamShadow} d={edge.replace(/ V120 H0 Z$/, '')} fill="none" stroke="rgb(90 75 55 / 0.28)" strokeWidth="3" transform="translate(0 -1.5)" />
        <path d={edge} fill="var(--page-bg)" />
        <path d={hem} fill="none" stroke={ROSE} strokeWidth="1.1" strokeDasharray="2.6 2.2" strokeLinecap="round" />
        <g fill="none" stroke="#d9cbbf" strokeWidth="1">
          {scallops.map((x) => (
            <g key={x}>
              <circle cx={x + 20} cy="40" r="3.2" />
              <circle cx={x + 13} cy="43" r="1.6" />
              <circle cx={x + 27} cy="43" r="1.6" />
            </g>
          ))}
        </g>
        {[0, 120, 240, 360].map((x) => (
          <g key={x}>
            <Strand x1={x} y1={60} x2={x + 120} y2={60} sag={18} n={13} r={3.3} />
            <path d={`M${x + 60} 69 V80`} stroke="#d9cbbf" strokeWidth="0.8" />
            <Pearl x={x + 60} y={84} r={4.4} />
          </g>
        ))}
        {(
          [
            [120, 60, 9],
            [240, 60, 12],
            [360, 60, 9],
          ] as const
        ).map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y})`} className={o.seamRose}>
            <Rose r={r} />
          </g>
        ))}
      </svg>
    </div>
  );
}
