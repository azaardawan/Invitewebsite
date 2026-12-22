import type { EventWords } from '@/catalog/occasion-wording';

/**
 * Card styles (owner, 2026-12-16): six separate cards built from the references the owner sent, each with its own
 * layout and typefaces, drawn by the platform on the card's artwork (src/components/print/StyledCard.tsx). A separate
 * card with a `style` (Admin → Cards → the card) is written this way instead of the plain artwork layout. The front has
 * no QR code; the back has the title, the paragraph, the names under it and the QR codes held at the bottom.
 * Latin typefaces in English; Arabic, Sorani and Badini in Reem Kufi (names, titles) and Amiri (text).
 * Kurdish names: docs/translations/KURDISH_REVIEW.md.
 */

export const CARD_STYLE_KEYS = ['blue-sprig', 'plum-gold', 'ivory-poppy', 'rose-arch', 'cornflower-slim', 'cornflower-frame', 'white-roses'] as const;
export type CardStyleKey = (typeof CARD_STYLE_KEYS)[number];

export type CardStyle = {
  key: CardStyleKey;
  name: { ar: string; en: string; ckb: string; bdn: string };
  /** Trim size (mm); the back is printed upright, the same size. */
  sizeMm: readonly [number, number];
  /** The artwork the card starts with (public/card-styles/, both sides); the owner can replace it in Admin. */
  art: string;
  /**
   * The front's own artwork when the reference's front differs from its back (public/card-styles/; owner, 2026-12-22:
   * C3's poppies take more room on the front); the back keeps `art`.
   */
  frontArt?: string;
  /** Text colour; the QR codes are drawn in it. */
  ink: string;
  /** Dark paper: the QR codes on a light tile (`light`), in `dark`. */
  qrTile?: { dark: string; light: string };
  /** Where the words go on the front (share of the card from the top, bottom, left, right), inside the artwork's frame. */
  frontBox: readonly [number, number, number, number];
  /** The back's words: from the top, left and right; they end above the QR codes. */
  backBox: readonly [number, number, number];
  /** Where the QR codes' row starts (share of the card's height from the top): held there whatever the paragraph's length. */
  qrTop: number;
  /** The ornament between texts (public/card-styles/), its width on the front (mm); none = a drawn rule. */
  ornament?: { src: string; widthMm: number };
};

export const CARD_STYLES: Record<CardStyleKey, CardStyle> = {
  'blue-sprig': {
    key: 'blue-sprig',
    name: { ar: 'الغصن الأزرق', en: 'Blue sprig', ckb: 'لقی شین', bdn: 'چقلێ شین' },
    sizeMm: [148, 210],
    art: 'art-blue-sprig.jpg',
    ink: '#4a6283',
    frontBox: [0.18, 0.09, 0.11, 0.11],
    backBox: [0.27, 0.12, 0.12],
    qrTop: 0.6,
  },
  'plum-gold': {
    key: 'plum-gold',
    name: { ar: 'الخمري والذهبي', en: 'Plum and gold', ckb: 'مۆر و زێڕین', bdn: 'مۆر و زێڕین' },
    sizeMm: [148, 210],
    art: 'art-plum-gold.jpg',
    ink: '#ecd9a6',
    qrTile: { dark: '#3c1a30', light: '#f4e8c8' },
    frontBox: [0.085, 0.09, 0.12, 0.12],
    backBox: [0.21, 0.13, 0.13],
    qrTop: 0.64,
    ornament: { src: 'orn-2.png', widthMm: 46 },
  },
  'ivory-poppy': {
    key: 'ivory-poppy',
    name: { ar: 'شقائق عاجية', en: 'Ivory poppies', ckb: 'گوڵاڵەی عاجی', bdn: 'گولالێن عاجی' },
    sizeMm: [148, 210],
    art: 'art-ivory-poppy.jpg',
    // The front as the reference draws it: tall poppies down the left and a large one at the bottom right; the words
    // sit in the paper beside them.
    frontArt: 'art-ivory-poppy-front.jpg',
    ink: '#9a7a4c',
    frontBox: [0.17, 0.33, 0.43, 0.17],
    backBox: [0.2, 0.17, 0.17],
    qrTop: 0.6,
    ornament: { src: 'orn-3.png', widthMm: 26 },
  },
  'rose-arch': {
    key: 'rose-arch',
    name: { ar: 'القوس الوردي', en: 'Rose arch', ckb: 'کەوانەی گوڵاوی', bdn: 'کەڤانێ گولاڤی' },
    sizeMm: [148, 210],
    art: 'art-rose-arch.jpg',
    ink: '#87433a',
    frontBox: [0.23, 0.29, 0.29, 0.29],
    backBox: [0.23, 0.29, 0.29],
    qrTop: 0.56,
  },
  'cornflower-slim': {
    key: 'cornflower-slim',
    name: { ar: 'الأزهار الزرقاء الطويلة', en: 'Slim cornflowers', ckb: 'گوڵە شینە درێژەکان', bdn: 'گولێن شین یێن درێژ' },
    sizeMm: [118, 210],
    art: 'art-cornflower-slim.jpg',
    ink: '#6b5747',
    frontBox: [0.08, 0.13, 0.17, 0.2],
    backBox: [0.23, 0.16, 0.19],
    qrTop: 0.6,
    ornament: { src: 'orn-5.png', widthMm: 24 },
  },
  'cornflower-frame': {
    key: 'cornflower-frame',
    name: { ar: 'إطار الأزهار الزرقاء', en: 'Cornflower frame', ckb: 'چوارچێوەی گوڵە شینەکان', bdn: 'چوارچوڤا گولێن شین' },
    sizeMm: [148, 210],
    art: 'art-cornflower-frame.jpg',
    ink: '#857558',
    frontBox: [0.22, 0.18, 0.18, 0.18],
    backBox: [0.22, 0.18, 0.18],
    qrTop: 0.58,
    ornament: { src: 'orn-6.png', widthMm: 34 },
  },
  // Jegr & Rand (owner, 2026-12-16): «Welcome to our Wedding» over the names on the front.
  'white-roses': {
    key: 'white-roses',
    name: { ar: 'الورود البيضاء', en: 'White roses', ckb: 'گوڵە سپییەکان', bdn: 'گولێن سپی' },
    sizeMm: [148, 210],
    art: 'art-white-roses.jpg',
    ink: '#55504a',
    frontBox: [0.11, 0.1, 0.19, 0.19],
    backBox: [0.13, 0.16, 0.16],
    qrTop: 0.6,
    ornament: { src: 'orn-7.png', widthMm: 46 },
  },
};

type Lang = 'ar' | 'en' | 'ckb' | 'bdn';
type Welcome = readonly [string, string, string];

/**
 * White roses: the welcome over the names on the front (three lines: big, small, in script), for the order's occasion
 * (owner, 2026-12-17: «follow the occasion»). Occasions without their own (couples, friends, Add ons) get a celebration.
 */
const WELCOME_BY_OCCASION: Record<string, Record<Lang, Welcome>> = {
  wedding: {
    en: ['Welcome', 'to our', 'Wedding'],
    ar: ['أهلاً وسهلاً', 'بكم في حفل', 'زفافنا'],
    ckb: ['بەخێربێن', 'بۆ ئاهەنگی', 'هاوسەرگیریمان'],
    bdn: ['ب خێر بێن', 'بۆ ئاهەنگا', 'هەڤژینیا مە'],
  },
  engagement: {
    en: ['Welcome', 'to our', 'Engagement'],
    ar: ['أهلاً وسهلاً', 'بكم في حفل', 'خطوبتنا'],
    ckb: ['بەخێربێن', 'بۆ ئاهەنگی', 'دەستگیرانیمان'],
    bdn: ['ب خێر بێن', 'بۆ ئاهەنگا', 'دەزگرانیا مە'],
  },
  graduation: {
    en: ['Welcome', 'to my', 'Graduation'],
    ar: ['أهلاً وسهلاً', 'بكم في حفل', 'تخرّجي'],
    ckb: ['بەخێربێن', 'بۆ ئاهەنگی', 'دەرچوونم'],
    bdn: ['ب خێر بێن', 'بۆ ئاهەنگا', 'دەرچوونا من'],
  },
  birthday: {
    en: ['Welcome', 'to my', 'Birthday'],
    ar: ['أهلاً وسهلاً', 'بكم في حفل', 'عيد ميلادي'],
    ckb: ['بەخێربێن', 'بۆ ئاهەنگی', 'ڕۆژی لەدایکبوونم'],
    bdn: ['ب خێر بێن', 'بۆ ئاهەنگا', 'ڕۆژبوونا من'],
  },
  newborn: {
    en: ['Welcome', 'to celebrate', 'our Baby'],
    ar: ['أهلاً وسهلاً', 'بكم في حفل', 'مولودنا'],
    ckb: ['بەخێربێن', 'بۆ ئاهەنگی', 'کۆرپەکەمان'],
    bdn: ['ب خێر بێن', 'بۆ ئاهەنگا', 'زارۆکێ مە'],
  },
  celebration: {
    en: ['Welcome', 'to our', 'Celebration'],
    ar: ['أهلاً وسهلاً', 'بكم في', 'احتفالنا'],
    ckb: ['بەخێربێن', 'بۆ', 'ئاهەنگەکەمان'],
    bdn: ['ب خێر بێن', 'بۆ', 'ئاهەنگا مە'],
  },
};

/** «to (our)» before a Nishani, a henna night or the customer's own words. */
const WELCOME_TO: Record<Lang, string> = { en: 'to our', ar: 'بكم في', ckb: 'بۆ', bdn: 'بۆ' };

/**
 * The welcome's three lines for an order: a wedding or engagement held as a Nishani, a henna night or in the
 * customer's own words names that (`eventWording`, as on the invitation); else the occasion's own words.
 */
export function welcomeWords(lang: Lang, occasion: string | null | undefined, eventWording: EventWords | null | undefined): Welcome {
  const base = (WELCOME_BY_OCCASION[occasion ?? ''] ?? WELCOME_BY_OCCASION.celebration!)[lang];
  if (!eventWording) return base;
  // Own words: every phrase is the customer's text as written, so «to» alone in English.
  const own = eventWording.ours === eventWording.name;
  if (lang === 'en') return [base[0], own ? 'to' : WELCOME_TO.en, eventWording.name];
  return [base[0], WELCOME_TO[lang], eventWording.ours];
}

/**
 * The references' fixed words (owner, 2026-12-18: «Together with their families», «invite you to celebrate their
 * wedding», «The wedding of», …), each following the order's occasion and its Nishani / henna night / own words.
 */

/** Above the names (blue sprig): «Together with their families»; one name alone, its family. */
export const TOGETHER_WORDS: Record<Lang, { two: string; one: string }> = {
  en: { two: 'Together with their families', one: 'Together with their family' },
  ar: { two: 'بمشاركة أهلهما', one: 'بمشاركة الأهل' },
  ckb: { two: 'لەگەڵ هەردوو خێزانەکەیان', one: 'لەگەڵ خێزانەکەی' },
  bdn: { two: 'دگەل هەردوو مالباتێن وان', one: 'دگەل مالباتا خۆ' },
};

/** Plum & gold's opening, blessing, «God willing, on» before the date and its closing line. */
export const BISMILLAH: Record<Lang, readonly string[]> = {
  en: ['In the name of Allah', 'the Most Gracious, the Most Merciful'],
  ar: ['بسم الله الرحمن الرحيم'],
  ckb: ['بسم الله الرحمن الرحيم'],
  bdn: ['بسم الله الرحمن الرحيم'],
};
export const BLESSING: Record<Lang, string> = { en: 'With the blessings of Allah,', ar: 'على بركة الله', ckb: 'بە بەرەکەتی خودا', bdn: 'ب بەرەکەتا خودێ' };
export const GOD_WILLING_ON: Record<Lang, string> = { en: 'Insha Allah on', ar: 'إن شاء الله يوم', ckb: 'ئینشائەڵڵا لە ڕۆژی', bdn: 'ئینشائەڵڵا ل ڕۆژا' };
export const PRESENCE: Record<Lang, string> = {
  en: 'Your gracious presence and duas would honour our joyous occasion',
  ar: 'حضوركم ودعواتكم تزيد فرحتنا بهجة',
  ckb: 'ئامادەبوون و دوعاکانتان خۆشییەکەمان زیاتر دەکەن',
  bdn: 'ئامادەبوون و دوعایێن هەوە دلخۆشیا مە زێدەتر دکەن',
};

/** «The wedding of» by occasion: [the word before, the occasion's words] («The» / «wedding of»; Arabic one line). */
const OF_BY_OCCASION: Record<string, Record<Lang, readonly [string, string]>> = {
  wedding: { en: ['The', 'wedding of'], ar: ['', 'حفل زفاف'], ckb: ['', 'ئاهەنگی هاوسەرگیریی'], bdn: ['', 'ئاهەنگا هەڤژینیا'] },
  engagement: { en: ['The', 'engagement of'], ar: ['', 'حفل خطوبة'], ckb: ['', 'ئاهەنگی دەستگیرانیی'], bdn: ['', 'ئاهەنگا دەزگرانیا'] },
  graduation: { en: ['The', 'graduation of'], ar: ['', 'حفل تخرّج'], ckb: ['', 'ئاهەنگی دەرچوونی'], bdn: ['', 'ئاهەنگا دەرچوونا'] },
  birthday: { en: ['The', 'birthday of'], ar: ['', 'حفل عيد ميلاد'], ckb: ['', 'ئاهەنگی ڕۆژی لەدایکبوونی'], bdn: ['', 'ئاهەنگا ڕۆژبوونا'] },
  newborn: { en: ['The', 'birth of'], ar: ['', 'حفل قدوم'], ckb: ['', 'ئاهەنگی لەدایکبوونی'], bdn: ['', 'ئاهەنگا بوونا'] },
  celebration: { en: ['The', 'celebration of'], ar: ['', 'حفل'], ckb: ['', 'ئاهەنگی'], bdn: ['', 'ئاهەنگا'] },
};

/** «We invite you to» before «the wedding of» (rose arch, plum & gold). */
const WE_INVITE_TO: Record<Lang, string> = { en: 'We invite you to', ar: 'ندعوكم لحضور', ckb: 'بانگهێشتتان دەکەین بۆ', bdn: 'مە هوین داخواز کرینە بۆ' };
/** «We invite you» before «to our wedding» (slim cornflowers). */
const WE_INVITE: Record<Lang, string> = { en: 'We invite you', ar: 'ندعوكم', ckb: 'بانگهێشتتان دەکەین', bdn: 'مە هوین داخواز کرینە' };
/** «invite you to celebrate» after the names (blue sprig): the families and the couple invite. */
const THEY_INVITE: Record<Lang, { named: string; own: string }> = {
  en: { named: 'invite you to celebrate', own: 'invite you to' },
  ar: { named: 'يتشرّفون بدعوتكم لحضور', own: 'يتشرّفون بدعوتكم لحضور' },
  ckb: { named: 'بانگهێشتتان دەکەن بۆ', own: 'بانگهێشتتان دەکەن بۆ' },
  bdn: { named: 'داخوازا هەوە دکەن بۆ', own: 'داخوازا هەوە دکەن بۆ' },
};
/** What blue sprig's guests celebrate, by occasion. */
const THEIR_BY_OCCASION: Record<string, Record<Lang, string>> = {
  wedding: { en: 'their wedding', ar: 'حفل زفافهما', ckb: 'ئاهەنگی هاوسەرگیرییان', bdn: 'ئاهەنگا هەڤژینیا وان' },
  engagement: { en: 'their engagement', ar: 'حفل خطوبتهما', ckb: 'ئاهەنگی دەستگیرانییان', bdn: 'ئاهەنگا دەزگرانیا وان' },
  graduation: { en: 'the graduation', ar: 'حفل التخرّج', ckb: 'ئاهەنگی دەرچوون', bdn: 'ئاهەنگا دەرچوونێ' },
  birthday: { en: 'the birthday', ar: 'حفل عيد الميلاد', ckb: 'ئاهەنگی ڕۆژی لەدایکبوون', bdn: 'ئاهەنگا ڕۆژبوونێ' },
  newborn: { en: 'the birth of their baby', ar: 'حفل قدوم المولود', ckb: 'ئاهەنگی لەدایکبوونی کۆرپەکەیان', bdn: 'ئاهەنگا بوونا زارۆکێ وان' },
  celebration: { en: 'with them', ar: 'الحفل', ckb: 'ئاهەنگەکەیان', bdn: 'ئاهەنگا وان' },
};

const pick = <T,>(table: Record<string, T>, occasion: string | null | undefined): T => table[occasion ?? ''] ?? table.celebration!;
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * A reference's fixed lines around the names, for an order (empty lines left out):
 * - `invite` (blue sprig, after the names): «invite you to celebrate» / «their wedding»;
 * - `of` (ivory poppy, cornflower frame, before the names): «The» / «wedding of»;
 * - `we-invite-of` (rose arch, plum & gold): «We invite you to» / «the wedding of»;
 * - `ours` (slim cornflowers): «We invite you» / «to our wedding».
 */
export function occasionLines(
  kind: 'invite' | 'of' | 'we-invite-of' | 'ours',
  lang: Lang,
  occasion: string | null | undefined,
  eventWording: EventWords | null | undefined,
): string[] {
  const own = !!eventWording && eventWording.ours === eventWording.name;
  let lines: string[];
  if (kind === 'invite') {
    if (eventWording) lines = [THEY_INVITE[lang][own ? 'own' : 'named'], lang === 'en' && !own ? `their ${lowerFirst(eventWording.name)}` : eventWording.name];
    else lines = [THEY_INVITE[lang].named, pick(THEIR_BY_OCCASION, occasion)[lang]];
  } else if (kind === 'ours') {
    const [, to, what] = welcomeWords(lang, occasion, eventWording);
    const lead = lang === 'ar' ? to.replace('بكم في', 'لحضور') : to;
    lines = [WE_INVITE[lang], `${lead} ${lang === 'en' && !own ? lowerFirst(what) : what}`];
  } else {
    let of: readonly [string, string];
    if (eventWording) {
      const m = lang === 'en' && !own ? /^The (.*)$/.exec(eventWording.ofThe) : null;
      of = m ? ['The', m[1]!] : ['', eventWording.ofThe];
    } else of = pick(OF_BY_OCCASION, occasion)[lang];
    lines = kind === 'of' ? [...of] : [WE_INVITE_TO[lang], lang === 'en' ? `${of[0] ? 'the ' : ''}${of[1]}` : of[1]];
  }
  return lines.filter((x) => x.trim());
}

export const isCardStyle = (v: unknown): v is CardStyleKey => typeof v === 'string' && (CARD_STYLE_KEYS as readonly string[]).includes(v);

/** «at» before the time, in the card's language (the time itself comes localized). */
export const AT_WORD: Record<Lang, string> = { ar: 'الساعة', en: 'at', ckb: 'کاتژمێر', bdn: 'دەمژمێر' };

/** A separate card's sides (mm, without bleed): a style's own size, upright on both sides; else A5 with a landscape back. */
export function cardSidesMm(style: string | null | undefined): { front: readonly [number, number]; back: readonly [number, number] } {
  if (isCardStyle(style)) return { front: CARD_STYLES[style].sizeMm, back: CARD_STYLES[style].sizeMm };
  return { front: [148, 210], back: [210, 148] };
}

/**
 * The references' other fixed lines (owner, 2026-12-18: «add them all», after `occasionLines`): the ones tied to the
 * customer's day (RSVP, a reception, guests gathering, a thank-you). Any can be hidden in the editor (Admin → Cards →
 * Move texts → Hide piece). Kurdish: docs/translations/KURDISH_REVIEW.md batch 107.
 */
export type CardLines = {
  /** blue sprig: after the venue (in script). */
  reception: string;
  /** plum and gold: after the venue. */
  followed: string;
  /** blue sprig: «Kindly RSVP» and how (only with the invitation's QR code on the back, never for a newborn). */
  rsvp: string | null;
  rsvpHow: string | null;
  /** plum and gold: the word between the names in English («with»). */
  joined: string | null;
  /** slim cornflowers: before the time, and the framed «Confirm attendance» (with the QR code only, never for a newborn). */
  gather: string;
  confirm: string | null;
  /** white roses: at the foot. */
  thanks: string;
};

export function cardLines(lang: Lang, occasion: string | null | undefined, o: { couple: boolean; qr: boolean }): CardLines {
  const asks = o.qr && occasion !== 'newborn';
  const pick = (v: Record<Lang, string>) => v[lang];
  return {
    reception: pick({ en: 'reception to follow', ar: 'يليه حفل استقبال', ckb: 'دواتر پێشوازی دەکرێت', bdn: 'پشتی هنگێ پێشوازی دبیت' }),
    followed: pick({ en: 'Followed by a reception', ar: 'يليه حفل استقبال', ckb: 'دواتر پێشوازی دەکرێت', bdn: 'پشتی هنگێ پێشوازی دبیت' }),
    rsvp: asks ? pick({ en: 'Kindly RSVP', ar: 'نرجو تأكيد الحضور', ckb: 'تکایە ئامادەبوونتان دووپات بکەنەوە', bdn: 'هیڤییە ئامادەبوونا خوە پشتڕاست بکەن' }) : null,
    rsvpHow: asks ? pick({ en: 'Scan the QR code on the back to RSVP', ar: 'امسحوا رمز QR على الظهر لتأكيد حضوركم', ckb: 'کۆدی QR لە پشتەوە سکان بکەن بۆ دووپاتکردنەوە', bdn: 'کۆدێ QR ل پشتێ سکان بکەن بۆ پشتڕاستکرنێ' }) : null,
    joined: lang === 'en' && o.couple ? 'with' : null,
    gather: pick({ en: 'Guests gather at', ar: 'يبدأ استقبال الضيوف الساعة', ckb: 'پێشوازی میوانان کاتژمێر', bdn: 'پێشوازیا میڤانان دەمژمێر' }),
    confirm: asks ? pick({ en: 'Confirm attendance →', ar: 'تأكيد الحضور ←', ckb: 'دووپاتکردنەوەی ئامادەبوون ←', bdn: 'پشتڕاستکرنا ئامادەبوونێ ←' }) : null,
    thanks: pick({ en: 'Thank you for being here to celebrate this day with us', ar: 'شكراً لوجودكم معنا لنحتفل بهذا اليوم', ckb: 'سوپاس بۆ ئامادەبوونتان لەگەڵمان لەم ڕۆژەدا', bdn: 'سوپاس بۆ ئامادەبوونا هەوە دگەل مە د ڤی ڕۆژیدا' }),
  };
}
