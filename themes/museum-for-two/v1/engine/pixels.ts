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
export const FONT = "'MFT Sans', 'MFT Arabic', sans-serif";
export const SERIF = "'MFT Serif', 'MFT Arabic', serif";
export const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;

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
/** One bold letter of any script, by its own outline in the middle of a box. */
export function writeLetter(g: CanvasRenderingContext2D, letter: string, x: number, y: number, w: number, h: number, color: string) {
  g.save();
  g.font = `200px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  const m = g.measureText(letter);
  const [left, right, up, down] = [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent];
  const k = Math.min(1.35, w / Math.max(1, left + right + 14), h / Math.max(1, up + down + 14));
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = g.strokeStyle = color;
  g.lineWidth = 9;
  g.lineJoin = 'round';
  for (const draw of ['strokeText', 'fillText'] as const) g[draw](letter, (left - right) / 2, (up - down) / 2);
  g.restore();
}
/** A text in as many lines as it needs, as large as fits the box, in its middle. */
export function writeBlock(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, size: number, font: string, color: string) {
  let rows: string[] = [];
  let s = size;
  for (; s > 8; s *= 0.96) {
    g.font = `${s}px ${font}`;
    rows = [];
    for (const line of text.trim().split(/\s*\n\s*/)) {
      let row = '';
      for (const word of line.split(/\s+/)) {
        const more = row ? `${row} ${word}` : word;
        if (row && g.measureText(more).width > w) {
          rows.push(row);
          row = word;
        } else row = more;
      }
      rows.push(row);
    }
    if (rows.length * s * 1.34 <= h && rows.every((r) => g.measureText(r).width <= w)) break;
  }
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  rows.forEach((r, i) => g.fillText(r, x, y + (i - (rows.length - 1) / 2) * s * 1.34));
}
/** The love letter's own page (0.676 by 0.708 metres): the lines as they were written, as many as can be read on it. */
export function page(text: string) {
  const [c, g] = canvas(1000, 1047);
  const ground = g.createLinearGradient(0, 0, 0, 1047);
  ground.addColorStop(0, '#f0dcc0');
  ground.addColorStop(1, '#e3cbab');
  g.fillStyle = ground;
  g.fillRect(0, 0, 1000, 1047);
  g.strokeStyle = '#b98645';
  g.lineWidth = 2.5;
  for (const pad of [14, 28]) g.strokeRect(pad, pad, 1000 - 2 * pad, 1047 - 2 * pad);
  // The owner's heart.
  g.beginPath();
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * 2 * Math.PI;
    g.lineTo(500 + 42 * Math.sin(t) ** 3, 128 - (42 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16);
  }
  g.fillStyle = '#c8363a';
  g.fill();
  const [top, room] = [205, 760];
  const lines = text.replace(/\r/g, '').split('\n');
  let rows: string[] = [];
  let size = 62;
  const font = (row: string) => `${ARABIC.test(row) ? '' : 'italic '}${size}px ${SERIF}`;
  for (; ; size *= 0.94) {
    rows = [];
    for (const line of lines) {
      g.font = font(line);
      let row = '';
      for (const word of line.trim().split(/\s+/)) {
        const more = row ? `${row} ${word}` : word;
        if (row && g.measureText(more).width > 830) {
          rows.push(row);
          row = word;
        } else row = more;
      }
      rows.push(row);
    }
    if (rows.length * size * 1.45 <= room || size < 34) break;
  }
  const step = size * 1.45;
  const fits = Math.floor(room / step);
  const first = top + Math.max(0, room - rows.length * step) / 2 + step / 2;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  rows.slice(0, fits).forEach((row, i) => {
    g.direction = ARABIC.test(row) ? 'rtl' : 'ltr';
    g.font = font(row);
    // A longer letter goes on in the reader: its last lines here fade.
    g.globalAlpha = rows.length > fits ? Math.min(1, (fits - i) / 4) : 1;
    g.fillStyle = '#401321';
    g.fillText(row, 500, first + i * step, 860);
  });
  g.globalAlpha = 1;
  return c;
}
/** What the dinosaur's plaque says, on nothing: 600 dots a metre, 2.1 by 0.76 metres (the owner's own lay-out). */
export function plaque(names: string, origin: string, joke: string, dir: 'rtl' | 'ltr') {
  const [c, g] = canvas(1260, 456);
  // Heights from the plaque's middle, in metres up.
  const y = (up: number) => 228 - up * 600;
  g.direction = 'ltr';
  writeFitted(g, '04   /   TYRANNOSAURUS REX', 630, y(0.228), 520, 34, FONT, '#ecc383');
  g.direction = dir;
  writeFitted(g, names, 630, y(0.119), 1170, 98, SERIF, '#ffdfac');
  if (origin) writeFitted(g, origin, 630, y(-0.012), 330, 36, FONT, '#ecc383');
  writeBlock(g, joke, 630, y(-0.19), 1180, 168, 54, FONT, '#ffe6c4');
  return c;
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

/** The painting's canvas, 4 to 3 like the frame: its size here. */
const PAINT_W = 1024;
const PAINT_H = 768;

/**
 * The photo as an oil painting, framed the way the customer placed it (as the SDK's `<Photo>` shows it). The owner's own
 * effect (the portrait bench's `oil.js`): three layers of strokes along the picture's edges, finer each time, then the
 * photo's fine lines and the canvas's weave.
 */
export function oil(img: CanvasImageSource & { width: number; height: number }, focus = { x: 50, y: 50, zoom: 1 }, strength = 0.78) {
  const [W, H] = [PAINT_W, PAINT_H];
  const [c, g] = canvas(W, H);
  const r = Math.max(W / img.width, H / img.height);
  const [w, h] = [img.width * r, img.height * r];
  const [ox, oy] = [(W * focus.x) / 100, (H * focus.y) / 100];
  const [dx, dy] = [((W - w) * focus.x) / 100, ((H - h) * focus.y) / 100];
  const z = Math.max(1, focus.zoom);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff1d6';
  g.fillRect(0, 0, W, H);
  g.drawImage(img, ox + (dx - ox) * z, oy + (dy - oy) * z, w * z, h * z);
  const a = g.getImageData(0, 0, W, H).data;
  let seed = 16221531;
  const dice = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
  const at = (x: number, y: number) => 4 * (clamp(Math.round(x), 0, W - 1) + clamp(Math.round(y), 0, H - 1) * W);
  const light = (x: number, y: number) => {
    const i = at(x, y);
    return a[i]! * 0.28 + a[i + 1]! * 0.59 + a[i + 2]! * 0.13;
  };
  const field = new Float32Array(W * H);
  for (const [layer, size] of [13, 6.4, 2.75].entries()) {
    const k = size * Math.max(0.54, W / 1280);
    const stride = k * 1.08;
    const marks: [number, number, number, number, number, number][] = [];
    for (let y = 0; y < H + k; y += stride) {
      for (let x = 0; x < W + k; x += stride) {
        const X = x + stride * (dice() - 0.5);
        const Y = y + stride * (dice() - 0.5);
        const [p, q] = [light(X + k, Y + k) - light(X - k, Y - k), light(X + k, Y - k) - light(X - k, Y + k)];
        const gx = light(X + k, Y) - light(X - k, Y) + 0.5 * p + 0.5 * q;
        const gy = light(X, Y + k) - light(X, Y - k) + 0.5 * p - 0.5 * q;
        const edge = Math.hypot(gx, gy);
        const angle = edge < 12 ? -0.4 + Math.cos(Y * 0.034 + X * 0.009) * 0.68 + (dice() - 0.5) * 0.74 : Math.atan2(gy, gx) + 1.571 + (dice() - 0.5) * 0.48;
        const half = k * (1.14 + dice() * 0.88);
        const radius = k * (0.54 + dice() * 0.43) * Math.max(0.51, 1 - edge * 0.00138);
        if (layer === 2) field[at(X, Y) / 4] = Math.min(edge / 240, 1);
        marks.push([X, Y, angle, half, radius, at(X, Y)]);
      }
    }
    for (let n = marks.length - 1; n >= 1; n--) {
      const j = Math.floor(dice() * (n + 1));
      [marks[n], marks[j]] = [marks[j]!, marks[n]!];
    }
    for (const [X, Y, angle, half, radius, i] of marks) {
      const v = (dice() - 0.5) * [19, 15, 11][layer]!;
      const [sn, cs] = [Math.sin(angle), Math.cos(angle)];
      g.setTransform(cs, sn, -sn, cs, X, Y);
      g.fillStyle = `rgb(${clamp(a[i]! + v + 2, 0, 255)},${clamp(a[i + 1]! + v, 0, 255)},${clamp(a[i + 2]! + v - 1, 0, 255)})`;
      g.globalAlpha = [0.86, 0.87, 0.75][layer]!;
      g.beginPath();
      g.moveTo(-half, -radius * 0.34);
      g.quadraticCurveTo(-half * 0.4, -1.31 * radius, half * 0.9, -radius * 0.6);
      g.lineTo(half, radius * 0.39);
      g.quadraticCurveTo(half * 0.25, radius * 1.25, -half * 0.95, radius * 0.65);
      g.closePath();
      g.fill();
      if (layer === 2 && dice() >= 0.22) continue;
      g.globalAlpha = 0.078;
      g.fillStyle = dice() < 0.54 ? '#ffeda0' : '#321332';
      g.fillRect(-half * 0.84, -radius * 0.4, half * 1.75, Math.max(0.62, radius * 0.103));
      g.fillRect(-half * 0.65, radius * 0.26, half * 1.47, Math.max(0.6, radius * 0.07));
    }
  }
  g.resetTransform();
  g.globalAlpha = 1;
  const after = g.getImageData(0, 0, W, H);
  const b = after.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const edge = Math.max(field[i / 4]!, Math.abs(light(x - 2, y) - light(x + 2, y)) / 160, Math.abs(light(x, y - 2) - light(x, y + 2)) / 160);
      const weight = strength * (0.945 - 0.47 * Math.min(1, edge));
      const weave = (Math.sin(x * 2.071) * 1.71 + Math.sin(y * 2.74) * 1.84 + (dice() - 0.5) * 6.8) * strength;
      for (let q = 0; q < 3; q++) b[i + q] = a[i + q]! * (1 - weight) + b[i + q]! * weight + weave;
    }
  }
  g.putImageData(after, 0, 0);
  return c;
}

/** Loads a picture so its pixels may be read (from this site: stored files are also served under `/media/`), or null. */
/** A photo of the customer's, framed as they chose, to fill the arch of a little stage (room 9). */
export function scenery(img: CanvasImageSource & { width: number; height: number }, focus = { x: 50, y: 50, zoom: 1 }) {
  const [W, H] = [960, Math.round(960 / PANE.wide)];
  const [c, g] = canvas(W, H);
  const r = Math.max(W / img.width, H / img.height);
  const [w, h] = [img.width * r, img.height * r];
  const [ox, oy] = [(W * focus.x) / 100, (H * focus.y) / 100];
  const [dx, dy] = [((W - w) * focus.x) / 100, ((H - h) * focus.y) / 100];
  const z = Math.max(1, focus.zoom);
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#103b4b';
  g.fillRect(0, 0, W, H);
  g.drawImage(img, ox + (dx - ox) * z, oy + (dy - oy) * z, w * z, h * z);
  return c;
}
/** The arch of a stage, in metres round its middle: half as wide as `r`, round above `rise`, down to `foot`. */
export const PANE = { r: 1.075, rise: 0.344, foot: -0.86, wide: 2.15 / (1.075 + 0.344 + 0.86) };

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
