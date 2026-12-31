import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/server/db/client';
import { getCurrentAdmin } from '@/server/auth/current';
import { nextAuthStep } from '@/server/auth/session';
import { isSameOrigin } from '@/server/auth/same-origin';
import { clientIpFrom, hashIp } from '@/server/auth/request-context';
import { can } from '@/server/rbac/authz';
import { removeStatue, setReadyBeast, setStatue, setStatueLook, StatueError, StatueSetError } from '@/server/statue/statue';
import { READY_BEASTS, STATUE_UPLOAD_MB, type ReadyBeast } from '@/lib/statue';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const MAX = STATUE_UPLOAD_MB * 1024 * 1024;
type Ctx = RouteContext<'/admin/api/invitations/[id]/statue'>;
/** `?for=beast`: what stands in room 4 in place of the dinosaur. */
const slotOf = (req: NextRequest) => (req.nextUrl.searchParams.get('for') === 'beast' ? 'beast' : 'statue');
const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** One invitation's own statue: POST the model itself as the body, PUT its size and turn, DELETE for the usual one. Audited. */
async function handle(req: NextRequest, ctx: Ctx, act: (id: string, actor: { adminId: string; ipHash: string | null }) => Promise<unknown>) {
  if (!isSameOrigin(req.headers)) return refuse('forbidden', 403);
  const current = await getCurrentAdmin();
  if (!current || nextAuthStep(current.user, current.session) !== 'ok') return refuse('unauthorized', 401);
  if (!can(current.authz, 'invitations.edit')) return refuse('forbidden', 403);
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return refuse('notFound', 404);
  try {
    const result = await act(id, { adminId: current.user.id, ipHash: hashIp(clientIpFrom(req.headers)) });
    revalidatePath(`/admin/invitations/${id}`);
    return NextResponse.json({ ok: true, ...(result as object) });
  } catch (e) {
    if (e instanceof TooLarge) return refuse('tooLarge', 413);
    if (e instanceof StatueError || e instanceof StatueSetError) return refuse(e.code, e.code === 'notFound' ? 404 : 400);
    throw e;
  }
}

class TooLarge extends Error {}

export const POST = (req: NextRequest, ctx: Ctx) =>
  handle(req, ctx, async (id, actor) => {
    // `?ready=duck`: one of ours, nothing uploaded.
    const ready = req.nextUrl.searchParams.get('ready');
    if (ready !== null) {
      if (!Object.hasOwn(READY_BEASTS, ready)) throw new StatueSetError('invalid');
      return setReadyBeast(db(), id, ready as ReadyBeast, actor);
    }
    if (Number(req.headers.get('content-length') ?? 0) > MAX) throw new TooLarge();
    const parts: Uint8Array[] = [];
    let bytes = 0;
    const reader = req.body?.getReader();
    for (let r = await reader?.read(); r && !r.done; r = await reader!.read()) {
      bytes += r.value.byteLength;
      if (bytes > MAX) throw new TooLarge();
      parts.push(r.value);
    }
    return setStatue(db(), id, Buffer.concat(parts), decodeURIComponent(req.headers.get('x-file-name') ?? 'statue.glb'), actor, slotOf(req));
  });

export const PUT = (req: NextRequest, ctx: Ctx) => handle(req, ctx, async (id, actor) => setStatueLook(db(), id, await req.json().catch(() => null), actor, slotOf(req)));
export const DELETE = (req: NextRequest, ctx: Ctx) => handle(req, ctx, (id, actor) => removeStatue(db(), id, actor, slotOf(req)));
