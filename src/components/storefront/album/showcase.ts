/**
 * The album home page's opening (the owner's draft, 2026-12-18; ported from its `showcase.js`): the featured covers on a
 * curved strip, dragged, flicked, scrolled sideways with a trackpad or played automatically, while full-screen scenes
 * dissolve by the strip's fractional position (also halfway through a drag, and when it reverses). React draws the covers
 * and scenes once; this moves them, so nothing re-renders sixty times a second.
 */
import { whenSettled } from './settled';

export type ShowcaseParts = {
  hero: HTMLElement;
  stage: HTMLElement;
  covers: HTMLButtonElement[];
  scenes: HTMLImageElement[];
  ink: HTMLElement;
  play: HTMLButtonElement;
  steps: HTMLButtonElement[];
  index: HTMLElement;
  meter: HTMLElement;
  /** Scenes that need the readability layer (lighter pictures). */
  soft: boolean[];
  /** Pauses autoplay while true (e.g. a dialog is open). */
  busy: () => boolean;
  onActive: (i: number) => void;
  onOpen: (i: number) => void;
  onPlaying: (playing: boolean) => void;
  /** -1 in right-to-left pages, 1 in left-to-right ones. */
  dir: 1 | -1;
};

type Input = { initial: number; desired: number; time: number; velocity: number };
type Pointer = Input & { id: number; x: number; y: number; last: number; drag: boolean };
type Tween = { from: number; to: number; initialSpeed: number; duration: number; started: number };

export function startShowcase(p: ShowcaseParts): { cleanup: () => void; setPlaying: (v: boolean) => void; step: (by: number) => void; openCurrent: () => void } {
  const { hero, stage, covers, scenes, ink, soft } = p;
  const n = covers.length;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = (v: number) => ((v % n) + n) % n;
  const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const digits = (x: number) => String(x).padStart(2, '0');
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const parts = covers.map((button) => ({ button, img: button.querySelector('img')!, caption: button.querySelector<HTMLElement>('.caption')! }));

  let position = 0, target = 0, active = -1;
  let playing = !motion.matches, visible = true, timer = 0;
  let pointer: Pointer | null = null, suppressClick = false;
  let width = 0, height = 0, spacing = [0, 1, 2, 3];
  let frame = 0, previousTime = 0, tween: Tween | null = null, wheelTimer = 0, wheelInput: Input | null = null;
  const decoded = scenes.map(() => false);
  const weights: number[] = scenes.map((_, i) => (i === 0 ? 1 : 0));
  const relative = (index: number) => mod(index - position + n / 2) - n / 2;

  function setActive(index: number) {
    active = index;
    p.index.textContent = digits(index + 1);
    p.meter.style.transform = `scaleX(${(index + 1) / n})`;
    const keepFocus = stage.contains(document.activeElement) && !pointer;
    parts.forEach(({ button }, i) => {
      const current = i === index;
      button.tabIndex = current ? 0 : -1;
      if (current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    if (keepFocus) parts[index]!.button.focus({ preventScroll: true });
    announce = true;
    nearScenes();
  }
  // Only the scenes about to be seen are downloaded, once the page is in: two ahead, one behind.
  let started = false;
  function nearScenes() {
    if (!started) return;
    for (const by of [0, 1, -1, 2]) {
      const layer = scenes[mod(active + by)]!;
      const src = layer.dataset.src;
      if (!src) continue;
      delete layer.dataset.src;
      // Phones get the part of the picture they show.
      const phone = layer.previousElementSibling as HTMLSourceElement | null;
      if (phone?.dataset.srcset) phone.srcset = phone.dataset.srcset;
      layer.src = src;
    }
  }
  const startScenes = () => {
    holdScenes();
    if (started) return;
    started = true;
    nearScenes();
  };
  let holdScenes = () => {};
  // The page around the opening (its colours, the album) follows the middle cover once the strip comes to rest, never
  // mid-slide: restyling the page then cost a dropped frame at every turn (owner, 2026-12-18: «too buggy»).
  let announce = false;
  function rest() {
    if (!announce || pointer?.drag || wheelInput || tween) return;
    announce = false;
    p.onActive(active);
  }
  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const mobile = w <= 700;
    const ideal = mobile ? w * 0.665 : clamp(h * 0.585, w * 0.232, w * 0.51);
    width = Math.min(ideal, h * (mobile ? 0.65 : 0.72), 430);
    height = Math.min(h * 0.98, width * (mobile ? 1.77 : 1.75));
    const gap = clamp(w * 0.015, 12, 30);
    spacing = [0, width * 0.855 + gap, width * 1.516 + gap * 2, width * 2.15 + gap * 3];
    stage.style.setProperty('--cover-width', `${width}px`);
    stage.style.setProperty('--cover-height', `${height}px`);
    stage.style.setProperty('--radius', `${clamp(width * 0.08, 14, 34)}px`);
    draw();
    stage.dataset.ready = '';
  }
  // A layer's opacity is its share of the layers beneath it, so swiping back or wrapping never flashes.
  function paintScenes(dt: number) {
    const floor = Math.floor(position), f = position - floor;
    const a = mod(floor), b = mod(floor + 1);
    if (!decoded[a] && !(f > 0 && decoded[b])) return false;
    const mix = motion.matches ? 1 : -Math.expm1(-dt / 112);
    const share = !decoded[a] ? 1 : !decoded[b] ? 0 : f;
    let more = false, total = 0, darkness = 0;
    for (let i = 0; i < n; ++i) {
      const goal = (i === a ? 1 - share : 0) + (i === b ? share : 0);
      const next = weights[i]! + (goal - weights[i]!) * mix;
      if (Math.abs(goal - next) < 0.0008) weights[i] = goal;
      else {
        weights[i] = next;
        more = true;
      }
      const weight = weights[i]!;
      if (soft[i]) darkness += weight;
      total += weight;
      const opacity = weight > 0 ? String(+(weight / total).toFixed(4)) : '0';
      if (scenes[i]!.style.opacity !== opacity) scenes[i]!.style.opacity = opacity;
    }
    ink.style.opacity = String(Math.min(1, darkness));
    return more;
  }
  const off: (() => void)[] = [];
  const on = <K extends string>(el: EventTarget, type: K, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
    el.addEventListener(type, fn as EventListener, opts);
    off.push(() => el.removeEventListener(type, fn as EventListener, opts));
  };
  scenes.forEach((layer, i) => {
    const ready = () => {
      if (layer.naturalWidth) {
        decoded[i] = true;
        wake();
      }
    };
    if (layer.complete && layer.naturalWidth) ready();
    else layer.decode().then(ready, () => on(layer, 'load', ready, { once: true }));
  });

  const sizes = [1, 0.74, 0.632, 0.58], vertical = [0, 0.045, 0.045, 0.052], angles = [0, 15, 23, 29], ratios = [1, 0.852, 0.82, 0.79];
  function curve(v: number[], j: number, t: number, symmetric = false) {
    const x0 = v[j]!, x1 = v[j + 1] ?? v[j]!;
    const m0 = j ? (x1 - v[j - 1]!) * 0.5 : symmetric ? 0 : x1 - x0;
    const m1 = j < 2 ? (v[j + 2]! - x0) * 0.5 : x1 - x0;
    return x0 + (x1 - x0) * smooth(t) + t * (1 - t) * ((1 - t) * m0 - t * m1);
  }
  function draw() {
    parts.forEach(({ button, img, caption }, i) => {
      // Right-to-left: the next design waits on the left.
      const offset = p.dir * relative(i), abs = Math.abs(offset);
      const outside = abs >= 2.999 || (n < 3 && abs >= 0.999 && n === 1);
      if (outside !== button.hidden) button.hidden = outside;
      if (outside) return;
      const j = Math.min(2, Math.floor(abs)), t = abs - j;
      const x = Math.sign(offset) * curve(spacing, j, t);
      const y = curve(vertical, j, t, true) * height;
      const angle = Math.sign(offset) * curve(angles, j, t);
      const scale = curve(sizes, j, t, true), h = curve(ratios, j, t, true);
      img.style.transform = caption.style.transform = `scaleY(${(1 / h).toFixed(5)})`;
      button.style.zIndex = String(4 - Math.round(abs));
      button.style.opacity = String(smooth(clamp(3 - abs)));
      button.style.transform = `translate3d(calc(-50% + ${x.toFixed(3)}px),calc(-50% + ${y.toFixed(3)}px),0) perspective(${width * 3.35}px) rotateY(${angle.toFixed(3)}deg) scale(${scale.toFixed(5)},${(scale * h).toFixed(5)})`;
      caption.style.opacity = String(smooth(clamp((0.77 - abs) / 0.69)));
    });
    const center = mod(Math.round(position));
    if (center !== active) setActive(center);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const dt = previousTime ? clamp(now - previousTime, 1, 112) : 16.67;
    previousTime = now;
    let more = false;
    const live = pointer?.drag ? pointer : wheelInput;
    if (live) {
      const rate = motion.matches ? 1 : -Math.expm1(-dt / (live === pointer ? 19 : 46));
      position += (live.desired - position) * rate;
      if (Math.abs(live.desired - position) < 0.00025) position = live.desired;
      else more = true;
      draw();
    } else if (tween) {
      const { from, to, duration, started, initialSpeed } = tween;
      const t = duration ? clamp((now - started) / duration) : 1;
      const ease = smooth(t) + initialSpeed * t * (1 - t) * (1 - t);
      position = t === 1 ? to : from + (to - from) * ease;
      draw();
      if (t === 1) {
        tween = null;
        schedule();
      } else more = true;
    }
    const fading = paintScenes(dt);
    if (more || fading) wake();
    else previousTime = 0;
    if (!more) rest();
  }
  function goTo(next: number, manual = false, velocity = 0) {
    if (manual) setPlaying(false);
    clearTimeout(wheelTimer);
    wheelInput = null;
    target = Math.round(next);
    const distance = target - position;
    const prev = tween;
    if (!velocity && prev && prev.duration) {
      const t = clamp((performance.now() - prev.started) / prev.duration);
      velocity = ((prev.to - prev.from) * (6 * t * (1 - t) + prev.initialSpeed * (1 - 4 * t + 3 * t * t))) / prev.duration;
    }
    const settling = !!velocity || Math.abs(distance) < 0.98;
    const duration =
      motion.matches || Math.abs(distance) < 0.0003 ? 0 : settling ? clamp(310 + Math.abs(distance) * 320, 310, 820) : clamp((manual ? 670 : 900) + Math.abs(distance) * 250, 550, 1450);
    const initialSpeed = distance ? clamp((velocity * duration) / distance, 0, 2.7) : 0;
    tween = { from: position, to: target, initialSpeed, duration, started: performance.now() };
    wake();
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && n > 1 && !tween && !wheelInput && visible && !document.hidden && !p.busy() && !pointer) timer = window.setTimeout(() => goTo(target + 1), 6500);
  }
  function setPlaying(next: boolean) {
    playing = next;
    hero.classList.toggle('still', !next);
    p.onPlaying(next);
    schedule();
  }
  function openCurrent() {
    setPlaying(false);
    goTo(Math.round(position));
    p.onOpen(mod(Math.round(position)));
  }

  holdScenes = whenSettled(startScenes);
  // Touched before that: at once.
  for (const type of ['pointerdown', 'wheel', 'focusin']) on(hero, type, startScenes, { once: true, passive: true });

  parts.forEach(({ button }, i) =>
    on(button, 'click', (e: MouseEvent) => {
      if (suppressClick && e.detail) return;
      setPlaying(false);
      if (i === active) openCurrent();
      else goTo(position + relative(i), true);
    }),
  );
  p.steps.forEach((b) => on(b, 'click', () => goTo(target + Number(b.dataset.step), true)));
  on(p.play, 'click', () => setPlaying(!playing));
  on(hero, 'keydown', (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    if ((e.target as HTMLElement).closest('input,textarea')) return;
    e.preventDefault();
    if (e.key === 'Home' || e.key === 'End') goTo(position + relative(e.key === 'Home' ? 0 : n - 1), true);
    else goTo(target + (e.key === 'ArrowLeft' ? 1 : -1) * -p.dir, true);
  });
  on(hero, 'focusin', (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    if (el !== p.play && el.matches(':focus-visible')) setPlaying(false);
  });
  on(stage, 'pointerdown', (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    clearTimeout(timer);
    clearTimeout(wheelTimer);
    wheelInput = null;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, time: e.timeStamp, velocity: 0, drag: false, initial: position, desired: position };
  });
  on(stage, 'pointermove', (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.x;
    if (!pointer.drag) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - pointer.y)) return;
      pointer.drag = suppressClick = true;
      pointer.initial = position;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
      setPlaying(false);
      tween = null;
    }
    const dt = e.timeStamp - pointer.time;
    if (dt > 0) {
      const speed = (-p.dir * (e.clientX - pointer.last)) / spacing[1]! / Math.max(6, dt);
      pointer.velocity += (speed - pointer.velocity) * (1 - Math.exp(-dt / 39));
    }
    pointer.last = e.clientX;
    pointer.time = e.timeStamp;
    pointer.desired = pointer.initial + (-p.dir * dx) / spacing[1]!;
    wake();
  });
  function settle(input: Input, speed: number) {
    const travel = input.desired - input.initial;
    let next = Math.round(input.desired + clamp(speed * 144, -0.68, 0.68));
    if (Math.abs(travel) < 1.17 && Math.abs(next - Math.round(input.initial)) > 1) next = Math.round(input.initial) + Math.sign(travel);
    if (Math.abs(travel) > 0.26 && next === Math.round(input.initial) && travel * speed >= 0) next += Math.sign(travel);
    goTo(next, true, speed || (input.desired - position) / 65);
  }
  function release(e: PointerEvent) {
    if (!pointer || e.pointerId !== pointer.id) return;
    const gesture = pointer;
    pointer = null;
    if (gesture.drag) {
      stage.classList.remove('dragging');
      const age = Math.max(0, e.timeStamp - gesture.time);
      const speed = e.type === 'pointerup' && age < 100 ? gesture.velocity * Math.exp(-age / 52) : 0;
      settle(gesture, speed);
    } else if (!tween && position !== Math.round(position)) goTo(Math.round(position));
    else schedule();
  }
  on(window, 'pointerup', release);
  on(window, 'pointercancel', release);
  // Only the strip's own capture ending ends a gesture: a touch starts captured by the cover under the finger, and that
  // cover's «lost capture» (when the strip takes the finger over) bubbles here and used to end every swipe on phones.
  on(stage, 'lostpointercapture', (e: PointerEvent) => {
    if (e.target === stage) release(e);
  });
  // Vertical swipes stay native; a sideways trackpad scrubs the strip and settles after its momentum ends.
  on(
    stage,
    'wheel',
    (e: WheelEvent) => {
      if (e.ctrlKey || pointer) return;
      const delta = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (!delta || (!e.shiftKey && Math.abs(e.deltaY) > Math.abs(delta))) return;
      e.preventDefault();
      const travel = p.dir * delta * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? width : 1);
      if (!wheelInput) {
        if (Math.abs(travel) < 1.2) return;
        setPlaying(false);
        tween = null;
        wheelInput = { initial: position, desired: position, time: e.timeStamp, velocity: 0 };
      }
      const dt = clamp(e.timeStamp - wheelInput.time, 12, 100);
      const step = clamp(travel / spacing[1]!, -0.82, 0.82);
      wheelInput.desired += step;
      wheelInput.velocity += 0.32 * (step / dt - wheelInput.velocity);
      wheelInput.time = e.timeStamp;
      wake();
      clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        const gesture = wheelInput;
        if (!gesture) return;
        wheelInput = null;
        settle(gesture, gesture.velocity * 0.45);
      }, 108);
    },
    { passive: false },
  );

  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry!.intersectionRatio >= 0.6;
      hero.classList.toggle('offscreen', !visible);
      schedule();
    },
    { threshold: [0.6] },
  );
  seen.observe(hero);
  on(document, 'visibilitychange', schedule);
  const motionChange = () => setPlaying(!motion.matches);
  motion.addEventListener('change', motionChange);
  measure();
  setPlaying(playing);

  return {
    cleanup: () => {
      off.forEach((f) => f());
      resize.disconnect();
      seen.disconnect();
      motion.removeEventListener('change', motionChange);
      clearTimeout(timer);
      holdScenes();
      clearTimeout(wheelTimer);
      cancelAnimationFrame(frame);
      delete stage.dataset.ready;
    },
    setPlaying,
    step: (by) => goTo(target + by, true),
    openCurrent,
  };
}
