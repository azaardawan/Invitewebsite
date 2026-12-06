import 'server-only';
import { chromium, type Browser, type Locator, type Page } from 'playwright-core';
import { PDFDocument } from 'pdf-lib';
import { env } from '@/server/env';
import { printToken, type ProductView, type RenderKind } from './tokens';
import { BOTTLE_SIZES, DEFAULT_BOTTLE_SIZE, type BottleSize } from '@/catalog/products';

/** `card`: which of the customer's printed cards (`a5` or a shape key); left out, their first. */
export type CardPick = { card?: string | null };
export type PdfRenderer = (kind: RenderKind, invitationId: string, opts?: CardPick) => Promise<Buffer>;

/** The print page's `card=` parameter (empty without one). */
const cardParam = (opts?: CardPick, sep = '&') => (opts?.card ? `${sep}card=${encodeURIComponent(opts.card)}` : '');

/**
 * Headless Chromium for every render, at most RENDER_SLOTS at once (owner, 2026-11-26: a receipt asks for several
 * pictures together, and as many browsers at once ran the server out of memory: «Target crashed», so cards and
 * keepsakes failed to load). The others wait their turn; a browser that crashes anyway is started again once.
 */
const RENDER_SLOTS = 2;
let busy = 0;
const waiting: (() => void)[] = [];
async function rendering<T>(work: (browser: Browser) => Promise<T>): Promise<T> {
  if (busy >= RENDER_SLOTS) await new Promise<void>((go) => waiting.push(go));
  busy += 1;
  try {
    for (let attempt = 1; ; attempt++) {
      const browser = await chromium.launch({
        executablePath: env().CHROMIUM_PATH || undefined,
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
      });
      try {
        return await work(browser);
      } catch (e) {
        const crashed = e instanceof Error && /Target crashed|Target page, context or browser has been closed|Browser closed/i.test(e.message);
        if (!crashed || attempt >= 2) throw e;
        console.error('[render] browser crashed, starting it again', e.message);
      } finally {
        await browser.close().catch(() => {});
      }
    }
  } finally {
    busy -= 1;
    waiting.shift()?.();
  }
}

function printOrigin() {
  return (env().PRINT_ORIGIN ?? `http://127.0.0.1:${process.env.PORT ?? 3000}`).replace(/\/$/, '');
}

/**
 * Opens this app's internal print page in headless Chromium and saves it as
 * a PDF at the page size the print page declares (`@page`). Arabic and
 * Kurdish shaping, RTL and the theme's embedded fonts come out right because
 * it is a real browser. Cards are printed one side at a time (portrait front, landscape or portrait back) and joined,
 * so each side's border is laid out for its own page shape.
 */
export const renderPdf: PdfRenderer = async (kind, invitationId, opts) => {
  return rendering(async (browser) => {
    const url = `/print/${printToken(kind, invitationId)}`;
    if (kind !== 'card' && kind !== 'cardBleed') return await pdfOf(browser, url, { fillLastPage: kind === 'keepsake' });
    const merged = await PDFDocument.create();
    for (const side of ['front', 'back']) {
      const part = await PDFDocument.load(await pdfOf(browser, `${url}?view=${side}${cardParam(opts)}`));
      for (const p of await merged.copyPages(part, part.getPageIndices())) merged.addPage(p);
    }
    return Buffer.from(await merged.save());
  });
};

/** Long texts are written smaller by the page itself once it runs (FitLongTexts): wait for it (a few seconds at most). */
async function textsFitted(page: Page) {
  await page.waitForFunction(() => !document.querySelector('[data-bahja-fit-pending]'), null, { timeout: 5_000 }).catch(() => {});
}

async function pdfOf(browser: Browser, path: string, opts: { fillLastPage?: boolean } = {}) {
  const page = await browser.newPage();
  const res = await page.goto(`${printOrigin()}${path}`, { waitUntil: 'networkidle', timeout: 60_000 });
  if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
  await page.evaluate(() => document.fonts.ready);
  await textsFitted(page);
  if (opts.fillLastPage) await page.evaluate(fillPagesWithLastBackground);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
  await page.close();
  return pdf;
}

/**
 * Keepsakes (owner, 2026-11-08): a last page the messages only partly fill must not end in white paper. The design's
 * paper is the background of its last section (the one that reaches the end of the document, page-wide); it is laid
 * once more behind everything, `fixed`, which Chromium prints on every page, so each page is the design's paper to its
 * foot. Pages that draw their own (the cover) cover it. Runs in the page; designs need no change (frozen versions too).
 */
export function fillPagesWithLastBackground() {
  const end = document.documentElement.scrollHeight;
  const minWidth = 0.9 * (210 * 96) / 25.4; // nearly an A4 page wide
  let best: Element | null = null;
  let bestTop = -1;
  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') continue;
    const painted = cs.backgroundImage !== 'none' || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor);
    if (!painted) continue;
    const r = el.getBoundingClientRect();
    if (r.width < minWidth || Math.abs(r.bottom + scrollY - end) > 4) continue;
    if (r.top + scrollY > bestTop) {
      best = el;
      bestTop = r.top + scrollY;
    }
  }
  if (!best) return;
  const cs = getComputedStyle(best);
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '-1',
    pointerEvents: 'none',
    backgroundColor: cs.backgroundColor,
    backgroundImage: cs.backgroundImage,
    backgroundSize: cs.backgroundSize,
    backgroundPosition: cs.backgroundPosition,
    backgroundRepeat: cs.backgroundRepeat,
    printColorAdjust: 'exact',
  });
  document.body.prepend(layer);
}

/**
 * One side of a shaped card as a transparent PNG at 300 dpi (just the shape, nothing around it), so a print
 * shop can place or resize it themselves.
 */
export type ShapePngRenderer = (side: 'front' | 'back', invitationId: string, opts?: CardPick) => Promise<Buffer>;
export const renderShapePng: ShapePngRenderer = async (side, invitationId, opts) => {
  return rendering(async (browser) => {
    // 300 dpi: 96 CSS px per inch × 3.125.
    const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 3.125, reducedMotion: 'reduce' });
    await page.emulateMedia({ media: 'print' });
    const res = await page.goto(`${printOrigin()}/print/${printToken('card', invitationId)}?view=${side}&png=1${cardParam(opts)}`, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
    await page.evaluate(() => document.fonts.ready);
    await textsFitted(page);
    return await page.locator('[data-card-side]').first().screenshot({ type: 'png', omitBackground: true });
  });
};

/** One card side as a JPEG: the window is sized to the side first, so a side of any shape is pictured whole. */
async function shootSide(page: Page, side: Locator, quality: number) {
  const box = await side.boundingBox();
  if (box) await page.setViewportSize({ width: Math.max(1, Math.ceil(box.x + box.width)), height: Math.max(1, Math.ceil(box.y + box.height)) });
  return side.screenshot({ type: 'jpeg', quality });
}

export type PreviewKind = 'card' | 'cardBack' | 'keepsake' | 'og';
export type PreviewRenderer = (kind: PreviewKind, invitationId: string, opts?: CardPick) => Promise<Buffer>;

const PX_PER_MM = 96 / 25.4;
/** Viewport in px: page sizes of what the customer gets (A5 card portrait, back landscape unless the design draws it upright, A4 cover), and 1200 × 630 for link previews. */
const PREVIEW_VIEWPORT: Record<PreviewKind, { width: number; height: number; scale: number }> = {
  card: { width: Math.round(148 * PX_PER_MM), height: Math.round(210 * PX_PER_MM), scale: 1.2 },
  cardBack: { width: Math.round(210 * PX_PER_MM), height: Math.round(148 * PX_PER_MM), scale: 1.2 },
  keepsake: { width: Math.round(210 * PX_PER_MM), height: Math.round(297 * PX_PER_MM), scale: 1 },
  og: { width: 1200, height: 630, scale: 1 },
};

/**
 * A picture rendered in the same browser as the PDFs: a document page (print page, captured as a JPEG
 * instead of a PDF) or, for `og`, the invitation's cover as a guest first sees it.
 */
export const renderPreview: PreviewRenderer = async (kind, invitationId, opts) => {
  return rendering(async (browser) => {
    const v = PREVIEW_VIEWPORT[kind];
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.scale, reducedMotion: 'reduce' });
    if (kind !== 'og') await page.emulateMedia({ media: 'print' });
    const url =
      kind === 'og'
        ? `/print/${printToken('og', invitationId)}`
        : kind === 'cardBack'
          ? `/print/${printToken('card', invitationId)}?view=back${cardParam(opts)}`
          : `/print/${printToken(kind, invitationId)}${kind === 'card' ? cardParam(opts, '?') : ''}`;
    const res = await page.goto(`${printOrigin()}${url}`, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
    await page.evaluate(() => document.fonts.ready);
    await textsFitted(page);
    // The cover's images and entrance settle.
    if (kind === 'og') await page.waitForTimeout(800);
    // A shaped card (leaf, heart…) or the A5 back (landscape or portrait): its page has its own size; picture it.
    const shaped = kind === 'og' ? null : page.locator('[data-card-side]').first();
    if (shaped && (await shaped.count())) return await shootSide(page, shaped, 82);
    return await page.screenshot({ type: 'jpeg', quality: 82 });
  });
};

/**
 * Newborn extras and their previews. Files: the story PNG (1080 × 1920), one sticker PNG (≈1200 px, transparent
 * outside its shape), one bottle label PNG (300 dpi) and the print-ready A4 sheets (PDF). Previews: smaller
 * JPEGs (the sticker a PNG). The print page draws the watermark itself until the invitation is paid.
 * `sticker-square.*`: the square set when the customer chose both shapes (`sticker.*` is then the round one).
 * Photo collages (`collage-*`): a JPG at print size (the poster A3 at about 220 dpi, the story 1080 × 1920, the photo
 * wall 1200 × 1800) and a smaller preview, each drawn in its artwork's own box. Couple posters (`poster-*`): A3 landscape
 * and portrait JPGs drawn by the design (print/Poster.tsx), and their previews.
 */
export type ProductItem =
  | 'story.png'
  | 'sticker.png'
  | 'sticker.pdf'
  | 'sticker-square.png'
  | 'sticker-square.pdf'
  | 'sticker-square.preview'
  | 'bottle.png'
  | 'bottle.pdf'
  | 'story.preview'
  | 'sticker.preview'
  | 'bottle.preview'
  | 'card.preview'
  | 'cardBack.preview'
  | 'collage-polaroids.jpg'
  | 'collage-polaroids.preview'
  | 'collage-story.jpg'
  | 'collage-story.preview'
  | 'collage-wall.jpg'
  | 'collage-wall.preview'
  | 'poster-landscape.jpg'
  | 'poster-landscape.preview'
  | 'poster-portrait.jpg'
  | 'poster-portrait.preview';
export type ProductRenderer = (item: ProductItem, invitationId: string, opts?: { bottleSize?: BottleSize } & CardPick) => Promise<Buffer>;

const mmPx = (mm: number) => Math.round(mm * PX_PER_MM);
const PRODUCT_SHOTS: Record<Exclude<ProductItem, 'sticker.pdf' | 'sticker-square.pdf' | 'bottle.pdf'>, { view: string; width: number; height: number; scale: number; type: 'png' | 'jpeg'; transparent?: boolean }> = {
  'story.png': { view: 'story', width: 1080, height: 1920, scale: 1, type: 'png' },
  'sticker.png': { view: 'sticker', width: mmPx(40), height: mmPx(40), scale: 8, type: 'png', transparent: true },
  'bottle.png': { view: 'bottle', width: mmPx(215), height: mmPx(55), scale: 3.125, type: 'png' },
  'story.preview': { view: 'story', width: 1080, height: 1920, scale: 0.5, type: 'jpeg' },
  'sticker.preview': { view: 'sticker', width: mmPx(40), height: mmPx(40), scale: 4, type: 'png', transparent: true },
  'sticker-square.png': { view: 'sticker', width: mmPx(40), height: mmPx(40), scale: 8, type: 'png', transparent: true },
  'sticker-square.preview': { view: 'sticker', width: mmPx(40), height: mmPx(40), scale: 4, type: 'png', transparent: true },
  'bottle.preview': { view: 'bottle', width: mmPx(215), height: mmPx(55), scale: 1.6, type: 'jpeg' },
  'card.preview': { view: 'card', width: mmPx(148), height: mmPx(210), scale: 1.2, type: 'jpeg' },
  // The A5 back is usually landscape; a portrait back (or a shaped card's) is pictured at its own size, below.
  'cardBack.preview': { view: 'cardBack', width: mmPx(210), height: mmPx(148), scale: 1.2, type: 'jpeg' },
  'collage-polaroids.jpg': { view: 'collagePolaroids', width: 842, height: 1190, scale: 3, type: 'jpeg' },
  'collage-polaroids.preview': { view: 'collagePolaroids', width: 842, height: 1190, scale: 0.6, type: 'jpeg' },
  'collage-story.jpg': { view: 'collageStory', width: 810, height: 1440, scale: 4 / 3, type: 'jpeg' },
  'collage-story.preview': { view: 'collageStory', width: 810, height: 1440, scale: 0.5, type: 'jpeg' },
  'collage-wall.jpg': { view: 'collageWall', width: 567, height: 850, scale: 1200 / 567, type: 'jpeg' },
  'collage-wall.preview': { view: 'collageWall', width: 567, height: 850, scale: 0.8, type: 'jpeg' },
  // The couple posters: A3 at about 220 dpi (3570 × 2526), and a smaller preview.
  'poster-landscape.jpg': { view: 'posterLandscape', width: 1190, height: 842, scale: 3, type: 'jpeg' },
  'poster-landscape.preview': { view: 'posterLandscape', width: 1190, height: 842, scale: 0.6, type: 'jpeg' },
  'poster-portrait.jpg': { view: 'posterPortrait', width: 842, height: 1190, scale: 3, type: 'jpeg' },
  'poster-portrait.preview': { view: 'posterPortrait', width: 842, height: 1190, scale: 0.6, type: 'jpeg' },
};

export const renderProduct: ProductRenderer = async (item, invitationId, opts = {}) => {
  return rendering(async (browser) => {
    // The square set (both shapes chosen): the same print pages, drawn square.
    const square = item.startsWith('sticker-square.') ? '?shape=square' : '';
    if (item === 'sticker.pdf' || item === 'sticker-square.pdf' || item === 'bottle.pdf') {
      return await pdfOf(browser, `/print/${printToken(item === 'bottle.pdf' ? 'bottleSheet' : 'stickerSheet', invitationId)}${square}`);
    }
    const base = PRODUCT_SHOTS[item];
    // Bottle labels come in several sizes: the picture is the size the customer chose.
    const dims = BOTTLE_SIZES[opts.bottleSize ?? DEFAULT_BOTTLE_SIZE];
    const shot = base.view === 'bottle' ? { ...base, width: mmPx(dims.width), height: mmPx(dims.height) } : base;
    const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: shot.scale, reducedMotion: 'reduce' });
    await page.emulateMedia({ media: 'print' });
    const card = shot.view === 'card' || shot.view === 'cardBack';
    const path = card
      ? `/print/${printToken('card', invitationId)}?view=${shot.view === 'cardBack' ? 'back' : 'front'}${cardParam(opts)}`
      : `/print/${printToken(shot.view as ProductView, invitationId)}${square}`;
    const res = await page.goto(`${printOrigin()}${path}`, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
    await page.evaluate(() => document.fonts.ready);
    await textsFitted(page);
    // A shaped card (leaf, heart…) or the A5 back (landscape or portrait): its page has its own size; picture it.
    const shaped = card ? page.locator('[data-card-side]').first() : null;
    if (shaped && (await shaped.count())) return await shootSide(page, shaped, 84);
    return await page.screenshot({ type: shot.type, ...(shot.type === 'jpeg' ? { quality: 84 } : {}), omitBackground: shot.transparent ?? false });
  });
};

/** The signature board's printed picture: 150 dots per inch (a 60 × 90 cm board is about 3540 × 5310 px). */
const BOARD_DPI = 150;

/**
 * The signature board (src/catalog/signature-board.ts): `png` one board as a picture (`board`, 0 = the first), `pdf`
 * every board, a page each at its printed size. The print page lays the messages out itself and draws the watermark
 * until the invitation is paid.
 */
export async function renderBoard(invitationId: string, format: 'png' | 'pdf', board = 0): Promise<{ file: Buffer; boards: number }> {
  return rendering(async (browser) => {
    const url = (n: number) => `/print/${printToken('board', invitationId)}?n=${n}`;
    const open = async (n: number, opts: { width: number; height: number; scale: number }) => {
      const page = await browser.newPage({ viewport: { width: opts.width, height: opts.height }, deviceScaleFactor: opts.scale, reducedMotion: 'reduce' });
      await page.emulateMedia({ media: 'print' });
      const res = await page.goto(`${printOrigin()}${url(n)}`, { waitUntil: 'networkidle', timeout: 60_000 });
      if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => !document.querySelector('[data-bahja-fit-pending]'), null, { timeout: 20_000 });
      const boards = Number(await page.locator('[data-board-count]').first().getAttribute('data-board-count')) || 1;
      return { page, boards };
    };
    // The page's size in CSS px, read from the board itself.
    const probe = await open(board, { width: 800, height: 1200, scale: 1 });
    const box = await probe.page.locator('[data-board-page]').boundingBox();
    const boards = probe.boards;
    await probe.page.close();
    const size = { width: Math.round(box?.width ?? 2268), height: Math.round(box?.height ?? 3402) };
    if (format === 'png') {
      const { page } = await open(Math.min(board, boards - 1), { ...size, scale: BOARD_DPI / 96 });
      const file = await page.locator('[data-board-page]').screenshot({ type: 'png' });
      await page.close();
      return { file, boards };
    }
    const merged = await PDFDocument.create();
    for (let n = 0; n < boards; n++) {
      const { page } = await open(n, { ...size, scale: 1 });
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      await page.close();
      const part = await PDFDocument.load(pdf);
      for (const p of await merged.copyPages(part, part.getPageIndices())) merged.addPage(p);
    }
    return { file: Buffer.from(await merged.save()), boards };
  });
}

/**
 * A separate printable card (add-on, src/server/extra-cards/*): `pdf` both sides (front, then back), `png` one side at
 * 300 dpi. The print page draws the watermark until the invitation is paid.
 */
export async function renderExtraCard(invitationId: string, format: 'png' | 'pdf', side: 'front' | 'back' = 'front'): Promise<Buffer> {
  return rendering(async (browser) => {
    const url = `/print/${printToken('xcard', invitationId)}`;
    if (format === 'pdf') {
      const merged = await PDFDocument.create();
      for (const s of ['front', 'back']) {
        const part = await PDFDocument.load(await pdfOf(browser, `${url}?view=${s}`));
        for (const p of await merged.copyPages(part, part.getPageIndices())) merged.addPage(p);
      }
      return Buffer.from(await merged.save());
    }
    const page = await browser.newPage({ viewport: { width: mmPx(210), height: mmPx(210) }, deviceScaleFactor: 3.125, reducedMotion: 'reduce' });
    await page.emulateMedia({ media: 'print' });
    const res = await page.goto(`${printOrigin()}${url}?view=${side}`, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res?.ok()) throw new Error(`Print page answered ${res?.status() ?? 'nothing'}`);
    await page.evaluate(() => document.fonts.ready);
    await textsFitted(page);
    const shot = side === 'back' ? page.locator('[data-card-side]').first() : page.locator('[data-asset-surface="card:front"]').first();
    const file = await shot.screenshot({ type: 'png' });
    await page.close();
    return file;
  });
}
