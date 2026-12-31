'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { READY_BEASTS, STATUE_SIZE, STATUE_UPLOAD_MB, type StatueSlot } from '@/lib/statue';
import type { StatueView } from './statue-view';

type Own = { src: string; size: number; turn: number; colours?: boolean; name: string | null; bytes: number | null };

/** One invitation's own statue (the museum's room 3), or what stands in place of the dinosaur (`slot` beast, room 4): upload it, see it on its base, set its size, which way it faces and whether it is marble or in its own colours. */
export function StatueEditor({ invitationId, statue, invitationUrl, slot = 'statue' }: { invitationId: string; statue: Own | null; invitationUrl: string; slot?: StatueSlot }) {
  const t = useTranslations('admin.invitations.statue');
  const beast = slot === 'beast';
  const own = useTranslations(`admin.invitations.${slot}`);
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<StatueView | null>(null);
  const [size, setSize] = useState(statue?.size ?? 1);
  const [turn, setTurn] = useState(statue?.turn ?? 0);
  const [colours, setColours] = useState(statue?.colours ?? false);
  /** Whether the file has colours; null until it is read. */
  const [coloured, setColoured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<number | 'working' | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const api = `/admin/api/invitations/${invitationId}/statue${beast ? '?for=beast' : ''}`;
  const src = statue?.src;
  const look = useRef({ size, turn, colours });

  useEffect(() => {
    look.current = { size, turn, colours };
    view.current?.set(size, turn);
    view.current?.dress(colours);
  }, [size, turn, colours]);
  useEffect(() => {
    if (!src || !canvas.current) return;
    const el = canvas.current;
    let gone = false;
    let made: StatueView | null = null;
    void import('./statue-view')
      .then(async ({ StatueView }) => {
        if (gone) return;
        made = view.current = new StatueView(el, slot);
        made.set(look.current.size, look.current.turn);
        const found = await made.load(src);
        if (gone) return;
        setColoured(found);
        made.dress(look.current.colours);
      })
      // No 3D in this browser: the sliders still work.
      .catch(() => {});
    return () => {
      gone = true;
      made?.dispose();
      view.current = null;
    };
  }, [src, slot]);

  const fail = (code?: string) => setNote({ ok: false, text: t(code && t.has(`errors.${code}` as never) ? (`errors.${code}` as never) : 'errors.failed', { mb: STATUE_UPLOAD_MB }) });

  function upload(file: File | undefined) {
    if (!file) return;
    setNote(null);
    if (file.size > STATUE_UPLOAD_MB * 1024 * 1024) return fail('tooLarge');
    const xhr = new XMLHttpRequest();
    xhr.open('POST', api);
    xhr.setRequestHeader('content-type', 'application/octet-stream');
    xhr.setRequestHeader('x-file-name', encodeURIComponent(file.name));
    xhr.upload.onprogress = (e) => e.lengthComputable && setBusy(Math.round((e.loaded / e.total) * 100));
    xhr.upload.onload = () => setBusy('working');
    xhr.onload = () => {
      setBusy(null);
      if (xhr.status >= 200 && xhr.status < 300) return router.refresh();
      let code: string | undefined;
      try {
        code = (JSON.parse(xhr.responseText) as { error?: string }).error;
      } catch {}
      fail(code);
    };
    xhr.onerror = () => {
      setBusy(null);
      fail();
    };
    setBusy(0);
    xhr.send(file);
  }

  /** The dinosaur, or one of our own models in its place, without uploading. */
  const shown = !statue ? 'dinosaur' : (Object.entries(READY_BEASTS).find(([, r]) => r.file === statue.name)?.[0] ?? null);
  async function choose(key: string) {
    // An uploaded model would be lost.
    if (key === shown || (statue && !shown && !window.confirm(own('removeConfirm')))) return;
    if (key === 'dinosaur') return send('DELETE');
    setBusy('working');
    setNote(null);
    try {
      const res = await fetch(`${api}&ready=${key}`, { method: 'POST' });
      if (!res.ok) return fail(((await res.json().catch(() => ({}))) as { error?: string }).error);
      router.refresh();
    } catch {
      fail();
    } finally {
      setBusy(null);
    }
  }

  async function send(method: 'PUT' | 'DELETE') {
    setBusy('working');
    setNote(null);
    try {
      const res = await fetch(api, { method, ...(method === 'PUT' ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ size, turn, colours }) } : {}) });
      if (!res.ok) return fail(((await res.json().catch(() => ({}))) as { error?: string }).error);
      if (method === 'PUT') setNote({ ok: true, text: t('saved') });
      router.refresh();
    } catch {
      fail();
    } finally {
      setBusy(null);
    }
  }

  const changed = statue && (statue.size !== size || statue.turn !== turn || (statue.colours ?? false) !== colours);
  const button = 'rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-accent disabled:opacity-60';
  return (
    <div className="space-y-3" data-slot={slot} data-statue={statue ? 'own' : 'usual'}>
      {beast ? (
        <fieldset className="flex flex-wrap gap-2 text-sm" disabled={busy !== null}>
          <legend className="mb-1">{own('choose')}</legend>
          {['dinosaur', ...Object.keys(READY_BEASTS)].map((key) => (
            <label key={key} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 ${shown === key ? 'border-accent' : 'border-line'}`}>
              <input type="radio" name="beast" value={key} checked={shown === key} onChange={() => void choose(key)} />
              {own(`ready_${key}` as never)}
            </label>
          ))}
        </fieldset>
      ) : null}
      {statue ? (
        <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
          <figure className="space-y-1">
            <canvas ref={canvas} className="block aspect-[3/4] w-full cursor-grab touch-none rounded-lg border border-line bg-[#24483f]" aria-label={own('preview')} />
            <figcaption className="text-xs text-muted">
              {own('preview')} {own('front')}
            </figcaption>
          </figure>
          <div className="space-y-4">
            <p className="text-sm" role="status">
              {own('ready')} <span className="text-muted" dir="ltr">{statue.name}{statue.bytes ? ` · ${(statue.bytes / 1024 / 1024).toFixed(1)} MB` : ''}</span>
            </p>
            <label className="block text-sm">
              <span className="mb-1 flex justify-between"><span>{t('size')}</span><span dir="ltr">{Math.round(size * 100)}%</span></span>
              <input type="range" name="size" dir="ltr" min={STATUE_SIZE.min} max={STATUE_SIZE.max} step={STATUE_SIZE.step} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full" />
              <span className="text-xs text-muted">{own('usualHeight')}</span>
            </label>
            <label className="block text-sm">
              <span className="mb-1 flex justify-between"><span>{t('turn')}</span><span dir="ltr">{turn}°</span></span>
              <input type="range" name="turn" dir="ltr" min={-180} max={180} step={1} value={turn} onChange={(e) => setTurn(Number(e.target.value))} className="w-full" />
            </label>
            {beast ? null : <fieldset className="text-sm" data-statue-look>
              <legend className="mb-1">{t('look')}</legend>
              <div className="flex flex-wrap gap-4">
                {[false, true].map((theirs) => (
                  <label key={String(theirs)} className={`flex items-center gap-2 ${theirs && coloured === false && !colours ? 'opacity-60' : ''}`}>
                    <input type="radio" name="colours" value={theirs ? 'own' : 'marble'} checked={colours === theirs} disabled={theirs && coloured === false && !colours} onChange={() => setColours(theirs)} />
                    {t(theirs ? 'lookOwn' : 'lookMarble')}
                  </label>
                ))}
              </div>
              {coloured === false ? <p className="mt-1 text-xs text-muted">{t('noColours')}</p> : null}
            </fieldset>}
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!changed || busy !== null} onClick={() => send('PUT')} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-ink disabled:opacity-60">
                {t('save')}
              </button>
              <a href={invitationUrl} target="_blank" rel="noopener" className={button}>{t('open')} ↗</a>
              <button type="button" disabled={busy !== null} onClick={() => window.confirm(own('removeConfirm')) && send('DELETE')} className={button}>
                {own('remove')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm">{own('usual')}</p>
      )}
      <label className={`inline-block cursor-pointer ${button} ${busy !== null ? 'pointer-events-none opacity-60' : ''}`}>
        {beast || !statue ? own('upload') : t('replace')}
        {/* No `accept`: iPhones don't know these types and would grey every model out. The server checks the file. */}
        <input type="file" className="sr-only" disabled={busy !== null} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {busy !== null ? <p role="status" className="text-sm text-muted">{busy === 'working' ? own('working') : t('sending', { n: busy })}</p> : null}
      {note ? <p role={note.ok ? 'status' : 'alert'} className={`text-sm ${note.ok ? 'text-muted' : 'text-danger'}`}>{note.text}</p> : null}
    </div>
  );
}
