import 'server-only';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import type { DbOrTx } from '@/server/db/client';
import type { invitations } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { consumeRateLimit } from '@/server/rate-limit';
import { MediaError } from '@/server/media/process';
import { removeVoice, setVoice, VoiceError, voiceIncluded } from './voice';

type InvitationRow = typeof invitations.$inferSelect;

/** Recordings per visitor per hour; plenty for a few tries. */
const UPLOADS_PER_HOUR = 30;
/** A minute of recording is about a megabyte; an uploaded file may be bigger. Written to disk, never held in memory. */
const VOICE_UPLOAD_MAX_BYTES = 25 * 1024 * 1024;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });

class TooLarge extends Error {}

/** The customer's voice note: POST the recording itself as the body to set it, DELETE to take it away. Audited. */
export async function handleVoiceRequest(db: DbOrTx, req: Request, inv: InvitationRow | null, ctx: { ipHash: string | null; published: boolean }) {
  if (!inv) return json({ error: 'notFound' }, 404);
  if (!voiceIncluded(inv)) return json({ error: 'notIncluded' }, 400);
  const audit = (action: string) =>
    recordAudit(db, { actorType: 'CUSTOMER', actorAdminId: null, action, objectType: 'invitation', objectId: inv.id, after: { published: ctx.published }, ipHash: ctx.ipHash });
  try {
    if (req.method === 'POST') {
      if (ctx.ipHash && !(await consumeRateLimit(db, `voice:ip:${ctx.ipHash}`, UPLOADS_PER_HOUR, 3600))) return json({ error: 'rateLimited' }, 429);
      if (Number(req.headers.get('content-length') ?? 0) > VOICE_UPLOAD_MAX_BYTES) return json({ error: 'tooLarge' }, 413);
      if (!req.body) return json({ error: 'unsupportedAudio' }, 400);
      const dir = await mkdtemp(path.join(tmpdir(), 'bahja-voice-'));
      try {
        const file = path.join(dir, 'upload');
        let bytes = 0;
        const limit = new Transform({
          transform(chunk: Buffer, _enc, done) {
            bytes += chunk.byteLength;
            done(bytes > VOICE_UPLOAD_MAX_BYTES ? new TooLarge() : null, chunk);
          },
        });
        await pipeline(Readable.fromWeb(req.body as WebReadableStream<Uint8Array>), limit, createWriteStream(file));
        if (bytes === 0) return json({ error: 'unsupportedAudio' }, 400);
        const voice = await setVoice(db, inv, file);
        await audit('voice.set');
        return json({ voice });
      } catch (e) {
        if (e instanceof TooLarge) return json({ error: 'tooLarge' }, 413);
        throw e;
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    }
    if (req.method === 'DELETE') {
      if (await removeVoice(db, inv.id)) await audit('voice.removed');
      return json({ ok: true });
    }
    return json({ error: 'method' }, 405);
  } catch (e) {
    if (e instanceof MediaError) return json({ error: e.code }, 400);
    if (e instanceof VoiceError) return json({ error: e.code }, e.code === 'notFound' ? 404 : 400);
    throw e;
  }
}
