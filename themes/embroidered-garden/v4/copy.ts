import type { InvitationLocale } from '@/theme-sdk';

/**
 * The design's wording. The Quran verse, the du'a and the Arabic blessing never change, in any language
 * (owner decision). Only the names and the connector «بن» are the customer's: «بن» is a changeable line
 * (manifest `wording`, props.wording.sonOf): "Son of" / «کوڕی» / «کوڕێ» by default on English / Sorani /
 * Badini orders, «بن» on Arabic ones; «بن» and the customer's own word are always choices.
 */
export const HAMD = ['الحمد لله الذي جعل لنا من زينة الحياة نصيبًا', 'ومـن الذكــــور حظًّا وسنـدًا'];
export const DUA = ['اللّهُمَّ أنبِتهُ نباتًا حسنًا واجعلهُ قُرّةَ عينٍ لنا', 'واجعَلـهُ صغيرًا بارًّا وكبيرًا بارًّا'];
/** Ruqaa letters don't take stretched joins (tatweel) well: the same words without them. */
export const HAMD_PLAIN = ['الحمد لله الذي جعل لنا من زينة الحياة نصيبًا', 'ومن الذكور حظًّا وسندًا'];
export const DUA_PLAIN = ['اللّهُمَّ أنبِتهُ نباتًا حسنًا واجعلهُ قُرّةَ عينٍ لنا', 'واجعَلهُ صغيرًا بارًّا وكبيرًا بارًّا'];

export const BLESSED = 'رزقنا الله بأجمل العطايا';
/** «son of» (owner, 2026-10-11): each language's own word is the default; «بن» on Arabic orders and a choice elsewhere. */
export const SON_OF = { ar: 'بن', versions: { en: 'Son of', ckb: 'کوڕی', bdn: 'کوڕێ' }, defaultIn: ['en', 'ckb', 'bdn'] } as const;

/**
 * The congratulations section (v4, owner's design 2026-11-28): its heading and line, the optional relationship field
 * (sent with the guest's name, «سارة · خالة», so the couple, the keepsake and the board see it), and the heading of
 * the guests' messages.
 */
export const FORM_COPY: Record<InvitationLocale, { title: string; intro: string; relation: string; messagesTitle: string }> = {
  ar: { title: 'رسائل التهنئة', intro: 'شاركونا كلماتكم الجميلة لاستقبال مولودنا الجديد.', relation: 'صلة القرابة (اختياري)', messagesTitle: 'رسائل الأهل والأحبة' },
  en: { title: 'Congratulations', intro: 'Share your kind words as we welcome our new baby.', relation: 'Relationship (optional)', messagesTitle: 'Messages from family and friends' },
  ckb: { title: 'نامەکانی پیرۆزبایی', intro: 'وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان.', relation: 'خزمایەتی (ئارەزوومەندانە)', messagesTitle: 'نامەکانی خزم و خۆشەویستان' },
  bdn: { title: 'نامێن پیرۆزباهیێ', intro: 'پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو.', relation: 'مرۆڤاتی (ب دلێ خۆ)', messagesTitle: 'نامێن مرۆڤ و خوشتڤیان' },
};
