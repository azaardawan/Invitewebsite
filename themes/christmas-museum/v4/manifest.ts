import { defineTheme } from '@/theme-sdk/manifest';
import { four, WORDING } from './texts';

/**
 * The Christmas edition of Museum for Two (owner, 2026-12-28, their «Christmas edition»): the same museum, its doors dressed
 * for Christmas and, in the garden (room 11), two trees to light and a present with each name (`engine/christmas.ts`).
 * A design of its own, so the museum itself stays as it is.
 *
 * Museum for Two (owner, 2026-12-24, from their handoff «Bahjaaa, a museum for two»): a private museum date in 3D. The
 * guest opens a ticket and the two of them walk hand in hand through fourteen rooms (their photo as an oil painting, their
 * statue in marble, a letter, dreams, a dance, a gift…), a stamp in the passport for each, and leave with a photograph.
 * The customer fills it room by room in the design's own form (`Guide.tsx`, `guide`): no date, venue or replies.
 */
const fields = ['person_1_name', 'person_2_name'] as const;

export default defineTheme({
  key: 'christmas-museum',
  version: 4,
  title: { en: 'Christmas Museum for Two', ar: 'متحف الميلاد لشخصين', ckb: 'مۆزەخانەی کریسمس بۆ دوو کەس', bdn: 'مۆزەخانەیا کریسمسێ بۆ دوو کەسان' },
  experience: 'INVITATION',
  sections: ['couples'],
  fields: [...fields],
  // The song plays from the guest's «Yes»; a voice note quiets it.
  features: ['photos', 'voice_note', 'music'],
  editor: 'template',
  guide: true,
  asks: 'question',
  // Fourteen rooms: the owner can look at any of them straight away (Admin, `props.inspect`).
  rooms: 14,
  // Room 3: the owner can put a statue made for this customer in place of the usual one (Admin → the invitation).
  statue: true,
  beast: true,
  // The ticket itself is the opening (owner, 2026-12-26): no cover before it.
  opening: 'auto',
  pageTexts: {
    open: four('Enter the museum', 'ادخل المتحف', 'بچۆ ناو مۆزەخانەکە', 'وەرە د ناڤ مۆزەخانێ دا'),
    share: four('I saved you a ticket. Fourteen rooms, just for the two of us.', 'حجزتُ لك تذكرة. أربع عشرة قاعة، لنا نحن الاثنين فقط.', 'بلیتێکم بۆت هەڵگرتووە. چواردە ژوور، تەنها بۆ هەردووکمان.', 'من بلیتەک بۆ تە هەلگرتیە. چاردە ژوور، بتنێ بۆ مە هەردووکان.'),
    endedTitle: four('This museum has closed', 'أُغلق هذا المتحف', 'ئەم مۆزەخانەیە داخرا', 'ئەڤ مۆزەخانەیە هاتە گرتن'),
    endedBody: four('Thank you for visiting. These rooms are no longer open.', 'شكراً لزيارتك. لم تعد هذه القاعات مفتوحة.', 'سوپاس بۆ سەردانەکەت. ئەم ژوورانە ئیتر کراوە نین.', 'سوپاس بۆ سەرەدانا تە. ئەڤ ژوورە ئێدی ڤەکری نینن.'),
  },
  validStates: [
    { features: ['photos', 'voice_note', 'music'], fields: [...fields] },
    { features: ['photos', 'voice_note'], fields: [...fields] },
    { features: ['photos'], fields: [...fields] },
  ],
  wording: WORDING,
  // The portrait: the frame's canvas is 4 to 3.
  // `attached`: a photo of their own for each dream, if they like (room 9).
  photos: { max: 1, min: 1, attached: 3, aspect: 1.3333, labels: [four('Your portrait', 'صورتكما', 'وێنەی ئێوە', 'وێنێ هەوە')] },
});
