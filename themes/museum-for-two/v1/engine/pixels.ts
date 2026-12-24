/**
 * Pictures made in the visitor's browser: the photo as an oil painting, the passport's pixel stamps, the souvenir with
 * the guest's name and the passport itself. The photo never leaves the device for this.
 */
import type { GiftKey } from './data';

// Each letter is one pixel (its colour in INK); a dot is empty.
export const STAMPS: readonly (readonly string[])[] = [
  ['.............','.............','..GGGGGGGGG..','.GWWGWWWGWWG.','.GWGWGGGWGWG.','..GWWWWWRWG..','..GWRRRWRWG..','.GWWWWWWRWWG.','.GWWGWWWGWWG.','..GGGGGGGGG..'],
  ['.GGGGGGGGGGG.','.GWWWWWWWWWG.','.GWTTTTTTTWG.','.GWTWWTTTTWG.','.GWTWWTATTWG.','.GWTTTAATTWG.','.GWTAAAAAAWG.','.GWAAGAAAAWG.','.GWAAAAAAAWG.','.GWWWWWWWWWG.','.GGGGGGGGGGG.'],
  ['....WWWW.....','...WWWWWG....','...WWWWWG....','...WWWWGG....','....WWWG.....','....WWG......','..GWWWWGG....','.GWWWWWWGG...','.GWWWWWWGG...','...GGGGG.....','..WWWWWWW....','..GGGGGGG....'],
  ['......G......','.....GW......','..G..GWG..G..','..GG.GWG.GW..','..GWWWWWGWG..','...GWWWWWG...','....GWWWG....','....GWWWG....','...GWWWWWG...','....GGGGG....'],
  ['.....GGG.....','..GGGWWWGGG..','.GWGTTGTTGWG.','.GWTTRRRTTWG.','.GWTTRRRTTWG.','.GWTTTRTTTWG.','..GWTTTTTWG..','..GGWTTTWGG..','...GGWWWGG...','.....GGG.....'],
  ['.......GG....','......GWG....','.....GWG.....','....GWG......','...GWWGGGGG..','..GWWWWWWG...','..GGGGWWG....','.....GWG.....','....GWG......','...GWG.......','...GG........'],
  ['.C......R....','..C....R.....','..CC..RR.....','...C..R...C..','....CW...C...','.....W..CC...','....WRWC.....','...R..W......','..RR...CC....','..R......C...','.R........C..'],
  ['.............','.GGGGGGGGGGG.','.GWWWWWWWWWG.','.GGWWWWWWWGG.','.GWGGWWWGGWG.','.GWWGRRRGWWG.','.GWWWRGRWWWG.','.GWWGRRRGWWG.','.GWGWWWWWGWG.','.GGGGGGGGGGG.'],
  ['........GGG..','.......GWWWG.','......GWG.GW.','......GW..GW.','......GWWWG..','.....GWGGG...','....GWG......','...GWG.......','..GWGWG......','.GWG.G.......','.GG..........'],
  ['.......W.....','......WWW....','..W..G.W.G...','.WWWG.....G..','..W.......W..','...G.....WWW.','....G....GW..','.....W..G....','....WWWG.....','.....W.......'],
  ['.....RRR.....','....RWWWR....','..RRRWWWRRR..','.RWWRRGRRWWR.','.RWWWGGGWWWR.','..RRRRGRRRR..','...RWWRWWR...','...RWWRWWR...','....RRARR....','..AA..A..AA..','....AAAAA....'],
  ['....WW..GG...','....GW..GW...','....GW..GW...','....WG..GW...','...WWG..GW...','..WWG...GWW..','.GWWG...GWWG.','.GWGG...GGWG.','.GGGG...GGGG.'],
  ['..GG.....GG..','.GRRG...GRRG.','.GRWRG.GWRRG.','..GRRGGGRRG..','.GGGGRRRGGGG.','.WWWGGGGGWWW.','..GWRWWWRWG..','..GWRWWWRWG..','..GGGGGGGGG..'],
  ['..RR.RR......','.RWWRWWR.....','.RWWWWWR.....','..RWWWR.GG.GG','...RWR.GWGGWG','....R..GWWWWG','........GWWG.','.........GG..']
];

const SOUVENIRS: Record<GiftKey, string[]> = {
  bear:['.BBB.....BBB.','BPPBBBBBBBPPB','BPBOOOOOOOBPB','.BOOOOOOOOOB.','.BOKOOWWOKOB.','.BOOWWKKWWOB.','..BOWWWWWWBB.','...RRRGRRR...','.BBBOOOOOBBB.','BOOBOWWWOBOOB','BOOBOWWWOBOOB','.BBOOWWWOOBB.','..BBBBOBBBB..','.BOOOBBBOOOB.','.BWWOB.BOWWB.','..BBB...BBB..'],
  flowers: ['.....PPP.....','..RRPPWRR.PP.','.RPPRRPRWPPWP','..RRWPRRRPPPR','..APPPRRAARAA','AAARRAPPPRRA.','.AAAAPPRAAAA.','..WAAGAAGAW..','...WWAAWWW...','...GWWWWWG...','....GWWWG....','...RRRGRRR...','....RWWWR....','....GGWGG....','....WWGWW....'],
  globe: ['....GGGGG....','..GGWWCCCGG..','.GWWCCCCCCCG.','.GWCCWCWCCCG.','GWCCCCACWCCCG','GWCCCAAACCCCG','GCCWAAAAACWCG','.GCCCAAACCCG.','.GWWWWAWWWWG.','..GGWWWWWGG..','...GGGGGGG...','..BOOOOOOOB..','.BGGGGGGGGGB.','.BBBBBBBBBBB.'],
  charm: ['.....GGG.....','....G...G....','....G...G....','.....GGG.....','..GGG.G.GGG..','.GRRRGGGRRRG.','GRWPRRRRRRRRG','GRPRRRRRRRRRG','.GRRRRRRRRRG.','..GRRRRRRRG..','...GRRRRRG...','....GRRRG....','.....GRG.....','......G......'],
  car: ['....RRRRRR.....','...RCCCRCCR....','..RCCCCRCCCR...','.RRRRRRRRRRRRR.','RWWRRRRGRRRRRRG','RRGGGRRRRRGGGRR','GKKKKGGGGGKKKKG','.KKGKK...KKGKK.','..KKK.....KKK..'],
  fob: ['.....GGG.....','....GWW.G....','....GW..G....','.....GGG.....','....BBBBB....','...BGGGGGB...','...BGOGOGB...','...BGOOOGB...','...BGGWGGB...','...BGWWwGB...','...BGGWGGB...','...BGOOOGB...','...BGGGGGB...','....BBBBB....'],
};

const INK: Record<string, string> = { K: '#172735', T: '#173d37', G: '#db9f50', W: '#fff1ce', R: '#d55254', P: '#fa9f8c', B: '#683023', O: '#c27a44', A: '#499460', C: '#74ced3', w: '#fff1ce' };
const FONT = "'MFT Sans', 'MFT Arabic', sans-serif";

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}
function draw(g: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number, s: number) {
  rows.forEach((row, j) =>
    [...row].forEach((k, i) => {
      const ink = INK[k];
      if (!ink) return;
      g.fillStyle = ink;
      g.fillRect(x + i * s, y + j * s, s, s);
    }),
  );
}
/** Writes a text centred, smaller until it fits `w`. */
export function writeFitted(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, size: number, font: string, color: string) {
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let s = size;
  for (; s > 6; s -= Math.max(1, size / 40)) {
    g.font = `${s}px ${font}`;
    if (g.measureText(text).width <= w) break;
  }
  g.fillText(text, x, y);
}
function frame(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  for (const [pad, c] of [[0, '#e7b366'], [2, '#0f3734'], [5, '#be8b49'], [6, '#103f3b']] as const) {
    g.fillStyle = c;
    g.fillRect(x + pad, y + pad, w - 2 * pad, h - 2 * pad);
  }
  g.fillStyle = INK.W!;
  for (const a of [x + 5, x + w - 9]) for (const b of [y + 5, y + h - 9]) g.fillRect(a, b, 4, 4);
}
/** The stamp of stop `i` (from 0). */
export function stamp(i: number) {
  const [c, g] = canvas(80, 80);
  frame(g, 0, 0, 80, 80);
  draw(g, STAMPS[i]!, 14, 15, 4);
  return c;
}
/** A pixel picture `s` times as big, its pixels still sharp. */
export function expand(c: HTMLCanvasElement, s = 4) {
  const [k, g] = canvas(c.width * s, c.height * s);
  g.imageSmoothingEnabled = false;
  g.drawImage(c, 0, 0, k.width, k.height);
  return k;
}
/** The souvenir as a pixel sticker with the guest's name. */
export function namedGift(key: GiftKey, guest: string) {
  const rows = SOUVENIRS[key];
  const S = 4;
  const [small, g] = canvas(216, 204);
  draw(g, rows, (216 - rows[0]!.length * 8) / 2, 152 - rows.length * 8, 8);
  frame(g, 12, 155, 192, 43);
  const c = expand(small, S);
  writeFitted(c.getContext('2d')!, guest, 108 * S, 177 * S, 165 * S, 22 * S, FONT, INK.W!);
  return c;
}
export type PassportText = { front: string; back: string; names: string; occasion: string; date: string; brand: string; number: (n: number) => string };
/** The stamped passport: its front, its back, or both side by side. */
export function passport(t: PassportText, side: 'front' | 'back' | 'both', count: number, couple: HTMLCanvasElement | null) {
  const w = 288;
  const h = 374;
  const S = 3;
  const [c, g] = canvas((side === 'both' ? w * 2 + 6 : w) * S, h * S);
  g.imageSmoothingEnabled = false;
  g.scale(S, S);
  const page = (kind: 'front' | 'back') => {
    frame(g, 0, 0, w, h);
    writeFitted(g, kind === 'front' ? t.front : t.back, 144, 33, 236, 16, FONT, INK.W!);
    if (kind === 'front') {
      if (couple) g.drawImage(couple, 72, 47, 144, 173);
      else draw(g, STAMPS[13]!, 92, 88, 8);
      writeFitted(g, t.names, 144, 249, 251, 23, FONT, INK.W!);
      writeFitted(g, t.occasion, 144, 284, 237, 15, FONT, INK.G!);
      if (t.date) writeFitted(g, t.date, 144, 312, 226, 16, FONT, INK.W!);
    } else {
      for (let i = 0; i < 14; i++) {
        const x = 21 + (i % 4) * 64 + (i >= 12 ? 64 : 0);
        const y = 59 + Math.floor(i / 4) * 67;
        if (i < count) g.drawImage(stamp(i), x, y, 54, 54);
        else writeFitted(g, t.number(i + 1), x + 28, y + 27, 52, 15, FONT, INK.G!);
      }
    }
    writeFitted(g, t.brand, 144, 347, 175, 12, FONT, INK.G!);
  };
  page(side === 'both' ? 'front' : side);
  if (side === 'both') {
    g.translate(w + 6, 0);
    page('back');
  }
  return c;
}

/** The painting's canvas: its size here and its shape (width ÷ height), which the photo is framed in. */
const PAINT_W = 540;
const PAINT_H = 510;

/** The photo as an oil painting, framed the way the customer placed it (as the SDK's `<Photo>` shows it). */
export function oil(img: CanvasImageSource & { width: number; height: number }, focus = { x: 50, y: 50, zoom: 1 }) {
  const [c, g] = canvas(PAINT_W, PAINT_H);
  const r = Math.max(PAINT_W / img.width, PAINT_H / img.height);
  const w = img.width * r;
  const h = img.height * r;
  const ox = (PAINT_W * focus.x) / 100;
  const oy = (PAINT_H * focus.y) / 100;
  const dx = ((PAINT_W - w) * focus.x) / 100;
  const dy = ((PAINT_H - h) * focus.y) / 100;
  const z = Math.max(1, focus.zoom);
  g.drawImage(img, ox + (dx - ox) * z, oy + (dy - oy) * z, w * z, h * z);
  // Each point takes the average colour of the commonest brightness around it, which reads as brush strokes.
  const out = g.createImageData(PAINT_W, PAINT_H);
  const s = g.getImageData(0, 0, PAINT_W, PAINT_H).data;
  const t = out.data;
  const bins = new Int32Array(64);
  const tint = [1.05, 1, 0.93];
  for (let y = 0; y < PAINT_H; y++) {
    for (let x = 0; x < PAINT_W; x++) {
      bins.fill(0);
      let most = 0;
      let m = 0;
      for (let v = Math.max(0, y - 2); v <= Math.min(PAINT_H - 1, y + 2); v++) {
        for (let u = Math.max(0, x - 3); u <= Math.min(PAINT_W - 1, x + 3); u++) {
          const i = (v * PAINT_W + u) * 4;
          const k = ((s[i]! + 2 * s[i + 1]! + s[i + 2]!) >> 6) * 4;
          bins[k + 1]! += s[i]!;
          bins[k + 2]! += s[i + 1]!;
          bins[k + 3]! += s[i + 2]!;
          const n = ++bins[k]!;
          if (n > most) {
            most = n;
            m = k;
          }
        }
      }
      const j = (y * PAINT_W + x) * 4;
      const grain = 2 * Math.sin(x * 3.1 + y * 0.33) + 2 * Math.cos(y * 2.53);
      for (let q = 0; q < 3; q++) t[j + q] = ((bins[m + q + 1]! / most) * 0.81 + s[j + q]! * 0.19) * tint[q]! + grain;
      t[j + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  return c;
}

/** Loads a picture so its pixels may be read (from this site: stored files are also served under `/media/`), or null. */
export function loadPicture(src: string): Promise<HTMLImageElement | null> {
  let url = src;
  if (/^https?:/.test(src)) {
    const u = new URL(src);
    if (u.origin !== window.location.origin) url = `/media${u.pathname}`;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
