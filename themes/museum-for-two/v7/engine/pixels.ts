/**
 * Pictures made in the visitor's browser: the photo as an oil painting, the passport and its stamps, the
 * sticker of the gift with the guest's name (the owner's artwork, `assets/keepsakes`). The photo never leaves the device for this.
 */
import { first, type GiftKey } from './data';

export const FONT = "'MFT Sans', 'MFT Arabic', sans-serif";
export const SERIF = "'MFT Serif', 'MFT Arabic', serif";
export const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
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
/** A star of five points, its first one up. */
export function star(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, points = 5, inner = 0.45) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const [a, q] = [(i * Math.PI) / points, i % 2 ? r * inner : r];
    g.lineTo(x + q * Math.sin(a), y - q * Math.cos(a));
  }
  g.fillStyle = color;
  g.fill();
}
/** Airmail's slanted stripes round a sheet's edge, `wide` deep; what is inside them stays. */
export function stripes(g: CanvasRenderingContext2D, w: number, h: number, wide: number) {
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.rect(wide, wide, w - 2 * wide, h - 2 * wide);
  g.clip('evenodd');
  g.fillStyle = '#ffefd1';
  g.fillRect(0, 0, w, h);
  const step = wide * 2.3;
  for (let x = -h - step * 2, i = 0; x < w + step; x += step, i++) {
    g.fillStyle = i % 2 ? '#ad4940' : '#146161';
    g.beginPath();
    g.moveTo(x, h);
    g.lineTo(x + step * 0.56, h);
    g.lineTo(x + step * 0.56 + h * 0.84, 0);
    g.lineTo(x + h * 0.84, 0);
    g.fill();
  }
  g.restore();
}
/** The owner's airmail letter (Friends, `letter.svg`): its stripes, its folded corner, and on the first sheet its postmark. */
function airmail(g: CanvasRenderingContext2D, w: number, h: number, first: boolean) {
  const fold = 110;
  g.fillStyle = '#fff2d6';
  g.fillRect(0, 0, w, h);
  stripes(g, w, h, 30);
  g.strokeStyle = '#b6864f';
  g.lineWidth = 2;
  g.strokeRect(44, 44, w - 88, h - 88);
  // The corner turned up: nothing is left where it was.
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.moveTo(w - fold, h);
  g.lineTo(w, h);
  g.lineTo(w, h - fold);
  g.fill();
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#e6b36a';
  g.beginPath();
  g.moveTo(w - fold, h);
  g.lineTo(w - fold, h - fold);
  g.lineTo(w, h - fold);
  g.fill();
  if (!first) return;
  g.save();
  g.translate(w - 158, 146);
  g.rotate(0.24);
  g.strokeStyle = '#17605c';
  g.lineWidth = 3;
  for (const r of [72, 61]) {
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.stroke();
  }
  star(g, 0, 0, 47, '#17605c', 4, 0.33);
  g.restore();
  g.save();
  g.direction = 'ltr';
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#80253b';
  g.font = `30px ${SERIF}`;
  [...'PAR AVION'].reduce((x, l) => (g.fillText(l, x, 138), x + g.measureText(l).width + 7), 88);
  for (const [y, to] of [[168, 420], [178, 340]] as const) {
    g.beginPath();
    g.moveTo(88, y);
    g.lineTo(to, y);
    g.stroke();
  }
  g.restore();
}
/**
 * The love letter's own paper (0.676 by 0.708 metres), read as it is: on one sheet while it can be large enough, else on as
 * many as it takes, the letters as large on each.
 */
export function pages(text: string, paper: 'love' | 'classic' | 'airmail' = 'love') {
  const SCALE = 1.5;
  const [, m] = canvas(1, 1);
  const lines = text.replace(/\r/g, '').trim().split('\n');
  const rtl = ARABIC.test(text);
  let rows: string[] = [];
  let size = 62;
  const font = (row: string) => `${ARABIC.test(row) ? '' : 'italic '}${size}px ${SERIF}`;
  /** Where the words begin on a sheet, and how much room they have: the heart is on the first one. */
  const space = (n: number, several: boolean) => (n ? ([88, 850] as const) : ([205, several ? 730 : 760] as const));
  const step = () => size * 1.42;
  const fits = (n: number, several: boolean) => Math.floor(space(n, several)[1] / step());
  for (; ; size = Math.max(46, size * 0.94)) {
    rows = [];
    for (const line of lines) {
      m.font = font(line);
      let row = '';
      for (const word of line.trim().split(/\s+/)) {
        const more = row ? `${row} ${word}` : word;
        if (row && m.measureText(more).width > 844) {
          rows.push(row);
          row = word;
        } else row = more;
      }
      rows.push(row);
    }
    if (rows.length <= fits(0, false) || size <= 46) break;
  }
  const sheets: string[][] = [];
  const several = rows.length > fits(0, false);
  for (let i = 0; i < rows.length || !sheets.length; ) {
    // No empty line at the head of a sheet.
    while (i && i < rows.length && !rows[i]) i++;
    if (i && i >= rows.length) break;
    const n = fits(sheets.length, several);
    sheets.push(rows.slice(i, i + n));
    i += n;
  }
  const draw = (n: number) => {
    const [c, g] = canvas(1000 * SCALE, 1047 * SCALE);
    g.scale(SCALE, SCALE);
    const ground = g.createLinearGradient(0, 0, 0, 1047);
    ground.addColorStop(0, '#f0dcc0');
    ground.addColorStop(1, '#e3cbab');
    g.fillStyle = ground;
    g.fillRect(0, 0, 1000, 1047);
    g.strokeStyle = '#b98645';
    g.lineWidth = 2.5;
    if (paper === 'airmail') airmail(g, 1000, 1047, !n);
    else for (const pad of [14, 28]) g.strokeRect(pad, pad, 1000 - 2 * pad, 1047 - 2 * pad);
    if (!n && paper === 'classic') star(g, 500, 128, 46, '#b8862f');
    if (!n && paper === 'love') {
      // The owner's heart.
      g.beginPath();
      for (let i = 0; i <= 64; i++) {
        const t = (i / 64) * 2 * Math.PI;
        g.lineTo(500 + 42 * Math.sin(t) ** 3, 128 - (42 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16);
      }
      g.fillStyle = '#c8363a';
      g.fill();
    }
    const [top, room] = space(n, several);
    const mine = sheets[n]!;
    // One sheet: in the middle. Several: each from its top, as a letter is written.
    const first = top + (several ? 0 : Math.max(0, room - mine.length * step()) / 2) + step() / 2;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#401321';
    mine.forEach((row, i) => {
      g.direction = ARABIC.test(row) ? 'rtl' : 'ltr';
      g.font = font(row);
      g.fillText(row, 500, first + i * step(), 880);
    });
    // Which sheet this is: a dot for each.
    if (several)
      sheets.forEach((_, i) => {
        g.beginPath();
        g.arc(500 + (i - (sheets.length - 1) / 2) * 24 * (rtl ? -1 : 1), 984, i === n ? 7 : 4, 0, 7);
        g.fillStyle = i === n ? '#c8363a' : '#b98645';
        g.fill();
      });
    return c;
  };
  return { count: sheets.length, rtl, draw };
}
/** What the dinosaur's plaque says, on nothing: 600 dots a metre, 2.1 by 0.76 metres (the owner's own lay-out). */
export function plaque(names: string, origin: string, joke: string, dir: 'rtl' | 'ltr', dinosaur = true) {
  const [c, g] = canvas(1260, 456);
  // Heights from the plaque's middle, in metres up.
  const y = (up: number) => 228 - up * 600;
  g.direction = 'ltr';
  // Something else may stand there (`Museum.beast`).
  if (dinosaur) writeFitted(g, '04   /   TYRANNOSAURUS REX', 630, y(0.228), 520, 34, FONT, '#ecc383');
  g.direction = dir;
  writeFitted(g, names, 630, y(0.119), 1170, 98, SERIF, '#ffdfac');
  if (origin) writeFitted(g, origin, 630, y(-0.012), 330, 36, FONT, '#ecc383');
  writeBlock(g, joke, 630, y(-0.19), 1180, 168, 54, FONT, '#ffe6c4');
  return c;
}
/** The owner's own artwork: the fourteen stamps on one sheet (four in a row), the six gifts on another. Loaded before the visit. */
const SHEETS = { coins: new URL('../assets/keepsakes/coins.webp', import.meta.url).href, gifts: new URL('../assets/keepsakes/gifts.webp', import.meta.url).href };
const art: Partial<Record<keyof typeof SHEETS, HTMLImageElement>> = {};
/** Two friends' own stamps (owner's artwork, 2027-01-02) in place of five of the fourteen, by room (0: the entrance). */
const FRIENDS = {
  ticket: new URL('../assets/keepsakes/friends/stamp-ticket.webp', import.meta.url).href,
  duck: new URL('../assets/keepsakes/friends/stamp-duck.webp', import.meta.url).href,
  letter: new URL('../assets/keepsakes/friends/stamp-letter.webp', import.meta.url).href,
  dance: new URL('../assets/keepsakes/friends/stamp-dance.webp', import.meta.url).href,
  finale: new URL('../assets/keepsakes/friends/stamp-finale.webp', import.meta.url).href,
};
/** Their four gifts, a picture each (512 x 512; the teddy is the couple's bear). */
const FRIENDS_ART: Partial<Record<GiftKey, string>> = {
  duck: new URL('../assets/keepsakes/friends/gift-duck.webp', import.meta.url).href,
  cup: new URL('../assets/keepsakes/friends/gift-cup.webp', import.meta.url).href,
  bracelets: new URL('../assets/keepsakes/friends/gift-bracelets.webp', import.meta.url).href,
  pizza: new URL('../assets/keepsakes/friends/gift-pizza.webp', import.meta.url).href,
};
const gifts = new Map<GiftKey, HTMLImageElement>();
let artwork: Promise<void> | null = null;
const own = new Map<number, HTMLImageElement>();
let friendly: [number, string][] = [];
/** Whose stamps they are: the couple's (null), or two friends' (`duck`: the giant duck stands in room 4). */
export function stampsFor(friends: { duck: boolean } | null) {
  friendly = friends ? [[0, FRIENDS.ticket], ...(friends.duck ? [[3, FRIENDS.duck] as [number, string]] : []), [7, FRIENDS.letter], [11, FRIENDS.dance], [13, FRIENDS.finale]] : [];
  own.clear();
  artwork = null;
}
const ENGRAVED = "'MFT Engraved', 'MFT Arabic', serif";
/** Downloaded once; tried again if it didn't arrive. */
export function loadArt() {
  return (artwork ??= fetchArt().catch((e) => {
    artwork = null;
    throw e;
  }));
}
async function fetchArt() {
  await Promise.all([
    ...(['coins', 'gifts'] as const).map(async (k) => {
      art[k] ??= (await loadPicture(SHEETS[k])) ?? undefined;
      if (!art[k]) throw new Error(`artwork ${k}`);
    }),
    ...friendly.map(async ([room, url]) => {
      const picture = await loadPicture(url);
      if (!picture) throw new Error('artwork of the friends');
      own.set(room, picture);
    }),
    ...(friendly.length ? (Object.entries(FRIENDS_ART) as [GiftKey, string][]) : []).map(async ([key, url]) => {
      const picture = gifts.get(key) ?? (await loadPicture(url));
      if (!picture) throw new Error('artwork of the gifts');
      gifts.set(key, picture);
    }),
    document.fonts.load(`40px ${ENGRAVED}`, 'Aa').catch(() => {}),
    document.fonts.load(`40px ${ENGRAVED}`, 'نا').catch(() => {}),
  ]);
}
/** The stamp of stop `i` (from 0): a gold coin. */
export function stamp(i: number) {
  const [c, g] = canvas(320, 320);
  const mine = own.get(i);
  if (mine) {
    g.drawImage(mine, 0, 0, 320, 320);
    return c;
  }
  if (!art.coins) return c;
  const [x, y] = [[158, 470, 784, 1095][i % 4]!, [162, 469, 778, 1091][Math.floor(i / 4)]!];
  g.beginPath();
  g.arc(160, 160, 150, 0, Math.PI * 2);
  g.clip();
  g.drawImage(art.coins, x - 150, y - 150, 300, 300, 10, 10, 300, 300);
  return c;
}
/** A pixel picture `s` times as big, its pixels still sharp. */
export function expand(c: HTMLCanvasElement, s = 4) {
  const [k, g] = canvas(c.width * s, c.height * s);
  g.imageSmoothingEnabled = false;
  g.drawImage(c, 0, 0, k.width, k.height);
  return k;
}
/** Where each gift is on its sheet. */
const GIFT_AT: Partial<Record<GiftKey, readonly [number, number, number, number]>> = { bear: [36, 28, 438, 462], flowers: [532, 15, 464, 484], globe: [1054, 19, 450, 468], charm: [51, 521, 418, 481], car: [480, 601, 545, 329], fob: [1087, 519, 423, 499], teddy: [36, 28, 438, 462] };
/** The gift as a sticker, the guest's name on its ribbon. */
export function namedGift(key: GiftKey, guest: string, names?: { you: string; guest: string }) {
  const [c, g] = canvas(640, 624);
  const [x, y, w, h] = GIFT_AT[key] ?? [0, 0, 512, 512];
  const k = Math.min(535 / w, 498 / h);
  const picture = gifts.get(key);
  if (picture) {
    // What is written on the gift itself, where its plates are.
    const [c1, g1] = canvas(512, 512);
    g1.drawImage(picture, 0, 0, 512, 512);
    if (key === 'cup' && names?.guest) writeFitted(g1, names.guest, 227, 296, 172, 58, ENGRAVED, '#5b2630');
    if (key === 'bracelets' && names)
      [names.you, names.guest].forEach((n, i) => writeFitted(g1, first(n), [240, 262][i]!, [207, 421][i]!, 90, 52, ENGRAVED, '#5b2f12'));
    if (key === 'pizza' && names) {
      g1.setTransform(0.973, 0.23, -0.57, 0.82, 259, 224);
      writeFitted(g1, [names.you, names.guest].filter(Boolean).join(' & '), 0, 0, 158, 44, ENGRAVED, '#8a2230');
    }
    g.drawImage(c1, 320 - 249, 5, 498, 498);
  } else if (art.gifts && GIFT_AT[key]) g.drawImage(art.gifts, x, y, w, h, 320 - (w * k) / 2, 503 - h * k, w * k, h * k);
  const block = (x: number, y: number, w: number, h: number, ink: string) => {
    g.fillStyle = ink;
    g.fillRect(x, y, w, h);
  };
  // The ribbon's two tails, then its band, in steps like the picture's own dots.
  for (const s of [-1, 1]) {
    g.save();
    g.translate(320, 524);
    g.scale(s, 1);
    for (const [p, ink] of [[0, '#fff1d8'], [7, '#39172d'], [13, '#911f35']] as const)
      for (let j = 0; j < 16; j++) if (5 * j >= p && 5 * j <= 78 - p) block(164, j * 5 - 10, 300 - Math.round((8 - Math.abs(j - 7.5)) * 3) - 164 - p, 5, ink);
    g.restore();
  }
  for (const [pad, ink] of [[0, '#fff0d5'], [7, '#351529'], [13, '#ffcd66'], [18, '#922637'], [23, '#bb3440']] as const) {
    const [x, y, w, h] = [96 + pad, 466 + pad, 448 - pad * 2, 116 - pad * 2];
    block(x + 18, y, w - 36, h, ink);
    block(x + 8, y + 8, w - 16, h - 16, ink);
    block(x, y + 18, w, h - 36, ink);
  }
  for (const x of [144, 496]) {
    block(x - 4, 509, 8, 30, '#ffe489');
    block(x - 12, 520, 24, 8, '#ffe489');
  }
  writeFitted(g, guest, 320, 526, 300, 54, ENGRAVED, '#fff1c9');
  return c;
}
/** The two of them in pixels, with a sticker's white edge. */
export function outlined(c: HTMLCanvasElement) {
  const [b, g] = canvas(c.width + 10, c.height + 10);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j <= 5) g.drawImage(c, 5 + i, 5 + j);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#ffefd4';
  g.fillRect(0, 0, b.width, b.height);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(c, 5, 5);
  return b;
}
/** A small cutout with few colours and a hard edge: pixels, not a blur; no larger than what is on it. */
export function pixelled(c: HTMLCanvasElement) {
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const a = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < a.data.length; i += 4) {
    for (let j = 0; j < 3; j++) a.data[i + j] = Math.round(a.data[i + j]! / 32) * 32;
    a.data[i + 3] = a.data[i + 3]! > 118 ? 255 : 0;
  }
  g.putImageData(a, 0, 0);
  const on = [...Array(c.width * c.height).keys()].filter((i) => a.data[i * 4 + 3]);
  if (!on.length) return c;
  const [xs, ys] = [on.map((i) => i % c.width), on.map((i) => Math.floor(i / c.width))];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  const [k, h] = canvas(Math.max(...xs) - x + 1, Math.max(...ys) - y + 1);
  h.drawImage(c, -x, -y);
  return k;
}

/** Two friends' matching pictures: two squares of one evening sky, its moon and star parted where they meet. `i`: 0 the left one. */
export function avatar(face: HTMLCanvasElement, i: 0 | 1, name: string, dir: 'rtl' | 'ltr') {
  const N = 1080;
  const [c, g] = canvas(N, N);
  g.save();
  g.translate(-i * N, 0);
  const sky = g.createLinearGradient(0, 0, 0, N);
  sky.addColorStop(0, '#171b3c');
  sky.addColorStop(0.62, '#3c2f63');
  sky.addColorStop(1, '#b0566a');
  g.fillStyle = sky;
  g.fillRect(0, 0, 2 * N, N);
  const gold = '#f4cf86';
  // The rings round the place where the two meet, and the small stars (the same every time).
  g.strokeStyle = gold;
  for (const [r, w, a] of [[250, 10, 1], [300, 3, 0.8], [520, 3, 0.45], [780, 3, 0.3]] as const) {
    g.globalAlpha = a;
    g.lineWidth = w;
    g.beginPath();
    g.arc(N, 470, r, 0, Math.PI * 2);
    g.stroke();
  }
  const star = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let j = 0; j < 8; j++) g.lineTo(x + Math.cos((j * Math.PI) / 4) * (j % 2 ? r * 0.3 : r), y + Math.sin((j * Math.PI) / 4) * (j % 2 ? r * 0.3 : r));
    g.fill();
  };
  g.fillStyle = gold;
  g.globalAlpha = 1;
  star(N, 470, 185);
  for (let k = 0; k < 46; k++) {
    g.globalAlpha = 0.35 + ((k * 37) % 60) / 100;
    star((k * 977) % (2 * N), (k * 613) % 800, 5 + ((k * 29) % 13));
  }
  g.globalAlpha = 1;
  g.restore();
  g.imageSmoothingQuality = 'high';
  g.drawImage(face, 20, N - 1040, 1040, 1040);
  const under = g.createLinearGradient(0, N - 250, 0, N);
  under.addColorStop(0, '#171b3c00');
  under.addColorStop(1, '#171b3ce6');
  g.fillStyle = under;
  g.fillRect(0, N - 250, N, 250);
  g.direction = dir;
  writeFitted(g, name, N / 2, N - 80, 860, 92, ENGRAVED, '#fff0c9');
  return c;
}

export type Cover = 'jade' | 'night';
export type PassportText = { front: string; back: string; names: string; occasion: string; date: string; done: string; number: (n: number) => string; dir: 'rtl' | 'ltr' };
const COVERS: Record<Cover, { base: string; dark: string; glow: string }> = { jade: { base: '#063834', dark: '#042425', glow: '#11564a' }, night: { base: '#171b3c', dark: '#110f27', glow: '#383061' } };
/**
 * The passport as the owner drew it: its front with the photograph, its page of stamps, or both side by side. `glance`: in
 * the photograph they look at each other (the picture is cut a little to the side then, `side` 1 where the gift is).
 */
export function passport(t: PassportText, page: 'front' | 'back' | 'both', count: number, photo: HTMLCanvasElement | null, { glance = false, side = 1, cover = 'jade' }: { glance?: boolean; side?: -1 | 1; cover?: Cover } = {}) {
  const [W, H] = [840, 1092];
  const [c, g] = canvas(page === 'both' ? W * 2 + 14 : W, H);
  const { base, dark, glow } = COVERS[cover];
  const pale = '#fff0c9';
  const foil = g.createLinearGradient(0, 0, 620, H);
  ['#ffd479', '#ffefad', '#b77b39', '#f8d387', '#fff2bf', '#cc9043', '#fadd98'].forEach((v, i) => foil.addColorStop(i / 6, v));
  type Ink = string | CanvasGradient;
  const line = (at: number[], w = 2, ink: Ink = foil) => {
    g.strokeStyle = ink;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < at.length; i += 2) g.lineTo(at[i]!, at[i + 1]!);
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, ink: Ink) => {
    g.fillStyle = ink;
    g.fillRect(x, y, w, h);
  };
  const disk = (x: number, y: number, r: number, ink: Ink) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = ink;
    g.fill();
  };
  const star = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let j = 0; j < 8; j++) g.lineTo(x + Math.cos((j * Math.PI) / 4) * (j % 2 ? r * 0.29 : r), y + Math.sin((j * Math.PI) / 4) * (j % 2 ? r * 0.29 : r));
    g.fillStyle = foil;
    g.fill();
  };
  /** On its line, smaller until it fits. */
  const label = (text: string, y: number, size: number, most: number, ink: Ink = pale, font = ENGRAVED) => {
    // Arabic letters are drawn larger than Latin ones of the same size.
    let s = ARABIC.test(text) ? size * 0.82 : size;
    for (; s > 8; s -= 1) {
      g.font = `${s}px ${font}`;
      if (g.measureText(text).width <= most) break;
    }
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillText(text, 420, y);
  };
  const rule = (y: number, w: number) => {
    for (const s of [-1, 1]) {
      line([420 + s * 21, y, 420 + s * w, y]);
      disk(420 + s * w, y, 3, foil);
    }
    star(420, y, 13);
  };
  const ground = () => {
    const bg = g.createRadialGradient(420, 410, 0, 420, 530, 680);
    bg.addColorStop(0, glow);
    bg.addColorStop(0.8, base);
    bg.addColorStop(1, dark);
    box(0, 0, W, H, bg);
    g.save();
    g.globalAlpha = 0.13;
    for (let j = -1; j < 21; j++)
      for (let i = -1; i < 10; i++) {
        const [x, y] = [i * 98 + (j & 1) * 49, j * 58];
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.ellipse(x, y, 48 - 8 * k, 56 - 9 * k, 0, Math.PI, 2 * Math.PI);
          g.strokeStyle = '#e5ae59';
          g.lineWidth = 1.6;
          g.stroke();
        }
        line([x, y, x, y - 47], 1.6);
        star(x, y - 15, 6);
      }
    g.restore();
    for (const p of [14, 24, 43, 49]) {
      g.strokeStyle = foil;
      g.lineWidth = p === 24 ? 5 : 1.7;
      g.strokeRect(p, p, W - 2 * p, H - 2 * p);
    }
    for (const s of [-1, 1])
      for (const u of [-1, 1]) {
        g.save();
        g.translate(s === 1 ? 0 : W, u === 1 ? 0 : H);
        g.scale(s, u);
        box(29, 29, 22, 144, base);
        box(29, 29, 144, 22, base);
        line([25, 190, 42, 173, 42, 130, 68, 104, 68, 68, 104, 68, 130, 42, 173, 42, 190, 25], 3);
        for (let j = 0; j < 9; j++) line([40, 40, 40 + 87 * Math.cos((j * Math.PI) / 16), 40 + 87 * Math.sin((j * Math.PI) / 16)]);
        disk(40, 40, 13, base);
        star(40, 40, 14);
        star(96, 96, 18);
        g.restore();
      }
    for (const s of [-1, 1]) for (let j = 209; j < 900; j += 34) star(420 + s * 386, j, 5);
  };
  const draw = (front: boolean) => {
    g.save();
    g.direction = t.dir;
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    ground();
    g.save();
    g.direction = 'ltr';
    label('B  A  H  J  A  A  A', 99, 24, 430, foil, FONT);
    g.restore();
    label(front ? t.front : t.back, 177, 80, 560, foil);
    rule(219, 215);
    if (front) {
      const [w, h, x, y] = [604, 456, 118, 257];
      for (const [p, ink] of [[16, foil], [12, dark], [5, foil], [3, base]] as const) box(x - p, y - p, w + 2 * p, h + 2 * p, ink);
      if (photo) {
        // Small first, then as large as its frame: the picture is made of dots, like the stamps.
        const [pic, small] = canvas(318, 240);
        const sw = Math.min(photo.width * 0.685, (photo.height * 318) / 240);
        const sh = (sw * 240) / 318;
        const middle = 0.5 + side * (glance ? 0.05 : 0.01);
        small.imageSmoothingQuality = 'high';
        small.drawImage(photo, Math.min(photo.width - sw, Math.max(0, photo.width * middle - sw / 2)), Math.max(0, Math.min(photo.height - sh, photo.height * 0.545 - sh / 2)), sw, sh, 0, 0, 318, 240);
        g.imageSmoothingEnabled = false;
        g.drawImage(pic, x, y, w, h);
        g.imageSmoothingEnabled = true;
      } else g.drawImage(stamp(13), 420 - 150, 335);
      for (const X of [x, x + w])
        for (const Y of [y, y + h]) {
          disk(X, Y, 15, dark);
          star(X, Y, 19);
        }
      label(t.names, 824, 78, 640);
      label(t.occasion, 883, 40, 648, foil);
      rule(926, 151);
      label(t.date, 992, 42, 648);
    } else {
      let i = 0;
      [3, 4, 4, 3].forEach((n, j) => {
        for (let k = 0; k < n; k++, i++) {
          const [x, y] = [420 + (k - (n - 1) / 2) * 172, 328 + 174 * j];
          disk(x, y + 5, 81, '#0005');
          disk(x, y, 80, foil);
          disk(x, y, 78, dark);
          if (i < count) g.drawImage(stamp(i), x - 80, y - 80, 160, 160);
          else writeFitted(g, t.number(i + 1), x, y + 3, 90, 42, ENGRAVED, '#f1cf86');
        }
        if (n === 3) for (const s of [-1, 1]) star(420 + s * 303, 328 + 174 * j, 21);
      });
      rule(953, 197);
      label(t.done, 1013, 42, 572, foil);
    }
    g.restore();
  };
  draw(page !== 'back');
  if (page === 'both') {
    g.translate(W + 14, 0);
    draw(false);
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
