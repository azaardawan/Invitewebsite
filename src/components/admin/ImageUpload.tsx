'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

/** Uploads an image to the admin upload endpoint and stores the resulting asset id in a hidden input. */
export function ImageUpload({
  name,
  label,
  initial,
  onChange,
  preview = true,
  kind = 'image',
}: {
  name: string;
  label: string;
  initial?: { id: string; url: string } | null;
  /** Told about every new upload or removal (e.g. the cover cropper). */
  onChange?: (value: { id: string; url: string } | null) => void;
  /** Show the small picture of the upload (off when the caller shows its own). */
  preview?: boolean;
  /** `font`: a font file (website looks); its preview is a line of letters in it. */
  kind?: 'image' | 'font';
}) {
  const t = useTranslations('admin.catalog');
  const [value, setValueState] = useState(initial ?? null);
  const setValue = (v: { id: string; url: string } | null) => {
    setValueState(v);
    onChange?.(v);
  };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.set('kind', kind);
      body.set('file', file);
      const res = await fetch('/admin/api/upload', { method: 'POST', body });
      const json = (await res.json().catch(() => ({}))) as { id?: string; url?: string; error?: string };
      if (!res.ok || !json.id || !json.url) {
        setError(t.has(`errors.${json.error}` as never) ? t(`errors.${json.error}` as never) : t('errors.uploadFailed'));
      } else {
        setValue({ id: json.id, url: json.url });
      }
    } catch {
      setError(t('errors.uploadFailed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={value?.id ?? ''} />
      {value && preview && kind === 'font' ? <FontSample url={value.url} /> : null}
      {value && preview && kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded asset
        <img src={value.url} alt="" className="h-32 w-auto rounded-md border border-line object-cover" />
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-md border border-line bg-surface px-3 py-2 text-sm">
          {busy ? t('common.uploading') : t('common.upload')}
          <input
            type="file"
            accept={kind === 'font' ? '.woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf' : 'image/jpeg,image/png,image/webp,image/avif'}
            className="sr-only"
            disabled={busy}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        {value ? (
          <button type="button" className="text-sm text-danger" onClick={() => setValue(null)}>
            {t('common.remove')}
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** A line of letters in an uploaded font (loaded from the site, as the customer pages will). */
function FontSample({ url }: { url: string }) {
  const family = `upload-${url.replace(/[^a-z0-9]/gi, '').slice(-12)}`;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const face = new FontFace(family, `url(${JSON.stringify(url)})`);
    face
      .load()
      .then((f) => {
        document.fonts.add(f);
        if (live) setReady(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [family, url]);
  return (
    <p data-font-sample className="rounded-md border border-line bg-surface px-3 py-2 text-2xl" style={{ fontFamily: ready ? `'${family}'` : undefined }}>
      بهجه · Bahja · بەهجە
    </p>
  );
}
