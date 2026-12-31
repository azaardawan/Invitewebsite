/** The website's own ticket (Entrance.tsx) over the picture, its movements on the recorder's clock. */
import { createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Entrance } from '../../../themes/christmas-museum/v4/Entrance';
import type { Museum } from '../../../themes/christmas-museum/v4/engine/data';
import fonts from '../../../themes/christmas-museum/v4/fonts.module.css';
import { copy, FPS } from './stage';

/** Where the ticket is on the 360 x 640 screen, and the part of it where «No» flies about. */
const CSS = `
  #over { position: absolute; inset: 0; direction: rtl; color: #fbefd4; text-align: center; overflow: hidden; }
  #over *, #over *::before, #over *::after { box-sizing: border-box; }
  #over h1, #over p:not([role='status']) { margin: 0; }
  .promo-lobby { position: absolute; left: 34px; right: 34px; top: 60px; height: 290px; }
  .promo-column { position: absolute; inset-inline: 0; top: 338px; }
  .promo-column > div > div:first-child { width: 262px !important; }
  .promo-column > div > div:last-child { display: none !important; }
  .promo-column [role='status'] { text-shadow: 0 1px 6px #2b0508; }
`;

export async function ticket(museum: Museum, answer: (what: 'no' | 'yes') => void) {
  const over = document.getElementById('over')!;
  document.head.appendChild(document.createElement('style')).textContent = CSS;
  const lobby = createRef<HTMLDivElement>();
  flushSync(() =>
    createRoot(over).render(
      <div className={fonts.root} dir="rtl" lang="ar">
        <div ref={lobby} className="promo-lobby" />
        <div className="promo-column">
          <Entrance museum={museum} copy={copy} number={String} calm={false} lobby={lobby} resume={null} onAnswer={(a) => answer(a === 'yes' ? 'yes' : 'no')} onTap={() => {}} onEnter={() => {}} />
        </div>
      </div>,
    ),
  );
  await Promise.all(['400 20px "MFT Arabic"', '700 20px "MFT Arabic"', '700 20px "MFT Serif"', '500 20px "MFT Sans"'].map((f) => document.fonts.load(f, 'أحمد Bahja')));
  await document.fonts.ready;
  const since = new Map<Animation, number>();
  return {
    tap: (what: 'no' | 'yes') => {
      const all = [...over.querySelectorAll('button')];
      flushSync(() => (what === 'yes' ? all.find((b) => b.textContent!.includes(copy.yes)) : all.find((b) => b.hasAttribute('aria-live')))!.click());
    },
    /** Every movement at picture `i`. */
    async show(i: number) {
      for (const a of document.getAnimations()) {
        if (!since.has(a)) {
          since.set(a, i);
          a.pause();
        }
        const t = ((i - since.get(a)!) * 1000) / FPS;
        if (t >= Number(a.effect!.getComputedTiming().endTime)) a.finish();
        else a.currentTime = t;
      }
      for (let k = 0; k < 4; k++) await new Promise((r) => setTimeout(r, 0));
    },
  };
}
