'use server';

import { revalidatePath } from 'next/cache';
import { isCardStyle } from '@/catalog/card-styles';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import { CARD_SIDE_DEFAULTS } from '@/server/catalog/card-design';
import {
  createExtraCard,
  saveExtraCardEdits,
  setExtraCardStatus,
  updateExtraCard,
  updateExtraCardParagraphs,
  updateExtraCardSide,
} from '@/server/extra-cards/cards';
import { getSettings, updateExtraCardSettings } from '@/server/settings/service';
import { CARD_LOCALES, PARAGRAPH_MAX, parseParagraphs } from '@/catalog/extra-cards';
import { CatalogError, type Actor } from '@/server/catalog/common';
import type { AssetEdit } from '@/lib/asset-edits';
import { catalogFailure, readI18n, readString } from './form-helpers';
import type { ActionState } from './state';

/** Separate printable cards (Admin → Cards, owner 2026-12-06): each action checks `themes.manage`; the services audit. */
async function actor(): Promise<Actor> {
  const { user } = await requireAdmin({ permission: 'themes.manage' });
  return { adminId: user.id, ipHash: (await requestContext()).ipHash };
}

const id = (form: FormData) => z.uuid().parse(form.get('id'));

async function run(body: () => Promise<unknown>, paths: string[]): Promise<ActionState> {
  try {
    await body();
    for (const p of paths) revalidatePath(p);
    return { ok: true, message: 'catalog.common.saved', nonce: Date.now() };
  } catch (e) {
    return catalogFailure(e);
  }
}

const styleOf = (v: FormDataEntryValue | null) => (isCardStyle(v) ? v : null);
const details = (form: FormData) => ({
  name: readI18n(form, 'name'),
  priceIqd: Number(form.get('priceIqd')),
  sortOrder: Number(form.get('sortOrder') ?? 0),
  // The style select ('' = the plain artwork layout); forms without it leave the style as it is.
  ...(form.has('style') ? { style: styleOf(form.get('style')) } : {}),
});

/** Each language's paragraphs from its textarea (a blank line between paragraphs); an empty box = none. */
function paragraphs(form: FormData) {
  const list = Object.fromEntries(CARD_LOCALES.map((l) => [l, parseParagraphs(String(form.get(`p.${l}`) ?? ''))])) as Record<(typeof CARD_LOCALES)[number], string[]>;
  // Never cut the owner's words: a paragraph over the limit is refused, naming its beginning.
  const long = Object.values(list).flat().filter((p) => p.length > PARAGRAPH_MAX);
  if (long.length) throw new CatalogError('paragraphTooLong', long.map((p) => `${p.slice(0, 40)}… (${p.length})`));
  return list;
}

export async function createExtraCardAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  let created: string | null = null;
  const result = await run(async () => {
    created = (await createExtraCard(db(), details(form), who)).id;
  }, ['/admin/cards']);
  // On to the new card, to upload its artwork.
  if (created) redirect(`/admin/cards/${created}`);
  return result;
}

export async function updateExtraCardAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const cardId = id(form);
  return run(() => updateExtraCard(db(), cardId, details(form), who), ['/admin/cards', `/admin/cards/${cardId}`]);
}

export async function extraCardStatusAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const cardId = id(form);
  const status = z.enum(['ACTIVE', 'HIDDEN']).parse(form.get('status'));
  return run(() => setExtraCardStatus(db(), cardId, status, who), ['/admin/cards', `/admin/cards/${cardId}`]);
}

/** Upload and style one side's artwork (the same form as a design's card); `restore=1` takes the side off. */
export async function extraCardSideAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const cardId = id(form);
  const side = z.enum(['front', 'back']).parse(form.get('side'));
  const remove = form.get('restore') === '1';
  return run(
    () =>
      updateExtraCardSide(
        db(),
        cardId,
        side,
        {
          assetId: remove ? null : (readString(form, 'assetId') ?? null),
          ink: String(form.get('ink') ?? CARD_SIDE_DEFAULTS.ink),
          accent: String(form.get('accent') ?? CARD_SIDE_DEFAULTS.accent),
          headingFont: String(form.get('headingFont') ?? CARD_SIDE_DEFAULTS.headingFont) as never,
          bodyFont: String(form.get('bodyFont') ?? CARD_SIDE_DEFAULTS.bodyFont) as never,
          align: String(form.get('align') ?? CARD_SIDE_DEFAULTS.align) as never,
          insetMm: Number(form.get('insetMm') ?? CARD_SIDE_DEFAULTS.insetMm),
          scale: Number(form.get('scale') ?? CARD_SIDE_DEFAULTS.scale),
        },
        who,
        { remove },
      ),
    [`/admin/cards/${cardId}`, '/admin/cards'],
  );
}

/** A card's own ready paragraphs: added to the general ones, or instead of them. */
export async function extraCardParagraphsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const cardId = id(form);
  return run(() => updateExtraCardParagraphs(db(), cardId, { replace: form.get('replace') === 'on', list: paragraphs(form) }, who), [`/admin/cards/${cardId}`]);
}

/** The general ready paragraphs (every card's, unless a card has its own instead) and whether cards are sold. */
export async function extraCardSettingsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  return run(async () => {
    const before = (await getSettings(db())).extraCards;
    const list = paragraphs(form);
    await updateExtraCardSettings(
      db(),
      { ...before, enabled: form.get('enabled') === 'on', paragraphs: Object.fromEntries(CARD_LOCALES.map((l) => [l, list[l].length ? list[l] : null])) },
      who,
    );
  }, ['/admin/cards']);
}

/** Move texts: saves one side's placement of a card's texts and QR codes. */
export async function saveExtraCardEditsAction(cardId: string, surface: string, edits: Record<string, AssetEdit>): Promise<boolean> {
  const who = await actor();
  if (!z.uuid().safeParse(cardId).success) return false;
  await saveExtraCardEdits(db(), cardId, surface, edits, who);
  return true;
}
