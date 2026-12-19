import React from 'react';
/**
 * Drawn ornaments in the style of Bahja's posts (owner, 2026-12-19: «make design elements, don't crop the photos»):
 * a twisting satin ribbon, a gold wax seal with the olive sprig, baby's breath, sparkles, the diamond rule, and the
 * edges that let one section run into the next (torn paper, lace). All SVG, drawn on the server; no pictures.
 */
import type { CSSProperties } from 'react';

type P = [number, number];
const bez = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};
const f = (n: number) => n.toFixed(1);

/** A satin ribbon along cubic Bézier pieces [p0, c1, c2, p1, c1, c2, p2, …]: its width turns over `twists` times, and
 *  each slice is shaded by how far it has turned, so it reads as satin catching the light. */
export function Ribbon({
  points,
  width = 26,
  twists = 2,
  viewBox,
  className,
  style,
  tone = 'wine',
}: {
  points: P[];
  width?: number;
  twists?: number;
  viewBox: string;
  className?: string;
  style?: CSSProperties;
  tone?: 'wine' | 'gold';
}) {
  const line: P[] = [];
  for (let i = 0; i + 3 < points.length; i += 3)
    for (let k = i ? 1 : 0; k <= 90; k++) line.push(bez(points[i]!, points[i + 1]!, points[i + 2]!, points[i + 3]!, k / 90));
  const n = line.length;
  const slices: { d: string; light: number }[] = [];
  const edge = (j: number, side: 1 | -1): P => {
    const a = line[Math.max(0, j - 1)]!, b = line[Math.min(n - 1, j + 1)]!;
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const turn = Math.cos((j / (n - 1)) * Math.PI * twists);
    const w = (width / 2) * (0.3 + 0.7 * Math.abs(turn));
    return [line[j]![0] - (dy / len) * w * side, line[j]![1] + (dx / len) * w * side];
  };
  for (let j = 0; j < n - 1; j++) {
    const a = edge(j, 1), b = edge(j + 1, 1), c = edge(j + 1, -1), d = edge(j, -1);
    const turn = Math.abs(Math.cos(((j + 0.5) / (n - 1)) * Math.PI * twists));
    slices.push({ d: `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}L${f(d[0])} ${f(d[1])}Z`, light: Math.pow(turn, 1.6) });
  }
  // Satin: dark where the ribbon turns edge-on, a soft sheen where it faces the light; the shade flows slice by slice.
  const stops: [number, number, number][] =
    tone === 'wine'
      ? [[52, 8, 16], [104, 20, 36], [158, 48, 62], [214, 122, 128]]
      : [[110, 76, 32], [176, 134, 66], [226, 196, 136], [255, 240, 205]];
  const mix = (t: number) => {
    const x = Math.min(0.999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(x), k = x - i;
    const a = stops[i]!, b = stops[i + 1]!;
    return `rgb(${a.map((v, c) => Math.round(v + (b[c]! - v) * k)).join(' ')})`;
  };
  return (
    <svg className={className} style={style} viewBox={viewBox} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <g strokeWidth=".9" strokeLinejoin="round">
        {slices.map((s, i) => (
          <path key={i} d={s.d} fill={mix(s.light)} stroke={mix(s.light)} />
        ))}
      </g>
      <path
        d={`M${line.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}`}
        fill="none"
        stroke={tone === 'wine' ? '#f1a7ad' : '#fff6dc'}
        strokeOpacity=".22"
        strokeWidth="1"
      />
    </svg>
  );
}

/** The olive sprig of Bahja's logo. */
export const Sprig = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 34 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
    <path d="M8 39C14 28 20 16 28 2" />
    <path d="M12 31c-5-1-8-4-9-8 5 0 8 3 9 8ZM16 24c-5-2-7-5-7-9 5 1 7 4 7 9ZM20 17c-4-2-6-6-5-10 4 2 6 5 5 10ZM14 28c5-2 9-1 12 2-4 2-8 1-12-2ZM18 21c4-3 8-3 12-1-3 3-8 3-12 1ZM22 13c4-3 7-4 10-3-2 3-6 4-10 3Z" />
  </svg>
);

/** A gold wax seal pressed with the sprig and Bahja's name, as on the posts. */
export function Seal({ className, name = 'بهجة' }: { className?: string; name?: string }) {
  // The wax spreads unevenly: a wobbly rim around the pressed disc.
  const rim = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const r = 47 + 2.6 * Math.sin(a * 5 + 0.7) + 1.6 * Math.sin(a * 9 + 2.1) + 1.1 * Math.cos(a * 13);
    return [60 + r * Math.cos(a), 60 + r * Math.sin(a)] as P;
  });
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rimPath =
    `M${rim.map((p, i) => { const m = mid(p, rim[(i + 1) % rim.length]!); return `${i ? '' : `${f(mid(rim[rim.length - 1]!, p)[0])} ${f(mid(rim[rim.length - 1]!, p)[1])}`}Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`; }).join('')}Z`;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="seal-wax" cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#f6e2ae" />
          <stop offset=".45" stopColor="#d2ad67" />
          <stop offset=".8" stopColor="#a17736" />
          <stop offset="1" stopColor="#7c5525" />
        </radialGradient>
        <radialGradient id="seal-disc" cx="45%" cy="38%" r="70%">
          <stop offset="0" stopColor="#ecd39b" />
          <stop offset="1" stopColor="#c49b55" />
        </radialGradient>
        <filter id="seal-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1c0408" floodOpacity=".45" />
        </filter>
      </defs>
      <path d={rimPath} fill="url(#seal-wax)" filter="url(#seal-shadow)" />
      <circle cx="60" cy="60" r="37" fill="url(#seal-disc)" stroke="#8c6630" strokeOpacity=".55" strokeWidth="1.4" />
      <circle cx="60" cy="60" r="33.5" fill="none" stroke="#fff4d6" strokeOpacity=".45" strokeWidth=".8" />
      <g transform="translate(55 30) scale(.42)" stroke="#5b3d16" fill="none" strokeWidth="2" strokeLinecap="round">
        <path d="M8 39C14 28 20 16 28 2" />
        <path d="M12 31c-5-1-8-4-9-8 5 0 8 3 9 8ZM16 24c-5-2-7-5-7-9 5 1 7 4 7 9ZM20 17c-4-2-6-6-5-10 4 2 6 5 5 10ZM14 28c5-2 9-1 12 2-4 2-8 1-12-2ZM18 21c4-3 8-3 12-1-3 3-8 3-12 1Z" />
      </g>
      <text x="60" y="70" textAnchor="middle" fontFamily="'BH Naskh',serif" fontSize="22" fill="#4a3011">
        {name}
      </text>
      <path d="M40 76.5h17.5M62.5 76.5H80" stroke="#5b3d16" strokeWidth=".7" />
      <path d="M60 74.4l2.1 2.1-2.1 2.1-2.1-2.1z" fill="#5b3d16" />
      <text x="60" y="86" textAnchor="middle" fontFamily="Georgia,serif" fontSize="5.4" letterSpacing="2.4" fill="#5b3d16">
        bahjaa
      </text>
    </svg>
  );
}

/** Baby's breath: thin stems ending in clusters of tiny five-petalled flowers. */
export function Gyp({ className, style, seed = 1 }: { className?: string; style?: CSSProperties; seed?: number }) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const stems: string[] = [];
  const flowers: { x: number; y: number; r: number; o: number }[] = [];
  const grow = (x: number, y: number, ang: number, len: number, depth: number) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const bend = (rnd() - 0.5) * len * 0.35;
    stems.push(`M${f(x)} ${f(y)}Q${f((x + x2) / 2 + bend)} ${f((y + y2) / 2)} ${f(x2)} ${f(y2)}`);
    if (depth === 0 || (depth < 4 && rnd() < 0.22)) {
      flowers.push({ x: x2, y: y2, r: 1.7 + rnd() * 0.9, o: 0.78 + rnd() * 0.22 });
      if (rnd() < 0.35) flowers.push({ x: x2 + (rnd() - 0.5) * 7, y: y2 + (rnd() - 0.5) * 7, r: 1.4 + rnd() * 0.8, o: 0.7 });
      return;
    }
    const branches = depth === 5 ? 3 : 2;
    for (let i = 0; i < branches; i++) grow(x2, y2, ang + (i - (branches - 1) / 2) * (0.5 + (5 - depth) * 0.12) + (rnd() - 0.5) * 0.45, len * (0.62 + rnd() * 0.3), depth - 1);
  };
  grow(80, 158, -Math.PI / 2 + (rnd() - 0.5) * 0.3, 34, 5);
  return (
    <svg className={className} style={style} viewBox="0 0 160 160" aria-hidden="true">
      <g fill="none" stroke="#c4ae86" strokeWidth=".7" strokeLinecap="round">
        {stems.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {flowers.map((p, i) => (
        <g key={i} transform={`translate(${f(p.x)} ${f(p.y)}) rotate(${(i * 37) % 72})`} opacity={p.o.toFixed(2)}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-p.r} rx={p.r * 0.62} ry={p.r} transform={`rotate(${a})`} fill="#fbf2df" />
          ))}
          <circle r={p.r * 0.45} fill="#e3cf9f" />
        </g>
      ))}
    </svg>
  );
}

/** A four-pointed sparkle. */
export const Sparkle = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
  </svg>
);

/** A diamond between two gold hairlines. */
export const GoldRule = ({ className }: { className?: string }) => (
  <span className={`gold-rule${className ? ` ${className}` : ''}`} aria-hidden="true">
    <i />
  </span>
);

/** A torn paper edge (the section's own colour) that rises over the section above. */
export const Deckle = ({ className }: { className?: string }) => {
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: string[] = [];
  for (let x = 0; x <= 1200; x += 12) pts.push(`${x} ${f(22 + Math.sin(x / 90) * 7 + Math.sin(x / 23) * 2.5 + rnd() * 5)}`);
  return (
    <svg className={`deckle${className ? ` ${className}` : ''}`} viewBox="0 0 1200 48" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 48L${pts.join('L')}L1200 48Z`} fill="currentColor" />
      <path d={`M${pts.join('L')}`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

/** A lace edge: scallops with pierced holes, hanging from the section above into the next. */
export const Lace = ({ className }: { className?: string }) => (
  <span className={`lace-edge${className ? ` ${className}` : ''}`} aria-hidden="true" />
);

/* ------------------------------------------------------------------------------------------------------------------
 * Seams: what sits on the line between two sections of the home page, half in each, so one runs into the next.
 * ---------------------------------------------------------------------------------------------------------------- */

/** The hero's picture → the occasions' paper: the paper's torn edge rises over the picture, a satin ribbon crosses
 *  the line, and sprigs of baby's breath lie across it. */
export const SeamPaper = () => (
  <div className="seam seam-paper" aria-hidden="true">
    <Deckle className="seam-deckle" />
    <Ribbon
      className="seam-ribbon"
      viewBox="0 0 1440 170"
      points={[[-60, 150], [260, 20], [470, 175], [720, 96], [960, 20], [1120, 168], [1500, 52]]}
      width={44}
      twists={3}
    />
    <Gyp className="seam-gyp g1" seed={3} />
    <Gyp className="seam-gyp g2" seed={8} />
    <Sparkle className="seam-spark s1" />
    <Sparkle className="seam-spark s2" />
    <Sparkle className="seam-spark s3" />
  </div>
);

/** The occasions' paper → the burgundy collection: the burgundy rises in lace, and Bahja's gold seal sits on the
 *  line with gold ribbon tails running down into the burgundy. */
export const SeamSeal = () => (
  <div className="seam seam-seal" aria-hidden="true">
    <Lace className="seam-lace" />
    <span className="seam-hairline" />
    <Ribbon className="seam-tail t1" tone="gold" viewBox="0 0 260 170" points={[[250, 18], [200, 40], [170, 120], [10, 160]]} width={30} twists={1.5} />
    <Ribbon className="seam-tail t2" tone="gold" viewBox="0 0 260 170" points={[[10, 18], [60, 40], [90, 120], [250, 160]]} width={30} twists={1.5} />
    <Seal className="seam-seal-mark" />
  </div>
);

/** The burgundy collection → the atelier's paper: torn paper again, with baby's breath and gold sparkles. */
export const SeamAtelier = () => (
  <div className="seam seam-atelier" aria-hidden="true">
    <Deckle className="seam-deckle" />
    <Gyp className="seam-gyp g1" seed={5} />
    <Gyp className="seam-gyp g2" seed={1} />
    <Sparkle className="seam-spark s1" />
    <Sparkle className="seam-spark s2" />
  </div>
);

/** A quiet divider between paper sections: the gold diamond rule with a sparkle on either side. */
export const SeamRule = () => (
  <div className="seam-rule" aria-hidden="true">
    <Sparkle className="seam-rule-spark" />
    <GoldRule />
    <Sparkle className="seam-rule-spark" />
  </div>
);
