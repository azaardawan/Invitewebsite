import { defineTheme } from '@/theme-sdk/manifest';
import { SCALLOP_HEIGHT_MM, SCALLOP_OUTLINE, SCALLOP_WIDTH_MM } from './outline';

/**
 * Jardin de Soie (owner's Jardin-Drape.html, 2026-12-13): a stitched French garden. The invitation opens on two
 * linen doors sealed with a scalloped monogram; they swing open onto silk curtains that gather to the sides, showing
 * the couple's names over an embroidered villa. Then linen pages: a welcome with the wisteria, a countdown in pearl
 * rings inside the swans' frame, the couple's names, the venue in a rose-framed panel (map, add to calendar), the
 * dress code with its picture (guests in black tie, or couples in Kurdish or Arabic dress), the couple's story under an
 * arch, the guests' replies and a thank-you. Printed: the owner's A5 card and scalloped card (Jardin-A53.pdf,
 * Jardin-Scallop3.pdf), front and back upright, and the keepsake.
 *
 * v2 (owner, 2026-12-13): the story's arch at its own proportions and sharper, a headline the customer may change over a
 * paragraph like the other pages', limited to what fits in the arch.
 *
 * v3 (owner, 2026-12-13): the cover's doors are dusty blue instead of olive green (only the doors; their gold lines,
 * the leaves and everything else as before), and the dress-code choice says «Arabic traditional dress» (was «Iraqi»).
 */
const allFields = [
  'person_1_name',
  'person_2_name',
  'seal_initials',
  'event_date',
  'event_time',
  'venue_name',
  'venue_map_url',
  'invitation_message',
  'letter',
] as const;

export default defineTheme({
  key: 'jardin-drape',
  version: 3,
  title: { ar: 'حديقة الحرير', en: 'Jardin de Soie', ckb: 'باخچەی ئاوریشم', bdn: 'باخچێ ئاڤریشمی' },
  experience: 'INVITATION',
  sections: ['wedding'],
  fields: [...allFields],
  // The couple's story frame is left out when they write none.
  optionalFields: ['letter'],
  features: ['music', 'countdown', 'map', 'rsvp', 'congratulations', 'keepsake_pdf', 'print_card', 'card_arch'],
  // Example packages; the owner builds the real ones in Admin from any combination.
  validStates: [
    // The online invitation with its music and the printed card.
    {
      features: ['music', 'print_card'],
      fields: ['person_1_name', 'person_2_name', 'seal_initials', 'event_date', 'event_time', 'venue_name', 'invitation_message'],
    },
    // + countdown, map button, guests' replies.
    {
      features: ['music', 'countdown', 'map', 'rsvp', 'print_card'],
      fields: ['person_1_name', 'person_2_name', 'seal_initials', 'event_date', 'event_time', 'venue_name', 'venue_map_url', 'invitation_message'],
    },
    // The complete design: + the couple's story, messages to the couple, the keepsake and the scalloped card.
    {
      features: ['music', 'countdown', 'map', 'rsvp', 'congratulations', 'keepsake_pdf', 'print_card', 'card_arch'],
      fields: [...allFields],
    },
  ],
  wording: [
    // The symbol between the two initials on the seal (when the customer doesn't type the initials).
    {
      key: 'sealJoin',
      label: {
        ar: 'الرمز بين الحرفين على الختم',
        en: 'Symbol between the initials on the seal',
        ckb: 'هێمای نێوان دوو پیتەکە لەسەر مۆر',
        bdn: 'نیشانا د ناڤبەرا هەردوو تیپان دا ل سەر مۆرێ',
      },
      ar: '&',
      options: ['♥', '·', 'و'],
      custom: false,
      maxLength: 1,
    },
    // The dress code (owner's design: Black Tie, Kurdish or Arabic traditional dress; «Arabic», not «Iraqi»: owner,
    // 2026-12-13); its picture follows the choice.
    {
      key: 'dressCode',
      label: { ar: 'قواعد اللباس', en: 'Dress code', ckb: 'جلوبەرگی ئاهەنگ', bdn: 'جلکێن ئاهەنگێ' },
      ar: 'الزي الرسمي',
      versions: { en: 'Black Tie', ckb: 'جلوبەرگی فەرمی', bdn: 'جلکێن فەرمی' },
      defaultIn: ['en', 'ckb', 'bdn'],
      options: ['الزي الكردي التقليدي', 'الزي العربي التقليدي'],
      maxLength: 40,
    },
    {
      key: 'dressNote',
      label: { ar: 'ملاحظة تحت قواعد اللباس', en: 'Note under the dress code', ckb: 'تێبینی ژێر جلوبەرگی ئاهەنگ', bdn: 'تێبینی ل ژێر جلکێن ئاهەنگێ' },
      ar: 'يقام الحفل في الحديقة، فننصح بأحذية مريحة تناسب العشب.',
      versions: {
        en: 'The celebration is held in the garden, so we suggest comfortable shoes for the lawn.',
        ckb: 'ئاهەنگەکە لە باخچەدا دەبێت، بۆیە پێڵاوی ئاسوودە بۆ سەر چیمەن پێشنیار دەکەین.',
        bdn: 'ئاهەنگ د باخچەی دا دبیت، لەوما ئەم پێڵاڤێن ئاسوودە بۆ سەر چیمەنی پێشنیار دکەین.',
      },
      defaultIn: ['en', 'ckb', 'bdn'],
      maxLength: 120,
    },
    // The headline over the couple's story (v2, owner 2026-12-13).
    {
      key: 'storyTitle',
      label: { ar: 'عنوان قصتنا', en: 'Headline of our story', ckb: 'سەردێڕی چیرۆکەکەمان', bdn: 'سەرنڤیسا چیرۆکا مە' },
      ar: 'قصتنا',
      versions: { en: 'Our Story', ckb: 'چیرۆکەکەمان', bdn: 'چیرۆکا مە' },
      defaultIn: ['en', 'ckb', 'bdn'],
      maxLength: 20,
    },
  ],
  switches: [{ key: 'dressCode', label: { ar: 'إظهار قواعد اللباس', en: 'Show the dress code' }, default: true }],
  print: {
    // The QR code in the design's deep brown on the linen (transparent background). The back is drawn upright.
    card: { size: 'A5', bleedMm: 3, qr: true, back: 'portrait', qrColors: { dark: '#423f37', light: '#00000000' } },
    keepsake: { size: 'A4' },
    // The owner's scalloped card (Jardin-Scallop3.pdf), cut on its own outline: sold with feature card_arch.
    shapes: [
      {
        key: 'arch',
        label: { ar: 'بطاقة مموّجة الحواف', en: 'Scalloped card', ckb: 'کارتی لێوار شەپۆلی', bdn: 'کارتا لێڤ شەپۆلی' },
        widthMm: SCALLOP_WIDTH_MM,
        heightMm: SCALLOP_HEIGHT_MM,
        outline: SCALLOP_OUTLINE,
      },
    ],
  },
});
