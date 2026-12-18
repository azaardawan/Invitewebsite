/**
 * Talking to a tour's waiter (owner, 2026-12-15): the visitor taps «Talk to the waiter», he comes over and offers
 * choices; each choice has its ready reply. «I have a code» takes one of the owner's codes (Admin → Tours → the tour →
 * The waiter's words); a code starts an action (KOUP: the boss comes out of the men's room and punches or kicks the
 * waiter). Before it, the waiter pleads for mercy and the visitor answers: spare him (nothing happens, the code is not
 * used up) or no mercy (the scene). Afterwards he says one of the owner's lines, in turn.
 *
 * The words are the owner's (Badini, editable in Admin, kept on `tours.waiter`); the choices' order is fixed here.
 * The codes never reach the visitor's browser: the server checks them (`src/server/tours/waiter.ts`).
 */

/** The choices, and which choices follow each reply. */
export const WAITER_TOPICS = ['start', 'order', 'rec', 'cold', 'nocof', 'sweet', 'hours', 'where', 'about', 'code', 'bye'] as const;
export type WaiterTopic = (typeof WAITER_TOPICS)[number];

export const WAITER_NEXT: Record<WaiterTopic, WaiterTopic[]> = {
  start: ['order', 'rec', 'hours', 'where', 'about', 'code', 'bye'],
  order: ['start'],
  rec: ['cold', 'nocof', 'sweet', 'order'],
  cold: ['order', 'start'],
  nocof: ['order', 'start'],
  sweet: ['order', 'start'],
  hours: ['start'],
  where: ['start'],
  about: ['start'],
  code: ['start'],
  bye: [],
};

/** What a code does. */
export const WAITER_ACTS = ['punch', 'kick'] as const;
export type WaiterAct = (typeof WAITER_ACTS)[number];

export type WaiterCode = {
  /** Its own id (kept when the code's text changes). */
  id: string;
  code: string;
  act: WaiterAct;
  /** Once per visitor (true), or every time. */
  once: boolean;
  /** The last day it works (YYYY-MM-DD, Baghdad), or empty. */
  until: string;
  on: boolean;
};

export type WaiterWords = {
  /** Each choice: the visitor's button (`ask`; the greeting has none) and the waiter's reply (`say`). */
  topics: Record<WaiterTopic, { ask: string; say: string }>;
  /** The button back to the first choices. */
  other: string;
  /** After goodbye: talk again. */
  again: string;
  /** Wrong code: one at random, never the same twice in a row. */
  wrong: string[];
  used: string;
  expired: string;
  /** He pleads for mercy (one at random), and the visitor's two answers. */
  plea: string[];
  spare: string;
  noMercy: string;
  /** Spared. */
  thanks: string;
  /** Back on his feet: one in turn. */
  after: string[];
  /** No room for the scene here now (the code is kept). */
  busy: string;
};

export type WaiterTalk = WaiterWords & { codes: WaiterCode[] };

/** The owner's words (Badini, approved 2026-12-15). */
export const DEFAULT_WAITER_WORDS: WaiterWords = {
  topics: {
    start: { ask: '', say: 'ب خێر بێی بۆ کۆپێ! ئەز چ بۆ تە بکەم؟' },
    order: { ask: 'دێ تشتەکی داخواز کەم', say: 'ب سەر چاڤا! ئەڤە مینیویێ مە یە، چ بۆ تە بینم؟' },
    rec: { ask: 'تو چ پێشنیار دکەی؟', say: 'ئەگەر حەز ژ قەهوێ دکەی، سپانیش لاتێیێ مە ژ هەمییان خۆشترە.' },
    cold: { ask: 'تشتەکێ سار', say: 'ئایس کەرەمێل لاتێ یان پیچ ئایس تی، هەردوو گەلەک دهێنە داخوازکرن.' },
    nocof: { ask: 'بێ قەهوە', say: 'هۆت چۆکلێت، کەرەک، یان قەهوا قەزوانێ یا کوردی.' },
    sweet: { ask: 'تشتەکێ شرین', say: 'میلکشەیکا لۆتوس یان نوتێلا، تو پەشێمان نابی!' },
    hours: { ask: 'دەمێ کارکرنێ هەوە چەندە؟', say: 'ئەم هەمی رۆژان ژ دەمژمێر … هەتا … ڤەکرینە.' },
    where: {
      ask: 'هوین ل کیرێ نە؟',
      say: 'ئەم نێزیکی نەخۆشخانا ئازادی ینە، پشتی تو ژ نک نەخۆشخانا زارۆکان یا هیڤی دبۆری. نەخشە ل بایۆیا ئینستاگرامێ مە یە.',
    },
    about: { ask: 'دەربارەی کۆپێ بێژە', say: 'کۆپ جهەکێ ئارامە بۆ قەهوە، خواندن و کارکرنێ. …' },
    code: { ask: 'کۆدەکێ من هەیە', say: 'کۆدێ خۆ بنڤیسە.' },
    bye: { ask: 'سوپاس، خاترا تە', say: 'ب خێر بچی! دیسا وەرە کۆپێ.' },
  },
  other: 'تشتەکێ دی',
  again: 'دیسا ئاخڤتن',
  wrong: [
    'ببورە، ئەڤ کۆدە نە دروستە. جارەکا دی تاقی بکە.',
    'هممم… ئەڤ کۆدە نە دروستە، بەلێ هەولا تە جوان بوو!',
    'ئەڤ کۆدە نە یێ مە یە. دبیت یێ کافێیەکا دی بیت؟',
    'باریستایێ مە بەرێ خۆ دا ڤی کۆدی و کەنی. نە دروستە!',
    'ئەگەر ئەڤ کۆدە دروست بایە، دا کووکیەکێ بۆ تە ئینم… بەلێ نە دروستە.',
    'ئەڤ کۆدە وەکی ئێسپرێسۆیێ بێ شەکر تەحلە! جارەکا دی تاقی بکە.',
    'ئەز گارسۆنم، نە جادووگەر! کۆدەکێ دروست بنڤیسە.',
  ],
  used: 'تە ئەڤ کۆدە بەری نوکە بکارئینا.',
  expired: 'دەمێ ڤی کۆدی ب دویماهی هاتیە.',
  plea: [
    'تکایە نە! هێشتا مووچێ ڤێ هەیڤێ من وەرنەگرتیە!',
    'ل مالێ سێ پشیکێن من هەنە، کێ دێ خوارنێ دەتە وان؟',
    'بەس ڤێ جارێ ببورە، سۆز ددەم ل سەر کەفا قەهوا تە دلەکی بکێشم!',
    'ئەز تنێ گارسۆنم! هەمی گونەه یا باریستای یە!',
  ],
  spare: 'باشە، ڤێ جارێ ببورە',
  noMercy: 'نەخێر، چ دلۆڤانی نینە!',
  thanks: 'سوپاس! دلێ تە ژ شەکرا مە شرینترە.',
  after: [
    'ئەڤە ژی دێ چیتە سەر حسابا تە!',
    'باشە… قەهوا تە ژ نوکە پێڤە بێ شەکرە.',
    'ئەڤ کۆدە ژ ئێسپرێسۆیێ مە بهێزتر بوو!',
    'باریستا، تو ژی دکەنی؟ دێ بینین مووچێ تە ڤێ هەیڤێ!',
    'هەر کەسێ ئەڤ کۆدە نڤیسی، کووکیا وی چوو.',
  ],
  busy: 'خودان نوکە مژویلە، پشتی کێمەکێ دیسا تاقی بکە.',
};

/** A tour's words, whatever it saved (missing ones from the defaults). */
export function waiterWords(saved: Partial<WaiterWords> | null | undefined): WaiterWords {
  const d = DEFAULT_WAITER_WORDS;
  const s = saved ?? {};
  const topics = Object.fromEntries(WAITER_TOPICS.map((k) => [k, { ...d.topics[k], ...(s.topics?.[k] ?? {}) }])) as WaiterWords['topics'];
  const list = (v: string[] | undefined, def: string[]) => {
    const l = (v ?? []).filter((x) => x.trim());
    return l.length ? l : def;
  };
  return {
    topics,
    other: s.other || d.other,
    again: s.again || d.again,
    wrong: list(s.wrong, d.wrong),
    used: s.used || d.used,
    expired: s.expired || d.expired,
    plea: list(s.plea, d.plea),
    spare: s.spare || d.spare,
    noMercy: s.noMercy || d.noMercy,
    thanks: s.thanks || d.thanks,
    after: list(s.after, d.after),
    busy: s.busy || d.busy,
  };
}

/** A reply still holding the owner's «…» (not filled in yet): its choice isn't offered. */
export const unfinished = (say: string) => !say.trim() || say.includes('…');

/** A code as typed or kept: Arabic and Persian digits as Western ones, no spaces, upper case. */
export function normCode(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/\s+/g, '')
    .toUpperCase();
}

/** Today in Baghdad (UTC+3), YYYY-MM-DD. */
export function baghdadDay(now = new Date()): string {
  return new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}

/** Picks one of `n` at random, never `last` again (when there are two or more). */
export function pickOther(n: number, last: number, rnd = Math.random): number {
  if (n <= 1) return 0;
  const i = Math.floor(rnd() * (n - 1));
  return last >= 0 && last < n && i >= last ? i + 1 : i;
}
