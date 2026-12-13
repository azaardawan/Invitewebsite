import 'server-only';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { eq } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { themes } from '@/server/db/schema';
import { storeImage } from '@/server/media/assets';
import { updateThemeBoard, type boardInput } from '@/server/catalog/card-design';
import type { Actor } from '@/server/catalog/common';
import type { z } from 'zod';

/**
 * Signature board artwork the owner asked us to upload for them (owner, 2026-11-28: "You upload not me"), made from
 * their mockups (docs/themes/<key>/board/). Applied on deploy (seed) to each design that has no board artwork yet,
 * with the settings that fit it (framed messages; the title is in the artwork). Artwork the owner set in Admin is
 * never replaced. Audited as the system, like an Admin save (the decoration is read then too).
 */
/** `file`: the artwork, from the repository's root (default docs/themes/<key>/board/board-artwork.jpg). */
type OwnerBoard = { themeKey: string; file?: string; settings: Omit<z.input<typeof boardInput>, 'assetId'> };

const FRAMED = { widthMm: 600, heightMm: 900, inks: 'dark', title: false, notes: 'framed' } as const;

export const OWNER_BOARDS: OwnerBoard[] = [
  {
    themeKey: 'embroidered-garden',
    settings: { ...FRAMED, area: { top: 23.5, right: 6.5, bottom: 14.5, left: 6.5 }, titleColor: '#4f5a2c', titleFont: 'ruqaa', font: 'vazir', frameColor: '#c4a15e' },
  },
  {
    themeKey: 'bluebird-garden',
    settings: { ...FRAMED, area: { top: 24.5, right: 5, bottom: 12.5, left: 5 }, titleColor: '#3d6a9e', titleFont: 'sans', font: 'vazir', frameColor: '#8fb0d6' },
  },
  {
    themeKey: 'rosebird-garden',
    settings: { ...FRAMED, area: { top: 24, right: 5, bottom: 12, left: 5 }, titleColor: '#a8386a', titleFont: 'sans', font: 'vazir', frameColor: '#d9a3bc' },
  },
  {
    themeKey: 'swan-garden',
    settings: { ...FRAMED, area: { top: 17.5, right: 5.5, bottom: 19.5, left: 5.5 }, titleColor: '#a8456c', titleFont: 'ruqaa', font: 'sans', frameColor: '#d9a1b6' },
  },
  // Jardin de Soie (owner, 2026-12-13): corner roses and pearl swags, swans at the foot; no title in the artwork, so
  // the platform writes the couple's names under the swags.
  {
    themeKey: 'jardin-drape',
    settings: { ...FRAMED, title: true, area: { top: 9, right: 5, bottom: 10, left: 5 }, titleColor: '#865059', titleFont: 'ruqaa', font: 'sans', frameColor: '#c4a687' },
  },
];

export async function applyOwnerBoards(db: DbOrTx, actor: Actor = { adminId: null, ipHash: null }, boards = OWNER_BOARDS): Promise<string[]> {
  const done: string[] = [];
  for (const b of boards) {
    const file = path.join(process.cwd(), b.file ?? `docs/themes/${b.themeKey}/board/board-artwork.jpg`);
    if (!existsSync(file)) continue;
    const [theme] = await db.select({ id: themes.id, design: themes.cardDesign }).from(themes).where(eq(themes.key, b.themeKey));
    if (!theme || theme.design?.board) continue;
    const art = await storeImage(db, readFileSync(file), { filename: `${b.themeKey}-board.jpg`, uploadedBy: null });
    await updateThemeBoard(db, theme.id, { ...b.settings, assetId: art.id }, actor);
    done.push(`${b.themeKey}: board artwork uploaded (framed messages)`);
  }
  return done;
}
