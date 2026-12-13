import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { themes } from '@/server/db/schema';
import { syncThemesFromRegistry } from '@/server/catalog/themes';
import { themeBoard } from '@/server/catalog/card-design';
import { applyOwnerBoards, OWNER_BOARDS } from '@/server/board/owner-boards';
import { manifestByCodeRef } from '@/theme-registry';
import { activeTheme } from '../fixtures';
import { uniqueKey } from '../helpers';

describe('board artwork uploaded for the owner on deploy', () => {
  it('every listed design has its artwork in the repository', () => {
    expect(OWNER_BOARDS.map((b) => b.themeKey).sort()).toEqual(['bluebird-garden', 'embroidered-garden', 'jardin-drape', 'rosebird-garden', 'swan-garden']);
  });

  it('sets the artwork and framed messages once, and never replaces artwork set in Admin', async () => {
    const { actor } = await activeTheme();
    const key = uniqueKey('swan');
    await syncThemesFromRegistry(db(), [{ ...manifestByCodeRef('swan-garden@2')!, key }], actor);
    const swan = OWNER_BOARDS.find((b) => b.themeKey === 'swan-garden')!;
    const entry = { ...swan, themeKey: key, file: 'docs/themes/swan-garden/board/board-artwork.jpg' };

    expect(await applyOwnerBoards(db(), actor, [entry])).toEqual([`${key}: board artwork uploaded (framed messages)`]);
    const [t] = await db().select({ id: themes.id }).from(themes).where(eq(themes.key, key));
    const board = await themeBoard(db(), t!.id);
    expect(board).toMatchObject({ widthMm: 600, heightMm: 900, notes: 'framed', title: false, frameColor: '#d9a1b6', area: { top: 17.5, bottom: 19.5 } });
    // The decoration (title, flowers, swans) was found, as on an Admin save.
    expect(board!.keepOut?.cells).toContain('1');

    // Every later deploy: nothing to do (the artwork is there, the owner's or ours).
    expect(await applyOwnerBoards(db(), actor, [entry])).toEqual([]);
  });
});
