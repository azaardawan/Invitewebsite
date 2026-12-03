'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

export type TestOrderCell = {
  level: 'small' | 'medium' | 'max';
  locale: 'ar' | 'en' | 'ckb' | 'bdn';
  made: { at: string; version: number; invitation: string; receipt: string; admin: string } | null;
};

type Result = { ok: true } | { ok: false; error: 'notInBuild' | 'noPackage' | 'failed' };

const LEVELS = ['small', 'medium', 'max'] as const;
const LANGS = ['ar', 'en', 'ckb', 'bdn'] as const;
const MEMORY = 'bahja-test-order-pick';

/**
 * Admin → the design → Test orders: pick a level (small / medium / max) and a language; the test order made for them
 * opens as the customer sees it (the invitation, and the receipt with every file), or is made (again) in one click.
 * A dot marks the levels and languages already made.
 */
export function TestOrders({
  themeId,
  version,
  cells,
  labels,
  make,
  disabled,
}: {
  themeId: string;
  version: number;
  cells: TestOrderCell[];
  labels: Record<string, string>;
  make: (themeId: string, level: string, locale: string) => Promise<Result>;
  disabled: boolean;
}) {
  const [level, setLevel] = useState<TestOrderCell['level']>('max');
  const [lang, setLang] = useState<TestOrderCell['locale']>('ar');
  // The last level and language picked stay picked (this browser only).
  useEffect(() => {
    try {
      const [l, g] = (localStorage.getItem(MEMORY) ?? '').split(':');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser's storage
      if ((LEVELS as readonly string[]).includes(l ?? '')) setLevel(l as TestOrderCell['level']);
      if ((LANGS as readonly string[]).includes(g ?? '')) setLang(g as TestOrderCell['locale']);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(MEMORY, `${level}:${lang}`);
    } catch {}
  }, [level, lang]);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const cell = cells.find((c) => c.level === level && c.locale === lang)!;
  const madeFor = (l: string, g: string) => Boolean(cells.find((c) => c.level === l && c.locale === g)?.made);

  const seg = (on: boolean) =>
    `relative rounded-md border px-3 py-2 text-sm ${on ? 'border-accent bg-accent text-accent-ink font-semibold' : 'border-line bg-surface hover:border-accent'}`;
  const dot = <span aria-hidden className="absolute -top-1 end-1 inline-block size-2 rounded-full bg-success" />;
  const link = 'inline-flex items-center gap-1 rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-accent';

  const run = () => {
    setError(null);
    start(async () => {
      const r = await make(themeId, level, lang).catch(() => ({ ok: false, error: 'failed' }) as Result);
      if (!r.ok) setError(labels[r.error === 'failed' ? 'failed' : `failed_${r.error}`] ?? labels.failed!);
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={labels.levelLabel}>
        <span className="w-20 text-sm text-muted">{labels.levelLabel}</span>
        {LEVELS.map((l) => (
          <button key={l} type="button" className={seg(l === level)} aria-pressed={l === level} onClick={() => setLevel(l)} data-test-level={l}>
            {labels[`level_${l}`]}
            {cells.some((c) => c.level === l && c.made) ? dot : null}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={labels.langLabel}>
        <span className="w-20 text-sm text-muted">{labels.langLabel}</span>
        {LANGS.map((g) => (
          <button key={g} type="button" className={seg(g === lang)} aria-pressed={g === lang} onClick={() => setLang(g)} data-test-lang={g}>
            {labels[`lang_${g}`]}
            {madeFor(level, g) ? dot : null}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">{labels[`levelHint_${level}`]}</p>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line p-3" data-test-cell={`${level}:${lang}`}>
        {cell.made ? (
          <>
            <a className={link} href={cell.made.invitation} target="_blank" rel="noopener noreferrer" data-test-open="invitation">
              {labels.invitation} ↗
            </a>
            <a className={link} href={cell.made.receipt} target="_blank" rel="noopener noreferrer" data-test-open="receipt">
              {labels.receipt} ↗
            </a>
            <a className={link} href={cell.made.admin} data-test-open="admin">
              {labels.guests}
            </a>
            <span className="text-xs text-muted" dir="auto">
              {new Date(cell.made.at).toLocaleString()} · v{cell.made.version}
              {cell.made.version !== version ? ` · ${labels.old}` : ''}
            </span>
          </>
        ) : (
          <span className="text-sm text-muted">{labels.notMade}</span>
        )}
        <button
          type="button"
          onClick={run}
          disabled={pending || disabled}
          aria-busy={pending}
          className="ms-auto rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-ink disabled:opacity-60"
          data-test-make=""
        >
          {pending ? labels.making : cell.made ? labels.makeAgain : labels.make}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
