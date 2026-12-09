import type { CSSProperties, ReactNode } from 'react';
import { seeded } from './motion';
import o from './ornaments.module.css';

/**
 * v5 (owner, 2026-12-09): the design's own embroidery, drawn for the online invitation — white satin-stitch daisies
 * with gold French knots, sage leaves, gold running stitches and stitched doves, like the owner's artwork. Every piece
 * is drawn here (no cut-outs of the artwork) and moves in ornaments.module.css.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A satin-stitch daisy: white petals edged in gold thread, a gold centre of French knots. */
export function Daisy({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-16 -16 32 32" aria-hidden="true">
      <g className={o.petals} fill="#fffdf6" stroke="var(--gold)" strokeWidth="0.8">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -2 C-3.6 -6, -3.4 -12.5, 0 -14 C3.4 -12.5, 3.6 -6, 0 -2 Z" transform={`rotate(${a})`} />
        ))}
      </g>
      <g className={o.petals} stroke="rgb(196 161 94 / 0.55)" strokeWidth="0.5" fill="none">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -4 V-11" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="3.6" fill="var(--gold)" />
      <g fill="#e8d3a2">
        <circle cx="-1.3" cy="-1.1" r="0.9" />
        <circle cx="1.4" cy="-0.6" r="0.9" />
        <circle cx="0" cy="1.5" r="0.9" />
      </g>
    </svg>
  );
}

/** A sage leaf with its middle vein stitched. */
export function Leaf({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true">
      <path d="M-9 9 C-9 -2, -2 -9, 9 -9 C9 2, 2 9, -9 9 Z" fill="var(--sage)" />
      <path d="M-7 7 L7 -7" stroke="#e9ecd8" strokeWidth="0.9" strokeDasharray="1.6 1.4" strokeLinecap="round" />
    </svg>
  );
}

/** The stitched dove (facing right): cream body, gold running stitch, a wing that beats. */
export function Dove({ className, ribbon = false }: { className?: string; ribbon?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 120 84" aria-hidden="true">
      {ribbon ? (
        <g fill="none" strokeLinecap="round">
          <path className={o.ribbonTail} d="M108 40 C112 52, 100 58, 104 70 C107 78, 99 82, 94 82" stroke="var(--sage)" strokeWidth="3" />
          <path d="M108 40 C114 46, 118 52, 116 60" stroke="var(--sage)" strokeWidth="2.4" />
        </g>
      ) : null}
      <path
        d="M14 50 L4 44 L8 54 L2 62 L16 58 C26 62, 48 66, 66 60 C78 56, 88 50, 94 42 L104 40 L112 38 L104 35 C103 29, 99 25, 93 25 C85 25, 80 31, 78 37 C68 40, 50 40, 36 44 C28 46, 20 48, 14 50 Z"
        fill="#fffdf6"
        stroke="var(--gold)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M20 54 C34 56, 52 56, 66 52 M24 59 C38 61, 52 60, 62 57" fill="none" stroke="var(--gold)" strokeWidth="0.9" strokeDasharray="2.4 2" strokeLinecap="round" />
      <circle cx="96" cy="31" r="1.7" fill="var(--olive)" />
      <path d="M104 36 L112 38 L104 40" fill="var(--gold)" />
      <g className={o.wing}>
        <path d="M44 44 C36 30, 38 12, 50 2 C54 10, 58 6, 62 13 C66 8, 71 12, 72 19 C77 16, 81 22, 79 29 C74 38, 62 44, 50 46 Z" fill="#fffdf6" stroke="var(--gold)" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M48 40 C46 28, 48 16, 52 8 M53 42 C54 32, 58 22, 62 15 M58 44 C62 36, 68 28, 72 21" fill="none" stroke="var(--gold)" strokeWidth="0.9" strokeDasharray="2.2 1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** The opening: daisies, leaves and little gold cross-stitches thrown out from the name as the artwork parts. */
export function OpeningBurst() {
  const pieces = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2 + seeded(i, 1) * 0.5;
    const d = 120 + seeded(i, 2) * 200;
    return {
      kind: (['daisy', 'leaf', 'daisy', 'stitch', 'leaf', 'knot'] as const)[i % 6],
      x: Math.round(Math.cos(a) * d),
      y: Math.round(Math.sin(a) * d * 0.9 - 30),
      spin: Math.round((seeded(i, 3) - 0.5) * 540),
      delay: Math.round(seeded(i, 4) * 260),
      size: 0.6 + seeded(i, 5) * 0.7,
    };
  });
  return (
    <div className={o.burst} aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} className={o.burstPiece} style={vars({ '--x': `${p.x}px`, '--y': `${p.y}px`, '--spin': `${p.spin}deg`, '--delay': `${p.delay}ms`, '--size': p.size })}>
          {p.kind === 'daisy' ? <Daisy size={26} /> : p.kind === 'leaf' ? <Leaf size={20} /> : p.kind === 'stitch' ? <i className={o.cross} /> : <i className={o.knot} />}
        </span>
      ))}
    </div>
  );
}

/** A stitched dove flies up and away across the cover while it opens. */
/**
 * Where the design's invitation meets the page (owner, 2026-12-09: no cut, no plain fade): the page is a piece of
 * linen laid over the bottom of the artwork, its edge scalloped and hemmed in gold running stitch with French knots,
 * a stitched vine of leaves and daisies along it. The dove (PerchedDove) lands on the vine.
 */
export function Seam() {
  const scallops = Array.from({ length: 12 }, (_, i) => i * 40);
  const edge = `M0 44 ${scallops.map((x) => `Q${x + 20} 22 ${x + 40} 44`).join(' ')} V120 H0 Z`;
  const hem = scallops.map((x) => `M${x + 6} 46 Q${x + 20} 30 ${x + 34} 46`).join(' ');
  const vine = 'M-10 70 C40 58, 80 80, 130 68 S220 58, 270 70 S360 76, 400 64 S460 62, 490 70';
  const leaves: [number, number, number][] = [
    [26, 64, -30], [70, 72, 150], [112, 70, -20], [176, 64, 160], [214, 64, -40], [258, 70, 140],
    [300, 72, -25], [372, 70, 150], [420, 62, -35], [462, 66, 160],
  ];
  const daisies: [number, number, number][] = [
    [48, 66, 22], [150, 66, 18], [236, 64, 24], [398, 64, 20], [444, 64, 16],
  ];
  return (
    <div className={o.seam} aria-hidden="true">
      <svg viewBox="0 0 480 120" preserveAspectRatio="xMidYMin meet">
        <path className={o.seamShadow} d={edge.replace(/ V120 H0 Z$/, '')} fill="none" stroke="rgb(90 75 55 / 0.28)" strokeWidth="3" transform="translate(0 -1.5)" />
        <path d={edge} fill="var(--page-bg)" />
        <path d={hem} fill="none" stroke="var(--gold)" strokeWidth="1.3" strokeDasharray="3.2 2.6" strokeLinecap="round" />
        <g fill="var(--gold)">
          {[...scallops, 480].map((x) => (
            <circle key={x} cx={x} cy="44" r="2.2" />
          ))}
        </g>
        <path className={o.seamVine} d={vine} fill="none" stroke="var(--sage)" strokeWidth="1.8" strokeLinecap="round" />
        {leaves.map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x - 9} ${y - 9}) rotate(${r} 9 9)`}>
            <Leaf size={18} className={o.seamBit} />
          </g>
        ))}
        {daisies.map(([x, y, size], i) => (
          <g key={i} transform={`translate(${x - size / 2} ${y - size / 2})`}>
            <Daisy size={size} className={o.seamBit} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * The stitched dove of the opening: it flies in over the parting artwork and lands on the vine of the seam, where it
 * stays (owner, 2026-12-09: it must not vanish when the opening ends). Drawn on the page itself, so it is never removed.
 */
export function PerchedDove() {
  return (
    <div className={o.perch} aria-hidden="true">
      <Dove className={o.perchDove} ribbon />
    </div>
  );
}

/** The open page: a few daisies and leaves drift down behind the sections, slowly, all the time. */
export function FallingFlowers() {
  return (
    <div className={o.fall} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={o.faller}
          style={vars({
            left: `${Math.round(4 + seeded(i, 7) * 90)}%`,
            '--dur': `${(15 + seeded(i, 8) * 10).toFixed(1)}s`,
            '--delay': `${(-seeded(i, 9) * 22).toFixed(1)}s`,
            '--sway': `${Math.round(20 + seeded(i, 10) * 40)}px`,
            '--size': (0.6 + seeded(i, 11) * 0.5).toFixed(2),
          })}
        >
          {i % 3 === 1 ? <Leaf size={20} /> : <Daisy size={24} />}
        </span>
      ))}
    </div>
  );
}

/**
 * The date of birth stitched in an embroidery hoop: the wooden ring with its brass screw, the linen inside and a
 * wreath of daisies and leaves stitched round its edge; the date (children) sits in the middle.
 */
export function Hoop({ children }: { children: ReactNode }) {
  const ring = Array.from({ length: 12 }, (_, i) => (i / 12) * 360);
  return (
    <div className={o.hoop}>
      <svg className={o.hoopArt} viewBox="0 0 300 320" aria-hidden="true">
        <defs>
          <linearGradient id="eg5-wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e2c48e" />
            <stop offset="0.5" stopColor="#caa067" />
            <stop offset="1" stopColor="#b48650" />
          </linearGradient>
          <radialGradient id="eg5-linen" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#fffcf3" />
            <stop offset="1" stopColor="#f1ead9" />
          </radialGradient>
        </defs>
        {/* The brass screw at the top. */}
        <rect x="138" y="6" width="24" height="22" rx="3" fill="#d9bd7c" stroke="#a88849" />
        <rect x="132" y="2" width="36" height="8" rx="4" fill="#c4a15e" stroke="#a88849" />
        <circle cx="150" cy="170" r="138" fill="url(#eg5-wood)" />
        <circle cx="150" cy="170" r="128" fill="#b48650" opacity="0.35" />
        <circle cx="150" cy="170" r="124" fill="url(#eg5-linen)" />
        <circle cx="150" cy="170" r="133" fill="none" stroke="#f4e3bd" strokeWidth="1.2" opacity="0.8" />
        {/* The stitched wreath: a running stitch, then daisies and leaves round it. */}
        <circle className={o.hoopStitch} cx="150" cy="170" r="106" fill="none" stroke="var(--sage)" strokeWidth="1.3" strokeDasharray="4 3" pathLength="360" />
        {ring.map((a, i) => (
          <g key={a} className={o.hoopFlower} transform={`rotate(${a} 150 170) translate(150 64)`} style={vars({ '--i': i })}>
            {i % 2 ? (
              <g transform="rotate(-90)">
                <path d="M-8 6 C-8 -2, -2 -8, 8 -8 C8 2, 2 8, -8 6 Z" fill="var(--sage)" transform="translate(0 -6) scale(0.85)" />
                <path d="M-8 -6 C-8 2, -2 8, 8 8 C8 -2, 2 -8, -8 -6 Z" fill="#94a06c" transform="translate(0 6) scale(0.75)" />
              </g>
            ) : (
              <g transform={`rotate(${-a})`}>
                <g className={o.petals}>
                  {[0, 60, 120, 180, 240, 300].map((p) => (
                    <ellipse key={p} cy="-5.5" rx="3.2" ry="5.4" fill="#fffdf6" stroke="var(--gold)" strokeWidth="0.7" transform={`rotate(${p})`} />
                  ))}
                </g>
                <circle r="2.6" fill="var(--gold)" />
              </g>
            )}
          </g>
        ))}
      </svg>
      <div className={o.hoopText}>{children}</div>
    </div>
  );
}

/** A little clothes line of baby things, stitched: a bodysuit, booties, a bib and a hat, each swinging on its peg. */
export function Clothesline() {
  const peg = (x: number) => <rect x={x - 2.5} y="-6" width="5" height="12" rx="1.5" fill="#d8bd86" stroke="#b08a52" strokeWidth="0.7" />;
  const stitch = { fill: 'none', stroke: 'var(--gold)', strokeWidth: 1, strokeDasharray: '2.4 2', strokeLinecap: 'round' } as const;
  return (
    <div className={o.line} data-reveal="">
      <svg viewBox="0 0 340 120" aria-hidden="true">
        <path d="M0 18 Q170 46 340 18" fill="none" stroke="var(--gold)" strokeWidth="1.4" strokeDasharray="5 3" />
        {/* The bodysuit with a stitched heart. */}
        <g className={o.swingA} transform="translate(58 26)">
          <g>
            <path d="M-20 4 C-16 8, -8 10, 0 10 C8 10, 16 8, 20 4 L32 14 L26 28 L18 24 L18 52 C18 62, 10 68, 4 70 L-4 70 C-10 68, -18 62, -18 52 L-18 24 L-26 28 L-32 14 Z" fill="#fffdf6" stroke="var(--sage)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M-15 24 V50 C-15 60, -8 65, 0 66 C8 65, 15 60, 15 50 V24" {...stitch} />
            <path d="M0 42 C-6 34, -12 40, -6 45 L0 50 L6 45 C12 40, 6 34, 0 42 Z" fill="var(--sage)" />
            {peg(-12)}
            {peg(12)}
          </g>
        </g>
        {/* Two booties. */}
        <g className={o.swingB} transform="translate(136 32)">
          <g>
            <path d="M-10 0 H6 V22 C14 22, 22 26, 22 33 C22 38, 18 40, 12 40 H-8 C-12 40, -12 36, -12 32 Z" fill="#fffdf6" stroke="var(--sage)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M-10 8 H6" stroke="var(--sage)" strokeWidth="3" />
            <path d="M-9 34 H18" {...stitch} />
            {peg(-2)}
          </g>
        </g>
        <g className={o.swingC} transform="translate(172 34)">
          <g>
            <path d="M-10 0 H6 V22 C14 22, 22 26, 22 33 C22 38, 18 40, 12 40 H-8 C-12 40, -12 36, -12 32 Z" fill="#fffdf6" stroke="var(--sage)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M-10 8 H6" stroke="var(--sage)" strokeWidth="3" />
            <path d="M-9 34 H18" {...stitch} />
            {peg(-2)}
          </g>
        </g>
        {/* The bib with a daisy. */}
        <g className={o.swingA} transform="translate(234 30)">
          <g>
            <path d="M-14 0 C-22 6, -26 18, -24 30 C-22 46, -10 56, 0 56 C10 56, 22 46, 24 30 C26 18, 22 6, 14 0 C10 10, -10 10, -14 0 Z" fill="#fffdf6" stroke="var(--sage)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M-19 14 C-21 24, -19 38, -10 46 C-4 50, 4 50, 10 46 C19 38, 21 24, 19 14" {...stitch} />
            <g transform="translate(0 32) scale(0.55)">
              {[0, 60, 120, 180, 240, 300].map((p) => (
                <ellipse key={p} cy="-7" rx="4" ry="7" fill="#fffdf6" stroke="var(--gold)" strokeWidth="1.2" transform={`rotate(${p})`} />
              ))}
              <circle r="4" fill="var(--gold)" />
            </g>
            {peg(-14)}
            {peg(14)}
          </g>
        </g>
        {/* A knitted hat with a pompom. */}
        <g className={o.swingB} transform="translate(298 22)">
          <g>
            <path d="M-19 8 C-20 32, -12 44, 0 44 C12 44, 20 32, 19 8 Z" fill="#fffdf6" stroke="var(--sage)" strokeWidth="1.3" strokeLinejoin="round" />
            <rect x="-21" y="0" width="42" height="9" rx="3" fill="var(--sage)" />
            <path d="M-12 16 V34 M-4 14 V40 M4 14 V40 M12 16 V34" {...stitch} />
            <circle cy="49" r="6" fill="#fffdf6" stroke="var(--gold)" strokeWidth="1.1" />
            {peg(0)}
          </g>
        </g>
      </svg>
    </div>
  );
}

/** A spray of embroidery beside a heading: it is stitched in, end to end, when it comes into view. */
export function Spray({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={`${o.spray} ${flip ? o.flip : ''}`} viewBox="0 0 120 40" aria-hidden="true" data-reveal="">
      <path d="M4 30 C30 30, 50 22, 70 14 C84 8, 100 8, 116 12" fill="none" stroke="var(--sage)" strokeWidth="1.3" strokeDasharray="3 2" />
      <ellipse cx="34" cy="22" rx="7" ry="3" fill="var(--sage)" transform="rotate(-30 34 22)" />
      <ellipse cx="50" cy="26" rx="7" ry="3" fill="#94a06c" transform="rotate(20 50 26)" />
      <ellipse cx="84" cy="6" rx="6" ry="2.6" fill="var(--sage)" transform="rotate(-10 84 6)" />
      <g transform="translate(66 14) scale(0.6)">
        <g className={o.petals}>
          {[0, 60, 120, 180, 240, 300].map((p) => (
            <ellipse key={p} cy="-7" rx="4" ry="7" fill="#fffdf6" stroke="var(--gold)" strokeWidth="1.2" transform={`rotate(${p})`} />
          ))}
        </g>
        <circle r="4" fill="var(--gold)" />
      </g>
      <g transform="translate(108 12) scale(0.42)">
        <g className={o.petals}>
          {[0, 60, 120, 180, 240, 300].map((p) => (
            <ellipse key={p} cy="-7" rx="4" ry="7" fill="#fffdf6" stroke="var(--gold)" strokeWidth="1.4" transform={`rotate(${p})`} />
          ))}
        </g>
        <circle r="4" fill="var(--gold)" />
      </g>
    </svg>
  );
}

/** The closing: two stitched doves hold a ribbon over the baby's name, their wings beating. */
export function DovePair() {
  return (
    <div className={o.pair} aria-hidden="true" data-reveal="">
      <Dove className={o.pairDove} />
      <svg className={o.pairRibbon} viewBox="0 0 200 40">
        <path d="M10 14 C60 34, 140 34, 190 14" fill="none" stroke="var(--sage)" strokeWidth="3" strokeLinecap="round" />
        <path d="M100 30 C92 22, 84 26, 90 32 C94 36, 100 32, 100 30 C100 32, 106 36, 110 32 C116 26, 108 22, 100 30 Z" fill="var(--sage)" />
        <path d="M98 32 L92 40 M102 32 L108 40" stroke="var(--sage)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <Dove className={`${o.pairDove} ${o.mirror}`} />
    </div>
  );
}
