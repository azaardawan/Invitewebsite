import type { InvitationLocale, WordingLine } from './types';
import { COLOURS, DANCES, FRIENDS_GIFTS, GIFTS, LIGHTS, FRIENDS_POSES, GIANTS, PAPERS, SHAKES, SHAPES, MODES, POSES, SCARVES, SKINS, TITLES, TONES } from './engine/data';

/** One text in the four languages. */
export type Four = Record<InvitationLocale, string>;
export const four = (en: string, ar: string, ckb: string, bdn: string): Four => ({ en, ar, ckb, bdn });

/** The jokes the form suggests for the dinosaur's plate (the first is there from the start). */
export const JOKES: readonly Four[] = [
  four(
    'Even a T. rex would’ve found a way to hug you. And look at those arms.',
    'حتى التيركس كان سيجد طريقة ليحضنك. وانظر إلى ذراعيه!',
    'تەنانەت تی-ڕێکسیش ڕێگەیەکی دەدۆزییەوە بۆ ئەوەی باوەشت پێدا بکات. سەیری باڵەکانی بکە!',
    'هەتا تی-ڕێکس ژی دا ڕێکەکێ بینیت کو تە هەمبێز بکەت. بەرێ خوە بدە دەستێن وی!',
  ),
  four(
    'The asteroid was dramatic, but you should’ve seen me waiting for your first reply.',
    'كان النيزك درامياً، لكن ليتك رأيتني وأنا أنتظر ردّك الأول.',
    'نەیزەکەکە دراماتیکی بوو، بەڵام خۆزگە منت دەبینی کاتێک چاوەڕێی یەکەم وەڵامت بووم.',
    'نەیزەک یا دراماتیک بوو، بەلێ خوزی تە ئەز دیتبام دەمێ ل هیڤیا ئێکەم بەرسڤا تە.',
  ),
  four(
    'Scientists found two sets of footprints. Mine led to you. Yours led to the gift shop.',
    'وجد العلماء أثرين لخطوتين: خطاي تقود إليك، وخطاك تقود إلى متجر الهدايا.',
    'زانایان دوو شوێنپێیان دۆزییەوە: هی من بەرەو لای تۆ دەچوو، هی تۆش بەرەو دوکانی دیارییەکان.',
    'زانایان دوو شوینپێ دیتن: یێن من بەر ب تە ڤە دچوون، یێن تە ژی بەر ب دکانا دیارییان ڤە.',
  ),
];

/** The letter the form suggests (and samples show). */
export const LETTER = four(
  'My love,\n\nIf I could hang one ordinary day in a museum, I’d choose the one we spent walking with nowhere to be.\n\nI hope we get a thousand more.',
  'حبيبي،\n\nلو استطعتُ أن أعلّق يوماً عادياً واحداً في متحف، لاخترتُ ذلك اليوم الذي مشينا فيه بلا وجهة.\n\nأتمنى أن نعيش ألف يوم مثله.',
  'خۆشەویستەکەم،\n\nئەگەر بمتوانیبایە ڕۆژێکی ئاسایی لە مۆزەخانەیەکدا هەڵبواسم، ئەو ڕۆژەم هەڵدەبژارد کە بەبێ هیچ مەبەستێک پیاسەمان کرد.\n\nهیوادارم هەزار ڕۆژی دیکەی لەو جۆرەمان هەبێت.',
  'ئەڤینا من،\n\nئەگەر من شیابا ڕۆژەکا ئاسایی د مۆزەخانەیەکێ دا هەلاویسم، دا وێ ڕۆژێ هەلبژێرم یا ئەم بێ چ ئارمانج تێدا پیاسە کرین.\n\nهیڤیدارم هزار ڕۆژێن دی یێن وەسا بۆ مە هەبن.',
);

export const DREAMS = {
  dreamHome: four('A little home with a green door', 'بيت صغير ببابٍ أخضر', 'ماڵێکی بچووک بە دەرگایەکی سەوز', 'خانیەکێ بچووک ب دەرگەهەکێ کەسک'),
  dreamJourney: four('One summer by the sea', 'صيف واحد على البحر', 'هاوینێک لە کەنار دەریا', 'هاڤینەک ل بەر دەریایێ'),
  dreamCompanion: four('A dog who steals both our shoes', 'كلب يسرق أحذيتنا نحن الاثنين', 'سەگێک کە پێڵاوی هەردووکمان بدزێت', 'سەیەکێ کو پێلاڤێن مە هەردووکان بدزیت'),
};

type Text = { key: string; max: number; label: Four; text: Four; multiline?: boolean; empty?: 'optional' | 'required'; group?: string };

/** The texts the customer writes. Without `empty` they start with these words; with it, these are only the example. */
export const TEXTS: readonly Text[] = [
  { key: 'date', max: 10, empty: 'optional', label: four('A date that matters to you', 'تاريخ يهمّكما', 'بەروارێک کە بۆتان گرنگە', 'بەروارەکێ بۆ هەوە گرنگ'), text: four('2027-02-14', '2027-02-14', '2027-02-14', '2027-02-14') },
  { key: 'line', max: 100, label: four('The question on the ticket', 'السؤال على التذكرة', 'پرسیاری سەر بلیتەکە', 'پرسیارا سەر بلیتێ'), text: four('Will you come to the museum with me?', 'هل تأتي معي إلى المتحف؟', 'لەگەڵم دێیت بۆ مۆزەخانە؟', 'دێ دگەل من هێیە مۆزەخانێ؟') },
  { key: 'portrait', max: 44, label: four('Name of the painting', 'اسم اللوحة', 'ناوی تابلۆکە', 'ناڤێ تابلۆیێ'), text: four('A moment I’d keep forever', 'لحظة أحتفظ بها إلى الأبد', 'ساتێک کە بۆ هەمیشە دەیپارێزم', 'دەمەکێ ئەز هەردەم دپارێزم') },
  { key: 'plinthNames', max: 32, empty: 'optional', label: four('Names on the stand', 'الاسمان على القاعدة', 'ناوەکان لەسەر بنکەکە', 'ناڤ ل سەر بنی'), text: four('Aram & Noor', 'آرام ونور', 'ئارام و نوور', 'ئارام و نوور') },
  { key: 'plinth', max: 42, label: four('Words under the statue', 'الكلمات تحت التمثال', 'نووسینی ژێر پەیکەرەکە', 'نڤیسینا بن پەیکەری'), text: four('The two of us', 'نحن الاثنان', 'هەردووکمان', 'ئەم هەردوو') },
  { key: 'joke', max: 180, multiline: true, label: four('The dinosaur’s joke', 'نكتة الديناصور', 'نوکتەی دایناسۆرەکە', 'یاریا دایناسۆری'), text: JOKES[0]! },
  { key: 'city', max: 32, empty: 'optional', label: four('Your city', 'مدينتكما', 'شارەکەتان', 'باژێرێ هەوە'), text: four('Erbil', 'أربيل', 'هەولێر', 'هەولێر') },
  { key: 'glow', max: 65, label: four('What the meter says', 'ما يقوله المؤشر', 'پێوەرەکە چی دەڵێت', 'پیڤەر چ دبێژیت'), text: four('Still getting butterflies.', 'ما زال قلبي يرفرف.', 'هێشتا دڵم لێدەدات بۆت.', 'هێشتا دلێ من بۆ تە لێددەت.') },
  { key: 'word', max: 15, empty: 'optional', label: four('The word written in lights', 'الكلمة المكتوبة بالأضواء', 'ئەو وشەیەی بە ڕووناکی نووسراوە', 'پەیڤا ب ڕوناهیێ نڤیسی'), text: four('Always', 'دائماً', 'هەمیشە', 'هەردەم') },
  { key: 'letter', max: 3200, multiline: true, empty: 'required', label: four('Your letter', 'رسالتك', 'نامەکەت', 'نامەیا تە'), text: LETTER },
  { key: 'dreamHome', max: 104, empty: 'required', group: 'dreams', label: four('A home', 'بيت', 'ماڵێک', 'مالەک'), text: DREAMS.dreamHome },
  { key: 'dreamJourney', max: 104, empty: 'required', group: 'dreams', label: four('A journey', 'رحلة', 'گەشتێک', 'گەشتەک'), text: DREAMS.dreamJourney },
  { key: 'dreamCompanion', max: 104, empty: 'required', group: 'dreams', label: four('A little companion', 'رفيق صغير', 'هاوڕێیەکی بچووک', 'هەڤالەکێ بچووک'), text: DREAMS.dreamCompanion },
  { key: 'sky', max: 64, empty: 'optional', label: four('Words in the stars', 'كلمات بين النجوم', 'وشەکانی ناو ئەستێرەکان', 'پەیڤێن ناڤ ستێران'), text: four('Wherever we go, the same sky.', 'أينما ذهبنا، السماء نفسها.', 'بۆ هەر کوێ بچین، هەمان ئاسمان.', 'کیڤە بچین ژی، هەمان عەسمان.') },
  { key: 'garden', max: 66, empty: 'optional', label: four('Words in the garden', 'كلمات في الحديقة', 'وشەکانی ناو باخچەکە', 'پەیڤێن ناڤ باغچەی'), text: four('I’d take the long way home with you every time.', 'سأختار معك الطريق الأطول إلى البيت، كل مرة.', 'هەموو جارێک ڕێگا درێژەکەی ماڵەوە لەگەڵ تۆ هەڵدەبژێرم.', 'هەر جار دێ دگەل تە ڕێکا درێژتر یا مالێ هەلبژێرم.') },
  { key: 'closing', max: 115, label: four('Your last words', 'كلماتك الأخيرة', 'دوا وشەکانت', 'دووماهیک پەیڤێن تە'), text: four('You’re my favorite part of every day.', 'أنت أجمل ما في كل يوم من أيامي.', 'تۆ خۆشترین بەشی هەموو ڕۆژێکمی.', 'تو خۆشترین پشکا هەر ڕۆژەکا منی.') },
  { key: 'question', max: 96, empty: 'optional', label: four('A question at the end', 'سؤال في النهاية', 'پرسیارێک لە کۆتاییدا', 'پرسیارەک ل دووماهیکێ'), text: four('Another museum date?', 'موعد آخر في المتحف؟', 'ژوانێکی دیکە لە مۆزەخانە؟', 'ژڤانەکێ دی ل مۆزەخانێ؟') },
];

/** The Kurdish suit and gown, or the sweater and the evening dress. */
export const WEAR = ['kurdish', 'classic'] as const;
export const WOMEN_HAIR = ['wavy', 'straight', 'curly', 'shoulder', 'bob', 'ponytail', 'bun', 'low', 'scarf'] as const;
export const MEN_HAIR = ['swept', 'side', 'fade', 'curly', 'long', 'tied', 'buzz', 'bald'] as const;
export const BEARDS = ['full', 'none', 'moustache', 'stubble', 'goatee', 'short', 'long'] as const;

const colours = Object.keys(COLOURS);
const start = (key: string) => [key, ...colours.filter((c) => c !== key)];

/** The fixed choices, each kept as a word that never changes; the first is there from the start. A: the customer, B: their guest. */
export const CHOICES: readonly { key: string; label: Four; keys: readonly string[] }[] = [
  { key: 'mode', label: four('Who it is for', 'لمن المتحف', 'بۆ کێیە', 'بۆ کێ یە'), keys: MODES },
  ...(['A', 'B'] as const).flatMap((p) => {
    const who = p === 'A' ? four('You', 'أنت', 'تۆ', 'تو') : four('Your guest', 'ضيفك', 'میوانەکەت', 'مێهڤانێ تە');
    const of = (l: Four) => four(`${who.en}: ${l.en}`, `${who.ar}: ${l.ar}`, `${who.ckb}: ${l.ckb}`, `${who.bdn}: ${l.bdn}`);
    return [
      { key: `person${p}`, label: of(four('character', 'الشخصية', 'کەسایەتی', 'کەسایەتی')), keys: p === 'A' ? ['man', 'woman'] : ['woman', 'man'] },
      { key: `skin${p}`, label: of(four('skin tone', 'لون البشرة', 'ڕەنگی پێست', 'ڕەنگێ پیستی')), keys: ['own', ...Object.keys(SKINS)] },
      { key: `hairWoman${p}`, label: of(four('hair (woman)', 'الشعر (امرأة)', 'قژ (ژن)', 'پرچ (ژن)')), keys: WOMEN_HAIR },
      { key: `scarf${p}`, label: of(four('colour of the hijab', 'لون الحجاب', 'ڕەنگی سەرپۆشەکە', 'ڕەنگێ سەرپۆشێ')), keys: Object.keys(SCARVES) },
      { key: `hairMan${p}`, label: of(four('hair (man)', 'الشعر (رجل)', 'قژ (پیاو)', 'پرچ (زەلام)')), keys: MEN_HAIR },
      { key: `tone${p}`, label: of(four('hair colour', 'لون الشعر', 'ڕەنگی قژ', 'ڕەنگێ پرچێ')), keys: Object.keys(TONES) },
      { key: `beard${p}`, label: of(four('beard', 'اللحية', 'ڕیش', 'ڕه')), keys: BEARDS },
      { key: `glasses${p}`, label: of(four('glasses', 'النظارات', 'چاویلکە', 'بەرچاڤک')), keys: ['no', 'yes'] },
      { key: `wear${p}`, label: of(four('clothes', 'الملابس', 'جل', 'جلک')), keys: WEAR },
      { key: `colour${p}`, label: of(four('colour of the clothes', 'لون الملابس', 'ڕەنگی جلەکان', 'ڕەنگێ جلکان')), keys: start(p === 'A' ? 'ivory' : 'emerald') },
    ];
  }),
  { key: 'giant', label: four('The giant of room 4', 'عملاق القاعة 4', 'زەبەلاحەکەی ژووری ٤', 'زەبەلاحێ ژوورا ٤'), keys: GIANTS },
  { key: 'shape', label: four('What the lights draw', 'شكل الأضواء', 'شێوەی ڕووناکییەکان', 'شێوێ ڕوناهیان'), keys: SHAPES },
  { key: 'paper', label: four('The letter’s paper', 'ورق الرسالة', 'کاغەزی نامەکە', 'کاغەزا نامەیێ'), keys: PAPERS },
  { key: 'pose', label: four('The statue’s pose', 'وقفة التمثال', 'شێوازی وەستانی پەیکەرەکە', 'ڕاوەستیانا پەیکەری'), keys: [...POSES, ...FRIENDS_POSES] },
  { key: 'shake', label: four('The handshake of room 1', 'مصافحة القاعة 1', 'تەوقەکردنەکەی ژووری ١', 'دەستدانا ژوورا ١'), keys: SHAKES },
  { key: 'title', label: four('The title on the passport', 'اللقب على الجواز', 'نازناوی سەر پاسپۆرتەکە', 'ناسناڤێ سەر پاسپۆرتی'), keys: TITLES },
  { key: 'lights', label: four('The two lights', 'الضوءان', 'دوو ڕووناکییەکە', 'هەردوو ڕوناهی'), keys: Object.keys(LIGHTS) },
  { key: 'dance', label: four('The dance', 'الرقصة', 'سەماکە', 'سەما'), keys: [...DANCES, 'freestyle'] },
  { key: 'gift', label: four('The gift', 'الهدية', 'دیارییەکە', 'دیاری'), keys: ['guest', ...GIFTS, ...FRIENDS_GIFTS] },
];

/** The manifest's wording lines. */
export const WORDING: WordingLine[] = [
  ...TEXTS.map((t): WordingLine => ({
    key: t.key,
    label: t.label,
    ar: t.text.ar,
    versions: { en: t.text.en, ckb: t.text.ckb, bdn: t.text.bdn },
    defaultIn: ['en', 'ckb', 'bdn'],
    ...(t.multiline ? { multiline: true } : {}),
    ...(t.empty ? { empty: t.empty } : {}),
    ...(t.group ? { group: t.group } : {}),
    maxLength: t.max,
  })),
  ...CHOICES.map((c): WordingLine => ({ key: c.key, label: c.label, ar: c.keys[0]!, options: c.keys.slice(1), custom: false, maxLength: 20 })),
];
