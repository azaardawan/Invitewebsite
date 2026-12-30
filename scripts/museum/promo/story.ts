/** Everything a couple can save and post, drawn by the museum itself, laid out for an Instagram story (story.cjs). */
import { skyLines } from '../../../themes/christmas-museum/v1/engine/data';
import { expand, loadArt, namedGift, outlined, passport } from '../../../themes/christmas-museum/v1/engine/pixels';
import { skyPicture } from '../../../themes/christmas-museum/v1/engine/sky';
import { copy, open, type Any } from './stage';

/** Middle x, middle y, width (of 1080 x 1920), lean in degrees; the later ones lie on the earlier. */
type Place = readonly [number, number, number, number];
const GIFTS = ['bear', 'flowers', 'globe', 'charm', 'car', 'fob'] as const;

(window as Any).story = async () => {
  const set = await open({ width: 1080, height: 1920 });
  const { stage, museum } = set;
  await set.place(14);
  await stage.displayGift('bear', museum.guest);
  stage.carry();
  await set.run(stage.glide('performance', 0), 40);
  await set.run(stage.frame(false), 20);
  await loadArt();
  set.draw = true;
  const still = stage.snapshot() as HTMLCanvasElement;
  const small = stage.snapshot(true) as HTMLCanvasElement;
  const words = { front: copy.passportFront, back: copy.passportBack, names: `${museum.you} & ${museum.guest}`, occasion: copy.occasion, date: museum.date, done: copy.allMemories, number: String, dir: museum.dir };
  const pass = (cover: 'jade' | 'night') => passport(words, cover === 'jade' ? 'both' : 'front', 14, still, { side: museum.guestIs === 'woman' ? 1 : -1, cover });

  document.querySelector('canvas')!.remove();
  document.body.style.cssText = 'margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;font-family:"MFT Sans","MFT Arabic",sans-serif;color:#f6e3b4;background:radial-gradient(120% 70% at 50% 42%,#8a2338,#5a1024 58%,#380814)';
  const add = (html: string) => document.body.insertAdjacentHTML('beforeend', html);
  add('<div style="position:absolute;inset:34px;border:3px solid #d9b568;border-radius:26px"></div><div style="position:absolute;inset:46px;border:1px solid #d9b56899;border-radius:18px"></div>');
  const put = (c: HTMLCanvasElement, [x, y, w, lean]: Place, how = '') => {
    c.style.cssText = `position:absolute;width:${w}px;left:${x - w / 2}px;top:${y - (w * c.height) / c.width / 2}px;transform:rotate(${lean}deg);${how}`;
    document.body.append(c);
  };
  const say = (text: string, y: number, size: number, weight = 600, x = 540, w = 900) => add(`<div dir="rtl" style="position:absolute;left:${x - w / 2}px;width:${w}px;top:${y}px;text-align:center;font-size:${size}px;font-weight:${weight};line-height:1.35">${text}</div>`);
  const paper = 'border:9px solid #fff8e8;box-sizing:border-box;border-radius:5px;box-shadow:0 14px 30px #0007;';
  const card = 'filter:drop-shadow(0 14px 18px #0008);';
  const cut = 'filter:drop-shadow(0 7px 8px #0007);';

  say('تذكارات متحفكما', 196, 66, 700);
  say('احفظوها وانشروها في قصصكم', 288, 36, 400);
  put(still, [402, 545, 600, -3], paper);
  put(skyPicture(skyLines(museum) as Any, museum.dir, copy.museum), [846, 560, 316, 4], paper);
  say('الصورة الأخيرة', 752, 30, 500, 402, 560);
  say('سماؤكما', 772, 30, 500, 846, 300);
  put(pass('night'), [215, 1036, 270, -5], card);
  put(pass('jade'), [655, 1036, 684, 1.5], card);
  say('جواز المتحف بلونين، وفيه ١٤ ختماً', 1268, 32, 500);
  put(expand(outlined(small), 9), [215, 1468, 240, -5], cut);
  GIFTS.forEach((g, i) => put(namedGift(g, museum.guest), [430 + (i % 3) * 225, 1424 + Math.floor(i / 3) * 170, 160, [-4, 3, -2, 4, -3, 3][i]!], cut));
  say('ملصق لكما', 1600, 30, 500, 215, 280);
  say('وملصق هدية عليه الاسم، من ست هدايا', 1690, 32, 500, 655, 700);
  say('BAHJAAA.COM', 1782, 30, 500);
  await document.fonts.ready;
};
