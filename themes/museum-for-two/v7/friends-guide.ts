/** The customer's form between two friends: what it says otherwise than for a couple, and each thing explained in a few words. */
import type { GiantKey, PaperKey, ShakeKey, ShapeKey, TitleKey } from './engine/data';
import { GUIDE_COPY, type GuideCopy } from './guide-copy';
import type { InvitationLocale } from './types';

type Poses = { back: string; heroes: string };
/** What only two friends choose. */
type Own = {
  poses: Poses;
  giant: string;
  giants: Record<GiantKey, string>;
  shape: string;
  shapes: Record<ShapeKey, string>;
  paper: string;
  papers: Record<PaperKey, string>;
  passport: string;
  passportHelp: string;
  titles: Record<TitleKey, string>;
  jokeHelp: string;
  shake: string;
  shakeHelp: string;
  shakes: Record<ShakeKey, string>;
  /** In place of the couple's steps, by their number here (from 0). */
  rooms: Readonly<Record<number, { name?: string; sub?: string }>>;
};
type Changed = Partial<Omit<GuideCopy, 'steps' | 'poses'>>;

const FRIENDS: Record<InvitationLocale, Own & Changed> = {
  en: {
    poses: { back: 'Back to back', heroes: 'Superheroes' },
    giant: 'Who is waiting in room 4?',
    giants: { dinosaur: 'T. rex', duck: 'Giant duck', capybara: 'Giant capybara', penguin: 'Giant penguin' },
    shape: 'What should the lights draw?',
    shapes: { star: 'A star', infinity: 'Infinity' },
    paper: 'The envelope',
    papers: { airmail: 'Airmail', classic: 'Classic' },
    passport: 'Your title on the passport',
    passportHelp: 'At the end they can save a friendship passport with both your characters, your names and this title.',
    titles: { life: 'Friends for life', crime: 'Partners in crime' },
    shake: 'Your handshake',
    shakeHelp: 'This is how you greet each other in the first room.',
    shakes: { spark: 'Fist bump', switchback: 'High and low', orbit: 'Spin and jump' },
    jokeHelp: 'They’ll see this when they tap the animal.',
    rooms: {
      1: { sub: 'These two walk through the museum side by side. Dress each one the way you like.' },
      3: { sub: 'A curtain opens on the two of you, carved in marble.' },
      4: { name: 'The giant', sub: 'Pick who is waiting for you both, then what it says under your names.' },
      5: { sub: 'Three rooms share these: a knight’s shield, a friendship meter and a room of lights.' },
      7: { name: 'Your next adventures', sub: 'Up to three things you want to do together. Each hides behind its own curtain.' },
      8: { sub: 'You find two ducks in the stars, then do your secret handshake in the garden.' },
      11: { sub: 'A high five, a wave, and one last picture of you two with the gift. Your guest can save it.' },
    },
    photoHelp: 'This photo will become a painting in the museum.',
    dateHelp: 'Shown in room 4 and in the night sky.',
    onPlate: 'On the plaque',
    shieldNote: 'Your initials will appear on a shield. When your guest touches their star, the knights raise their swords to you.',
    shieldViews: ['Shield', 'Meter', 'Lights'],
    lightsHelp: 'One is yours, one is theirs. They fill the meter and lead you into the next room.',
    glowHelp: 'Your guest holds the globe until the friendship meter is full, then this appears.',
    wordHelp: 'Your word or date appears with the lights. Leave it empty for your initials.',
    letterHelp: 'This is how your letter looks when it is opened. Include your greeting and signature.',
    letterStart: 'My friend,',
    dreams: ['Our place', 'A trip', 'An adventure'],
    writeDream: 'Write at least one plan',
    skyHelp: 'Your date and dedication will appear below the two ducks. Leave the date blank to use your initials.',
    gardenHelp: 'They’ll read this under the wisteria before your secret handshake. Leave it blank to skip the message.',
    danceHelp: 'The curtain opens and you both dance this. The hall takes its colours.',
  },
  ar: {
    poses: { back: 'ظهر لظهر', heroes: 'أبطال خارقين' },
    giant: 'منو ينتظركم بالقاعة 4؟',
    giants: { dinosaur: 'تيركس', duck: 'بطة عملاقة', capybara: 'كابيبارا عملاقة', penguin: 'بطريق عملاق' },
    shape: 'شنو ترسم الأضواء؟',
    shapes: { star: 'نجمة', infinity: 'ما لا نهاية' },
    paper: 'شكل الظرف',
    papers: { airmail: 'بريد جوي', classic: 'كلاسيكي' },
    passport: 'لقبكم على الجواز',
    passportHelp: 'بالنهاية يگدر يحفظ جواز صداقة بيه شخصياتكم وأسماءكم وهاللقب.',
    titles: { life: 'رفيق العمر', crime: 'شريك الجرائم' },
    shake: 'مصافحتكم',
    shakeHelp: 'هيچ تسلّمون على بعض بأول قاعة.',
    shakes: { spark: 'ضربة قبضة', switchback: 'فوگ وجوّة', orbit: 'لفّة وقفزة' },
    jokeHelp: 'هالحچي يطلع من تضغطون على الحيوان.',
    rooms: {
      1: { sub: 'هذولة الاثنين يتمشون بالمتحف سوية. لبّس كل واحد مثل ما يعجبك.' },
      3: { sub: 'تنفتح ستارة عليكم أنتو الاثنين، منحوتين من الرخام.' },
      4: { name: 'العملاق', sub: 'اختار منو ينتظركم، وشنو يگول جوّة أساميكم.' },
      5: { sub: 'ثلاث قاعات تشترك بيها: درع فارس، وعدّاد الصداقة، وغرفة أضواء.' },
      7: { name: 'مغامراتكم الجاية', sub: 'لحد ثلاث شغلات تريدون تسووها سوية، كل وحدة ورا ستارتها.' },
      8: { sub: 'تلگون بطّتين بالنجوم، وبعدها سلامكم السرّي بالحديقة.' },
      11: { sub: 'كف بكف، وتلويحة، وصورة أخيرة إلكم ويا الهدية. ضيفك يگدر يحفظها.' },
    },
    photoHelp: 'هاي الصورة راح تصير لوحة بالمتحف.',
    dateHelp: 'يظهر بالقاعة 4 وبسماء الليل.',
    onPlate: 'على اللوحة',
    shieldNote: 'أول حرف من كل اسم يطلع على درع. ومن يلمس ضيفك نجمته، الفرسان يرفعون سيوفهم إلكم.',
    shieldViews: ['الدرع', 'العدّاد', 'الأضواء'],
    lightsHelp: 'واحد إلك وواحد لضيفك. يعبّون العدّاد ويوصلوكم للقاعة الجاية.',
    glowHelp: 'ضيفك يبقى لازم الكرة لحد ما يمتلي عدّاد الصداقة، وبعدها يطلع هالحچي.',
    wordHelp: 'كلمتكم أو تاريخكم يطلع ويا الأضواء. اتركها فارغة ونكتب أول حرف من كل اسم.',
    letterHelp: 'هيچ راح تبين رسالتك من تنفتح. اكتب التحية والتوقيع هم.',
    letterStart: 'صديقي العزيز،',
    dreams: ['مكاننا', 'سفرة', 'مغامرة'],
    writeDream: 'اكتب خطة وحدة على الأقل',
    skyHelp: 'تاريخكم وإهداءك يطلع جوّة البطّتين. اترك التاريخ فارغ ونستعمل أول حرف من كل اسم.',
    gardenHelp: 'تنقرا جوّة الورد قبل سلامكم السرّي. اتركها فارغة إذا ما تريد رسالة.',
    danceHelp: 'تنفتح الستارة وترقصون هالرقصة سوية، والقاعة تاخذ ألوانها.',
  },
  ckb: {
    poses: { back: 'پشت لە پشت', heroes: 'پاڵەوانە سەرسوڕهێنەرەکان' },
    giant: 'کێ لە ژووری ٤ چاوەڕێتانە؟',
    giants: { dinosaur: 'تی-ڕێکس', duck: 'مراوییەکی زەبەلاح', capybara: 'کاپیبارایەکی زەبەلاح', penguin: 'پەنگوینێکی زەبەلاح' },
    shape: 'ڕووناکییەکان چی بکێشن؟',
    shapes: { star: 'ئەستێرە', infinity: 'بێکۆتایی' },
    paper: 'زەرفەکە',
    papers: { airmail: 'پۆستی ئاسمانی', classic: 'کلاسیک' },
    passport: 'نازناوتان لەسەر پاسپۆرتەکە',
    passportHelp: 'لە کۆتاییدا دەتوانێت پاسپۆرتێکی هاوڕێیەتی پاشەکەوت بکات، بە کارەکتەرەکانتان و ناوەکانتان و ئەم نازناوەوە.',
    titles: { life: 'هاوڕێی تەمەن', crime: 'هاوبەشی تاوان' },
    shake: 'تەوقەکردنتان',
    shakeHelp: 'لە یەکەم ژووردا بەم شێوەیە سڵاو لە یەکتر دەکەن.',
    shakes: { spark: 'مشت لە مشت', switchback: 'سەرەوە و خوارەوە', orbit: 'سووڕانەوە و بازدان' },
    jokeHelp: 'کاتێک دەست لە ئاژەڵەکە دەدەن ئەمە دەردەکەوێت.',
    rooms: {
      1: { sub: 'ئەم دووانە شان بە شانی یەک بە مۆزەخانەکەدا دەگەڕێن. هەریەکەیان بەو شێوەیە بڕازێنەرەوە کە حەزت لێیەتی.' },
      3: { sub: 'پەردەیەک لەسەر ئێوەی دووان لادەچێت، لە مەڕمەڕ داتاشراون.' },
      4: { name: 'زەبەلاحەکە', sub: 'هەڵبژێرە کێ چاوەڕێتانە، پاشان لەژێر ناوەکانتاندا چی دەڵێت.' },
      5: { sub: 'سێ ژوور ئەمانە بەکاردەهێنن: قەڵغانی سوارچاکێک، پێوەری هاوڕێیەتی و ژوورێکی ڕووناکی.' },
      7: { name: 'سەرکێشییەکانی داهاتووتان', sub: 'تا سێ شت کە دەتانەوێت پێکەوە بیکەن. هەریەکەیان لە پشت پەردەی خۆیەتی.' },
      8: { sub: 'دوو مراوی لە ئەستێرەکاندا دەدۆزنەوە، پاشان سڵاوە نهێنییەکەتان لە باخچەکەدا دەکەن.' },
      11: { sub: 'دەست لێدانێک، دەستڕاوەشاندنێک و دوا وێنەی ئێوەی دووان لەگەڵ دیارییەکە. میوانەکەت دەتوانێت پاشەکەوتی بکات.' },
    },
    photoHelp: 'ئەم وێنەیە دەبێتە تابلۆیەک لە مۆزەخانەکەدا.',
    dateHelp: 'لە ژووری ٤ و لە ئاسمانی شەودا دەردەکەوێت.',
    onPlate: 'لەسەر تابلۆکە',
    shieldNote: 'پیتی یەکەمی هەردوو ناوەکە لەسەر قەڵغانێک دەردەکەون. کاتێک میوانەکەت دەست لە ئەستێرەکەی دەدات، سوارچاکەکان شمشێرەکانیان بۆتان بەرز دەکەنەوە.',
    shieldViews: ['قەڵغان', 'پێوەر', 'ڕووناکی'],
    lightsHelp: 'یەکێکیان هی تۆیە و یەکێکیان هی میوانەکەت. پێوەرەکە پڕ دەکەن و بەرەو ژووری داهاتووتان دەبەن.',
    glowHelp: 'میوانەکەت تۆپەکە دەگرێت تا پێوەری هاوڕێیەتی پڕ دەبێت، پاشان ئەمە دەردەکەوێت.',
    wordHelp: 'وشەکەت یان بەروارەکەت لەگەڵ ڕووناکییەکاندا دەردەکەوێت. بەتاڵی بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان.',
    letterHelp: 'نامەکەت کاتێک دەکرێتەوە بەم شێوەیە دەردەکەوێت. سڵاو و واژۆکەشت بنووسە.',
    letterStart: 'هاوڕێکەم،',
    dreams: ['شوێنی خۆمان', 'گەشتێک', 'سەرکێشییەک'],
    writeDream: 'لانیکەم یەک پلان بنووسە',
    skyHelp: 'بەروارەکەتان و پێشکەشکردنەکەت لەژێر دوو مراوییەکەدا دەردەکەون. بەروارەکە بەتاڵ بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان.',
    gardenHelp: 'پێش سڵاوە نهێنییەکەتان ئەمە لەژێر گوڵە شۆڕەکاندا دەخوێنرێتەوە. بەتاڵی بهێڵەرەوە بۆ ئەوەی نامەکە پیشان نەدرێت.',
    danceHelp: 'پەردەکە دەکرێتەوە و هەردووکتان ئەم سەمایە دەکەن. هۆڵەکە ڕەنگەکانی وەردەگرێت.',
  },
  bdn: {
    poses: { back: 'پشت ب پشت', heroes: 'قەهرەمانێن مەزن' },
    giant: 'کی ل ژوورا ٤ ل هیڤیا هەوەیە؟',
    giants: { dinosaur: 'تی-ڕێکس', duck: 'وەردەکەکا زەبەلاح', capybara: 'کاپیبارایەکا زەبەلاح', penguin: 'پەنگوینەکێ زەبەلاح' },
    shape: 'ڕوناهی چ بکێشن؟',
    shapes: { star: 'ستێر', infinity: 'بێ دووماهی' },
    paper: 'زەرف',
    papers: { airmail: 'پۆستا ئەسمانی', classic: 'کلاسیک' },
    passport: 'ناسناڤێ هەوە ل سەر پاسپۆرتی',
    passportHelp: 'ل دووماهیکێ دشێت پاسپۆرتەکا هەڤالینیێ پاشەکەفت بکەت، ب کارەکتەر و ناڤێن هەوە و ڤی ناسناڤی.',
    titles: { life: 'هەڤالێ ژیێ', crime: 'شریکێ تاوانان' },
    shake: 'دەستدانا هەوە',
    shakeHelp: 'د ژوورا ئێکێ دا هوین ب ڤی ڕەنگی سلاڤێ ل ئێک دکەن.',
    shakes: { spark: 'مست ل مستێ', switchback: 'سەر و بن', orbit: 'زڤڕین و بازدان' },
    jokeHelp: 'دەمێ هوین دەستێ خوە ددەنە گیانەوەری ئەڤە دیار دبیت.',
    rooms: {
      1: { sub: 'ئەڤ هەردووە مل ب مل د مۆزەخانێ دا دگەڕن. هەر ئێکی وەکی تە دڤێت بخەملینە.' },
      3: { sub: 'پەردەیەک ل سەر هەوە هەردووکان ڤەدبیت، ژ مەڕمەڕی هاتینە تراشین.' },
      4: { name: 'زەبەلاح', sub: 'هەلبژێرە کی ل هیڤیا هەوەیە، پاشی ل بن ناڤێن هەوە چ دبێژیت.' },
      5: { sub: 'سێ ژوور ڤان ب کار دئینن: مەتالێ سوارچاکەکی، پیڤەرێ هەڤالینیێ و ژوورەکا ڕوناهیان.' },
      7: { name: 'سەرکێشیێن هەوە یێن داهاتی', sub: 'هەتا سێ تشتان یێن هەوە دڤێت پێکڤە بکەن. هەر ئێک ل پشت پەردەیا خوەیە.' },
      8: { sub: 'هوین دو وەردەکان د ستێران دا دبینن، پاشی سلاڤا خوە یا نهێنی ل باغچەی دکەن.' },
      11: { sub: 'دەست لێدانەک، دەست هەژاندنەک و دووماهیک وێنێ هەوە هەردووکان دگەل دیاریێ. مێهڤانێ تە دشێت پاشەکەفت بکەت.' },
    },
    photoHelp: 'ئەڤ وێنە دێ بیتە تابلۆیەک د مۆزەخانێ دا.',
    dateHelp: 'ل ژوورا ٤ و د ئەسمانێ شەڤێ دا دیار دبیت.',
    onPlate: 'ل سەر تابلۆیێ',
    shieldNote: 'پیتا ئێکێ یا هەردوو ناڤان ل سەر مەتالەکی دیار دبیت. دەمێ مێهڤانێ تە دەستێ خوە ددەتە ستێرا خوە، سوارچاک شیرێن خوە بۆ هەوە بلند دکەن.',
    shieldViews: ['مەتال', 'پیڤەر', 'ڕوناهی'],
    lightsHelp: 'ئێک یا تەیە و ئێک یا مێهڤانێ تەیە. پیڤەری تژی دکەن و هەوە بەر ب ژوورا بهێت ڤە دبەن.',
    glowHelp: 'مێهڤانێ تە تۆپێ دگریت هەتا پیڤەرێ هەڤالینیێ تژی دبیت، پاشی ئەڤە دیار دبیت.',
    wordHelp: 'پەیڤا تە یان بەروارێ تە دگەل ڕوناهیان دیار دبیت. ڤالا بهێلە بۆ پیتا ئێکێ یا ناڤێن هەوە.',
    letterHelp: 'نامەیا تە دەمێ ڤەدبیت هۆسا دیار دبیت. سلاڤ و ئیمزایا خوە ژی بنڤیسە.',
    letterStart: 'هەڤالێ من،',
    dreams: ['جهێ مە', 'گەشتەک', 'سەرکێشیەک'],
    writeDream: 'ب کێمی پلانەکێ بنڤیسە',
    skyHelp: 'بەروارێ هەوە و پێشکەشکرنا تە ل بن هەردوو وەردەکان دیار دبن. بەرواری ڤالا بهێلە بۆ پیتا ئێکێ یا ناڤێن هەوە.',
    gardenHelp: 'بەری سلاڤا هەوە یا نهێنی ئەڤە ل بن گولان دهێتە خواندن. ڤالا بهێلە دا نامە دیار نەبیت.',
    danceHelp: 'پەردە ڤەدبیت و هوین هەردوو ڤێ سەمایێ دکەن. هۆل ڕەنگێن وێ وەردگریت.',
  },
};

export type FormCopy = Omit<GuideCopy, 'poses'> & { poses: GuideCopy['poses'] & Poses } & Omit<Own, 'poses' | 'rooms'>;

/** The form's words for whom the museum is. (What only friends choose is there for a couple too, and never shown.) */
export function guideFor(locale: InvitationLocale, friends: boolean): FormCopy {
  const copy = GUIDE_COPY[locale];
  const { rooms, poses, ...own } = FRIENDS[locale];
  const both = { ...copy.poses, ...poses };
  if (!friends) {
    const { giant, giants, shape, shapes, paper, papers, passport, passportHelp, titles, jokeHelp, shake, shakeHelp, shakes } = own;
    return { ...copy, giant, giants, shape, shapes, paper, papers, passport, passportHelp, titles, jokeHelp, shake, shakeHelp, shakes, poses: both };
  }
  return { ...copy, ...own, poses: both, steps: copy.steps.map((step, i) => ({ ...step, ...rooms[i] })) };
}
