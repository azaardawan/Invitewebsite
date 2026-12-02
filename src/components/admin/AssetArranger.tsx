'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { applySurface, findPieces, isNeutral, type AssetEdit, type AssetEdits } from '@/lib/asset-edits';

export type ArrangerLabels = {
  title: string;
  hint: string;
  none: string;
  selected: string;
  left: string;
  right: string;
  up: string;
  down: string;
  smaller: string;
  bigger: string;
  turnLeft: string;
  turnRight: string;
  reset: string;
  resetAll: string;
  save: string;
  saving: string;
  saved: string;
  failed: string;
  unsaved: string;
};

type Box = { surface: string; key: string; left: number; top: number; width: number; height: number };
const NEUTRAL: AssetEdit = { x: 0, y: 0, s: 1, r: 0 };

/**
 * Admin → the design → Move decorations (owner, 2026-12-02): on the design's own preview (invitation or a card side),
 * every decoration piece is outlined; the owner picks one and drags it, nudges it with the arrow keys, makes it bigger
 * or smaller and turns it. Saved per design version (`save`), it applies at once to every invitation and card of that
 * version. Shifts are shares of the surface's width, so they look the same on every screen and on paper.
 */
export function AssetArranger({ initial, save, labels }: { initial: AssetEdits; save: (surface: string, edits: Record<string, AssetEdit>) => Promise<boolean>; labels: ArrangerLabels }) {
  const [edits, setEdits] = useState<AssetEdits>(initial);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<{ surface: string; key: string } | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const editsRef = useRef(edits);
  const overlay = useRef<HTMLDivElement>(null);
  // Drawn only in the browser, over the whole page.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  // Where the pieces are now (fixed coordinates), and every surface with the current changes applied.
  const measure = useCallback(() => {
    const next: Box[] = [];
    for (const surface of document.querySelectorAll<HTMLElement>('[data-asset-surface]')) {
      const name = surface.dataset.assetSurface!;
      applySurface(surface, editsRef.current[name]);
      for (const { el, key } of findPieces(surface)) {
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > window.innerHeight) continue;
        next.push({ surface: name, key, left: r.left, top: r.top, width: r.width, height: r.height });
      }
    }
    setBoxes(next);
  }, []);

  useEffect(() => {
    editsRef.current = edits;
    // Applied and measured on the next frame (after the change has painted).
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [edits, measure]);

  useEffect(() => {
    let frame = 0;
    const soon = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };
    const mo = new MutationObserver((records) => {
      // Our own outlines changing is not the design changing.
      if (records.every((r) => overlay.current?.contains(r.target))) return;
      soon();
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src', 'hidden', 'data-stage', 'data-state'] });
    window.addEventListener('scroll', soon, true);
    window.addEventListener('resize', soon);
    const tick = window.setInterval(soon, 700);
    return () => {
      mo.disconnect();
      window.removeEventListener('scroll', soon, true);
      window.removeEventListener('resize', soon);
      window.clearInterval(tick);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [measure]);

  const widthOf = (surface: string) => document.querySelector<HTMLElement>(`[data-asset-surface="${surface}"]`)?.getBoundingClientRect().width || 1;
  const current = selected ? (edits[selected.surface]?.[selected.key] ?? NEUTRAL) : null;

  const change = useCallback((surface: string, key: string, f: (e: AssetEdit) => AssetEdit) => {
    setEdits((all) => {
      const was = all[surface]?.[key] ?? NEUTRAL;
      const now = f(was);
      const pieces = { ...(all[surface] ?? {}) };
      if (isNeutral(now)) delete pieces[key];
      else pieces[key] = { x: round(now.x), y: round(now.y), s: Math.round(now.s * 1000) / 1000, r: Math.round(now.r * 10) / 10 };
      return { ...all, [surface]: pieces };
    });
    setDirty((d) => new Set(d).add(surface));
    setStatus('idle');
  }, []);

  // Keyboard: arrows move (Shift: further), - and + resize, [ and ] turn.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || (e.target as HTMLElement).closest('input, textarea')) return;
      const step = e.shiftKey ? 0.01 : 0.002;
      const map: Record<string, (x: AssetEdit) => AssetEdit> = {
        ArrowLeft: (x) => ({ ...x, x: x.x - step }),
        ArrowRight: (x) => ({ ...x, x: x.x + step }),
        ArrowUp: (x) => ({ ...x, y: x.y - step }),
        ArrowDown: (x) => ({ ...x, y: x.y + step }),
        '-': (x) => ({ ...x, s: Math.max(0.2, x.s - 0.02) }),
        '+': (x) => ({ ...x, s: Math.min(4, x.s + 0.02) }),
        '=': (x) => ({ ...x, s: Math.min(4, x.s + 0.02) }),
        '[': (x) => ({ ...x, r: x.r - 1 }),
        ']': (x) => ({ ...x, r: x.r + 1 }),
      };
      const f = map[e.key];
      if (!f) return;
      e.preventDefault();
      change(selected.surface, selected.key, f);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, change]);

  const startDrag = (e: React.PointerEvent<HTMLButtonElement>, box: Box) => {
    e.preventDefault();
    setSelected({ surface: box.surface, key: box.key });
    const start = { x: e.clientX, y: e.clientY, edit: editsRef.current[box.surface]?.[box.key] ?? NEUTRAL };
    const w = widthOf(box.surface);
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => change(box.surface, box.key, () => ({ ...start.edit, x: start.edit.x + (ev.clientX - start.x) / w, y: start.edit.y + (ev.clientY - start.y) / w }));
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', up);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
  };

  const saveAll = async () => {
    setStatus('saving');
    let ok = true;
    for (const surface of dirty) ok = (await save(surface, edits[surface] ?? {}).catch(() => false)) && ok;
    setStatus(ok ? 'saved' : 'failed');
    if (ok) setDirty(new Set());
  };

  const nudge = (f: (x: AssetEdit) => AssetEdit) => selected && change(selected.surface, selected.key, f);
  const btn = 'h-9 min-w-9 rounded-md border border-[#d9cfc6] bg-white px-2 text-sm text-[#3b2a22] disabled:opacity-40';

  if (!hydrated) return null;
  return createPortal(
    <div ref={overlay} dir="ltr" data-asset-arranger="" style={{ fontFamily: 'system-ui, sans-serif' }}>
      {boxes.map((b) => {
        const on = selected?.surface === b.surface && selected.key === b.key;
        return (
          <button
            key={`${b.surface}|${b.key}`}
            type="button"
            title={b.key}
            aria-label={b.key}
            aria-pressed={on}
            data-piece={b.key}
            onPointerDown={(e) => startDrag(e, b)}
            style={{
              position: 'fixed',
              left: b.left,
              top: b.top,
              width: b.width,
              height: b.height,
              zIndex: 2147483000,
              background: on ? 'rgba(110,31,51,0.10)' : 'transparent',
              border: on ? '2px solid #6e1f33' : '1px dashed rgba(110,31,51,0.55)',
              borderRadius: 4,
              cursor: 'move',
              touchAction: 'none',
            }}
          />
        );
      })}
      <div
        role="toolbar"
        aria-label={labels.title}
        style={{ position: 'fixed', insetInline: 12, bottom: 12, zIndex: 2147483600, background: '#fffdf9', border: '1px solid #d9cfc6', borderRadius: 14, boxShadow: '0 10px 30px rgba(0,0,0,.18)', padding: 10, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', color: '#3b2a22', fontSize: 13 }}
      >
        <strong style={{ marginInlineEnd: 6 }}>{labels.title}</strong>
        <span style={{ flex: '1 1 160px', color: '#6b5a4f' }} data-arranger-selected={selected?.key ?? ''}>
          {selected ? labels.selected.replace('{name}', `${selected.key} (${selected.surface})`) : boxes.length ? labels.hint : labels.none}
        </span>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, x: x.x - 0.002 }))} aria-label={labels.left}>←</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, y: x.y - 0.002 }))} aria-label={labels.up}>↑</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, y: x.y + 0.002 }))} aria-label={labels.down}>↓</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, x: x.x + 0.002 }))} aria-label={labels.right}>→</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, s: Math.max(0.2, x.s - 0.02) }))} aria-label={labels.smaller}>−</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, s: Math.min(4, x.s + 0.02) }))} aria-label={labels.bigger}>+</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, r: x.r - 1 }))} aria-label={labels.turnLeft}>⟲</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge((x) => ({ ...x, r: x.r + 1 }))} aria-label={labels.turnRight}>⟳</button>
        <button type="button" className={btn} disabled={!current} onClick={() => nudge(() => NEUTRAL)}>{labels.reset}</button>
        <button
          type="button"
          className={btn}
          disabled={!Object.keys(edits).some((s) => Object.keys(edits[s] ?? {}).length)}
          onClick={() => {
            setEdits((all) => Object.fromEntries(Object.keys(all).map((s) => [s, {}])));
            setDirty(new Set([...Object.keys(edits), ...dirty]));
          }}
        >
          {labels.resetAll}
        </button>
        <button type="button" onClick={saveAll} disabled={!dirty.size || status === 'saving'} className="h-9 rounded-md bg-[#6e1f33] px-4 text-sm font-semibold text-white disabled:opacity-50" data-arranger-save="">
          {status === 'saving' ? labels.saving : labels.save}
        </button>
        <span role="status" style={{ minWidth: 70, color: status === 'failed' ? '#a3242a' : '#2f7a55' }}>
          {status === 'saved' ? labels.saved : status === 'failed' ? labels.failed : dirty.size ? labels.unsaved : ''}
        </span>
      </div>
    </div>,
    document.body,
  );
}

const noop = () => () => {};

const round = (n: number) => Math.round(n * 10000) / 10000;
