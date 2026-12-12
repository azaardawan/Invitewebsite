import 'server-only';
import sharp, { type Metadata } from 'sharp';
import { parseBuffer } from 'music-metadata';

export class MediaError extends Error {
  constructor(public readonly code: 'tooLarge' | 'unsupportedImage' | 'unsupportedAudio' | 'unsupportedVideo' | 'imageTooSmall' | 'audioTooLong' | 'unsupportedFont') {
    super(code);
  }
}

export const MEDIA_LIMITS = {
  imageMaxBytes: 15 * 1024 * 1024,
  imageMaxPixels: 40_000_000,
  imageMinSide: 200,
  imageOutputMaxWidth: 2400,
  audioMaxBytes: 15 * 1024 * 1024,
  audioMaxSeconds: 10 * 60,
  fontMaxBytes: 5 * 1024 * 1024,
} as const;

/**
 * Re-encodes any accepted raster image to WebP. The format is detected from
 * the bytes (never trusted from the filename or browser), EXIF orientation is
 * applied, and all metadata (EXIF/GPS/ICC comments) is dropped.
 */
export async function processImage(input: Buffer) {
  if (input.byteLength > MEDIA_LIMITS.imageMaxBytes) throw new MediaError('tooLarge');
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: MEDIA_LIMITS.imageMaxPixels }).metadata();
  } catch {
    throw new MediaError('unsupportedImage');
  }
  // SVG is deliberately not accepted for uploads (script risk); theme SVGs live in code.
  if (!meta.format || !['jpeg', 'png', 'webp', 'avif', 'heif'].includes(meta.format)) {
    throw new MediaError('unsupportedImage');
  }
  if ((meta.width ?? 0) < MEDIA_LIMITS.imageMinSide || (meta.height ?? 0) < MEDIA_LIMITS.imageMinSide) {
    throw new MediaError('imageTooSmall');
  }
  const { data, info } = await sharp(input, { limitInputPixels: MEDIA_LIMITS.imageMaxPixels })
    .rotate()
    .resize({ width: MEDIA_LIMITS.imageOutputMaxWidth, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  return { data, mime: 'image/webp', width: info.width, height: info.height, ext: 'webp' as const };
}

/** A customer photo's two sizes: the long side at most `full` (prints) and `display` (the online invitation). */
export const PHOTO_SIZES = { full: 2400, display: 1280 } as const;

/**
 * A customer's photo, checked like any upload (format from the bytes, size limits, EXIF orientation applied, all
 * metadata such as GPS location removed) and re-encoded to WebP in two sizes.
 */
export async function processPhoto(input: Buffer) {
  const checked = await processImage(input);
  const size = async (side: number, quality: number) => {
    const { data, info } = await sharp(checked.data)
      .resize({ width: side, height: side, fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  };
  return { full: await size(PHOTO_SIZES.full, 84), display: await size(PHOTO_SIZES.display, 78) };
}

/** Accepts MP3 only, verified by parsing the audio frames; returns its duration. */
export async function processAudio(input: Buffer) {
  if (input.byteLength > MEDIA_LIMITS.audioMaxBytes) throw new MediaError('tooLarge');
  const head = input.subarray(0, 3);
  const looksMp3 = head.toString('latin1') === 'ID3' || (head[0] === 0xff && ((head[1] ?? 0) & 0xe0) === 0xe0);
  if (!looksMp3) throw new MediaError('unsupportedAudio');
  let duration: number | undefined;
  try {
    const meta = await parseBuffer(input, { mimeType: 'audio/mpeg' }, { duration: true });
    if (meta.format.container !== 'MPEG' || !meta.format.codec?.includes('Layer 3')) throw new Error('not mp3');
    duration = meta.format.duration;
  } catch {
    throw new MediaError('unsupportedAudio');
  }
  if (!duration || duration < 1) throw new MediaError('unsupportedAudio');
  if (duration > MEDIA_LIMITS.audioMaxSeconds) throw new MediaError('audioTooLong');
  return { data: input, mime: 'audio/mpeg', durationSeconds: Math.round(duration), ext: 'mp3' as const };
}

/**
 * A signature drawn on the order page: a PNG data URL from the drawing pad. Cropped to the ink,
 * scaled to at most 1200 × 480 and kept transparent (WebP). Null when nothing was drawn.
 */
export async function processSignature(dataUrl: string): Promise<{ data: Buffer; width: number; height: number } | null> {
  const prefix = 'data:image/png;base64,';
  if (!dataUrl.startsWith(prefix) || dataUrl.length > 1_200_000) throw new MediaError('unsupportedImage');
  const input = Buffer.from(dataUrl.slice(prefix.length), 'base64');
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 8_000_000 }).metadata();
  } catch {
    throw new MediaError('unsupportedImage');
  }
  if (meta.format !== 'png') throw new MediaError('unsupportedImage');
  // Nothing drawn: every pixel is transparent.
  const stats = await sharp(input).ensureAlpha().stats();
  if ((stats.channels[3]?.max ?? 0) === 0) return null;
  const trimmed = await sharp(input)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer({ resolveWithObject: true })
    .catch(() => null);
  // Nothing drawn (an empty canvas can't be trimmed) or only a speck.
  if (!trimmed || trimmed.info.width < 12 || trimmed.info.height < 6) return null;
  const { data, info } = await sharp(trimmed.data)
    .resize({ width: 1200, height: 480, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/**
 * A font file's format, read from its first bytes (never the filename): WOFF2, WOFF, TrueType or OpenType.
 * Website looks (owner, 2026-12-12) use the owner's own fonts.
 */
export function fontFormat(data: Buffer): { ext: 'woff2' | 'woff' | 'ttf' | 'otf'; mime: string } | null {
  if (data.byteLength < 12 || data.byteLength > MEDIA_LIMITS.fontMaxBytes) return null;
  const tag = data.toString('latin1', 0, 4);
  if (tag === 'wOF2') return { ext: 'woff2', mime: 'font/woff2' };
  if (tag === 'wOFF') return { ext: 'woff', mime: 'font/woff' };
  if (tag === 'OTTO') return { ext: 'otf', mime: 'font/otf' };
  if (data.readUInt32BE(0) === 0x00010000 || tag === 'true') return { ext: 'ttf', mime: 'font/ttf' };
  return null;
}
