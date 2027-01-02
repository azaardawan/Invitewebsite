'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Museum } from './engine/data';
import type { Mirror, MirrorView } from './engine/mirror';
import type { GuideCopy } from './guide-copy';
import s from './guide.module.css';

const VIEWS = ['both', 'outfit', 'face'] as const;

/**
 * The mirror over the step where the customer dresses the two of them: every choice is on them at once, and they can be
 * turned. `children`: the picture shown until the 3D is there, and on devices without it.
 */
export function Fitting({ museum, who, name, copy, children }: { museum: Museum; who: 'man' | 'woman'; name: string; copy: GuideCopy; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mirror = useRef<Mirror | null>(null);
  const [state, setState] = useState<'coming' | 'here' | 'none'>('coming');
  const [view, setView] = useState<MirrorView>('both');
  const held = useRef<number | null>(null);

  useEffect(() => {
    let gone = false;
    let made: Mirror | null = null;
    void (async () => {
      try {
        const { Mirror } = await import('./engine/mirror');
        if (gone || !canvas.current) return;
        made = new Mirror(canvas.current);
        await made.load();
        if (gone) return;
        mirror.current = made;
        setState('here');
      } catch {
        // No 3D here, or it didn't arrive: the picture stays.
        made?.dispose();
        made = null;
        if (!gone) setState('none');
      }
    })();
    return () => {
      gone = true;
      mirror.current = null;
      made?.dispose();
    };
  }, []);
  const dressed = JSON.stringify([museum.looks, museum.outfits, museum.coat, museum.dress, museum.friends && [museum.friends.you, museum.friends.guest]]);
  useEffect(() => {
    if (state === 'here') mirror.current?.show(museum, view, who);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only what they wear matters, not every letter typed
  }, [state, dressed, view, who]);

  return (
    <div className={s.fitting} data-mirror={state}>
      {state === 'here' ? null : children}
      <canvas
        ref={canvas}
        role="img"
        aria-label={copy.mirror.label}
        hidden={state === 'none'}
        style={{ opacity: state === 'here' ? 1 : 0 }}
        onPointerDown={(e) => {
          held.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (held.current === null) return;
          mirror.current?.turn((e.clientX - held.current) * 0.012, true);
          held.current = e.clientX;
        }}
        onPointerUp={() => (held.current = null)}
        onPointerCancel={() => (held.current = null)}
      />
      {state === 'here' ? (
        <div className={s.mirrorBar}>
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)} data-mirror-view={v}>
              {copy.mirror[v]}
            </button>
          ))}
          <button type="button" aria-label={copy.mirror.turn} title={copy.mirror.help} onClick={() => mirror.current?.turn(Math.PI / 4)}>
            ↻
          </button>
        </div>
      ) : null}
      {state === 'here' && view !== 'both' ? <span className={s.mirrorName} dir="auto">{name}</span> : null}
    </div>
  );
}
