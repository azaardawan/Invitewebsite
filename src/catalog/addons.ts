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

/**
 * Which sections offer each add-on in a design's order form (owner, 2026-12-31: «I don't need card add ons in couples
 * sections but maybe I'll need the photo QR code»): Admin → Settings → «Add ons by section» keeps the sections where an
 * add-on is switched OFF (`settings.addonSections`), so every section, a new one too, offers it until the owner unticks
 * it. An order already holding the add-on keeps it. The storefront's own Add ons orders are not a section's.
 */
export type AddonSectionsOff = { cardOff: readonly string[]; photoQrOff: readonly string[] };

/** Whether the add-on is offered for an order in `section` (unknown: offered), or in any of a design's `sections`. */
export function addonOffered(off: readonly string[], sections: string | null | readonly (string | null)[]): boolean {
  const list = typeof sections === 'string' || sections === null ? [sections] : sections;
  return !list.length || list.some((s) => s === null || !off.includes(s));
}

/** Which add-on a package of the Add ons design sells (by what it asks for). */
export function addonKindOf(fieldKeys: readonly string[]): AddonKind {
  return fieldKeys.includes('event_date') ? 'card' : 'qr';
}
