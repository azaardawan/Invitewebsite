import { defineTheme } from '@/theme-sdk/manifest';
import { SON_OF } from './copy';

/**
 * Swan Garden (newborn girl; the owner names it in Admin): two glass swans on a pond, pink and yellow flowers
 * and bell-flower sprigs on linen, the baby's name in pink glass lettering. With
 * the A5 card (print/Card.tsx, CardBack.tsx) and the design's own Instagram story, chocolate stickers and bottle
 * label (print/Story.tsx, Sticker.tsx, Bottle.tsx).
 * Since v2 it also has an online invitation (owner, 2026-10-28): a cover of the design's own artwork that parts
 * when opened (Theme.tsx, cover.tsx), then the story composition, the date of birth, the guest form with
 * congratulations and the guests' messages; no venue, time or countdown.
 * v3 (owner, 2026-11-28): the congratulations form in the owner's design (the two swans, «رسائل التهنئة» in olive, a
 * blossom divider, rose-edged fields, an optional relationship sent with the guest's name, the platform's signature
 * pad, a rose pill button; no "are you coming": a birth has no event), and the guests' messages as rose-framed cards
 * with a blossom sprig and the name in script, like the design's signature board.
 * v4 (owner, 2026-12-09: "animate it like #7 and #8, and design elements that fit"): a livelier opening (rings
 * spreading on the water, blossoms thrown out from the name), parts that rise into view as the guest scrolls, petals
 * drifting down, and new drawn pieces (ornaments.tsx): a pond where the swan and her cygnet glide among lotus, the
 * date in an oval mirror with a bow and swinging bell-flowers, sprays beside the headings and two swans with a heart.
 * The owner's designs are in docs/themes/swan-garden/.
 */
export default defineTheme({
  key: 'swan-garden',
  version: 4,
  title: { ar: 'بجعة الحديقة — مولودة', en: 'Swan Garden — baby girl' },
  experience: 'INVITATION',
  sections: ['newborn'],
  fields: ['baby_name', 'father_name', 'birth_date'],
  features: ['music', 'rsvp', 'congratulations', 'print_card'],
  validStates: [
    { features: ['print_card'], fields: ['baby_name', 'father_name', 'birth_date'] },
    { features: ['music', 'rsvp', 'congratulations', 'print_card'], fields: ['baby_name', 'father_name', 'birth_date'] },
  ],
  print: { card: { size: 'A5', bleedMm: 3, qr: false } },
  // The customer's part of the wording; the praise lines and the du'a never change.
  wording: [{ key: 'sonOf', label: { ar: 'كلمة «بنت»', en: 'The word "daughter of"' }, ...SON_OF, maxLength: 12 }],
  switches: [
    { key: 'fatherOnExtras', label: { ar: 'إظهار اسم الأب على ملصقات الشوكولاتة وملصق القنينة', en: "Show the father's name on the chocolate stickers and bottle label" }, default: false },
  ],
});
