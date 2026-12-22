import 'server-only';
import type { DbOrTx } from '@/server/db/client';
import type { ExtrasLook, invitations } from '@/server/db/schema';
import type { Locale } from '@/i18n/config';
import { buildThemeProps, SAMPLE_SIGNATURE, sampleValues } from '@/server/invitation/theme-props';
import { cardData, guestPhotosUrl, invitationUrl, previewQrUrl, printTheme, type CardSource } from '@/server/documents/data';
import { isPaid } from '@/server/products/data';
import { signatureUrls } from '@/server/invitation/load';
import { CARD_STYLES, isCardStyle } from '@/catalog/card-styles';
import { manifestByCodeRef } from '@/theme-registry';
import type { ResolvedExtraCard } from './cards';

type InvitationRow = typeof invitations.$inferSelect;

/** The fields a separate card writes on its front (and the card-only order form asks for). */
export const EXTRA_CARD_FIELDS = ['person_1_name', 'person_2_name', 'event_date', 'event_time', 'venue_name'] as const;

/**
 * A styled card's print spec (src/catalog/card-styles.ts): its own size, the back upright like the front, the QR codes
 * in its ink (on a light tile on dark paper). Undefined for the plain artwork layout (A5, landscape back).
 */
export function styleSource(style: string | null | undefined): CardSource | undefined {
  if (!isCardStyle(style)) return undefined;
  const s = CARD_STYLES[style];
  const qrColors = s.qrTile ? { dark: s.qrTile.dark, light: s.qrTile.light } : { dark: s.ink, light: '#ffffff00' };
  return { print: { card: { size: 'A5', sizeMm: s.sizeMm, bleedMm: 3, qr: true, back: 'portrait', qrColors } } };
}

/** Its plain back (without back artwork) and the colours of its QR captions: the card's own colours. */
function lookOf(card: ResolvedExtraCard): ExtrasLook | null {
  const s = card.back ?? card.front;
  return s ? { paper: '#fbf7f0', ink: s.ink, accent: s.accent, headingFont: s.headingFont, bodyFont: s.bodyFont, babyColours: false } : null;
}

/**
 * A separate card with sample names (Admin → Cards, and the order form's preview before a draft has names): `qr` 0, 1
 * (the invitation's) or 2 (with the guests' photo QR), the paragraph as given.
 */
export async function extraCardSample(card: ResolvedExtraCard, locale: Locale, opts: { paragraph: string; qr: { invitation: boolean; photos: boolean }; values?: Record<string, string>; /** Sample signatures in place of the names (the customer drew 1 or 2). */ signatures?: number; kind?: 'card' | 'cardBleed'; occasion?: { key: string | null; eventKind?: string | null; eventName?: string | null } }) {
  const theme = buildThemeProps({
    mode: 'sample',
    locale,
    fieldKeys: [...EXTRA_CARD_FIELDS],
    features: [],
    // Once the customer has typed their details, only theirs (an empty optional part is left out, not filled with a sample).
    values: opts.values && Object.keys(opts.values).length ? opts.values : sampleValues(locale, 'short', { seed: card.number }),
    musicSrc: null,
    // The order's occasion (and its Nishani / henna night / own words), for the cards that name it (White roses).
    occasion: opts.occasion?.key ?? null,
    eventKind: opts.occasion?.eventKind ?? null,
    eventName: opts.occasion?.eventName ?? null,
  });
  return cardData(
    opts.signatures ? { ...theme, signatures: Array.from({ length: Math.min(2, opts.signatures) }, () => ({ src: SAMPLE_SIGNATURE })) } : theme,
    styleSource(card.style),
    opts.kind ?? 'card',
    { backMessage: opts.paragraph },
    opts.qr.invitation ? 'https://bahjaaa.com/i/sample' : null,
    { front: card.front, back: card.back },
    lookOf(card),
    null,
    opts.qr.photos ? 'https://bahjaaa.com/g/sample' : null,
  );
}

/**
 * One customer's separate card: their invitation's names, date and venue, the paragraph they chose, and the QR codes
 * they ticked (each only while they have it: an online invitation, the guests' photo sharing).
 */
export async function extraCardData(db: DbOrTx, inv: InvitationRow, card: ResolvedExtraCard, kind: 'card' | 'cardBleed' = 'card') {
  const choice = inv.extraCard;
  const { codeRef, theme: designTheme } = await printTheme(db, inv);
  // Their signatures on the back in place of the names (owner, 2026-12-22), drawn for the card even when the package
  // didn't include them for the invitation.
  const theme = designTheme.signatures.length ? designTheme : { ...designTheme, signatures: (await signatureUrls(db, inv)).map((src) => ({ src })) };
  const online = manifestByCodeRef(codeRef)?.onlineInvitation !== false;
  return cardData(
    theme,
    styleSource(card.style),
    kind,
    { backMessage: choice?.paragraph ?? '' },
    // Before payment, made-up QR codes (`previewQrUrl`): the real ones only once paid.
    previewQrUrl(choice?.qr.invitation && online ? invitationUrl(inv) : null, isPaid(inv)),
    { front: card.front, back: card.back },
    lookOf(card),
    null,
    previewQrUrl(choice?.qr.photos ? guestPhotosUrl(inv) : null, isPaid(inv)),
  );
}
