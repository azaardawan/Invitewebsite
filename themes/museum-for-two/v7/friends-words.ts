/**
 * The museum between friends (owner, 2027-01-02): the words that are said otherwise than to a couple, in the four languages.
 * Everything else is the museum's own. Never a word of love here.
 */
import { COPY, type Copy } from './copy';
import { four, TEXTS, type Four } from './texts';
import type { InvitationLocale } from './types';

type Stops = Partial<Record<number, Partial<Copy['stops'][number]>>>;
const WORDS: Record<InvitationLocale, Partial<Omit<Copy, 'stops'>> & { stops: Stops }> = {
  en: {
    occasion: 'A day out for two',
    admission: 'Just for you two',
    name: 'Friends Pass',
    yes: 'Let’s go in',
    pleas: ['Why not?', 'Not even me?', 'Think about it', 'I’ll be upset!', 'Last chance', 'Still here?'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'Say hello' },
      2: { action: 'Take a seat' },
    },
  },
  ar: {
    occasion: 'طلعة لشخصين',
    admission: 'بس إلكم',
    name: 'تذكرة الأصدقاء',
    yes: 'يلا ندخل',
    pleas: ['ليش عاد؟', 'حتى آني؟', 'فكّر بيها', 'تره أزعل', 'آخر فرصة', 'بعدك هنا؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'يلا نسلّم' },
      2: { action: 'يلا نگعد' },
    },
  },
  ckb: {
    occasion: 'گەشتێک بۆ دوو کەس',
    admission: 'تەنها بۆ ئێوە',
    name: 'بلیتی هاوڕێیان',
    yes: 'دەی با بچینە ژوورەوە',
    pleas: ['بۆ نا؟', 'تەنانەت منیش؟', 'بیری لێ بکەرەوە', 'تووڕە دەبم ها!', 'دوا دەرفەت', 'هێشتا لێرەیت؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'با سڵاو لە یەکتر بکەین' },
    },
  },
  bdn: {
    occasion: 'گەشتەک بۆ دوو کەسان',
    admission: 'بتنێ بۆ هەوە',
    name: 'بلیتا هەڤالان',
    yes: 'دا بچینە ژوور',
    pleas: ['بۆچی نە؟', 'هەتا ئەز ژی؟', 'هزرا خوە تێدا بکە', 'دێ سل بم ها!', 'دووماهیک دەرفەت', 'هێشتا تو ل ڤێرێی؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'دا سلاڤێ ل ئێکدوو بکەین' },
    },
  },
};

/** The visit's words: a couple's, or two friends'. */
export function wordsFor(locale: InvitationLocale, friends: boolean): Copy {
  const copy = COPY[locale];
  if (!friends) return copy;
  const { stops, ...words } = WORDS[locale];
  return { ...copy, ...words, stops: copy.stops.map((stop, i) => ({ ...stop, ...stops[i + 1] })) };
}

/** The customer's texts that start otherwise between friends. */
export const FRIENDS_TEXTS: Readonly<Record<string, Four>> = {
  line: four('Are we going in, or staying at the door?', 'ندخل لو نضل عالباب؟', 'بچینە ژوورەوە یان لەبەر دەرگاکە بمێنینەوە؟', 'دێ چینە ژوور یان دێ ل بەر دەرگەهی مینین؟'),
};

/** What a text starts with, for whom the museum is. */
export function startOf(key: string, friends: boolean): Four | null {
  const text = TEXTS.find((t) => t.key === key && !t.empty);
  return text ? ((friends && FRIENDS_TEXTS[key]) || text.text) : null;
}

/**
 * The customer chose again for whom it is: only the texts still as the museum wrote them start anew; whatever they wrote
 * themselves stays theirs.
 */
export function startsAnew(get: (key: string) => string, friends: boolean): [key: string, text: string][] {
  return Object.keys(FRIENDS_TEXTS).flatMap((key) => {
    const [was, now] = [startOf(key, !friends), startOf(key, friends)];
    const locale = was && (Object.keys(was) as InvitationLocale[]).find((l) => was[l].trim() === get(key).trim());
    return now && locale ? [[key, now[locale]] as [string, string]] : [];
  });
}
