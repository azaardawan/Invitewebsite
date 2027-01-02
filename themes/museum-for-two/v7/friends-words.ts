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
    bow: 'The knights raise their swords to your friendship.',
    pleas: ['Why not?', 'Not even me?', 'Think about it', 'I’ll be upset!', 'Last chance', 'Still here?'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'Say hello' },
      2: { action: 'Take a seat' },
      3: { title: 'The marble friends' },
      6: { title: 'The friendship meter', cue: 'Let’s see how strong this friendship is.' },
      7: { title: 'The hall of lights' },
    },
  },
  ar: {
    occasion: 'طلعة لشخصين',
    admission: 'بس إلكم',
    name: 'تذكرة الأصدقاء',
    yes: 'يلا ندخل',
    bow: 'الفرسان يرفعون سيوفهم تحية لصداقتكم.',
    pleas: ['ليش عاد؟', 'حتى آني؟', 'فكّر بيها', 'تره أزعل', 'آخر فرصة', 'بعدك هنا؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'يلا نسلّم' },
      2: { action: 'يلا نگعد' },
      3: { title: 'تمثال الأصدقاء' },
      6: { title: 'عدّاد الصداقة', cue: 'خلّينا نشوف شگد قوية هالصداقة.' },
      7: { title: 'قاعة الأضواء' },
    },
  },
  ckb: {
    occasion: 'گەشتێک بۆ دوو کەس',
    admission: 'تەنها بۆ ئێوە',
    name: 'بلیتی هاوڕێیان',
    yes: 'دەی با بچینە ژوورەوە',
    bow: 'سوارچاکەکان شمشێرەکانیان بۆ هاوڕێیەتیتان بەرز دەکەنەوە.',
    pleas: ['بۆ نا؟', 'تەنانەت منیش؟', 'بیری لێ بکەرەوە', 'تووڕە دەبم ها!', 'دوا دەرفەت', 'هێشتا لێرەیت؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'با سڵاو لە یەکتر بکەین' },
      3: { title: 'هاوڕێ مەڕمەڕەکان' },
      6: { title: 'پێوەری هاوڕێیەتی', cue: 'با بزانین ئەم هاوڕێیەتییە چەند بەهێزە.' },
      7: { title: 'هۆڵی ڕووناکییەکان' },
    },
  },
  bdn: {
    occasion: 'گەشتەک بۆ دوو کەسان',
    admission: 'بتنێ بۆ هەوە',
    name: 'بلیتا هەڤالان',
    yes: 'دا بچینە ژوور',
    bow: 'سوارچاک شیرێن خوە بۆ هەڤالینیا هەوە بلند دکەن.',
    pleas: ['بۆچی نە؟', 'هەتا ئەز ژی؟', 'هزرا خوە تێدا بکە', 'دێ سل بم ها!', 'دووماهیک دەرفەت', 'هێشتا تو ل ڤێرێی؟'],
    // By room, 1 to 14.
    stops: {
      1: { action: 'دا سلاڤێ ل ئێکدوو بکەین' },
      3: { title: 'هەڤالێن مەڕمەڕی' },
      6: { title: 'پیڤەرێ هەڤالینیێ', cue: 'دا بزانین ئەڤ هەڤالینیە چەند ب هێزە.' },
      7: { title: 'هۆلا ڕوناهیان' },
    },
  },
};

/** Room 4 with a giant in place of the dinosaur. */
const GIANT: Record<InvitationLocale, Partial<Copy['stops'][number]>> = {
  en: { title: 'The giant’s hall', cue: 'Somebody very big is waiting for you.', path: 'Gold tracks lead through the tunnel.' },
  ar: { title: 'قاعة العملاق', cue: 'أكو واحد چبير ينتظركم.', path: 'آثار ذهبية تعبر النفق.' },
  ckb: { title: 'هۆڵی زەبەلاحەکە', cue: 'کەسێکی زۆر گەورە چاوەڕێتانە.', path: 'شوێنپێی زێڕین بە تونێلەکەدا دەڕوات.' },
  bdn: { title: 'هۆلا زەبەلاحی', cue: 'ئێکێ گەلەک مەزن ل هیڤیا هەوەیە.', path: 'شوینپێیێن زێڕین د تونێلێ ڕا دچن.' },
};

/** What the giant says: the sender picks one, or writes their own. */
export const FRIENDS_JOKES: readonly Four[] = [
  four('Who said “five minutes, I’m on my way”? I’ve been waiting for two hours!', 'منو گال خمس دقايق وأوصل؟ صارلي ساعتين أنتظر!', 'کێ وتی پێنج خولەک و دەگەم؟ دوو کاتژمێرە چاوەڕێم!', 'کێ گۆت پێنج خولەک و دێ گەهم؟ دوو دەمژمێرە ئەز ل هیڤیێمە!'),
  four('I’ve witnessed everything you two get up to, but nobody will believe me.', 'آني شاهد على سوالفكم، بس محد راح يصدّگني.', 'من شایەتی هەموو بەسەرهاتەکانتانم، بەڵام کەس باوەڕم پێ ناکات.', 'ئەز شاهدێ هەمی سەرهاتیێن هەوەمە، بەلێ کەس باوەر ژ من ناکەت.'),
  four('If you get lost in the museum, I’m the biggest landmark here.', 'إذا ضعتوا بالمتحف، آني أكبر علامة دلالية هنا.', 'ئەگەر لە مۆزەخانەکەدا ون بوون، من گەورەترین نیشانەی ئێرەم.', 'ئەگەر هوون د مۆزەخانێ دا بەرزە بوون، ئەز مەزنترین نیشانا ڤێرێمە.'),
];

/** The visit's words: a couple's, or two friends'. */
export function wordsFor(locale: InvitationLocale, friends: boolean, giant = false): Copy {
  const copy = COPY[locale];
  if (!friends) return copy;
  const { stops, ...words } = WORDS[locale];
  return { ...copy, ...words, stops: copy.stops.map((stop, i) => ({ ...stop, ...stops[i + 1], ...(giant && i === 3 ? GIANT[locale] : null) })) };
}

/** The customer's texts that start otherwise between friends. */
export const FRIENDS_TEXTS: Readonly<Record<string, Four>> = {
  joke: FRIENDS_JOKES[0]!,
  glow: four('This friendship broke the meter!', 'صداقتكم فوّلت!', 'هاوڕێیەتیتان لە پێوەر دەرچوو!', 'هەڤالینیا هەوە پیڤەر شکاند!'),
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
