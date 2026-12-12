import { z } from 'zod';

/**
 * Website looks (owner, 2026-12-12): seasonal looks for the customer pages. Shared by the server (validation, which
 * look shows) and Admin's form (the colours and their normal values). See src/server/looks/looks.ts.
 */

/** The storefront's colours a look can change (`--color-<key>` in globals.css), with the normal look's values. */
export const LOOK_COLORS = {
  canvas: '#f6ece6',
  surface: '#fffdfb',
  paper: '#fbf6f1',
  ink: '#2b1a1e',
  heading: '#3a1520',
  muted: '#5e4a4f',
  line: '#e3cfc6',
  accent: '#6e1f33',
  'accent-deep': '#4a1322',
  'accent-ink': '#f6ece6',
  blush: '#f4ddd6',
  sand: '#e8dcc8',
  plum: '#2b1b33',
  gold: '#a8834f',
  'gold-soft': '#d9b77c',
} as const;
export type LookColor = keyof typeof LOOK_COLORS;
export const LOOK_COLOR_KEYS = Object.keys(LOOK_COLORS) as LookColor[];

/** The site's own fonts a look can pick (no upload needed), as CSS font-family lists. */
export const BUILTIN_FONTS = {
  vazirmatn: "'Vazirmatn Variable', 'Noto Sans Arabic Variable', system-ui, sans-serif",
  noto: "'Noto Sans Arabic Variable', 'Vazirmatn Variable', system-ui, sans-serif",
  aref: "'Aref Ruqaa', 'Vazirmatn Variable', serif",
} as const;
export type BuiltinFont = keyof typeof BUILTIN_FONTS;

export const EFFECT_KINDS = ['none', 'snow', 'petals', 'confetti', 'stars', 'hearts', 'leaves', 'picture'] as const;
export const EFFECT_AMOUNTS = ['few', 'some', 'many'] as const;

const hex = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^#[0-9a-f]{6}$/);
const assetId = z.uuid();
const font = z.union([z.object({ builtin: z.enum(['vazirmatn', 'noto', 'aref']) }), z.object({ asset: assetId })]);

export const lookDesign = z.object({
  colors: z.partialRecord(z.enum(LOOK_COLOR_KEYS as [LookColor, ...LookColor[]]), hex).optional(),
  fonts: z.object({ heading: font.optional(), body: font.optional() }).optional(),
  art: z
    .object({
      /** Replaces the brand's lettering at the top of every page. */
      logo: assetId.optional(),
      /** A decoration across the top of every page (e.g. a garland), drawn behind the menu. */
      header: assetId.optional(),
      /** The home page's top picture (computers; phones use `heroPhone` when given). */
      hero: assetId.optional(),
      heroPhone: assetId.optional(),
      /** `behind`: the picture behind the home page's own art; `replace`: the picture instead of it. */
      heroMode: z.enum(['behind', 'replace']).optional(),
      /** Behind every page: repeated (`tile`) or one picture over the whole window (`cover`). */
      background: assetId.optional(),
      backgroundMode: z.enum(['tile', 'cover']).optional(),
      /** How strongly the background shows, 5–100 %. */
      backgroundOpacity: z.number().int().min(5).max(100).optional(),
    })
    .optional(),
  effect: z
    .object({
      kind: z.enum(EFFECT_KINDS),
      /** The falling picture for `picture`. */
      picture: assetId.optional(),
      amount: z.enum(EFFECT_AMOUNTS),
      /** Also on phones (small screens get fewer pieces). */
      phones: z.boolean(),
    })
    .optional(),
});
export type LookDesignInput = z.infer<typeof lookDesign>;

/** Drops colours equal to the normal look's (so a look only keeps what it changes). */
export function onlyChangedColors(colors: Partial<Record<LookColor, string>>): Partial<Record<LookColor, string>> {
  return Object.fromEntries(Object.entries(colors).filter(([k, v]) => v && v.toLowerCase() !== LOOK_COLORS[k as LookColor])) as Partial<Record<LookColor, string>>;
}

export type LookTimes = { id: string; startsAt: Date | null; endsAt: Date | null };
export type LookChoice = 'auto' | 'default' | (string & {});

/** Whether a look's dates cover `now` (a look with no dates never shows by itself). */
export function onItsDates(look: Pick<LookTimes, 'startsAt' | 'endsAt'>, now: Date): boolean {
  if (!look.startsAt && !look.endsAt) return false;
  return (!look.startsAt || look.startsAt <= now) && (!look.endsAt || now <= look.endsAt);
}

/**
 * The look the customer pages show: the one switched on now (`choice` = its id), none (`default`), or (`auto`) the
 * look whose dates cover now; when several do, the one that started last (a shorter season inside a longer one).
 */
export function activeLook<T extends LookTimes>(looks: T[], choice: LookChoice, now: Date): T | null {
  if (choice === 'default') return null;
  if (choice !== 'auto') return looks.find((l) => l.id === choice) ?? null;
  const live = looks.filter((l) => onItsDates(l, now));
  live.sort((a, b) => (b.startsAt?.getTime() ?? -Infinity) - (a.startsAt?.getTime() ?? -Infinity));
  return live[0] ?? null;
}

/** A look's state in Admin: showing now, waiting for its dates, finished, or only when switched on. */
export function lookState(look: LookTimes, active: LookTimes | null, now: Date): 'live' | 'scheduled' | 'ended' | 'manual' {
  if (active?.id === look.id) return 'live';
  if (look.endsAt && look.endsAt < now) return 'ended';
  if (look.startsAt || look.endsAt) return 'scheduled';
  return 'manual';
}

/** Start of a Baghdad day (UTC+3) from YYYY-MM-DD; `end` = its last second. */
export function baghdadDay(day: string, end = false): Date {
  return new Date(`${day}T${end ? '23:59:59' : '00:00:00'}+03:00`);
}
/** The Baghdad day (YYYY-MM-DD) of a moment. */
export function baghdadDate(at: Date): string {
  return new Date(at.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}

/** How many pieces an effect draws on a computer (phones: half). */
export const EFFECT_COUNT = { few: 14, some: 26, many: 44 } as const;

/**
 * The effect's pieces, the same on every request (no difference between the server's page and the browser's):
 * where each starts (left %, 0–100), its size factor, how long it takes (s), its delay (s, negative = already on
 * the way) and its sway. A simple seeded generator.
 */
export function effectPieces(count: number, seed = 7) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, i) => ({
    i,
    left: Math.round(rnd() * 1000) / 10,
    size: Math.round((0.6 + rnd() * 0.8) * 100) / 100,
    duration: Math.round((9 + rnd() * 10) * 10) / 10,
    delay: -Math.round(rnd() * 190) / 10,
    sway: Math.round((rnd() * 2 - 1) * 60),
  }));
}

type Design = LookDesignInput;
const cssUrl = (u: string) => `url(${JSON.stringify(u)})`;
function fontFormatOf(url: string) {
  const ext = url.split('.').pop();
  return ext === 'woff2' ? 'woff2' : ext === 'woff' ? 'woff' : ext === 'otf' ? 'opentype' : 'truetype';
}

/**
 * The CSS a look lays over the normal one: its colours and fonts (the storefront's tokens), its uploaded fonts and the
 * picture behind every page. `urls`: asset id → address. Only validated values reach it (hex colours, asset ids).
 */
export function lookCss(design: Design, urls: Record<string, string>, opts: { background?: boolean } = {}): string {
  const vars: string[] = [];
  const faces: string[] = [];
  for (const [k, v] of Object.entries(design.colors ?? {})) if (/^#[0-9a-f]{6}$/i.test(v ?? '')) vars.push(`--color-${k}:${v}`);
  for (const slot of ['heading', 'body'] as const) {
    const f = design.fonts?.[slot];
    if (!f) continue;
    const token = slot === 'heading' ? '--font-display' : '--font-sans';
    if ('builtin' in f) vars.push(`${token}:${BUILTIN_FONTS[f.builtin]}`);
    else if (urls[f.asset]) {
      const family = `bahja-look-${slot}`;
      faces.push(`@font-face{font-family:'${family}';src:${cssUrl(urls[f.asset]!)} format('${fontFormatOf(urls[f.asset]!)}');font-display:swap}`);
      vars.push(`${token}:'${family}',${BUILTIN_FONTS[slot === 'heading' ? 'aref' : 'vazirmatn']}`);
    }
  }
  const out = [...faces];
  if (vars.length) out.push(`:root{${vars.join(';')}}`);
  const bg = design.art?.background && urls[design.art.background];
  if (bg && opts.background !== false) {
    const cover = design.art?.backgroundMode === 'cover';
    const opacity = (design.art?.backgroundOpacity ?? 100) / 100;
    out.push(
      `body::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:${cssUrl(bg)};` +
        `background-repeat:${cover ? 'no-repeat' : 'repeat'};background-size:${cover ? 'cover' : 'auto'};background-position:center top;opacity:${opacity}}`,
    );
  }
  return out.join('\n');
}

/** The look a customer page wears, as the storefront's components get it (from the page or layout). */
export type WornLook = { id: string; name: string; design: LookDesignInput; urls: Record<string, string>; preview: boolean };
