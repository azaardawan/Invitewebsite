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
    ink: '#9a7a4c',
    frontBox: [0.2, 0.2, 0.17, 0.17],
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

export const isCardStyle = (v: unknown): v is CardStyleKey => typeof v === 'string' && (CARD_STYLE_KEYS as readonly string[]).includes(v);

/** «at» before the time, in the card's language (the time itself comes localized). */
export const AT_WORD: Record<Lang, string> = { ar: 'الساعة', en: 'at', ckb: 'کاتژمێر', bdn: 'دەمژمێر' };

/** A separate card's sides (mm, without bleed): a style's own size, upright on both sides; else A5 with a landscape back. */
export function cardSidesMm(style: string | null | undefined): { front: readonly [number, number]; back: readonly [number, number] } {
  if (isCardStyle(style)) return { front: CARD_STYLES[style].sizeMm, back: CARD_STYLES[style].sizeMm };
  return { front: [148, 210], back: [210, 148] };
}

/**
 * The references' fixed lines (owner, 2026-12-18: «add them all»; any can be hidden in the editor, Admin → Cards → Move
 * texts → Hide piece). Each in the card's language, following the order's occasion and its Nishani / henna night / own
 * words. Kurdish: docs/translations/KURDISH_REVIEW.md batch 105.
 */
type Occ = 'wedding' | 'engagement' | 'graduation' | 'birthday' | 'newborn' | 'celebration';
const occOf = (o: string | null | undefined): Occ =>
  o === 'wedding' || o === 'engagement' || o === 'graduation' || o === 'birthday' || o === 'newborn' ? o : o === 'nishan' ? 'wedding' : 'celebration';

/** The event on its own: «the wedding» (English without «the»). */
const NOUN: Record<Occ, Record<Lang, string>> = {
  wedding: { en: 'wedding', ar: 'حفل الزفاف', ckb: 'ئاهەنگی هاوسەرگیری', bdn: 'ئاهەنگا هەڤژینیێ' },
  engagement: { en: 'engagement', ar: 'حفل الخطوبة', ckb: 'ئاهەنگی دەستگیرانی', bdn: 'ئاهەنگا دەزگرانیێ' },
  graduation: { en: 'graduation', ar: 'حفل التخرّج', ckb: 'ئاهەنگی دەرچوون', bdn: 'ئاهەنگا دەرچوونێ' },
  birthday: { en: 'birthday', ar: 'حفل عيد الميلاد', ckb: 'ئاهەنگی ڕۆژی لەدایکبوون', bdn: 'ئاهەنگا ڕۆژبوونێ' },
  newborn: { en: "baby's celebration", ar: 'حفل استقبال المولود', ckb: 'ئاهەنگی لەدایکبوونی منداڵ', bdn: 'ئاهەنگا زارۆکی' },
  celebration: { en: 'celebration', ar: 'الحفل', ckb: 'ئاهەنگ', bdn: 'ئاهەنگ' },
};
/** Before the names: «The wedding of». */
const OF_THE: Record<Occ, Record<Lang, string>> = {
  wedding: { en: 'The wedding of', ar: 'حفل زفاف', ckb: 'ئاهەنگی هاوسەرگیریی', bdn: 'ئاهەنگا هەڤژینیا' },
  engagement: { en: 'The engagement of', ar: 'حفل خطوبة', ckb: 'ئاهەنگی دەستگیرانیی', bdn: 'ئاهەنگا دەزگرانیا' },
  graduation: { en: 'The graduation of', ar: 'حفل تخرّج', ckb: 'ئاهەنگی دەرچوونی', bdn: 'ئاهەنگا دەرچوونا' },
  birthday: { en: 'The birthday of', ar: 'حفل عيد ميلاد', ckb: 'ئاهەنگی ڕۆژی لەدایکبوونی', bdn: 'ئاهەنگا ڕۆژبوونا' },
  newborn: { en: 'Welcoming', ar: 'حفل استقبال المولود', ckb: 'ئاهەنگی لەدایکبوونی', bdn: 'ئاهەنگا زارۆکێ' },
  celebration: { en: 'Celebrating', ar: 'احتفال', ckb: 'ئاهەنگی', bdn: 'ئاهەنگا' },
};
/** The hosts' own: «our wedding», «my birthday». */
const OURS: Record<Occ, Record<Lang, string>> = {
  wedding: { en: 'our wedding', ar: 'حفل زفافنا', ckb: 'ئاهەنگی هاوسەرگیریمان', bdn: 'ئاهەنگا هەڤژینیا مە' },
  engagement: { en: 'our engagement', ar: 'حفل خطوبتنا', ckb: 'ئاهەنگی دەستگیرانیمان', bdn: 'ئاهەنگا دەزگرانیا مە' },
  graduation: { en: 'my graduation', ar: 'حفل تخرّجي', ckb: 'ئاهەنگی دەرچوونم', bdn: 'ئاهەنگا دەرچوونا من' },
  birthday: { en: 'my birthday', ar: 'حفل عيد ميلادي', ckb: 'ئاهەنگی ڕۆژی لەدایکبوونم', bdn: 'ئاهەنگا ڕۆژبوونا من' },
  newborn: { en: "our baby's celebration", ar: 'حفل استقبال مولودنا', ckb: 'ئاهەنگی کۆرپەکەمان', bdn: 'ئاهەنگا زارۆکێ مە' },
  celebration: { en: 'our celebration', ar: 'احتفالنا', ckb: 'ئاهەنگەکەمان', bdn: 'ئاهەنگا مە' },
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** The lines a style adds; `null` where a line doesn't apply. `\n`: where a line breaks, as in the reference. */
export type CardLines = {
  /** blue sprig: over the names. */
  families: string | null;
  /** blue sprig: under the names. */
  celebrate: string;
  /** blue sprig: after the venue (in script). */
  reception: string;
  /** plum and gold: after the venue. */
  followed: string;
  /** blue sprig: «Kindly RSVP» and how (only with the invitation's QR code on the back, never for a newborn). */
  rsvp: string | null;
  rsvpHow: string | null;
  /** plum and gold. */
  basmala: string;
  blessing: string;
  /** plum and gold: the word between the names (English «with»). */
  joined: string | null;
  insha: string;
  closing: string;
  /** ivory poppies, cornflower frame: before the names. */
  ofThe: string;
  /** rose arch: over the names (two lines). */
  inviteTo: string;
  /** slim cornflowers: over the monogram, before the time, and the framed «Confirm attendance» (with the QR code only). */
  inviteOurs: string;
  gather: string;
  confirm: string | null;
  /** white roses: at the foot. */
  thanks: string;
};

export function cardLines(lang: Lang, occasion: string | null | undefined, ew: EventWords | null | undefined, o: { couple: boolean; qr: boolean }): CardLines {
  const occ = occOf(occasion);
  const en = lang === 'en';
  // The customer's own words are kept as written; the platform's own are lower-cased inside an English sentence.
  const low = (t: string) => (en && ew && ew.ours !== ew.name ? lowerFirst(t) : t);
  const noun = ew ? low(ew.name) : NOUN[occ][lang];
  const ofThe = ew ? ew.ofThe : OF_THE[occ][lang];
  const ours = ew ? low(ew.ours) : OURS[occ][lang];
  const asks = o.qr && occ !== 'newborn';
  const pick = (v: Record<Lang, string>) => v[lang];
  return {
    families: o.couple ? pick({ en: 'Together with their families', ar: 'بمباركة عائلتيهما', ckb: 'لەگەڵ بنەماڵەکانیان', bdn: 'دگەل مالباتێن خوە' }) : null,
    celebrate: o.couple
      ? pick({ en: `invite you to celebrate\ntheir ${noun}`, ar: `يتشرّفان بدعوتكم لحضور\n${noun}`, ckb: `بانگهێشتتان دەکەن بۆ\n${noun}`, bdn: `داخازا هەوە دکەن بۆ\n${noun}` })
      : pick({ en: `invites you to celebrate\nthe ${noun}`, ar: `يتشرّف بدعوتكم لحضور\n${noun}`, ckb: `بانگهێشتتان دەکات بۆ\n${noun}`, bdn: `داخازا هەوە دکەت بۆ\n${noun}` }),
    reception: pick({ en: 'reception to follow', ar: 'يليه حفل استقبال', ckb: 'دواتر پێشوازی دەکرێت', bdn: 'پشتی هنگێ پێشوازی دبیت' }),
    followed: pick({ en: 'Followed by a reception', ar: 'يليه حفل استقبال', ckb: 'دواتر پێشوازی دەکرێت', bdn: 'پشتی هنگێ پێشوازی دبیت' }),
    rsvp: asks ? pick({ en: 'Kindly RSVP', ar: 'نرجو تأكيد الحضور', ckb: 'تکایە ئامادەبوونتان دووپات بکەنەوە', bdn: 'هیڤییە ئامادەبوونا خوە پشتڕاست بکەن' }) : null,
    rsvpHow: asks ? pick({ en: 'Scan the QR code on the back to RSVP', ar: 'امسحوا رمز QR على الظهر لتأكيد حضوركم', ckb: 'کۆدی QR لە پشتەوە سکان بکەن بۆ دووپاتکردنەوە', bdn: 'کۆدێ QR ل پشتێ سکان بکەن بۆ پشتڕاستکرنێ' }) : null,
    basmala: pick({ en: 'In the name of Allah (SWT)\nThe Most Gracious, the Most Merciful', ar: 'بسم الله الرحمن الرحيم', ckb: 'بسم الله الرحمن الرحيم', bdn: 'بسم الله الرحمن الرحيم' }),
    blessing: pick({ en: `With the blessings of Allah,\nwe invite you to the blessed ${noun} of`, ar: `بمباركة من الله تعالى\nندعوكم لحضور ${noun} المبارك`, ckb: `بە بەرەکەتی خوای گەورە\nبانگهێشتتان دەکەین بۆ ${noun}`, bdn: `ب بەرەکەتا خودێ مەزن\nداخازا هەوە دکەین بۆ ${noun}` }),
    joined: en && o.couple ? 'with' : null,
    insha: pick({ en: "Insha'Allah on", ar: 'إن شاء الله يوم', ckb: 'ئەگەر خوا حەز بکات لە ڕۆژی', bdn: 'ئەگەر خودێ حەز بکەت ڕۆژا' }),
    closing: pick({ en: 'Your gracious presence and duas would\nhonour our joyous occasion', ar: 'حضوركم ودعواتكم\nتزيد فرحتنا بهجةً', ckb: 'ئامادەبوون و دوعاکانتان\nخۆشییەکەمان زیاتر دەکەن', bdn: 'ئامادەبوون و دوعایێن هەوە\nخوشیا مە زێدەتر دکەن' }),
    ofThe,
    inviteTo: pick({ en: `We invite you to\nthe ${noun} of`, ar: `ندعوكم لحضور\n${ofThe}`, ckb: `بانگهێشتتان دەکەین بۆ\n${ofThe}`, bdn: `داخازا هەوە دکەین بۆ\n${ofThe}` }),
    inviteOurs: pick({ en: `We invite you\nto ${ours}`, ar: `ندعوكم لحضور\n${ours}`, ckb: `بانگهێشتتان دەکەین بۆ\n${ours}`, bdn: `داخازا هەوە دکەین بۆ\n${ours}` }),
    gather: pick({ en: 'Guests gather at', ar: 'يبدأ استقبال الضيوف الساعة', ckb: 'پێشوازی میوانان کاتژمێر', bdn: 'پێشوازیا میڤانان دەمژمێر' }),
    confirm: asks ? pick({ en: 'Confirm attendance →', ar: 'تأكيد الحضور ←', ckb: 'دووپاتکردنەوەی ئامادەبوون ←', bdn: 'پشتڕاستکرنا ئامادەبوونێ ←' }) : null,
    thanks: pick({ en: 'Thank you for being here to celebrate this day with us', ar: 'شكراً لوجودكم معنا لنحتفل بهذا اليوم', ckb: 'سوپاس بۆ ئامادەبوونتان لەگەڵمان لەم ڕۆژەدا', bdn: 'سوپاس بۆ ئامادەبوونا هەوە دگەل مە د ڤی ڕۆژیدا' }),
  };
}
