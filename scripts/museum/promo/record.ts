/** Plays a clip picture by picture and sends those from `from` to `to` (promo.cjs). */
import { CLIPS } from './clips';
import { FPS, open, type Any } from './stage';
import { ticket } from './ticket';

(window as Any).start = async (o: { clip: string; from: number; to: number; every: number; width: number; height: number; order?: Record<string, string>; own?: { src: string; size: number; turn: number } | null }) => {
  const clip = CLIPS[o.clip]!;
  const set = await open({ ...o, order: { ...clip.order, ...o.order } });
  await set.place(clip.room, clip.photo ? await set.painting() : null);
  set.draw = false;
  await clip.ready?.(set);
  const over = clip.ticket ? await ticket(set.museum, set.answer) : null;
  // It has come down before the first picture.
  if (over) for (let i = -60; i < 0; i++) await over.show(i);
  const todo = [...(clip.at ?? []), ...(clip.ticket ?? []).map(([t, what]) => [t, () => over!.tap(what)] as const)].sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < o.to; i++) {
    const t = i / FPS;
    while (todo[0] && todo[0][0] <= t + 1e-6) todo.shift()![1](set);
    await over?.show(i);
    set.cam = clip.cam(t, set);
    set.draw = i >= o.from && (i - o.from) % o.every === 0;
    set.step();
    if (set.draw) {
      await (window as Any).frame(i, set.canvas.toDataURL('image/jpeg', 0.96).split(',')[1]);
      if (over) await (window as Any).screen(i);
    }
    // What waits for a scene's end goes on before the next picture.
    await new Promise((r) => setTimeout(r, 0));
  }
};
(window as Any).about = (clip: string) => ({ all: Math.round(CLIPS[clip]!.seconds * FPS), ticket: Boolean(CLIPS[clip]!.ticket) });
