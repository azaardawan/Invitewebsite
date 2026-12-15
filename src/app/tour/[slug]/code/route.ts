import { z } from 'zod';
import { db } from '@/server/db/client';
import { clientIpFrom, hashIp } from '@/server/auth/request-context';
import { publicTour } from '@/server/tours/tours';
import { checkWaiterCode } from '@/server/tours/waiter';

const body = z.object({ code: z.string().max(40), use: z.boolean().optional() });

/**
 * A code typed to the tour's waiter (owner, 2026-12-15): `{ ok, act }` (what it starts) or `{ ok: false, why }`.
 * `use: true` plays it (the visitor showed no mercy): a code meant once per visitor is used up then.
 */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let parsed: z.infer<typeof body>;
  try {
    const raw = await req.text();
    if (raw.length > 500) return Response.json({ ok: false, why: 'wrong' }, { status: 400 });
    parsed = body.parse(JSON.parse(raw));
  } catch {
    return Response.json({ ok: false, why: 'wrong' }, { status: 400 });
  }
  const r = await publicTour(db(), slug);
  if (r.state !== 'live') return Response.json({ ok: false, why: 'wrong' }, { status: 404 });
  const answer = await checkWaiterCode(db(), r.tour.id, parsed.code, hashIp(clientIpFrom(req.headers)), parsed.use ?? false);
  return Response.json(answer, { headers: { 'cache-control': 'no-store' } });
}
