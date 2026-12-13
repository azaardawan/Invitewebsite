import type { InvitationLocale } from '@/theme-sdk';

/**
 * The design's wording (owner, 2026-10-12): the praise lines, «أكرمنا الله بأجمل العطايا» and the du'a never
 * change, in any language. The customer's parts: the names, the date of birth and the connector «بنت»
 * (manifest `wording`, props.wording.sonOf). Stretched letters (tatweel) as in the owner's design. The du'a
 * reads «قرة عينٍ» (the owner's story had «عيناً»; corrected with the owner).
 */
export const PRAISE = ['الحـمد لله عـلى جميل مـا أعـطى', 'وعـظـيـم مـا وهـب'];
export const GIFT = 'أكـرمـنا الله بأجمل العطايا';
export const DUA = ['اللهـم أنبـتـها نـبـاتـاً حـسـنـاً', 'واجعلها قرة عينٍ لنا وبارك لنا فيها'];
export const HANDLE = '@Bahjaa.iq';

/** «daughter of»: each language's own word by default (owner-approved, as for design #8); «بنت» and the customer's own word are choices. */
export const SON_OF = { ar: 'بنت', versions: { en: 'Daughter of', ckb: 'کچی', bdn: 'کچا' }, defaultIn: ['en', 'ckb', 'bdn'] } as const;

/**
 * The congratulations section (v3, owner's design 2026-11-28): its heading and line, the optional relationship field
 * (sent with the guest's name, «سارة · خالة», so the couple, the keepsake and the board see it), and the heading of
 * the guests' messages.
 */
export const FORM_COPY: Record<InvitationLocale, { title: string; intro: string; relation: string; messagesTitle: string }> = {
  ar: { title: 'رسائل التهنئة', intro: 'شاركونا كلماتكم الجميلة لاستقبال مولودتنا الجديدة.', relation: 'صلة القرابة (اختياري)', messagesTitle: 'رسائل الأهل والأحبة' },
  en: { title: 'Congratulations', intro: 'Share your kind words as we welcome our new baby.', relation: 'Relationship (optional)', messagesTitle: 'Messages from family and friends' },
  ckb: { title: 'نامەکانی پیرۆزبایی', intro: 'وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان.', relation: 'خزمایەتی (ئارەزوومەندانە)', messagesTitle: 'نامەکانی خزم و خۆشەویستان' },
  bdn: { title: 'نامێن پیرۆزباهیێ', intro: 'پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو.', relation: 'مرۆڤاتی (ب دلێ خۆ)', messagesTitle: 'نامێن مرۆڤ و خوشتڤیان' },
};
