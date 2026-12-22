import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import '@fontsource/noto-naskh-arabic/400.css';
import '@fontsource/reem-kufi/500.css';
import '@fontsource/reem-kufi/600.css';
import '@fontsource/reem-kufi/700.css';
import type React from 'react';
import type { PrintCardBackProps, PrintCardProps } from '@/theme-sdk/print';
import { invitationNames } from '@/catalog/fields';
import { AT_WORD, BISMILLAH, BLESSING, CARD_STYLES, cardLines, GOD_WILLING_ON, occasionLines, PRESENCE, TOGETHER_WORDS, welcomeWords, type CardStyle, type CardStyleKey } from '@/catalog/card-styles';

/**
 * The card styles built from the owner's references (src/catalog/card-styles.ts), written on the card's artwork:
 * the front with the reference's own words (following the order's occasion), the names, date, time and venue (no QR code); the back with the title, the paragraph, the names right
 * under it (whatever its length) and the QR codes held at their place. Every text is its own piece (class `xc-…`), so
 * the owner can move it (Move texts). Empty parts are left out.
 */

const F = {
  garamond: "'Cormorant Garamond', 'Amiri', serif",
  pinyon: "'Pinyon Script', 'Cormorant Garamond', cursive",
  vibes: "'Great Vibes', 'Cormorant Garamond', cursive",
  amiri: "'Amiri', serif",
  naskh: "'Noto Naskh Arabic', 'Amiri', serif",
  reem: "'Reem Kufi', 'Amiri', sans-serif",
};

type Css = React.CSSProperties;
type Locale = 'ar' | 'en' | 'ckb' | 'bdn';
const mm = (n: number) => `${Math.round(n * 100) / 100}mm`;
const caps = (letterSpacing: string): Css => ({ textTransform: 'uppercase', letterSpacing, marginInlineEnd: `-${letterSpacing}` });

/** A size made smaller for a text longer than `chars` (never below `floor`). */
function sized(base: number, text: string, chars: number, floor = 0.55) {
  const n = [...text].length;
  return mm(n <= chars ? base : base * Math.max(floor, chars / n));
}

/** The paragraph's size: smaller as it grows, so the longest still ends above the QR codes. */
function messageSize(base: number, text: string, chars: number) {
  const n = [...text].length;
  return mm(n <= chars ? base : base * Math.max(0.6, Math.sqrt(chars / n)));
}

function localeOf(p: { locale?: string; lang?: string }): Locale {
  const l = p.locale ?? p.lang ?? 'ar';
  return l === 'en' || l === 'ckb' || l === 'bdn' ? l : 'ar';
}

/** The date's digits as the card's own (Arabic-Indic in Arabic and Kurdish). */
function digits(n: number, like: string) {
  const s = String(n).padStart(2, '0');
  return /[٠-٩]/.test(like) ? s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]!) : s;
}

/** The event's date as numbers, «15 | 11 | 2026» (its month from the date as entered; null without a date). */
function numericDate(p: PrintCardProps, sep: string) {
  const d = p.event.date;
  const m = /^\d{4}-(\d{2})-\d{2}/.exec(p.fields.event_date ?? '');
  if (!d || !m) return null;
  return [d.day, digits(Number(m[1]), d.day), d.year].join(sep);
}

/** The word between the names: «and» in English as the references write it, else the language's own. */
const andWord = (p: { labels: { and: string } }, l: Locale) => (l === 'en' ? 'and' : p.labels.and);

const atTime = (p: PrintCardProps, l: Locale) => (p.event.time ? `${AT_WORD[l]} ${p.event.time}` : null);

/** The card's paper: its artwork over the whole page (a background, so it is never a piece to move). */
function Paper({ src, children, dir, lang, ink }: { src: string; children: React.ReactNode; dir: string; lang: string; ink: string }) {
  return (
    <div dir={dir} lang={lang} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', color: ink, backgroundImage: src ? `url("${src}")` : undefined, backgroundColor: src ? undefined : '#fbf7f0', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      {children}
    </div>
  );
}

function Box({ box, justify, children }: { box: { top: number; bottom?: number; left: number; right: number }; justify: 'center' | 'flex-start'; children: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: `${box.top * 100}%`,
        bottom: box.bottom === undefined ? undefined : `${box.bottom * 100}%`,
        left: `${box.left * 100}%`,
        right: `${box.right * 100}%`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: justify,
        textAlign: 'center',
        overflowWrap: 'anywhere',
      }}
    >
      {children}
    </div>
  );
}

function T({ c, s, children, as: Tag = 'p' }: { c: string; s: Css; children: React.ReactNode; as?: 'p' | 'h1' | 'h2' }) {
  return (
    <Tag className={c} style={{ margin: 0, fontWeight: 400, lineHeight: 1.25, ...s }}>
      {children}
    </Tag>
  );
}

/** Lines of one piece, one under the other. */
function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((t, i) => (
    <span key={i} style={{ display: 'block' }}>
      {t}
    </span>
  ));
}

function Ornament({ style, width, margin }: { style: CardStyle; width?: number; margin: string }) {
  if (!style.ornament) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- print document
    <img className="xc-orn" src={`/card-styles/${style.ornament.src}`} alt="" style={{ display: 'block', width: mm(width ?? style.ornament.widthMm), height: 'auto', margin }} />
  );
}

/** A thin rule with a small diamond, in the card's ink (blue sprig). */
function Rule({ ink, width }: { ink: string; width: number }) {
  return (
    <svg className="xc-rule" viewBox="0 0 120 8" style={{ width: mm(width), height: 'auto', display: 'block', marginTop: '6mm' }} aria-hidden>
      <path d="M2 4H52M68 4H118" stroke={ink} strokeWidth=".6" />
      <path d="M60 0.8L63.2 4L60 7.2L56.8 4Z" fill="none" stroke={ink} strokeWidth=".7" />
      <circle cx="54" cy="4" r=".9" fill={ink} />
      <circle cx="66" cy="4" r=".9" fill={ink} />
    </svg>
  );
}

/** Two leafy sprigs either side of a dot (white roses). */
function LeafRule({ ink }: { ink: string }) {
  const leaves = [8, 16, 24, 32, 40].map((x, i) => (
    <g key={x}>
      <ellipse cx={x} cy={i % 2 ? 2.6 : 5.4} rx="2.6" ry="1" transform={`rotate(${i % 2 ? -30 : 30} ${x} ${i % 2 ? 2.6 : 5.4})`} fill={ink} opacity=".75" />
    </g>
  ));
  return (
    <svg className="xc-rule" viewBox="0 0 120 8" style={{ width: '42mm', height: 'auto', display: 'block', marginTop: '5mm' }} aria-hidden>
      <path d="M2 4H54M66 4H118" stroke={ink} strokeWidth=".5" />
      <g>{leaves}</g>
      <g transform="translate(120 0) scale(-1 1)">{leaves}</g>
      <circle cx="60" cy="4" r="1.6" fill={ink} />
    </svg>
  );
}

/** «and» between two swashes (blue sprig). */
function SwashAnd({ ink, word, font }: { ink: string; word: string; font: string }) {
  const swash = (flip: boolean) => (
    <svg viewBox="0 0 60 10" style={{ width: '16mm', transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden>
      <path d="M1 6C15 9 30 2 58 5" stroke={ink} strokeWidth=".6" fill="none" />
    </svg>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2mm', margin: '0.5mm 0' }}>
      {swash(false)}
      <span className="xc-and" style={{ fontFamily: font, fontSize: '7mm', lineHeight: 1 }}>
        {word}
      </span>
      {swash(true)}
    </div>
  );
}

/** The first letters of the two names in an oval (slim cornflowers). */
function Monogram({ ink, a, b, font, and }: { ink: string; a: string; b: string; font: string; and: string | null }) {
  const oval: Css = { width: '15mm', height: '19mm', border: `.35mm solid ${ink}`, borderRadius: '50%', outline: `.2mm solid ${ink}`, outlineOffset: '.9mm', fontFamily: font, lineHeight: 1, position: 'relative', flex: 'none' };
  // Arabic and Kurdish: the two letters one above the other with «و» between (joined script letters can't overlap).
  if (and)
    return (
      <div className="xc-mono" style={{ ...oval, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.6mm' }}>
        <span style={{ fontSize: '5mm', lineHeight: 1.1 }}>{a}</span>
        <span style={{ fontSize: '2.6mm', fontFamily: F.amiri }}>{and}</span>
        <span style={{ fontSize: '5mm', lineHeight: 1.1 }}>{b}</span>
      </div>
    );
  return (
    <div className="xc-mono" style={{ ...oval, display: 'grid', placeItems: 'center', fontSize: '7mm' }}>
      <span style={{ position: 'absolute', top: '2.6mm', left: '3.3mm' }}>{a}</span>
      <span style={{ fontSize: '3.4mm' }}>&amp;</span>
      <span style={{ position: 'absolute', bottom: '2.6mm', right: '3.3mm' }}>{b}</span>
    </div>
  );
}

/** Weekday | day and month | time, between thin lines (blue sprig). */
function DateRow({ p, l, ink }: { p: PrintCardProps; l: Locale; ink: string }) {
  const d = p.event.date;
  if (!d) return null;
  const latin = l === 'en';
  const small: Css = latin ? { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.4mm', ...caps('.18em') } : { fontFamily: F.amiri, fontSize: '3.8mm' };
  const lined = (text: string) => (
    <span style={{ ...small, borderTop: `.25mm solid ${ink}`, borderBottom: `.25mm solid ${ink}`, padding: '1.6mm 3mm', whiteSpace: 'nowrap', marginInlineEnd: undefined }}>{text}</span>
  );
  const time = atTime(p, l);
  return (
    <div className="xc-date" style={{ display: 'flex', alignItems: 'center', gap: '3mm', marginTop: '3mm' }}>
      {lined(d.weekday)}
      <span style={{ display: 'grid', justifyItems: 'center', lineHeight: 1 }}>
        <span style={{ fontFamily: latin ? F.garamond : F.reem, fontWeight: 500, fontSize: '10mm', lineHeight: 1 }}>{d.day}</span>
        <span style={{ marginTop: '1mm', ...(latin ? { fontFamily: F.garamond, fontWeight: 600, fontSize: '3mm', ...caps('.18em') } : { fontFamily: F.amiri, fontSize: '4mm' }) }}>{d.month}</span>
      </span>
      {time ? lined(time) : null}
    </div>
  );
}

type Names = { a: string | null; b: string | null };
const namesOf = (fields: PrintCardProps['fields']): Names => {
  const n = invitationNames(fields);
  return { a: n[0] ?? null, b: n[1] ?? null };
};

/** One style's front: how its names, «and», date, time and venue are written. */
type FrontSpec = {
  name: (l: Locale, text: string) => Css;
  and: (l: Locale) => Css;
  andWord?: (l: Locale, p: PrintCardProps) => string;
  date?: (l: Locale, p: PrintCardProps) => { text: string; s: Css } | null;
  time?: (l: Locale) => Css;
  venue: (l: Locale) => Css;
  /** The reference's fixed words before the names, following the order's occasion. */
  intro?: (l: Locale, p: PrintCardProps) => { lines: string[]; s: Css } | null;
};

const latinOr = (l: Locale, latin: Css, arabic: Css): Css => (l === 'en' ? latin : arabic);

/** The references' small lines: tiny capitals in English, Amiri in Arabic and Kurdish. */
const tiny = (l: Locale, en = 2.1, ar = 3.5, s: Css = {}): Css => ({
  ...latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: mm(en), lineHeight: 1.65, ...caps('.2em') }, { fontFamily: F.amiri, fontSize: mm(ar), lineHeight: 1.5 }),
  ...s,
});

const FRONTS: Record<Exclude<CardStyleKey, 'blue-sprig' | 'rose-arch' | 'white-roses'>, FrontSpec> = {
  'plum-gold': {
    intro: (l, p) => ({
      lines: [BLESSING[l], occasionLines('we-invite-of', l, p.occasion, p.eventWording).join(' ')],
      s: latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '3.4mm', lineHeight: 1.5, margin: '3mm 0 1mm' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '4.6mm', lineHeight: 1.5, margin: '2mm 0 1mm' }),
    }),
    name: (l, t) => latinOr(l, { fontFamily: F.vibes, fontSize: sized(14, t, 10), lineHeight: 1.15 }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(14, t, 8), lineHeight: 1.2 }),
    and: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '4.2mm' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '5mm' }),
    date: (l, p) => {
      const t = numericDate(p, ' | ');
      return t ? { text: t, s: latinOr(l, { fontFamily: F.garamond, fontWeight: 700, fontSize: '7mm', letterSpacing: '.04em' }, { fontFamily: F.reem, fontWeight: 600, fontSize: '7mm' }) } : null;
    },
    time: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 700, fontSize: '5.4mm', marginTop: '1mm', textTransform: 'uppercase' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '5mm', marginTop: '1mm' }),
    venue: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 700, fontSize: '4.4mm', marginTop: '1.5mm', ...caps('.03em') }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '4.6mm', marginTop: '1mm' }),
  },
  'ivory-poppy': {
    intro: (l, p) => ({
      lines: occasionLines('of', l, p.occasion, p.eventWording),
      s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '4mm', lineHeight: 1.5, marginBottom: '4mm', ...caps('.3em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '5.4mm', lineHeight: 1.4, marginBottom: '3mm' }),
    }),
    name: (l, t) => latinOr(l, { fontFamily: F.garamond, fontSize: sized(8.6, t, 6), ...caps('.26em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(14, t, 7), lineHeight: 1.2 }),
    and: (l) => latinOr(l, { fontFamily: F.pinyon, fontSize: '6mm', lineHeight: 1.3 }, { fontFamily: F.amiri, fontSize: '6mm', lineHeight: 1.2 }),
    date: (l, p) => {
      const t = numericDate(p, l === 'en' ? ' · ' : ' / ');
      return t ? { text: t, s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '5.2mm', letterSpacing: '.18em' }, { fontFamily: F.reem, fontWeight: 500, fontSize: '5.6mm', letterSpacing: '.08em' }) } : null;
    },
    time: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.4mm', marginTop: '2.5mm', ...caps('.24em') }, { fontFamily: F.amiri, fontSize: '4mm', marginTop: '2mm' }),
    venue: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.4mm', marginTop: '4mm', lineHeight: 1.8, ...caps('.24em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '4.4mm', marginTop: '3mm' }),
  },
  'cornflower-slim': {
    intro: (l, p) => ({
      lines: occasionLines('ours', l, p.occasion, p.eventWording),
      s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '3.4mm', lineHeight: 1.6, margin: '5mm 0 3mm', ...caps('.22em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '4.8mm', lineHeight: 1.5, margin: '4mm 0 2mm' }),
    }),
    name: (l, t) => latinOr(l, { fontFamily: F.garamond, fontSize: sized(7.6, t, 9), ...caps('.2em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(12, t, 7), lineHeight: 1.2 }),
    and: (l) => latinOr(l, { fontFamily: F.pinyon, fontSize: '5.5mm', lineHeight: 1.3 }, { fontFamily: F.amiri, fontSize: '5.5mm', lineHeight: 1.2 }),
    date: (l, p) => {
      const d = p.event.date;
      return d ? { text: `${d.day}\u00a0 ${d.month}\u00a0 ${d.year}`, s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '4.4mm', ...caps('.18em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '5mm' }) } : null;
    },
    time: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.1mm', marginTop: '2mm', ...caps('.26em') }, { fontFamily: F.amiri, fontSize: '3.8mm', marginTop: '1.5mm' }),
    venue: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '3.2mm', marginTop: '5mm', ...caps('.2em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '4.4mm', marginTop: '4mm' }),
  },
  'cornflower-frame': {
    intro: (l, p) => ({
      lines: [occasionLines('of', l, p.occasion, p.eventWording).join(' ')],
      s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '3.6mm', marginBottom: '4mm', ...caps('.26em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '5.2mm', marginBottom: '3mm' }),
    }),
    name: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: sized(10, t, 7), ...caps('.24em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(14, t, 7), lineHeight: 1.2 }),
    and: (l) => latinOr(l, { fontFamily: F.pinyon, fontSize: '6mm', lineHeight: 1.3 }, { fontFamily: F.amiri, fontSize: '6mm', lineHeight: 1.2 }),
    date: (l, p) => {
      const d = p.event.date;
      if (!d) return null;
      return { text: l === 'en' ? `${d.month} ${d.day}, ${d.year}` : `${d.day}\u00a0 ${d.month}\u00a0 ${d.year}`, s: latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '4.4mm', ...caps('.16em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '5mm' }) };
    },
    time: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.4mm', marginTop: '2mm', ...caps('.24em') }, { fontFamily: F.amiri, fontSize: '4mm', marginTop: '2mm' }),
    venue: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.5mm', marginTop: '4mm', lineHeight: 1.8, ...caps('.22em') }, { fontFamily: F.reem, fontWeight: 500, fontSize: '4.4mm', marginTop: '3mm' }),
  },
};

export function StyledCardFront({ styleKey, src, ...p }: PrintCardProps & { styleKey: CardStyleKey; src: string }) {
  const style = CARD_STYLES[styleKey];
  const l = localeOf(p);
  const { a, b } = namesOf(p.fields);
  const venue = p.fields.venue_name || null;
  const [top, bottom, left, right] = style.frontBox;
  const box = { top, bottom, left, right };
  // The references' other lines (owner, 2026-12-18: «add them all»), each its own piece the owner can move or hide.
  const ln = cardLines(l, p.occasion, { couple: Boolean(a && b), qr: Boolean(p.qrDataUrl) });
  let body: React.ReactNode;

  if (styleKey === 'blue-sprig') {
    const name = (t: string): Css => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: sized(9.6, t, 14), lineHeight: 1.1, ...caps('.05em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(14, t, 8), lineHeight: 1.15 });
    const line: Css = latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.8mm', lineHeight: 1.5, ...caps('.16em') }, { fontFamily: F.amiri, fontSize: '4.4mm', lineHeight: 1.5 });
    const invite = occasionLines('invite', l, p.occasion, p.eventWording);
    body = (
      <>
        {a ? <T c="xc-together" s={{ ...line, marginBottom: '4mm' }}>{TOGETHER_WORDS[l][b ? 'two' : 'one']}</T> : null}
        {a ? <T c="xc-name" as="h1" s={name(a)}>{a}</T> : null}
        {a && b ? <SwashAnd ink={style.ink} word={andWord(p, l)} font={l === 'en' ? F.pinyon : F.amiri} /> : null}
        {b ? <T c="xc-name" as="h1" s={name(b)}>{b}</T> : null}
        {a ? <T c="xc-invite" s={{ ...line, marginTop: '4mm' }}><Lines lines={invite} /></T> : null}
        <DateRow p={p} l={l} ink={style.ink} />
        {venue ? <T c="xc-venue" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '3mm', marginTop: '6mm', ...caps('.16em') }, { fontFamily: F.reem, fontWeight: 600, fontSize: '5mm', marginTop: '6mm' })}>{venue}</T> : null}
        <T c="xc-reception" s={latinOr(l, { fontFamily: F.pinyon, fontSize: '5mm', marginTop: '3mm' }, { fontFamily: F.amiri, fontSize: '4mm', marginTop: '2.5mm' })}>{ln.reception}</T>
        <Rule ink={style.ink} width={26} />
        {ln.rsvp ? <T c="xc-rsvp" s={tiny(l, 2, 3.6, { marginTop: '4mm' })}>{ln.rsvp}</T> : null}
        {ln.rsvpHow ? <T c="xc-rsvp-how" s={tiny(l, 1.9, 3.3)}>{ln.rsvpHow}</T> : null}
      </>
    );
  } else if (styleKey === 'white-roses') {
    const [w1, w2, w3] = welcomeWords(l, p.occasion, p.eventWording);
    const both = a && b ? `${a}${l === 'en' ? ' & ' : ` ${andWord(p, l)} `}${b}` : a;
    const date = numericDate(p, l === 'en' ? '.' : ' / ');
    const small: Css = latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '3mm', ...caps('.18em') }, { fontFamily: F.amiri, fontSize: '4.2mm' });
    body = (
      <>
        <T c="xc-welcome" as="h2" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '13mm', lineHeight: 1, ...caps('.05em') }, { fontFamily: F.reem, fontWeight: 600, fontSize: '9mm', lineHeight: 1.3 })}>{w1}</T>
        <T c="xc-welcome" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '4.2mm', marginTop: '2.5mm', ...caps('.2em') }, { fontFamily: F.amiri, fontSize: '5mm', marginTop: '1mm' })}>{w2}</T>
        <T c="xc-welcome" s={latinOr(l, { fontFamily: F.vibes, fontSize: sized(19, w3, 12, 0.55), lineHeight: 1.05, textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(13, w3, 14, 0.6), lineHeight: 1.3, textWrap: 'balance' })}>{w3}</T>
        <Ornament style={style} margin="3mm 0 5mm" />
        {both ? <T c="xc-names" as="h1" s={latinOr(l, { fontFamily: F.vibes, fontSize: sized(13, both, 18, 0.45), lineHeight: 1.15, textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(10, both, 16, 0.45), lineHeight: 1.3, textWrap: 'balance' })}>{both}</T> : null}
        {date ? <T c="xc-date" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '6.5mm', letterSpacing: '.12em', marginTop: '4mm' }, { fontFamily: F.reem, fontWeight: 600, fontSize: '6mm', marginTop: '3mm' })}>{date}</T> : null}
        {atTime(p, l) ? <T c="xc-time" s={{ ...small, marginTop: '2mm' }}>{atTime(p, l)}</T> : null}
        {venue ? <T c="xc-venue" s={{ ...small, marginTop: '1.5mm' }}>{venue}</T> : null}
        <LeafRule ink={style.ink} />
        <T c="xc-thanks" s={latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontWeight: 500, fontSize: '3.8mm', marginTop: '4mm', maxWidth: '84mm', textWrap: 'balance' }, { fontFamily: F.amiri, fontSize: '4.2mm', marginTop: '3mm', maxWidth: '84mm', textWrap: 'balance' })}>{ln.thanks}</T>
      </>
    );
  } else if (styleKey === 'rose-arch') {
    const name = (t: string): Css => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: sized(12, t, 8), lineHeight: 1.1 }, { fontFamily: F.amiri, fontWeight: 700, fontSize: sized(15, t, 6), lineHeight: 1.3 });
    const lines = [p.event.date?.full ?? null, atTime(p, l), venue].filter((x): x is string => !!x);
    const [invite, of] = occasionLines('we-invite-of', l, p.occasion, p.eventWording);
    body = (
      <>
        {a && invite ? <T c="xc-invite" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '4.2mm', lineHeight: 1.4 }, { fontFamily: F.naskh, fontSize: '4.2mm', lineHeight: 1.6 })}>{invite}</T> : null}
        {a && of ? <T c="xc-of" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '6mm', lineHeight: 1.3, marginBottom: '3mm' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '6.5mm', lineHeight: 1.5, marginBottom: '2mm' })}>{of}</T> : null}
        {a ? <T c="xc-name" as="h1" s={name(a)}>{a}</T> : null}
        {a && b ? <T c="xc-and" s={latinOr(l, { fontFamily: F.pinyon, fontSize: '9mm', lineHeight: 1 }, { fontFamily: F.amiri, fontSize: '5mm', lineHeight: 1 })}>&amp;</T> : null}
        {b ? <T c="xc-name" as="h1" s={name(b)}>{b}</T> : null}
        {lines.map((t, i) => (
          <T key={i} c="xc-detail" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '3.8mm', lineHeight: 1.6, marginTop: i ? 0 : '4mm' }, { fontFamily: F.naskh, fontSize: '3.6mm', lineHeight: 1.75, marginTop: i ? 0 : '2mm', opacity: 0.85 })}>
            {t}
          </T>
        ))}
      </>
    );
  } else {
    const spec = FRONTS[styleKey];
    const date = spec.date?.(l, p) ?? null;
    const time = atTime(p, l);
    const orn = <Ornament style={style} margin={styleKey === 'plum-gold' ? '3mm 0' : '5mm 0'} />;
    const plum = styleKey === 'plum-gold';
    const slim = styleKey === 'cornflower-slim';
    // The reference's own words before the names: «The wedding of», «We invite you to our wedding», …
    const intro = a ? spec.intro?.(l, p) ?? null : null;
    body = (
      <>
        {plum ? <T c="xc-bismillah" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 700, fontSize: '2.6mm', lineHeight: 1.5, ...caps('.12em') }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '5mm', lineHeight: 1.4 })}><Lines lines={BISMILLAH[l]} /></T> : null}
        {styleKey === 'cornflower-slim' && a && b ? <Monogram ink={style.ink} a={[...a][0]!} b={[...b][0]!} font={l === 'en' ? F.pinyon : F.reem} and={l === 'en' ? null : andWord(p, l)} /> : null}
        {intro ? <T c="xc-intro" s={intro.s}><Lines lines={intro.lines} /></T> : null}
        {a ? <T c="xc-name" as="h1" s={{ ...spec.name(l, a), marginTop: styleKey === 'cornflower-slim' && !intro ? '5mm' : undefined }}>{a}</T> : null}
        {a && b ? <T c="xc-and" s={spec.and(l)}>{plum && ln.joined ? ln.joined : andWord(p, l)}</T> : null}
        {b ? <T c="xc-name" as="h1" s={spec.name(l, b)}>{b}</T> : null}
        {orn}
        {plum && date ? <T c="xc-on" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '3.4mm', marginBottom: '1mm' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '4.4mm' })}>{GOD_WILLING_ON[l]}</T> : null}
        {date ? <T c="xc-date" s={date.s}>{date.text}</T> : null}
        {time && spec.time ? <T c="xc-time" s={spec.time(l)}>{slim ? `${ln.gather} ${p.event.time}` : time}</T> : null}
        {venue ? <T c="xc-venue" s={spec.venue(l)}>{venue}</T> : null}
        {plum ? <T c="xc-followed" s={tiny(l, 2.4, 3.8, { textTransform: 'none', letterSpacing: '.04em', marginInlineEnd: 0, marginTop: '1mm' })}>{ln.followed}</T> : null}
        {plum ? orn : null}
        {plum ? <T c="xc-presence" s={latinOr(l, { fontFamily: F.garamond, fontWeight: 700, fontSize: '2.6mm', lineHeight: 1.6, maxWidth: '84mm', textWrap: 'balance', ...caps('.1em') }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '4.2mm', lineHeight: 1.5 })}>{PRESENCE[l]}</T> : null}
        {slim && ln.confirm ? (
          <T c="xc-confirm" s={tiny(l, 1.9, 3.4, { marginTop: '6mm', padding: '1.6mm 5mm', border: `.25mm solid ${style.ink}`, borderRadius: '6mm' })}>{ln.confirm}</T>
        ) : null}
      </>
    );
  }
  return (
    <Paper src={src} dir={p.dir} lang={p.lang} ink={style.ink}>
      <Box box={box} justify="center">
        {body}
      </Box>
    </Paper>
  );
}

/** One style's back: its title, paragraph and names, the ornament after the title (and after the names), the QR size. */
type BackSpec = {
  title: (l: Locale) => Css;
  message: (l: Locale, text: string) => Css;
  /** The names under the paragraph (`text`: both names, for their length). */
  names: (l: Locale, text: string) => Css;
  /** The word between the names: «&» in a script face, «and», or the language's own. */
  join: (l: Locale, and: string) => React.ReactNode;
  ornament?: number;
  ornamentAfterNames?: boolean;
  qr: { size: number; gap: number; caption: number };
};

const script = (t: string) => <span style={{ fontFamily: F.pinyon, fontSize: '1.05em', letterSpacing: 0, textTransform: 'none', fontStyle: 'normal' }}>{t}</span>;
const arabicJoin = (and: string) => ` ${and} `;

const BACKS: Record<CardStyleKey, BackSpec> = {
  'white-roses': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '8mm', ...caps('.16em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '10mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: messageSize(5.4, t, 110), lineHeight: 1.45, maxWidth: '100mm' }, { fontFamily: F.amiri, fontSize: messageSize(5, t, 90), lineHeight: 1.8, maxWidth: '100mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.vibes, fontSize: sized(14, t, 20, 0.45), marginTop: '4mm', lineHeight: 1.15, textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(9, t, 28, 0.45), marginTop: '5mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? ' & ' : arabicJoin(and)),
    ornament: 46,
    qr: { size: 18, gap: 9, caption: 30 },
  },
  'blue-sprig': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '10mm', ...caps('.1em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '11mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontSize: messageSize(5, t, 110), lineHeight: 1.6, maxWidth: '98mm', marginTop: '7mm' }, { fontFamily: F.amiri, fontSize: messageSize(5, t, 90), lineHeight: 1.8, maxWidth: '100mm', marginTop: '6mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontWeight: 500, fontSize: sized(7, t, 40, 0.45), marginTop: '7mm', textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 600, fontSize: sized(7.5, t, 34, 0.45), marginTop: '6mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? <> {script('&')} </> : arabicJoin(and)),
    qr: { size: 19, gap: 9, caption: 30 },
  },
  'plum-gold': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '7.6mm', ...caps('.08em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '10mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: messageSize(4.7, t, 110), lineHeight: 1.5, maxWidth: '96mm' }, { fontFamily: F.amiri, fontSize: messageSize(5, t, 90), lineHeight: 1.8, maxWidth: '98mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.vibes, fontSize: sized(10, t, 32, 0.45), marginTop: '5mm', textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 700, fontSize: sized(8, t, 32, 0.45), marginTop: '5mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? ' & ' : arabicJoin(and)),
    ornament: 42,
    ornamentAfterNames: true,
    qr: { size: 17, gap: 9, caption: 30 },
  },
  'ivory-poppy': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '7.4mm', ...caps('.3em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '10mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: messageSize(4.6, t, 110), lineHeight: 1.55, maxWidth: '86mm' }, { fontFamily: F.amiri, fontSize: messageSize(5, t, 80), lineHeight: 1.8, maxWidth: '88mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.garamond, fontSize: sized(9, t, 28, 0.45), letterSpacing: '.07em', marginTop: '5mm', textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 600, fontSize: sized(8, t, 30, 0.45), marginTop: '5mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? <> {script('&')} </> : arabicJoin(and)),
    ornament: 24,
    qr: { size: 17, gap: 7, caption: 28 },
  },
  'rose-arch': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '8mm' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: '9mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontSize: messageSize(4, t, 100), lineHeight: 1.55, marginTop: '3mm' }, { fontFamily: F.naskh, fontSize: messageSize(3.9, t, 90), lineHeight: 1.75, marginTop: '3mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: sized(7, t, 24, 0.45), marginTop: '3mm', textWrap: 'balance' }, { fontFamily: F.amiri, fontWeight: 700, fontSize: sized(9, t, 18, 0.45), marginTop: '2mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? ' & ' : arabicJoin(and)),
    qr: { size: 15, gap: 4, caption: 23 },
  },
  'cornflower-slim': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '6.6mm', ...caps('.24em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '9mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontWeight: 500, fontSize: messageSize(4.3, t, 100), lineHeight: 1.55, maxWidth: '72mm' }, { fontFamily: F.amiri, fontSize: messageSize(4.6, t, 70), lineHeight: 1.8, maxWidth: '74mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: sized(5.8, t, 32, 0.45), letterSpacing: '.05em', marginTop: '6mm', textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 600, fontSize: sized(7, t, 26, 0.45), marginTop: '5mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? <> {script(and)} </> : arabicJoin(and)),
    ornament: 22,
    qr: { size: 16, gap: 5, caption: 26 },
  },
  'cornflower-frame': {
    title: (l) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: '6.8mm', ...caps('.28em') }, { fontFamily: F.reem, fontWeight: 700, fontSize: '10mm' }),
    message: (l, t) => latinOr(l, { fontFamily: F.garamond, fontStyle: 'italic', fontWeight: 500, fontSize: messageSize(4.6, t, 110), lineHeight: 1.55, maxWidth: '88mm' }, { fontFamily: F.amiri, fontSize: messageSize(5, t, 80), lineHeight: 1.8, maxWidth: '90mm' }),
    names: (l, t) => latinOr(l, { fontFamily: F.garamond, fontWeight: 500, fontSize: sized(7, t, 26, 0.45), marginTop: '6mm', ...caps('.14em'), textWrap: 'balance' }, { fontFamily: F.reem, fontWeight: 600, fontSize: sized(8, t, 30, 0.45), marginTop: '5mm', textWrap: 'balance' }),
    join: (l, and) => (l === 'en' ? <> {script('&')} </> : arabicJoin(and)),
    ornament: 30,
    qr: { size: 17, gap: 7, caption: 28 },
  },
};

export function StyledCardBack({ styleKey, src, ...p }: PrintCardBackProps & { styleKey: CardStyleKey; src: string }) {
  const style = CARD_STYLES[styleKey];
  const spec = BACKS[styleKey];
  const l = localeOf(p);
  const { a, b } = namesOf(p.fields);
  const [top, left, right] = style.backBox;
  const orn = spec.ornament ? <Ornament style={style} width={spec.ornament} margin={spec.ornamentAfterNames ? '3mm 0 4mm' : '3.5mm 0 5mm'} /> : null;
  const tile = style.qrTile;
  const codes = [
    p.qrDataUrl ? { src: p.qrDataUrl, caption: p.labels.scanToOpen } : null,
    p.photoQrDataUrl ? { src: p.photoQrDataUrl, caption: p.labels.scanToSharePhotos } : null,
  ].filter((c): c is { src: string; caption: string } => !!c);
  const caption: Css = latinOr(l, { fontFamily: F.garamond, fontWeight: 600, fontSize: '2.2mm', lineHeight: 1.45, ...caps('.14em') }, { fontFamily: F.amiri, fontSize: '2.9mm', lineHeight: 1.4 });
  const names = a && b ? <>{a}{spec.join(l, andWord(p, l))}{b}</> : a;
  return (
    <Paper src={src} dir={p.dir} lang={p.lang} ink={style.ink}>
      {/* The title, the paragraph and the names follow each other: a short paragraph keeps the names close under it. */}
      <Box box={{ top, bottom: 1 - style.qrTop + 0.015, left, right }} justify="flex-start">
        {p.title ? <T c="xc-title" as="h2" s={spec.title(l)}>{p.title}</T> : null}
        {orn}
        {p.message ? <T c="xc-message" s={{ whiteSpace: 'pre-line', ...spec.message(l, p.message) }}>{p.message}</T> : null}
        {/* Their signatures in place of the names when they drew them (owner, 2026-12-22), in the card's own ink. */}
        {p.signatures.length ? (
          <div className="xc-signatures" style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '6mm', marginTop: '4mm', width: '100%' }}>
            {p.signatures.map((sig, i) => (
              <span
                key={i}
                style={{
                  display: 'block',
                  width: p.signatures.length > 1 ? '34mm' : '48mm',
                  height: '16mm',
                  backgroundColor: style.ink,
                  WebkitMaskImage: `url("${sig.src}")`,
                  maskImage: `url("${sig.src}")`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
            ))}
          </div>
        ) : names ? (
          <T c="xc-names" s={spec.names(l, [a, b].filter(Boolean).join(' & '))}>{names}</T>
        ) : null}
        {spec.ornamentAfterNames && (names || p.signatures.length) ? <Ornament style={style} width={spec.ornament} margin="3mm 0 0" /> : null}
      </Box>
      {/* The QR codes, held where they are whatever the paragraph's length. */}
      {codes.length ? (
        <div style={{ position: 'absolute', top: `${style.qrTop * 100}%`, left: `${left * 100}%`, right: `${right * 100}%`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: mm(spec.qr.gap) }}>
          {codes.map((c) => (
            <figure key={c.src.slice(-24)} style={{ margin: 0, display: 'grid', justifyItems: 'center', gap: '2mm', width: mm(spec.qr.caption) }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- print document, data URL */}
              <img
                src={c.src}
                alt=""
                style={{
                  display: 'block',
                  width: mm(spec.qr.size),
                  height: mm(spec.qr.size),
                  ...(tile ? { background: tile.light, padding: '1.6mm', borderRadius: '1mm', outline: `.3mm solid ${style.ink}`, outlineOffset: '.8mm', boxSizing: 'content-box' } : {}),
                }}
              />
              <figcaption style={{ ...caption, textAlign: 'center', color: style.ink }}>{c.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </Paper>
  );
}
