/**
 * The owner's test orders (owner, 2026-12-03): for each design, a real paid order the owner opens as a customer would
 * (the invitation, the receipt with its printed cards, keepsake, board and every other file), filled at one of three
 * levels, in one of the four languages:
 * - `small`: every detail as small as it can be (the shortest names, optional texts left out, the fewest photos, one to
 *   three short messages);
 * - `medium`: as a customer usually fills it in (normal names and texts, about twenty ordinary messages);
 * - `max`: the design's biggest package with every add-on, every text at the most it may hold, every photo and video
 *   place filled and many long and medium messages.
 *
 * The words here are sample data, never shown to customers. Made by `src/server/orders/test-orders.ts`.
 */
import type { Locale } from '@/i18n/config';

export const TEST_LEVELS = ['small', 'medium', 'max'] as const;
export type TestLevel = (typeof TEST_LEVELS)[number];
export const isTestLevel = (v: unknown): v is TestLevel => typeof v === 'string' && (TEST_LEVELS as readonly string[]).includes(v);

type Words = { names: string[]; text: string; short: string; tiny: string };

/** Per language: real names (long ones first), an ordinary sentence for long texts, a short text and a tiny one. */
export const TEST_WORDS: Record<Locale, Words> = {
  ar: {
    names: ['عبدالرحمن', 'مصطفى', 'الحسيني', 'إبراهيم', 'عبدالله', 'البرزنجي', 'يوسف', 'الكركوكي', 'سلمان', 'الدوسكي'],
    text: 'يسرنا أن ندعوكم لمشاركتنا فرحتنا في يوم مميز نجتمع فيه مع الأهل والأحبة ونحتفل معاً بهذه المناسبة السعيدة بكل حب وامتنان',
    short: 'بكل حب ندعوكم لمشاركتنا فرحتنا',
    tiny: 'أهلاً بكم',
  },
  en: {
    names: ['Abdulrahman', 'Mustafa', 'Alhusseini', 'Ibrahim', 'Abdullah', 'Barzinji', 'Yousif', 'Kirkuki', 'Salman', 'Doski'],
    text: 'We would be delighted to have you with us on this special day as we celebrate together with family and friends with love and gratitude',
    short: 'With love, we invite you to share our joy',
    tiny: 'Welcome',
  },
  ckb: {
    names: ['عەبدولڕەحمان', 'مستەفا', 'بەرزنجی', 'ئیبراهیم', 'عەبدوڵڵا', 'کەرکووکی', 'یووسف', 'هەولێری', 'سەلمان', 'دۆسکی'],
    text: 'زۆر خۆشحاڵ دەبین ئەگەر لەم ڕۆژە تایبەتەدا لەگەڵمان بن و پێکەوە لەگەڵ خێزان و هاوڕێیان بە خۆشەویستی و سوپاسەوە ئاهەنگ بگێڕین',
    short: 'بە خۆشەویستییەوە بانگهێشتتان دەکەین بۆ خۆشیمان',
    tiny: 'بەخێربێن',
  },
  bdn: {
    names: ['عەبدولرەحمان', 'مستەفا', 'بەرزنجی', 'ئیبراهیم', 'عەبدوللا', 'دهۆکی', 'یووسف', 'زاخۆیی', 'سەلمان', 'دۆسکی'],
    text: 'گەلەک دلخۆش دبین ئەگەر د ڤێ رۆژا تایبەت دا دگەل مە بن و پێکڤە دگەل مالباتێ و هەڤالان ب حەژێکرن و سوپاسیێ ئاهەنگێ بگێرین',
    short: 'ب حەژێکرن داخوازا هەوە دکەین بۆ خۆشیا مە',
    tiny: 'بخێرهاتن',
  },
};

/** The shortest names a customer would type (`small`). */
export const SHORT_NAMES: Record<Locale, { man: string; woman: string; boy: string; girl: string; place: string }> = {
  ar: { man: 'علي', woman: 'نور', boy: 'آدم', girl: 'لين', place: 'بيتنا' },
  en: { man: 'Ali', woman: 'Ava', boy: 'Ari', girl: 'Mia', place: 'Home' },
  ckb: { man: 'ئاری', woman: 'ژیلا', boy: 'ئاری', girl: 'ڕۆژ', place: 'ماڵ' },
  bdn: { man: 'ئاری', woman: 'ژین', boy: 'ئاری', girl: 'دلڤین', place: 'مال' },
};

/**
 * Whole words (in turn) filling `length` characters: then the longest words that still fit the room left, so the text
 * ends at its cap (or a letter short of it) without cutting a word, as a customer who used every letter would write.
 */
export function textOfLength(words: readonly string[], length: number): string {
  if (length <= 0 || !words.length) return '';
  let s = '';
  for (let i = 0; i < 10_000; i++) {
    const next = (s ? `${s} ` : '') + words[i % words.length];
    if (next.length > length) break;
    s = next;
  }
  const byLength = [...new Set(words)].sort((a, b) => b.length - a.length);
  for (;;) {
    const room = length - s.length - (s ? 1 : 0);
    const fit = byLength.find((w) => w.length <= room);
    if (!fit) break;
    s = (s ? `${s} ` : '') + fit;
  }
  // A cap shorter than every word: the start of one.
  return s || words[0]!.slice(0, length);
}

/** Up to `length` characters of whole words (a medium text). */
export function textUpTo(words: readonly string[], length: number): string {
  let s = '';
  for (let i = 0; ; i++) {
    const next = (s ? `${s} ` : '') + words[i % words.length];
    if (next.length > length) return s || words[0]!.slice(0, length);
    s = next;
  }
}

/** Guests' messages: who wrote and what. */
type Wish = { name: string; message: string };

const WISHES: Record<Locale, { names: string[]; lines: string[] }> = {
  ar: {
    names: ['أحمد', 'سارة', 'خالد', 'مريم', 'حسن', 'زينب', 'عمر', 'فاطمة', 'ياسر', 'رنا', 'كريم', 'هدى'],
    lines: [
      'ألف مبروك، الله يتمم عليكم بالخير',
      'فرحتكم فرحتنا، مبارك من القلب',
      'الله يسعدكم ويجعل أيامكم كلها أفراح',
      'مبروك وعقبال كل الأحبة',
      'تمنياتي لكم بحياة مليئة بالحب والسعادة',
      'ما شاء الله، الله يحفظكم ويبارك لكم',
    ],
  },
  en: {
    names: ['Sara', 'Omar', 'Lana', 'Karim', 'Huda', 'Yasir', 'Dina', 'Rami', 'Noor', 'Hassan', 'Rana', 'Zaid'],
    lines: [
      'Congratulations! Wishing you all the happiness in the world',
      'So happy for you, with love from all of us',
      'May your days be full of joy and laughter',
      'What wonderful news, congratulations from the heart',
      'Sending you our warmest wishes and lots of love',
      'May God bless you and keep you always happy',
    ],
  },
  ckb: {
    names: ['سارا', 'ئارام', 'لانا', 'کاروان', 'هێڤی', 'ڕێبین', 'دیانا', 'شوان', 'ئاڤا', 'هاوڕێ', 'ڕەنج', 'زانا'],
    lines: [
      'پیرۆزە، هیوای هەموو خۆشییەکتان بۆ دەخوازم',
      'زۆر دڵخۆشین بۆتان، لەگەڵ خۆشەویستیمان',
      'ڕۆژەکانتان پڕ بێت لە خۆشی و پێکەنین',
      'هەواڵێکی زۆر خۆشە، لە دڵەوە پیرۆزە',
      'گەرمترین هیواکانمان و خۆشەویستیمان بۆتان',
      'خوا بتانپارێزێت و هەمیشە دڵخۆش بن',
    ],
  },
  bdn: {
    names: ['سارا', 'ئارام', 'لانا', 'کاروان', 'هیڤی', 'رێبین', 'دیانا', 'شڤان', 'ئاڤا', 'هەڤال', 'رەنج', 'زانا'],
    lines: [
      'پیرۆز بیت، هیڤیا هەمی خۆشیان بۆ هەوە دخوازم',
      'گەلەک دلخۆشین بۆ هەوە، دگەل حەژێکرنا مە',
      'رۆژێن هەوە تژی خۆشی و کەنی بن',
      'نووچەیەکا گەلەک خۆشە، ژ دلی پیرۆز بیت',
      'گەرمترین هیڤی و حەژێکرنا مە بۆ هەوە',
      'خودێ هەوە بپارێزیت و هەردەم دلخۆش بن',
    ],
  },
};

/** The most a guest may write (GUEST_LIMITS.message) and the longest name a design's form takes. */
const MESSAGE_MAX = 500;
const GUEST_NAME_MAX = 46;

/**
 * The guests' messages of a test order: `max` 36 (every other one at the most a guest may write, the others of
 * medium length, some names at the form's longest), `medium` 20 ordinary ones, `small` 2 short ones.
 */
export function testWishes(locale: Locale, level: TestLevel): Wish[] {
  const w = WISHES[locale];
  const name = (i: number) => w.names[i % w.names.length]!;
  const line = (i: number) => w.lines[i % w.lines.length]!;
  if (level === 'small') return [0, 1].map((i) => ({ name: name(i), message: TEST_WORDS[locale].tiny }));
  if (level === 'medium') return Array.from({ length: 20 }, (_, i) => ({ name: name(i), message: line(i) }));
  const words = [...w.lines.join(' ').split(' ')];
  return Array.from({ length: 36 }, (_, i) => ({
    name: i % 4 === 0 ? textOfLength([name(i), ...TEST_WORDS[locale].names], GUEST_NAME_MAX) : name(i),
    message: i % 2 === 0 ? textOfLength(words.slice(i % words.length).concat(words), MESSAGE_MAX) : `${line(i)} ${line(i + 1)} ${line(i + 2)}`,
  }));
}
