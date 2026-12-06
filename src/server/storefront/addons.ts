import 'server-only';
import { connection } from 'next/server';
import { db } from '@/server/db/client';
import { getSettings } from '@/server/settings/service';
import { listExtraCards } from '@/server/extra-cards/cards';
import { addonPackages } from '@/server/catalog/addons';
import { storefrontTheme } from './catalog';
import type { AddonKind } from '@/catalog/addons';

/**
 * What Add ons offers now (home section and its pages): the separate card (from its lowest price, while the owner sells
 * cards and one is on sale) and the guests' photo QR alone (at its price, while guest photo sharing is on). Each with the
 * Add ons package that sells it; null when not offered.
 */
export async function addonsOffer(): Promise<Record<AddonKind, { packageId: string; priceIqd: number } | null>> {
  // Read when a visitor asks, never while building (no database then).
  await connection();
  const [settings, cards, pkgs, th] = await Promise.all([getSettings(db()), listExtraCards(db(), { onSale: true }), addonPackages(db()), storefrontTheme('addons', { addons: true })]);
  const pkg = (kind: AddonKind) => (th ? pkgs.find((p) => p.kind === kind && th.packages.some((x) => x.id === p.id)) : undefined);
  const card = pkg('card');
  const qr = pkg('qr');
  return {
    card: settings.extraCards.enabled && cards.some((c) => c.front) && card ? { packageId: card.id, priceIqd: Math.min(...cards.map((c) => c.priceIqd)) } : null,
    qr: settings.guestPhotos.enabled && qr ? { packageId: qr.id, priceIqd: settings.guestPhotos.alonePriceIqd } : null,
  };
}
