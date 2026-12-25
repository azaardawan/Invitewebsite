/**
 * The designer's motion for the home page (owner, 2026-12-23, `motion.js` of the «Bahja · New Year 2027» handoff):
 * short gestures as things come into view, never a scroll loop. The silk ribbon and bow ripple once on a canvas laid
 * over the image (the image stays in place as the fallback); emblems unveil and replay on hover; the heading's vines,
 * the wax seal, the dry flowers, the postmark, the footer's bell and the New Year finale play once (`.arrived`).
 * Off with reduced motion and while the tab is hidden. Returns the cleanup.
 */
type Item = { start: () => void; stop: () => void; active?: boolean; threshold: number };

export function startMotion(root: HTMLElement): () => void {
  if (!('IntersectionObserver' in window)) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const items = new Map<Element, Item>();
  const offs: (() => void)[] = [];

  function fabric(holder: HTMLElement): Omit<Item, 'threshold'> {
    const img = holder.querySelector('img')!;
    const bow = !!holder.closest('.stationery-rule');
    let frame = 0;
    let canvas: HTMLCanvasElement | null = null;
    const stop = () => {
      cancelAnimationFrame(frame);
      holder.classList.remove('waving');
      canvas?.remove();
      canvas = null;
    };
    function start() {
      if (!img.naturalWidth || canvas) return;
      const w = img.naturalWidth, h = img.naturalHeight, pad = 42;
      const layer = document.createElement('canvas');
      layer.width = w;
      layer.height = h + pad * 2;
      layer.setAttribute('aria-hidden', 'true');
      const ctx = layer.getContext('2d');
      if (!ctx) return;
      canvas = layer;
      const duration = bow ? 3000 : 3550;
      const step = Math.ceil(w / 86);
      const tau = 2 * Math.PI;
      let first: number | undefined;
      function paint(now: number) {
        first ??= now;
        const t = (now - first) / duration;
        if (t >= 1) return stop();
        const ease = Math.sin(Math.PI * t) ** 2;
        const wave = (x: number) => {
          // The bow's knot stays pinned: its tails bend outwards at slightly different times.
          if (bow) {
            const d = Math.abs(x * 2 - 1);
            return 13 * ease * d * Math.sin(tau * (d * 0.86 - t * 0.82 + (x < 0.5 ? 0 : 0.18)));
          }
          return ease * (9 * Math.sin(tau * (x * 1.35 - t * 0.82)) + 2 * Math.sin(tau * (x * 2.1 - t * 1.06)));
        };
        ctx!.clearRect(0, 0, w, h + 2 * pad);
        ctx!.save();
        // Neighbouring strips share their ends; shearing (not moving) them keeps the silk's edge smooth in a fold.
        let y = wave(0);
        for (let x = 0; x < w; x += step) {
          const length = Math.min(step, w - x);
          const next = wave((x + length) / w);
          ctx!.setTransform(1, (next - y) / length, 0, 1, x, pad + y);
          ctx!.drawImage(img, x, 0, length, h, 0, 0, length, h);
          y = next;
        }
        ctx!.restore();
        // A sheen on the dyed silk only.
        ctx!.save();
        ctx!.globalCompositeOperation = 'source-atop';
        const c = w * (1.55 * t - 0.28);
        const sheen = ctx!.createLinearGradient(c - w * 0.14, 0, c + w * 0.14, h * 0.43);
        sheen.addColorStop(0, 'rgba(255,215,181,0)');
        sheen.addColorStop(0.51, 'rgba(255,222,193,.19)');
        sheen.addColorStop(1, 'rgba(255,215,181,0)');
        ctx!.fillStyle = sheen;
        ctx!.fillRect(0, 0, w, h + 2 * pad);
        ctx!.restore();
        if (!layer.isConnected) {
          holder.append(layer);
          holder.classList.add('waving');
        }
        frame = requestAnimationFrame(paint);
      }
      frame = requestAnimationFrame(paint);
    }
    return { start, stop };
  }

  function emblem(el: HTMLElement): Omit<Item, 'threshold'> {
    const button = el.closest('.occasion-button') as HTMLElement;
    const ink = el.querySelector('img')!;
    const stop = () => el.classList.remove('playing', 'replay');
    const start = (replay = false) => {
      if (reduced.matches || el.classList.contains('playing')) return;
      // Scrolled to before its drawing arrived: it plays when it does.
      if (!ink.naturalWidth) return void ink.addEventListener('load', () => start(replay), { once: true });
      // The light follows this drawing's own shape (the size of it that was downloaded).
      el.style.setProperty('--print', `url("${ink.currentSrc || ink.src}")`);
      el.classList.toggle('replay', replay);
      el.classList.add('playing');
    };
    const end = (e: AnimationEvent) => e.animationName === 'flash' && e.pseudoElement === '::after' && stop();
    const enter = (e: PointerEvent) => e.pointerType !== 'touch' && start(true);
    const focus = () => button.matches(':focus-visible') && start(true);
    el.addEventListener('animationend', end);
    button.addEventListener('pointerenter', enter);
    button.addEventListener('focus', focus);
    offs.push(() => (el.removeEventListener('animationend', end), button.removeEventListener('pointerenter', enter), button.removeEventListener('focus', focus)));
    return { start: () => start(), stop };
  }

  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        if (!item) continue;
        if (!entry.isIntersecting) {
          item.active = false;
          item.stop();
        } else if (!reduced.matches && !item.active && entry.intersectionRatio >= item.threshold) {
          item.active = true;
          item.start();
        }
      }
    },
    { threshold: [0, 0.12, 0.32] },
  );

  const els = [
    ...root.querySelectorAll<HTMLElement>('.silk,.emblem,#occasions-heading,.impression,.dry-flowers,.postmark,.ny-finale'),
    // The footer's bell is outside the album.
    ...document.querySelectorAll<HTMLElement>('.bh-footer .call-desk'),
  ];
  for (const el of els) {
    const base = el.matches('.silk') ? fabric(el) : el.matches('.emblem') ? emblem(el) : { start: () => el.classList.add('arrived'), stop: () => el.classList.remove('arrived') };
    const item: Item = { ...base, threshold: el.matches('.silk,.emblem') ? 0.32 : 0.12 };
    // A late image load doesn't miss its one gesture.
    const img = el.querySelector('img');
    if (img && !img.complete) {
      const load = () => item.active && item.start();
      img.addEventListener('load', load, { once: true });
      offs.push(() => img.removeEventListener('load', load));
    }
    items.set(el, item);
  }

  function sync() {
    if (reduced.matches || document.hidden) {
      watch.disconnect();
      for (const item of items.values()) {
        item.active = false;
        item.stop();
      }
    } else for (const el of items.keys()) watch.observe(el);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
  return () => {
    watch.disconnect();
    for (const item of items.values()) item.stop();
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    for (const off of offs) off();
  };
}
