import type { EventWords, InvitationLocale } from '@/theme-sdk';

/**
 * The design's own wording (owner's Jardin-Drape.html, English, written for every language here). Platform strings
 * (buttons, form, countdown units) come from `props.labels`; the customer's content from fields and wording lines.
 * Kurdish: auto-approved (owner rule 2026-10-20), listed in docs/translations/KURDISH_REVIEW.md batch 98.
 * `\n` breaks a heading where the design breaks it.
 */
const en = {
  welcomeTitle: 'Bienvenue\nà notre mariage',
  countdownTitle: 'Countdown',
  together: 'Together with our families',
  inviteLine: 'We invite you to share in our wedding celebration',
  cardInvite: 'invite you to celebrate our wedding',
  venueTitle: 'Ceremony\n& Reception',
  venueSub: 'Where we celebrate',
  addToCalendar: 'Add to calendar',
  dressTitle: 'Dress Code',
  storyTitle: 'Our Story',
  thanks: 'Thank you',
  thanksNote: 'Sharing this day with you is a gift we’ll carry with us always. Thank you for being part of our story.',
  withLove: 'With love,',
  brand: 'Bahja',
  replay: 'Replay opening',
  keepsakeSubtitle: 'Wishes from family and friends',
  keepsakeClosing: 'With heartfelt thanks to everyone who shared our joy',
};

export type Copy = typeof en;

const ar: Copy = {
  welcomeTitle: 'أهلاً وسهلاً\nبحفل زفافنا',
  countdownTitle: 'العد التنازلي',
  together: 'مع عائلتينا الكريمتين',
  inviteLine: 'يسعدنا دعوتكم لمشاركتنا فرحة زفافنا',
  cardInvite: 'ندعوكم للاحتفال بزفافنا',
  venueTitle: 'مراسم الزفاف\nوالاستقبال',
  venueSub: 'حيث نحتفل',
  addToCalendar: 'أضف إلى التقويم',
  dressTitle: 'قواعد اللباس',
  storyTitle: 'قصتنا',
  thanks: 'شكراً لكم',
  thanksNote: 'مشاركتكم هذا اليوم هدية سنحملها معنا دائماً. شكراً لأنكم جزء من قصتنا.',
  withLove: 'مع الحب،',
  brand: 'بهجة',
  replay: 'إعادة مشهد الافتتاح',
  keepsakeSubtitle: 'تهاني الأهل والأحبة',
  keepsakeClosing: 'مع خالص الشكر لكل من شاركنا الفرح',
};

const ckb: Copy = {
  welcomeTitle: 'بەخێربێن\nبۆ ئاهەنگی زەماوەندەکەمان',
  countdownTitle: 'تا ڕۆژی ئاهەنگ',
  together: 'لەگەڵ هەردوو بنەماڵەکەمان',
  inviteLine: 'بانگهێشتتان دەکەین بۆ بەشداریکردن لە ئاهەنگی زەماوەندەکەمان',
  cardInvite: 'بانگهێشتتان دەکەین بۆ ئاهەنگی زەماوەندەکەمان',
  venueTitle: 'ڕێوڕەسم\nو پێشوازی',
  venueSub: 'شوێنی ئاهەنگەکەمان',
  addToCalendar: 'زیادکردن بۆ ڕۆژژمێر',
  dressTitle: 'جلوبەرگی ئاهەنگ',
  storyTitle: 'چیرۆکەکەمان',
  thanks: 'سوپاس',
  thanksNote: 'بەشداریکردنتان لەم ڕۆژەدا دیارییەکە هەمیشە لەگەڵمان دەمێنێت. سوپاس کە بەشێکن لە چیرۆکەکەمان.',
  withLove: 'بە خۆشەویستییەوە،',
  brand: 'بەهجە',
  replay: 'دووبارە بینینی کردنەوەکە',
  keepsakeSubtitle: 'پیرۆزبایی خێزان و خۆشەویستان',
  keepsakeClosing: 'بە سوپاسێکی بێپایان بۆ هەموو ئەوانەی بەشداری خۆشیمان بوون',
};

const bdn: Copy = {
  welcomeTitle: 'ب خێر بێن\nبۆ ئاهەنگا داوەتا مە',
  countdownTitle: 'هەتا ڕۆژا ئاهەنگێ',
  together: 'دگەل هەردوو مالباتێن مە',
  inviteLine: 'ئەم هەوە داخواز دکەین بۆ پشکداریێ د ئاهەنگا داوەتا مە دا',
  cardInvite: 'هەوە داخواز دکەین بۆ ئاهەنگا داوەتا مە',
  venueTitle: 'ڕێوڕەسم\nو پێشوازی',
  venueSub: 'جهێ ئاهەنگا مە',
  addToCalendar: 'زێدەکرن بۆ ڕۆژژمێرێ',
  dressTitle: 'جلکێن ئاهەنگێ',
  storyTitle: 'چیرۆکا مە',
  thanks: 'سوپاس',
  thanksNote: 'پشکداریا هەوە د ڤی ڕۆژی دا دیاریەکە دێ هەمی دەمان دگەل مە مینیت. سوپاس کو هوین پشکەکن ژ چیرۆکا مە.',
  withLove: 'ب حەزژێکرن،',
  brand: 'بەهجە',
  replay: 'دووبارە دیتنا ڤەکرنێ',
  keepsakeSubtitle: 'پیرۆزباهیێن مالباتێ و هەڤالان',
  keepsakeClosing: 'ب سوپاسەکا زۆر بۆ هەمی ئەوێن پشکداری د شاهیا مە دا کری',
};

const COPY: Record<InvitationLocale, Copy> = { ar, en, ckb, bdn };

/** The welcome heading's first line, before the event the couple holds instead of the wedding. */
const WELCOME: Record<InvitationLocale, string> = { ar: 'أهلاً وسهلاً بكم في', en: 'Welcome to', ckb: 'بەخێربێن بۆ', bdn: 'ب خێر بێن بۆ' };

/**
 * A Nishani, a henna night or the couple's own words (`props.eventWording`, owner 2026-12-02): every line that names
 * the wedding names that instead (the welcome heading, the invitation line, the venue's title, the card's line under the names, the keepsake).
 */
export function copyFor(locale: InvitationLocale, held?: EventWords | null): Copy {
  const c = COPY[locale];
  if (!held) return c;
  const ours = locale === 'en' ? held.ours.replace(/^Our\b/, 'our') : held.ours;
  return {
    ...c,
    welcomeTitle: `${WELCOME[locale]}\n${ours}`,
    inviteLine: held.invitedTo.replace(/\n/g, ' '),
    venueTitle: held.details,
    // On the cards, under the names: the event's own name («Henna night»).
    cardInvite: held.name,
    keepsakeSubtitle: held.keepsake,
  };
}
