'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { saveTourWaiterAction } from '@/app/admin/_actions/tours';
import { WAITER_ACTS, WAITER_TOPICS, type WaiterCode, type WaiterTalk, type WaiterTopic, type WaiterWords } from '@/catalog/waiter-talk';

type ListKey = 'wrong' | 'plea' | 'after';
type LineKey = 'other' | 'again' | 'used' | 'expired' | 'spare' | 'noMercy' | 'thanks' | 'busy';
const LINES: LineKey[] = ['used', 'expired', 'spare', 'noMercy', 'thanks', 'busy', 'other', 'again'];
const LISTS: ListKey[] = ['plea', 'after', 'wrong'];

const input = 'w-full rounded-md border border-line bg-surface px-2 py-1.5 text-sm';

/**
 * The waiter's words and codes (owner, 2026-12-15): every line the waiter says and every button the visitor taps
 * (Badini, the owner's own), the lists picked from (wrong code, plea, after the scene), and the codes (what each
 * starts, once per visitor or every time, last day, on/off). Saved all at once.
 */
export function TourWaiterForm({ tourId, words: initialWords, codes: initialCodes }: { tourId: string; words: WaiterWords; codes: WaiterCode[] }) {
  const t = useTranslations('admin.tours.waiter');
  const tc = useTranslations('admin.catalog');
  const [w, setW] = useState<WaiterWords>(initialWords);
  const [codes, setCodes] = useState<WaiterCode[]>(initialCodes);
  const [saving, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const topic = (k: WaiterTopic, f: 'ask' | 'say', v: string) => setW((x) => ({ ...x, topics: { ...x.topics, [k]: { ...x.topics[k], [f]: v } } }));
  const list = (k: ListKey, i: number, v: string | null) =>
    setW((x) => {
      const l = [...x[k]];
      if (v === null) l.splice(i, 1);
      else l[i] = v;
      return { ...x, [k]: l };
    });
  const code = (i: number, c: Partial<WaiterCode>) => setCodes((l) => l.map((x, j) => (j === i ? { ...x, ...c } : x)));
  const newCode = () => {
    const taken = new Set(codes.map((c) => c.code));
    let c = '';
    do c = String(10000 + Math.floor(Math.random() * 90000));
    while (taken.has(c));
    setCodes((l) => [...l, { id: crypto.randomUUID(), code: c, act: 'punch', once: true, until: '', on: true }]);
  };

  const save = () =>
    start(async () => {
      const body: WaiterTalk = { ...w, codes };
      const r = await saveTourWaiterAction(tourId, body);
      if (r.ok) setMsg({ ok: true, text: t('saved') });
      else {
        const key = (r.error ?? '').replace('catalog.', '');
        setMsg({ ok: false, text: key && tc.has(key as never) ? tc(key as never) : t('saveFailed') });
      }
    });

  return (
    <div className="space-y-6" data-testid="waiter-form">
      <section className="space-y-3">
        <h3 className="font-semibold">{t('codes')}</h3>
        <p className="text-sm text-muted">{t('codesHint')}</p>
        {codes.map((c, i) => (
          <div key={c.id} className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-[8rem_1fr_1fr_9rem_auto]" data-testid="waiter-code">
            <label className="text-xs">
              {t('code')}
              <input className={input} dir="ltr" value={c.code} onChange={(e) => code(i, { code: e.target.value })} />
            </label>
            <label className="text-xs">
              {t('act')}
              <select className={input} value={c.act} onChange={(e) => code(i, { act: e.target.value as WaiterCode['act'] })}>
                {WAITER_ACTS.map((a) => (
                  <option key={a} value={a}>
                    {t(`acts.${a}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              {t('times')}
              <select className={input} value={c.once ? 'once' : 'always'} onChange={(e) => code(i, { once: e.target.value === 'once' })}>
                <option value="once">{t('once')}</option>
                <option value="always">{t('always')}</option>
              </select>
            </label>
            <label className="text-xs">
              {t('until')}
              <input className={input} type="date" value={c.until} onChange={(e) => code(i, { until: e.target.value })} />
            </label>
            <div className="flex items-end gap-3 text-xs">
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={c.on} onChange={(e) => code(i, { on: e.target.checked })} />
                {t('on')}
              </label>
              <button type="button" className="text-danger" onClick={() => setCodes((l) => l.filter((_, j) => j !== i))}>
                {t('remove')}
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="rounded-md border border-line px-3 py-1.5 text-sm" onClick={newCode}>
          {t('addCode')}
        </button>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold">{t('talk')}</h3>
        <p className="text-sm text-muted">{t('talkHint')}</p>
        {WAITER_TOPICS.map((k) => (
          <div key={k} className="space-y-1 rounded-md border border-line p-3">
            <b className="text-sm">{t(`topics.${k}`)}</b>
            {k !== 'start' ? (
              <label className="block text-xs">
                {t('ask')}
                <input className={input} dir="rtl" value={w.topics[k].ask} onChange={(e) => topic(k, 'ask', e.target.value)} />
              </label>
            ) : null}
            <label className="block text-xs">
              {t('say')}
              <textarea className={input} dir="rtl" rows={2} value={w.topics[k].say} onChange={(e) => topic(k, 'say', e.target.value)} />
            </label>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        {LINES.map((k) => (
          <label key={k} className="block text-xs">
            <b className="text-sm">{t(`lines.${k}`)}</b>
            <textarea className={input} dir="rtl" rows={k === 'spare' || k === 'noMercy' || k === 'other' || k === 'again' ? 1 : 2} value={w[k]} onChange={(e) => setW((x) => ({ ...x, [k]: e.target.value }))} />
          </label>
        ))}
      </section>

      {LISTS.map((k) => (
        <section key={k} className="space-y-2">
          <h3 className="font-semibold">{t(`lists.${k}`)}</h3>
          {w[k].map((line, i) => (
            <div key={i} className="flex gap-2">
              <textarea className={input} dir="rtl" rows={2} aria-label={`${t(`lists.${k}`)} ${i + 1}`} value={line} onChange={(e) => list(k, i, e.target.value)} />
              <button type="button" className="text-xs text-danger" disabled={w[k].length < 2} onClick={() => list(k, i, null)}>
                {t('remove')}
              </button>
            </div>
          ))}
          <button type="button" className="rounded-md border border-line px-3 py-1.5 text-sm" onClick={() => setW((x) => ({ ...x, [k]: [...x[k], ''] }))}>
            {t('addLine')}
          </button>
        </section>
      ))}

      <div className="flex items-center gap-3">
        <button type="button" disabled={saving} onClick={save} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50" data-testid="waiter-save">
          {t('save')}
        </button>
        {msg ? (
          <p role="status" className={`text-sm ${msg.ok ? 'text-muted' : 'text-danger'}`}>
            {msg.text}
          </p>
        ) : null}
      </div>
    </div>
  );
}
