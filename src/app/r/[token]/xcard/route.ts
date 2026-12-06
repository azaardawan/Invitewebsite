import { headers } from 'next/headers';
import { db } from '@/server/db/client';
import { clientIpFrom, hashIp } from '@/server/auth/request-context';
import { consumeRateLimit } from '@/server/rate-limit';
import { getReceipt } from '@/server/orders/receipt';
import { renderExtraCard } from '@/server/documents/render';

export const dynamic = 'force-dynamic';

/** Each file is a few seconds of Chromium. */
const DOWNLOADS_PER_HOUR = 30;

/**
 * The separate printable card's files (add-on), once paid: `?format=pdf` both sides, `?format=png&side=front|back` one
 * side as a picture (`inline=1` to show it on the receipt).
 */
export async function GET(req: Request, { params }: RouteContext<'/r/[token]/xcard'>) {
  const { token } = await params;
  const r = await getReceipt(db(), token);
  if (!r || r.status !== 'PAID' || !r.invitation.extraCard) return new Response('Not found', { status: 404 });
  const ipHash = hashIp(clientIpFrom(await headers()));
  if (ipHash && !(await consumeRateLimit(db(), `xcard:file:${ipHash}`, DOWNLOADS_PER_HOUR, 3600))) {
    return new Response('Too many requests', { status: 429, headers: { 'Retry-After': '3600' } });
  }
  const url = new URL(req.url);
  const format = url.searchParams.get('format') === 'png' ? 'png' : 'pdf';
  const side = url.searchParams.get('side') === 'back' ? 'back' : 'front';
  const file = await renderExtraCard(r.invitation.id, format, side);
  const name = format === 'pdf' ? `card-${r.snapshot.invitation.publicId}.pdf` : `card-${r.snapshot.invitation.publicId}-${side}.png`;
  return new Response(new Uint8Array(file), {
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
      'Content-Type': format === 'pdf' ? 'application/pdf' : 'image/png',
      'Content-Disposition': `${url.searchParams.get('inline') === '1' ? 'inline' : 'attachment'}; filename="${name}"`,
    },
  });
}
