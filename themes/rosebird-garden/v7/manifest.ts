import { defineTheme } from '@/theme-sdk/manifest';
import { ORDER, SON_OF } from './copy';
import { SHAPES, type ShapeKey } from './shapes';

/**
 * Rosebird Garden v4 — «Little Rose», the owner's edit (2026-11-02): a blush-pink watercolour birth announcement for a
 * girl, with the family by the pink bassinet redrawn in watercolour, teddies, bunting, booties, a cloud and a sleepy moon (docs: the designer's
 * package). Closed, a satin ribbon ties the paper doors; tapped, it unties and they fold open on the baby's name and
 * date of birth. Then the story with the birth order, the day of birth with the days of love since, the baby's photo
 * (feature `photos`), the du'a, the guests' wishes and the guest form. The A5 card and the Instagram story, chocolate
 * stickers and bottle label are drawn in the same art (print/).
 * v6 (owner, 2026-11-25: "not animated enough"): a livelier opening (the bow wiggles, confetti bursts from it, balloons
 * float up, the doors spring open, the name pops in and the family picture swings in like a mobile), and each part
 * arrives with its own motion as it scrolls into view (pictures swing in, the birth card flips over, the date medallion
 * spins in, the footprints step in, the booties hop, the photo drops and wobbles, the garland bounces) while the
 * decorations drift at their own pace with the scroll.
 * v7 (owner, 2026-11-28): the congratulations section in the owner's design («رسائل التهنئة», the pram, a satin bow,
 * rose-edged fields, an optional relationship sent with the guest's name, the platform's signature pad, a rose pill
 * button; no "are you coming": a birth has no event), and the guests' messages as rose-framed cards with a blossom
 * sprig, «رسائل الأهل والأحبة», like the design's signature board.
 */
const fields = ['baby_name', 'father_name', 'birth_date'] as const;

export default defineTheme({
  key: 'rosebird-garden',
  version: 7,
  title: { ar: 'طيور الحديقة الوردية — مولودة', en: 'Rosebird Garden — baby girl' },
  experience: 'INVITATION',
  sections: ['newborn'],
  fields: [...fields],
  features: ['music', 'rsvp', 'congratulations', 'photos', 'print_card', 'card_arch'],
  validStates: [
    { features: ['print_card'], fields: [...fields] },
    { features: ['music', 'rsvp', 'congratulations', 'print_card'], fields: [...fields] },
    // The complete design: + the baby's photo in the keepsake frame and the printed posters.
    { features: ['music', 'rsvp', 'congratulations', 'photos', 'print_card', 'card_arch'], fields: [...fields] },
  ],
  // One photo of the baby, in the arched keepsake frame (4:5); the section is left out without it.
  photos: { max: 1, aspect: 0.8, labels: [{ ar: 'صورة المولودة', en: "The baby's photo", ckb: 'وێنەی کۆرپەکە', bdn: 'وێنێ زاروکی' }] },
  print: {
    card: { size: 'A5', bleedMm: 3, qr: true, qrColors: { dark: '#69434f', light: '#00000000' } },
    // The printed posters (feature `card_arch`), the other designs' poster sizes: the announcement's arch, an oval, a wavy
    // frame and rounded corners (designs.tsx, print/Shape.tsx).
    shapes: (Object.keys(SHAPES) as ShapeKey[]).map((key) => ({ key, ...SHAPES[key] })),
  },
  // The customer's parts of the wording, as in v2–v3.
  wording: [
    { key: 'order', label: { ar: 'ترتيب المولودة', en: 'Birth order' }, ...ORDER, maxLength: 60 },
    { key: 'sonOf', label: { ar: 'كلمة «بنت»', en: 'The word "daughter of"' }, ...SON_OF, maxLength: 12 },
  ],
  switches: [
    {
      key: 'fatherOnExtras',
      label: { ar: 'إظهار اسم الأب على ملصقات الشوكولاتة وملصق القنينة', en: "Show the father's name on the chocolate stickers and bottle label" },
      default: false,
    },
  ],
});
