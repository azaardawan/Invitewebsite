/**
 * Add ons (owner, 2026-12-06): what customers buy without a design, from the storefront's «Add ons» (below the designs):
 * a separate printable card on its own (`card`: their names, date, venue, a paragraph, and optionally the guests' photo QR
 * at the add-on price) or the guests' photo QR code on its own (`qr`, its own price, Admin → Settings).
 *
 * They are orders like any other, on a platform design that is never listed (`ADDONS_KEY`, themes/addons/: no online
 * invitation, files only), in a section of the same key that is never listed either. The seed keeps both on sale and
 * gives the design its two packages (`ADDON_PACKAGES`, free: the price is the card's or the QR's).
 */
export const ADDONS_KEY = 'addons';

export type AddonKind = 'card' | 'qr';
export const ADDON_KINDS: readonly AddonKind[] = ['card', 'qr'];

/** Each package: what the order form asks for. */
export const ADDON_PACKAGES: Record<AddonKind, { fields: readonly string[]; name: { ar: string; en: string; ckb: string; bdn: string } }> = {
  card: {
    fields: ['person_1_name', 'person_2_name', 'event_date', 'event_time', 'venue_name'],
    name: { ar: 'بطاقة منفصلة', en: 'Separate card', ckb: 'کارتی جیا', bdn: 'کارتا جودا' },
  },
  qr: {
    fields: ['person_1_name'],
    name: { ar: 'رمز QR لصور الضيوف', en: 'Guest photos QR code', ckb: 'کۆدی QRی وێنەکانی میوانان', bdn: 'کۆدێ QR یێ وێنەیێن میڤانان' },
  },
};

/** Which add-on a package of the Add ons design sells (by what it asks for). */
export function addonKindOf(fieldKeys: readonly string[]): AddonKind {
  return fieldKeys.includes('event_date') ? 'card' : 'qr';
}
