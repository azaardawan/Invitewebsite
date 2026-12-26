'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GuideHost } from '@/theme-registry/loaders.generated';
import type { GuidePhoto, GuideProps, InvitationLocale, ThemeVoice } from '@/theme-sdk';
import type { TemplatePhoto } from './TemplateEditor';
import { shrink } from './shrink';

/** What a guided design's form starts from (`templateState().guide`). */
export type GuideState = {
  codeRef: string;
  designLocale: InvitationLocale;
  /** Every answer by its key, as saved or as the line starts. */
  values: Record<string, string>;
  /** What each of the design's lines says when the customer changes nothing. */
  starts: Record<string, string>;
  limits: Record<string, number>;
  features: GuideProps['features'];
  voice: ThemeVoice | null;
};

/** Typing is saved this long after the last letter. */
const PAUSE_MS = 700;
type Focus = GuidePhoto['focus'];

/**
 * A guided design (manifest `guide`): the design's own form (`Guide.tsx`), which only draws and asks; here everything
 * is checked, saved and stored through the same addresses as the template editor (`base`/text, /photos/<n>, /voice).
 */
export function GuidedEditor({
  base,
  guide,
  photos: initialPhotos,
  locale,
  previewUrl,
  continueHref,
  published = false,
  errors,
}: {
  /** `/p/<token>` while ordering, `/r/<token>` after publishing. */
  base: string;
  guide: GuideState;
  photos: TemplatePhoto[];
  /** The language of the page the form is on. */
  locale: InvitationLocale;
  previewUrl: string;
  /** Where the last step leads: the checkout, or back to the receipt. */
  continueHref: string;
  published?: boolean;
  errors: Record<string, string> & { generic: string };
}) {
  const router = useRouter();
  // The customer's changes over what the page came with; null: back to the design's own words, whatever its language.
  const [edits, setEdits] = useState<Record<string, string | null>>({});
  const [photos, setPhotos] = useState<Record<number, GuidePhoto>>(() => Object.fromEntries(initialPhotos.map((p) => [p.position, { src: p.src, width: p.width, height: p.height, focus: p.focus }])));
  const [voice, setVoice] = useState(guide.voice);
  const [designLocale, setLocale] = useState(guide.designLocale);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState<GuideProps['saving']>('idle');
  const [error, setError] = useState<string | null>(null);
  const values = { ...guide.values };
  for (const [key, value] of Object.entries(edits)) values[key] = value ?? guide.starts[key] ?? '';

  /** What is still to save: texts by key, and a photo's framing as `focus:<place>`. */
  const pending = useRef(new Map<string, string>());
  const timer = useRef<number | undefined>(undefined);
  const chain = useRef<Promise<boolean>>(Promise.resolve(true));
  const errorText = useCallback((code: string | undefined) => (code && errors[code]) || errors.generic, [errors]);

  /** Saves what is waiting, one after another; true once everything is stored. */
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    chain.current = chain.current.then(async () => {
      let ok = true;
      const batch = [...pending.current];
      pending.current.clear();
      if (batch.length) setSaving('saving');
      for (const [key, value] of batch) {
        const place = /^focus:(\d+)$/.exec(key)?.[1];
        try {
          const res = await fetch(place ? `${base}/photos/${place}` : `${base}/text`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: place ? value : JSON.stringify({ key, value }),
            keepalive: value.length < 20_000,
          });
          if (!res.ok) {
            ok = false;
            setError(errorText(((await res.json().catch(() => ({}))) as { error?: string }).error));
          }
        } catch {
          // No connection: kept for the next try, unless it has been changed since.
          ok = false;
          if (!pending.current.has(key)) pending.current.set(key, value);
        }
      }
      if (batch.length) setSaving(ok ? 'saved' : 'failed');
      return ok;
    });
    return chain.current;
  }, [base, errorText]);

  const later = (key: string, value: string) => {
    pending.current.set(key, value);
    setError(null);
    setSaving('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), PAUSE_MS);
  };

  // Leaving the page (or opening the preview) saves at once.
  useEffect(() => {
    const save = () => {
      if (pending.current.size) void flush();
    };
    window.addEventListener('blur', save);
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('blur', save);
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [flush]);

  const set = (key: string, value: string) => {
    // The design's own words are not kept as the customer's: they follow the design's language.
    const own = key in guide.starts && value.trim() === guide.starts[key];
    setEdits((e) => ({ ...e, [key]: own ? null : value }));
    later(key, own ? '' : value);
  };

  /** Runs an upload; false (with its message shown) when it was refused. */
  const send = async (fn: () => Promise<Response>, done: (data: Record<string, unknown>) => boolean) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fn();
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok && done(data)) {
        setSaving('saved');
        return true;
      }
      setError(errorText(typeof data.error === 'string' ? data.error : undefined));
    } catch {
      setError(errors.generic);
    } finally {
      setBusy(false);
    }
    return false;
  };

  return (
    <GuideHost
      codeRef={guide.codeRef}
      locale={locale}
      dir={locale === 'en' ? 'ltr' : 'rtl'}
      designLocale={designLocale}
      setDesignLocale={
        published
          ? null
          : (next) => {
              if (next === designLocale) return;
              setLocale(next);
              later('language', next);
              // The design's own words arrive in the new language.
              void flush().then((ok) => {
                if (!ok) setLocale(designLocale);
                router.refresh();
              });
            }
      }
      values={values}
      limits={guide.limits}
      set={set}
      features={guide.features}
      photos={photos}
      uploadPhoto={async (place, file) => {
        const body = new FormData();
        body.append('file', await shrink(file), 'photo.jpg');
        // A new photo starts with its own framing.
        pending.current.delete(`focus:${place}`);
        return send(
          () => fetch(`${base}/photos/${place}`, { method: 'POST', body }),
          (data) => {
            const p = data.photo as TemplatePhoto | undefined;
            if (p) setPhotos((all) => ({ ...all, [p.position]: { src: p.src, width: p.width, height: p.height, focus: p.focus } }));
            return Boolean(p);
          },
        );
      }}
      removePhoto={async (place) => {
        pending.current.delete(`focus:${place}`);
        await send(
          () => fetch(`${base}/photos/${place}`, { method: 'DELETE' }),
          () => {
            setPhotos((all) => Object.fromEntries(Object.entries(all).filter(([k]) => Number(k) !== place)));
            return true;
          },
        );
      }}
      setPhotoFocus={(place, focus: Focus) => {
        setPhotos((all) => (all[place] ? { ...all, [place]: { ...all[place], focus } } : all));
        later(`focus:${place}`, JSON.stringify(focus));
      }}
      voice={voice}
      uploadVoice={(sound) =>
        send(
          () => fetch(`${base}/voice`, { method: 'POST', headers: { 'Content-Type': sound.type || 'application/octet-stream' }, body: sound }),
          (data) => {
            if (data.voice) setVoice(data.voice as ThemeVoice);
            return Boolean(data.voice);
          },
        )
      }
      removeVoice={async () => {
        await send(
          () => fetch(`${base}/voice`, { method: 'DELETE' }),
          () => {
            setVoice(null);
            return true;
          },
        );
      }}
      busy={busy}
      saving={saving}
      error={error}
      previewUrl={previewUrl}
      finish={() => void flush().then((ok) => ok && window.location.assign(continueHref))}
      published={published}
    />
  );
}
