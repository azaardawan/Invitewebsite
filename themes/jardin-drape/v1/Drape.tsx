'use client';

import { useEffect, useRef } from 'react';
import closedSrc from './assets/curtains-closed.webp';
import s from './theme.module.css';

/** When the curtains start to gather after the tap, and how long they take (the doors are swinging open meanwhile). */
export const CURTAINS_AT_MS = 1450;
export const CURTAINS_MS = 2200;

const W = 810;
const H = 1080;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));

/**
 * One frame of the owner's silk curtains gathering to the sides (Jardin-Drape.html, drawn exactly as there): each
 * two-pixel row of the closed curtains is squeezed towards its side, the waist (a little below the middle) first,
 * with the hem kept at its width; the swag across the top stays. `t` runs from 0 (closed) to 1 (gathered).
 */
function draw(c: CanvasRenderingContext2D, closed: HTMLImageElement, t: number) {
  c.clearRect(0, 0, W, H);
  const ratio = closed.naturalWidth / W;
  const dy = closed.naturalHeight / H;
  for (let y = 30; y < H; y += 2) {
    const z = y / H;
    const d = z - 0.595;
    const bend = Math.hypot(d, 0.095) - 0.095;
    const p = ease((t - 0.15 * bend) / 0.9);
    const edge = 0.155 + 0.258 * ease(-d / 0.49) + 0.168 * ease(d / 0.42);
    const width = 405 - (0.5 - edge) * W * p;
    for (let side = 0; side < 2; side++) {
      const left = side ? W - width : 0;
      const hem = 14;
      const slide = (405 - width) * 0.24;
      c.drawImage(closed, (side ? 419 : slide) * ratio, y * dy, (391 - slide) * ratio, 2 * dy, left + (side ? hem : 0), y, width - hem + 0.5, 2);
      c.drawImage(closed, (side ? 405 : 391) * ratio, y * dy, hem * ratio, 2 * dy, left + (side ? 0 : width - hem), y, hem, 2);
    }
  }
  c.save();
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(W, 0);
  c.lineTo(W, 77);
  c.bezierCurveTo(755, 198, 635, 163, 561, 9);
  c.bezierCurveTo(486, 205, 324, 205, 249, 9);
  c.bezierCurveTo(175, 163, 55, 198, 0, 77);
  c.closePath();
  c.clip();
  c.drawImage(closed, 0, 0, W, H);
  c.restore();
}

/**
 * The curtains on the canvas: closed until the guest opens the invitation, then gathering; already gathered once the
 * opening is over (also when the browser skipped frames meanwhile).
 */
export function Drape({ phase }: { phase: 'closed' | 'opening' | 'done' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    let raf = 0;
    let timer = 0;
    let gone = false;
    const img = new Image();
    img.src = closedSrc.src;
    img
      .decode()
      .catch(() => undefined)
      .then(() => {
        if (gone || !img.naturalWidth) return;
        if (phase === 'closed') return draw(c, img, 0);
        if (phase === 'done') return draw(c, img, 1);
        draw(c, img, 0);
        timer = window.setTimeout(() => {
          const start = performance.now();
          const frame = (now: number) => {
            const t = clamp((now - start) / CURTAINS_MS);
            draw(c, img, t);
            if (t < 1 && !gone) raf = requestAnimationFrame(frame);
          };
          raf = requestAnimationFrame(frame);
        }, CURTAINS_AT_MS);
      });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [phase]);
  return <canvas ref={ref} className={s.folds} width={W} height={H} aria-hidden="true" />;
}
