import 'server-only';
import type { DbOrTx } from '@/server/db/client';
import type { ExtrasLook, invitations } from '@/server/db/schema';
import type { Locale } from '@/i18n/config';
import { buildThemeProps, sampleValues } from '@/server/invitation/theme-props';
import { cardData, guestPhotosUrl, invitationUrl, printTheme } from '@/server/documents/data';
import { manifestByCodeRef } from '@/theme-registry';
import type { ResolvedExtraCard } from './cards';

type InvitationRow = typeof invitations.$inferSelect;

/** The fields a separate card writes on its front (and the card-only order form asks for). */
export const EXTRA_CARD_FIELDS = ['person_1_name', 'person_2_name', 'event_date', 'event_time', 'venue_name'] as const;

/** Its plain back (without back artwork) and the colours of its QR captions: the card's own colours. */
function lookOf(card: ResolvedExtraCard): ExtrasLook | null {
  const s = card.back ?? card.front;
  return s ? { paper: '#fbf7f0', ink: s.ink, accent: s.accent, headingFont: s.headingFont, bodyFont: s.bodyFont, babyColours: false } : null;
}

/**
 * A separate card with sample names (Admin → Cards, and the order form's preview before a draft has names): `qr` 0, 1
 * (the invitation's) or 2 (with the guests' photo QR), the paragraph as given.
 */
export async function extraCardSample(card: ResolvedExtraCard, locale: Locale, opts: { paragraph: string; qr: { invitation: boolean; photos: boolean }; values?: Record<string, string>; kind?: 'card' | 'cardBleed' }) {
  const theme = buildThemeProps({
    mode: 'sample',
    locale,
    fieldKeys: [...EXTRA_CARD_FIELDS],
    features: [],
    // Once the customer has typed their details, only theirs (an empty optional part is left out, not filled with a sample).
    values: opts.values && Object.keys(opts.values).length ? opts.values : sampleValues(locale, 'short', { seed: card.number }),
    musicSrc: null,
  });
  return cardData(
    theme,
    undefined,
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
  const { codeRef, theme } = await printTheme(db, inv);
  const online = manifestByCodeRef(codeRef)?.onlineInvitation !== false;
  return cardData(
    theme,
    undefined,
    kind,
    { backMessage: choice?.paragraph ?? '' },
    choice?.qr.invitation && online ? invitationUrl(inv) : null,
    { front: card.front, back: card.back },
    lookOf(card),
    null,
    choice?.qr.photos ? guestPhotosUrl(inv) : null,
  );
}
