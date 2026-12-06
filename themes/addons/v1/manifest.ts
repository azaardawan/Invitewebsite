import { defineTheme } from '@/theme-sdk/manifest';

/**
 * Add ons (platform, owner 2026-12-06): not a design customers see. The storefront's «Add ons» sells a separate
 * printable card on its own, or the guests' photo QR code on its own, as orders of this design (src/catalog/addons.ts).
 * Files only: the separate card (src/server/extra-cards/*) and the guests' photo page. Never listed.
 */
export default defineTheme({
  key: 'addons',
  version: 1,
  title: { ar: 'الإضافات (المنصة)', en: 'Add ons (platform)', ckb: 'زیادکراوەکان (پلاتفۆرم)', bdn: 'زێدەکری (پلاتفۆرم)' },
  experience: 'INVITATION',
  sections: ['addons'],
  fields: ['person_1_name', 'person_2_name', 'event_date', 'event_time', 'venue_name'],
  // A card for one person, without a time or a place, is fine.
  optionalFields: ['person_2_name', 'event_time', 'venue_name'],
  features: [],
  validStates: [
    { features: [], fields: ['person_1_name', 'person_2_name', 'event_date', 'event_time', 'venue_name'] },
    { features: [], fields: ['person_1_name'] },
  ],
  onlineInvitation: false,
});
