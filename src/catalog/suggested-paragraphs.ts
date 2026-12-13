/**
 * Suggested paragraphs (owner, 2026-12-11): the «Suggest a paragraph» button under the invitation's paragraph and the
 * printed card's back message fills the box with one of these, in the invitation's language, the next one on each
 * press (and round again). The customer can change any word. They never name the occasion (wedding, Nishani,
 * engagement), so they suit every design; a newborn's invitation has its own. Each is a little shorter than the box's
 * usual limit (300 letters when written, now 350: `PARAGRAPH_LIMIT`; owner: «a little less than maximum», `LONG_SUGGESTED_PARAGRAPHS`); on a design whose box
 * holds less (`src/catalog/text-limits.ts`) the same suggestion's short version (`SUGGESTED_PARAGRAPHS`) is given.
 */
export type SuggestionBox = "invitation" | "card";
export type SuggestionSet = Record<
  SuggestionBox,
  Record<"ar" | "en" | "ckb" | "bdn", readonly string[]>
>;

/** The short versions, for designs whose box holds less than the long ones. */
export const SUGGESTED_PARAGRAPHS: {
  general: SuggestionSet;
  newborn: SuggestionSet;
} = {
  general: {
    invitation: {
      ar: [
        "بقلوب ملؤها الفرح والمحبة، ندعوكم لمشاركتنا فرحتنا، فحضوركم يكتمل به سرورنا ويزيد يومنا بهجة.",
        "بعض اللحظات لا تكتمل إلا بمن نحب، ويسعدنا أن تكونوا معنا لنحتفل سوياً بهذه المناسبة السعيدة.",
        "جمعنا الحب على الخير، ويشرّفنا حضوركم ومشاركتكم لنا فرحتنا في هذا اليوم المميز.",
      ],
      en: [
        "With hearts full of joy, we invite you to share this happy day with us. Your presence will make it complete.",
        "Some moments are made to be shared with the people we love. We would be honoured to celebrate with you.",
        "Love brought us together, and we would love you to be part of our celebration. Please join us.",
      ],
      ckb: [
        "بە دڵێکی پڕ لە خۆشی و خۆشەویستی بانگهێشتتان دەکەین بۆ خۆشیمان، ئامادەبوونتان ڕۆژەکەمان تەواو دەکات.",
        "هەندێک ساتەوەخت تەنها لەگەڵ ئازیزان تەواو دەبن، خۆشحاڵ دەبین ئێوەش لەگەڵمان بن لەم بۆنە خۆشەدا.",
        "خۆشەویستی کۆی کردینەوە، شانازی دەکەین بە ئامادەبوون و بەشداریتان لە خۆشیی ئەم ڕۆژە تایبەتەدا.",
      ],
      bdn: [
        "ب دلەکێ پڕ ژ کەیف و حەزژێکرن، ئەم هەوە داخواز دکەین بۆ کەیفا مە، ئامادەبوونا هەوە ڕۆژا مە تەمام دکەت.",
        "هندەک دەم ب تنێ دگەل خۆشتڤییان تەمام دبن، ئەم دێ کەیفخۆش بین هوین ژی دگەل مە بن د ڤێ بۆنەیا خۆش دا.",
        "حەزژێکرنێ ئەم کۆمکرین، و ئەم شانازیێ ب ئامادەبوون و پشکداریا هەوە دکەین د ڤی ڕۆژێ تایبەت دا.",
      ],
    },
    card: {
      ar: [
        "حضوركم أجمل هدية لنا، شكراً لمشاركتكم فرحتنا.",
        "شكراً لأنكم كنتم جزءاً من يومنا السعيد.",
        "مع خالص الحب والامتنان لحضوركم ومحبتكم.",
      ],
      en: [
        "Your presence is the most beautiful gift to us.",
        "Thank you for sharing our joy and celebrating with us.",
        "With love and gratitude for being part of our day.",
      ],
      ckb: [
        "ئامادەبوونتان جوانترین دیارییە بۆمان، سوپاس بۆ بەشداریتان.",
        "سوپاس کە بەشێک بوون لە ڕۆژە خۆشەکەمان.",
        "بە خۆشەویستی و سوپاسەوە بۆ ئامادەبوون و خۆشەویستیتان.",
      ],
      bdn: [
        "ئامادەبوونا هەوە جوانترین دیاریە بۆ مە، سوپاس بۆ هەوە.",
        "سوپاس کو هوین بوونە پشکەک ژ ڕۆژا مە یا خۆش.",
        "ب حەزژێکرن و سوپاسیێ بۆ ئامادەبوون و خۆشتڤیا هەوە.",
      ],
    },
  },
  newborn: {
    invitation: {
      ar: [
        "أنعم الله علينا بفرحة جديدة ملأت بيتنا وقلوبنا، ويسعدنا أن تشاركونا هذه الفرحة.",
        "بقلوب ملؤها الحمد والشكر، نستقبل أحلى هدية من الله، وندعوكم لمشاركتنا سعادتنا.",
      ],
      en: [
        "A little miracle has joined our family, and our hearts are full. We would love you to celebrate with us.",
        "With hearts full of gratitude, we welcome our little one and invite you to share our happiness.",
      ],
      ckb: [
        "خودا بە دیارییەکی جوان ماڵ و دڵمانی پڕ کرد لە خۆشی، خۆشحاڵ دەبین بەشداری خۆشیمان بن.",
        "بە دڵێکی پڕ لە سوپاس پێشوازی لە جوانترین دیاریی خودا دەکەین و بانگهێشتتان دەکەین بۆ خۆشیمان.",
      ],
      bdn: [
        "خودێ ب دیاریەکا جوان مال و دلێ مە پڕ کرن ژ کەیفێ، ئەم دێ کەیفخۆش بین هوین پشکداریا کەیفا مە بکەن.",
        "ب دلەکێ پڕ سوپاس، ئەم پێشوازیێ ل جوانترین دیاریا خودێ دکەین و هەوە بۆ کەیفا مە داخواز دکەین.",
      ],
    },
    card: {
      ar: [
        "شكراً لمشاركتكم فرحتنا بأحلى هدية من الله.",
        "محبتكم ودعواتكم تعني لعائلتنا الكثير.",
      ],
      en: [
        "Thank you for celebrating our little one with us.",
        "Your love and blessings mean the world to our family.",
      ],
      ckb: [
        "سوپاس بۆ بەشداریتان لە خۆشیی جوانترین دیاریی خودا.",
        "خۆشەویستی و دوعاکانتان زۆر بەنرخن بۆ خێزانەکەمان.",
      ],
      bdn: [
        "سوپاس بۆ پشکداریا هەوە د کەیفا جوانترین دیاریا خودێ دا.",
        "حەزژێکرن و دوعایێن هەوە گەلەک ب بها نە بۆ خێزانا مە.",
      ],
    },
  },
};

/** The paragraphs for a box: a newborn's own, else the general ones, in the invitation's language (else Arabic). */
export const LONG_SUGGESTED_PARAGRAPHS: {
  general: SuggestionSet;
  newborn: SuggestionSet;
} = {
  general: {
    invitation: {
      ar: [
        "بقلوب ملؤها الفرح والامتنان، ندعوكم لمشاركتنا يوماً من أجمل أيام حياتنا. حضوركم يعني لنا الكثير، واجتماعنا مع الأهل والأحبة والأصدقاء الأعزاء هو ما يكتمل به سرورنا ويزيد فرحتنا بهجة. ننتظركم بكل الحب والشوق لنحتفل معاً بهذه المناسبة السعيدة. فلا تحرمونا من طلّتكم.",
        "بعض اللحظات أثمن من أن نعيشها وحدنا، وهذه واحدة منها. بين من نحب، يشرّفنا أن تكونوا معنا ونحن نبدأ فصلاً جديداً من حياتنا. شاركونا الضحكات والفرح والذكريات الجميلة التي سنحتفظ بها في قلوبنا إلى الأبد، فوجودكم هو أجمل ما في هذا اليوم. ننتظركم بكل شوق.",
        "جمعنا الحب على الخير، ويسعدنا أن تكونوا جزءاً من فرحتنا. لطالما كانت محبتكم وصداقتكم سنداً لنا في كل خطوة، ولن تكتمل سعادتنا إلا بمشاركتكم لنا هذا اليوم المميز. نتشرف بحضوركم ونتطلع لرؤيتكم لنحتفل سوياً بقلوب ملؤها المحبة. فأنتم من أجمل ما في حياتنا.",
      ],
      en: [
        "With hearts full of joy and gratitude, we invite you to share one of the most beautiful days of our lives. Your presence means the world to us, and celebrating together with our family and dearest friends will make this happy day truly complete. We can't wait to see you there.",
        "Some moments are too precious to keep to ourselves, and this is one of them. Surrounded by the people we love most, we would be honoured to have you with us as we begin a new chapter. Come and share the laughter, the joy and the memories we will treasure forever.",
        "Love brought us together, and now we would love you to be part of our celebration. Your kindness and friendship have meant so much to us along the way, and it would make our happiness complete to share this special day with you. Please join us and celebrate with us.",
      ],
      ckb: [
        "بە دڵێکی پڕ لە خۆشی و سوپاس، بانگهێشتتان دەکەین بۆ بەشداریکردن لە یەکێک لە جوانترین ڕۆژەکانی ژیانمان. ئامادەبوونتان زۆر بەلامانەوە گرنگە، و کۆبوونەوەمان لەگەڵ خێزان و ئازیزان و هاوڕێیانی خۆشەویست ئەم ڕۆژە خۆشە تەواو دەکات. بە پەرۆشەوە چاوەڕێتانین.",
        "هەندێک ساتەوەخت زۆر بەنرخترن لەوەی بە تەنها بیانژین، و ئەمە یەکێکە لەوانە. لە نێو ئەو کەسانەی خۆشمان دەوێن، شانازی دەکەین ئێوەش لەگەڵمان بن کاتێک لاپەڕەیەکی نوێی ژیانمان دەست پێ دەکەین. وەرن با پێکەوە پێبکەنین و یادگاری جوان دروست بکەین کە هەمیشە لە دڵماندا دەمێنێتەوە.",
        "خۆشەویستی کۆی کردینەوە، و ئێستا حەز دەکەین ئێوەش بەشێک بن لە خۆشیمان. میهرەبانی و هاوڕێیەتیتان هەمیشە پشتیوانمان بووە لە هەموو هەنگاوێکدا، و خۆشیمان تەواو نابێت بەبێ بەشداریتان لەم ڕۆژە تایبەتەدا. شانازی دەکەین بە ئامادەبوونتان و چاوەڕێین پێکەوە ئاهەنگ بگێڕین.",
      ],
      bdn: [
        "ب دلەکێ پڕ ژ کەیف و سوپاسیێ، ئەم هەوە داخواز دکەین بۆ پشکداریێ د ئێک ژ جوانترین ڕۆژێن ژیانا مە دا. ئامادەبوونا هەوە گەلەک گرنگە بۆ مە، و کۆمبوونا مە دگەل مالباتێ و خۆشتڤی و هەڤالێن ئازیز ڤی ڕۆژێ خۆش تەمام دکەت. ب حەزژێکرن چاڤەڕێیا هەوە دکەین.",
        "هندەک دەم گەلەک ب بهاترن ژ هندێ کو ب تنێ بژین، و ئەڤە ئێکە ژ وان. د ناڤ وان کەسان دا یێن ئەم حەز ژێ دکەین، ئەم شانازیێ دکەین هوین ژی دگەل مە بن دەمێ ئەم دەستپێکا پەڕەکا نوی یا ژیانا خۆ دکەین. وەرن دا پێکڤە بکەنین و بیرهاتنێن جوان چێکەین کو هەمی دەمان د دلێ مە دا بمینن.",
        "حەزژێکرنێ ئەم کۆمکرین، و نوکە ئەم حەز دکەین هوین ژی پشکەک بن ژ کەیفا مە. دلۆڤانی و هەڤالینیا هەوە هەمی دەمان پشتەڤانا مە بوویە د هەر گاڤەکێ دا، و کەیفا مە تەمام نابیت بێی پشکداریا هەوە د ڤی ڕۆژێ تایبەت دا. ئەم شانازیێ ب ئامادەبوونا هەوە دکەین و چاڤەڕێ دکەین پێکڤە ئاهەنگێ بگێڕین.",
      ],
    },
    card: {
      ar: [
        "حضوركم أجمل هدية يمكن أن نتمناها. شكراً لمشاركتكم فرحتنا، ولكلماتكم الطيبة ودعواتكم الصادقة. لقد ازداد يومنا جمالاً بوجودكم، وسنبقى نذكر دائماً المحبة التي غمرتمونا بها في هذا اليوم السعيد. دمتم لنا أحبة، ولا حرمنا الله منكم أبداً.",
        "شكراً لأنكم كنتم جزءاً من يومنا السعيد. ابتساماتكم وكلماتكم الدافئة ورفقتكم تعني لنا أكثر مما تصفه الكلمات. نحمد الله على وجود أشخاص مثلكم في حياتنا، وسنحتفظ بهذه الذكريات الجميلة في قلوبنا إلى الأبد. دمتم بخير وسعادة دائماً، ولا حرمنا الله منكم.",
        "مع خالص الحب والامتنان، شكراً لاحتفالكم معنا. كانت كل لحظة أجمل لأنكم كنتم هناك لتشاركونا إياها. نسأل الله أن يملأ حياتكم بالسعادة كما ملأتم يومنا بالفرح، وأن يديم المحبة بيننا. دمتم لنا سنداً وفرحاً، ولا حرمنا الله منكم. مع كل الحب.",
      ],
      en: [
        "Your presence is the most beautiful gift we could ask for. Thank you for sharing our joy, for your kind wishes and for celebrating with us. This day was made brighter by having you there, and we will always remember the love you gave us.",
        "Thank you for being part of our happy day. Your smiles, your warm words and your company meant more to us than we can say. We are so grateful to have people like you in our lives, and we will treasure these memories together forever.",
        "With love and heartfelt gratitude, thank you for celebrating with us. Every moment was more joyful because you were there to share it. May life bring you as much happiness as you brought us on this special day. With all our love.",
      ],
      ckb: [
        "ئامادەبوونتان جوانترین دیارییە کە بمانەوێت. سوپاس بۆ بەشداریتان لە خۆشیمان و بۆ قسە جوان و دوعا دڵسۆزەکانتان. ڕۆژەکەمان بە بوونی ئێوە جوانتر بوو، و هەمیشە ئەو خۆشەویستییەمان لە یاد دەمێنێت کە لەم ڕۆژە خۆشەدا پێتان بەخشین.",
        "سوپاس کە بەشێک بوون لە ڕۆژە خۆشەکەمان. زەردەخەنە و قسە گەرمەکان و هاوڕێیەتیتان زیاتر لەوەی وشە دەریببڕێت بەلامانەوە بەنرخ بوو. سوپاسی خودا دەکەین بۆ بوونی کەسانێکی وەک ئێوە لە ژیانماندا، و ئەم یادگارییە جوانانە هەتاهەتایە لە دڵماندا دەپارێزین.",
        "بە هەموو خۆشەویستی و سوپاسێکەوە، سوپاس بۆ ئاهەنگگێڕانتان لەگەڵمان. هەموو ساتێک خۆشتر بوو چونکە ئێوە لەوێ بوون بۆ بەشداریکردنی. هیوادارین خودا ژیانتان پڕ بکات لە بەختەوەری وەک چۆن ئێوە ڕۆژەکەمانتان پڕ کرد لە خۆشی. بە هەموو خۆشەویستییەکەوە.",
      ],
      bdn: [
        "ئامادەبوونا هەوە جوانترین دیاریە کو مە دڤیا. سوپاس بۆ پشکداریا هەوە د کەیفا مە دا و بۆ گۆتنێن جوان و دوعایێن دلسۆز. ڕۆژا مە ب هەبوونا هەوە جوانتر بوو، و هەمی دەمان دێ وێ حەزژێکرنێ ل بیرا خۆ ئینین یا هەوە د ڤی ڕۆژێ خۆش دا دایە مە.",
        "سوپاس کو هوین بوونە پشکەک ژ ڕۆژا مە یا خۆش. کەنینێن هەوە و گۆتنێن گەرم و هەڤالینیا هەوە پتر ژ هندێ کو پەیڤ بێژن بۆ مە ب بها بوون. ئەم سوپاسیا خودێ دکەین بۆ هەبوونا کەسێن وەکی هەوە د ژیانا مە دا، و دێ ڤان بیرهاتنێن جوان هەتا هەتایێ د دلێ خۆ دا پارێزین.",
        "ب هەمی حەزژێکرن و سوپاسیێ، سوپاس بۆ ئاهەنگگێڕانا هەوە دگەل مە. هەر دەمەک خۆشتر بوو چونکی هوین ل وێرێ بوون بۆ پشکداریێ. ئەم هیڤی دکەین خودێ ژیانا هەوە پڕ بکەت ژ بەختەوەریێ هەروەکی هەوە ڕۆژا مە پڕ کری ژ کەیفێ. ب هەمی حەزژێکرنا مە.",
      ],
    },
  },
  newborn: {
    invitation: {
      ar: [
        "أنعم الله علينا بفرحة جديدة ملأت بيتنا وقلوبنا، فقد جاءنا أحلى هدية بعد طول انتظار. بقلوب ملؤها الحمد والشكر نستقبل مولودنا الغالي، ويسعدنا أن تشاركونا هذه الفرحة وتباركوا لنا، فحضوركم ودعواتكم يكتمل بها سرورنا. ننتظركم بكل الحب والشوق لنحتفل معاً.",
        "بقلوب ملؤها الحمد والشكر، نستقبل أجمل هدية من الله. لقد ملأ صغيرنا بيتنا حباً وأيامنا نوراً، ويسعدنا أن تشاركونا هذه السعادة. تعالوا نحتفل معاً بهذه البداية الجديدة لعائلتنا، فوجودكم معنا يزيد فرحتنا فرحاً. فلا تحرمونا من حضوركم ودعواتكم الطيبة.",
      ],
      en: [
        "A little miracle has joined our family, and our hearts have never been fuller. With joy and gratitude, we welcome our precious little one into the world and would love you to celebrate this blessing with us. Your presence and prayers will make our happiness complete.",
        "With hearts full of thanks, we welcome the sweetest gift life has given us. Our little one has filled our home with love and our days with light, and we would be delighted to have you share this happiness with us. Come celebrate this new beginning with our family.",
      ],
      ckb: [
        "خودا بە دیارییەکی جوان ماڵ و دڵمانی پڕ کرد لە خۆشی، و دوای چاوەڕوانییەکی زۆر شیرینترین دیاریمان پێ بەخشرا. بە دڵێکی پڕ لە سوپاس پێشوازی لە منداڵە ئازیزەکەمان دەکەین، و خۆشحاڵ دەبین بەشداری خۆشیمان بن، چونکە ئامادەبوون و دوعاکانتان خۆشیمان تەواو دەکات.",
        "بە دڵێکی پڕ لە سوپاس، پێشوازی لە جوانترین دیاریی خودا دەکەین. بچووکەکەمان ماڵەکەمانی پڕ کرد لە خۆشەویستی و ڕۆژەکانمانی ڕووناک کردەوە، و خۆشحاڵ دەبین ئێوەش بەشداری ئەم بەختەوەرییەمان بن. وەرن با پێکەوە ئاهەنگ بۆ ئەم سەرەتا نوێیەی خێزانەکەمان بگێڕین.",
      ],
      bdn: [
        "خودێ ب دیاریەکا جوان مال و دلێ مە پڕ کرن ژ کەیفێ، و پشتی چاڤەڕێیەکا درێژ شرینترین دیاری دا مە. ب دلەکێ پڕ سوپاس پێشوازیێ ل زارۆکێ مە یێ ئازیز دکەین، و ئەم دێ کەیفخۆش بین هوین پشکداریا کەیفا مە بکەن، چونکی ئامادەبوون و دوعایێن هەوە کەیفا مە تەمام دکەن.",
        "ب دلەکێ پڕ سوپاس، ئەم پێشوازیێ ل جوانترین دیاریا خودێ دکەین. بچویکێ مە مالا مە پڕ کر ژ حەزژێکرنێ و ڕۆژێن مە ڕۆنی کرن، و ئەم دێ کەیفخۆش بین هوین ژی پشکداریا ڤێ بەختەوەریا مە بکەن. وەرن دا پێکڤە ئاهەنگێ بۆ ڤێ دەستپێکا نوی یا مالباتا مە بگێڕین.",
      ],
    },
    card: {
      ar: [
        "شكراً لمشاركتكم فرحتنا بأحلى هدية من الله. زياراتكم وتهانيكم الطيبة ودعواتكم الصادقة تعني لعائلتنا الكثير. نحمد الله على محبتكم، وندعو أن يكبر صغيرنا بين أناس طيبين مثلكم، وأن يحفظكم الله ويسعد أيامكم. دمتم لنا أحبة، ولا حرمنا الله منكم.",
        "محبتكم ودعواتكم تعني لعائلتنا الكثير. شكراً لمشاركتكم فرحتنا واستقبالكم لصغيرنا بكل هذا الدفء والحنان. بارك الله فيكم وفي أحبتكم، وجعل بيوتكم عامرة دائماً بالسعادة والصحة والمحبة. نشكركم من كل قلوبنا، ولا حرمنا الله من محبتكم أبداً.",
      ],
      en: [
        "Thank you for celebrating our little one with us. Your visits, your kind wishes and your prayers mean so much to our family. We are so grateful for the love you have shown us, and we hope our little one grows up surrounded by people as kind as you.",
        "Your love and blessings mean the world to our family. Thank you for sharing our joy and welcoming our little one with such warmth. May God bless you and your loved ones, and may your home always be filled with happiness, health and love.",
      ],
      ckb: [
        "سوپاس بۆ بەشداریتان لە خۆشیی جوانترین دیاریی خودا. سەردان و پیرۆزبایی و دوعا دڵسۆزەکانتان زۆر بەنرخن بۆ خێزانەکەمان. سوپاسی خودا دەکەین بۆ خۆشەویستیتان، و هیوادارین بچووکەکەمان لە نێو کەسانی میهرەبانی وەک ئێوەدا گەورە بێت. خودا بتانپارێزێت.",
        "خۆشەویستی و دوعاکانتان زۆر بەنرخن بۆ خێزانەکەمان. سوپاس بۆ بەشداریتان لە خۆشیمان و بۆ پێشوازیکردنی بچووکەکەمان بەو هەموو گەرمی و میهرەبانییە. خودا بەرەکەت بخاتە ژیانی ئێوە و ئازیزانتان، و ماڵەکانتان هەمیشە پڕ بێت لە خۆشی و تەندروستی و خۆشەویستی.",
      ],
      bdn: [
        "سوپاس بۆ پشکداریا هەوە د کەیفا جوانترین دیاریا خودێ دا. سەرەدان و پیرۆزبایی و دوعایێن هەوە یێن دلسۆز گەلەک ب بها نە بۆ مالباتا مە. ئەم سوپاسیا خودێ دکەین بۆ حەزژێکرنا هەوە، و هیڤی دکەین بچویکێ مە د ناڤ کەسێن دلۆڤان وەکی هەوە دا مەزن ببیت. خودێ هەوە بپارێزیت.",
        "حەزژێکرن و دوعایێن هەوە گەلەک ب بها نە بۆ مالباتا مە. سوپاس بۆ پشکداریا هەوە د کەیفا مە دا و بۆ پێشوازیکرنا بچویکێ مە ب ڤی هەمی گەرماتی و دلۆڤانیێ. خودێ بەرەکەتێ بێخیتە ژیانا هەوە و ئازیزێن هەوە، و مالێن هەوە هەمی دەمان پڕ بن ژ کەیف و ساخلەمی و حەزژێکرنێ.",
      ],
    },
  },
};

/**
 * The suggestions for a box, in the invitation's language: each the long version when it fits in `maxLength`, else its
 * short version (left out when neither fits).
 */
export function suggestedParagraphs(
  occasion: string | null | undefined,
  box: SuggestionBox,
  lang: string,
  maxLength?: number,
): string[] {
  const kind = occasion === "newborn" ? "newborn" : "general";
  const pick = (set: SuggestionSet) => set[box][lang as "ar"] ?? set[box].ar;
  const short = pick(SUGGESTED_PARAGRAPHS[kind]);
  const fits = (p: string | undefined) =>
    !!p && (!maxLength || p.length <= maxLength);
  return pick(LONG_SUGGESTED_PARAGRAPHS[kind]).flatMap((long, i) =>
    fits(long) ? [long] : fits(short[i]) ? [short[i]!] : [],
  );
}
