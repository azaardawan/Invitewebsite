'use client';

import { useEffect, useState } from 'react';
import { clickQuery, type AdPurchaseReport as Purchase } from './track';

/**
 * The receipt's one purchase report (owner, 2026-12-29). `claim` (a server action) answers only the first time, for a
 * customer's paid order; then a sealed frame (no access to this page, no referrer: the receipt's address is private)
 * tells the pixels the amount in IQD and the event id, nothing else.
 */
export function AdPurchase({ claim }: { claim: () => Promise<Purchase | null> }) {
  const [report, setReport] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    claim()
      .then((p) => {
        if (!live || !p) return;
        const q = new URLSearchParams({ purchase: '1', design: p.design, value: String(p.value), id: p.eventId });
        setReport(`/ads/frame?${q}${clickQuery()}`);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [claim]);
  if (!report) return null;
  return (
    <iframe
      src={report}
      title=""
      aria-hidden="true"
      tabIndex={-1}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      data-ad-purchase=""
      style={{ position: 'absolute', width: 1, height: 1, border: 0, opacity: 0, pointerEvents: 'none', insetInlineStart: -9999, top: 0 }}
    />
  );
}
