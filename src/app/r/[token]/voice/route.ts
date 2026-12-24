import { headers } from 'next/headers';
import { db } from '@/server/db/client';
import { clientIpFrom, hashIp } from '@/server/auth/request-context';
import { publishedForPhotos } from '@/server/photos/http';
import { handleVoiceRequest } from '@/server/voice/http';

export const dynamic = 'force-dynamic';

/** The customer changes the voice note of their published invitation (packages with `self_edit`), from their receipt. */
async function handle(req: Request, { params }: RouteContext<'/r/[token]/voice'>) {
  const { token } = await params;
  const ipHash = hashIp(clientIpFrom(await headers()));
  return handleVoiceRequest(db(), req, await publishedForPhotos(db(), token), { ipHash, published: true });
}

export { handle as POST, handle as DELETE };
