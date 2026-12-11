/**
 * Suggested paragraphs (owner, 2026-12-11): the «Suggest a paragraph» button under the invitation's paragraph and the
 * printed card's back message fills the box with one of these, in the invitation's language, the next one on each
 * press (and round again). The customer can change any word. They never name the occasion (wedding, Nishani,
 * engagement), so they suit every design; a newborn's invitation has its own. Short enough for every design at its
 * own size (`src/catalog/text-limits.ts`: invitation paragraph ≥ 116 letters, card message ≥ 61).
 */
export type SuggestionBox = 'invitation' | 'card';
export type SuggestionSet = Record<
  SuggestionBox,
  Record<'ar' | 'en' | 'ckb' | 'bdn', readonly string[]>
>;

export const SUGGESTED_PARAGRAPHS: {
  general: SuggestionSet;
  newborn: SuggestionSet;
} = {
  general: {
    invitation: {
      ar: [
        'بقلوب ملؤها الفرح والمحبة، ندعوكم لمشاركتنا فرحتنا، فحضوركم يكتمل به سرورنا ويزيد يومنا بهجة.',
        'بعض اللحظات لا تكتمل إلا بمن نحب، ويسعدنا أن تكونوا معنا لنحتفل سوياً بهذه المناسبة السعيدة.',
        'جمعنا الحب على الخير، ويشرّفنا حضوركم ومشاركتكم لنا فرحتنا في هذا اليوم المميز.',
      ],
      en: [
        'With hearts full of joy, we invite you to share this happy day with us. Your presence will make it complete.',
        'Some moments are made to be shared with the people we love. We would be honoured to celebrate with you.',
        'Love brought us together, and we would love you to be part of our celebration. Please join us.',
      ],
      ckb: [
        'بە دڵێکی پڕ لە خۆشی و خۆشەویستی بانگهێشتتان دەکەین بۆ خۆشیمان، ئامادەبوونتان ڕۆژەکەمان تەواو دەکات.',
        'هەندێک ساتەوەخت تەنها لەگەڵ ئازیزان تەواو دەبن، خۆشحاڵ دەبین ئێوەش لەگەڵمان بن لەم بۆنە خۆشەدا.',
        'خۆشەویستی کۆی کردینەوە، شانازی دەکەین بە ئامادەبوون و بەشداریتان لە خۆشیی ئەم ڕۆژە تایبەتەدا.',
      ],
      bdn: [
        'ب دلەکێ پڕ ژ کەیف و حەزژێکرن، ئەم هەوە داخواز دکەین بۆ کەیفا مە، ئامادەبوونا هەوە ڕۆژا مە تەمام دکەت.',
        'هندەک دەم ب تنێ دگەل خۆشتڤییان تەمام دبن، ئەم دێ کەیفخۆش بین هوین ژی دگەل مە بن د ڤێ بۆنەیا خۆش دا.',
        'حەزژێکرنێ ئەم کۆمکرین، و ئەم شانازیێ ب ئامادەبوون و پشکداریا هەوە دکەین د ڤی ڕۆژێ تایبەت دا.',
      ],
    },
    card: {
      ar: [
        'حضوركم أجمل هدية لنا، شكراً لمشاركتكم فرحتنا.',
        'شكراً لأنكم كنتم جزءاً من يومنا السعيد.',
        'مع خالص الحب والامتنان لحضوركم ومحبتكم.',
      ],
      en: [
        'Your presence is the most beautiful gift to us.',
        'Thank you for sharing our joy and celebrating with us.',
        'With love and gratitude for being part of our day.',
      ],
      ckb: [
        'ئامادەبوونتان جوانترین دیارییە بۆمان، سوپاس بۆ بەشداریتان.',
        'سوپاس کە بەشێک بوون لە ڕۆژە خۆشەکەمان.',
        'بە خۆشەویستی و سوپاسەوە بۆ ئامادەبوون و خۆشەویستیتان.',
      ],
      bdn: [
        'ئامادەبوونا هەوە جوانترین دیاریە بۆ مە، سوپاس بۆ هەوە.',
        'سوپاس کو هوین بوونە پشکەک ژ ڕۆژا مە یا خۆش.',
        'ب حەزژێکرن و سوپاسیێ بۆ ئامادەبوون و خۆشتڤیا هەوە.',
      ],
    },
  },
  newborn: {
    invitation: {
      ar: [
        'أنعم الله علينا بفرحة جديدة ملأت بيتنا وقلوبنا، ويسعدنا أن تشاركونا هذه الفرحة.',
        'بقلوب ملؤها الحمد والشكر، نستقبل أحلى هدية من الله، وندعوكم لمشاركتنا سعادتنا.',
      ],
      en: [
        'A little miracle has joined our family, and our hearts are full. We would love you to celebrate with us.',
        'With hearts full of gratitude, we welcome our little one and invite you to share our happiness.',
      ],
      ckb: [
        'خودا بە دیارییەکی جوان ماڵ و دڵمانی پڕ کرد لە خۆشی، خۆشحاڵ دەبین بەشداری خۆشیمان بن.',
        'بە دڵێکی پڕ لە سوپاس پێشوازی لە جوانترین دیاریی خودا دەکەین و بانگهێشتتان دەکەین بۆ خۆشیمان.',
      ],
      bdn: [
        'خودێ ب دیاریەکا جوان مال و دلێ مە پڕ کرن ژ کەیفێ، ئەم دێ کەیفخۆش بین هوین پشکداریا کەیفا مە بکەن.',
        'ب دلەکێ پڕ سوپاس، ئەم پێشوازیێ ل جوانترین دیاریا خودێ دکەین و هەوە بۆ کەیفا مە داخواز دکەین.',
      ],
    },
    card: {
      ar: [
        'شكراً لمشاركتكم فرحتنا بأحلى هدية من الله.',
        'محبتكم ودعواتكم تعني لعائلتنا الكثير.',
      ],
      en: [
        'Thank you for celebrating our little one with us.',
        'Your love and blessings mean the world to our family.',
      ],
      ckb: [
        'سوپاس بۆ بەشداریتان لە خۆشیی جوانترین دیاریی خودا.',
        'خۆشەویستی و دوعاکانتان زۆر بەنرخن بۆ خێزانەکەمان.',
      ],
      bdn: [
        'سوپاس بۆ پشکداریا هەوە د کەیفا جوانترین دیاریا خودێ دا.',
        'حەزژێکرن و دوعایێن هەوە گەلەک ب بها نە بۆ خێزانا مە.',
      ],
    },
  },
};

/** The paragraphs for a box: a newborn's own, else the general ones, in the invitation's language (else Arabic). */
export function suggestedParagraphs(
  occasion: string | null | undefined,
  box: SuggestionBox,
  lang: string,
): readonly string[] {
  const set =
    occasion === 'newborn'
      ? SUGGESTED_PARAGRAPHS.newborn
      : SUGGESTED_PARAGRAPHS.general;
  return set[box][lang as 'ar'] ?? set[box].ar;
}
