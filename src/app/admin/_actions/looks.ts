'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { requireAdmin } from '@/server/auth/guard';
import { requestContext } from '@/server/auth/request-context';
import type { Actor } from '@/server/catalog/common';
import { createLook, deleteLook, setLookChoice, updateLook, type LookInput } from '@/server/looks/looks';
import { setSeasonChoice } from '@/server/looks/season';
import { isSeasonChoice } from '@/lib/seasons';
import { LOOK_COLOR_KEYS, type LookDesignInput } from '@/lib/site-looks';
import { catalogFailure } from './form-helpers';
import type { ActionState } from './state';

/** Website looks (owner, 2026-12-12): every action checks `settings.manage` itself and is audited by the service. */
async function actor(): Promise<Actor> {
  const { user } = await requireAdmin({ permission: 'settings.manage' });
  return { adminId: user.id, ipHash: (await requestContext()).ipHash };
}

const text = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === 'string' ? v.trim() : '';
};
const opt = (form: FormData, name: string) => text(form, name) || undefined;

function font(form: FormData, slot: 'heading' | 'body') {
  const pick = text(form, `font.${slot}`);
  if (pick === 'upload') {
    const asset = text(form, `fontFile.${slot}`);
    return asset ? { asset } : undefined;
  }
  return pick === 'vazirmatn' || pick === 'noto' || pick === 'aref' ? { builtin: pick } : undefined;
}

/** The form's fields as a look (the service validates everything). */
function input(form: FormData): LookInput {
  const colors = Object.fromEntries(LOOK_COLOR_KEYS.map((k) => [k, text(form, `color.${k}`)]).filter(([, v]) => v));
  const kind = text(form, 'effect.kind') || 'none';
  const opacity = text(form, 'art.backgroundOpacity');
  const design = {
    colors,
    fonts: { heading: font(form, 'heading'), body: font(form, 'body') },
    art: {
      logo: opt(form, 'art.logo'),
      header: opt(form, 'art.header'),
      hero: opt(form, 'art.hero'),
      heroPhone: opt(form, 'art.heroPhone'),
      heroMode: opt(form, 'art.heroMode'),
      background: opt(form, 'art.background'),
      backgroundMode: opt(form, 'art.backgroundMode'),
      backgroundOpacity: opacity ? Number(opacity) : undefined,
    },
    effect:
      kind === 'none'
        ? undefined
        : { kind, picture: opt(form, 'effect.picture'), amount: text(form, 'effect.amount') || 'some', phones: form.get('effect.phones') === 'on' },
  } as LookDesignInput;
  return { name: text(form, 'name'), startsOn: text(form, 'startsOn'), endsOn: text(form, 'endsOn'), design };
}

async function run(body: () => Promise<void>, paths: string[]): Promise<ActionState> {
  try {
    await body();
    for (const p of paths) revalidatePath(p);
    // The customer pages wear the look: let them draw again.
    revalidatePath('/', 'layout');
    return { ok: true, message: 'catalog.common.saved', nonce: Date.now() };
  } catch (e) {
    return catalogFailure(e);
  }
}

export async function createLookAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  let created: string | null = null;
  const result = await run(async () => {
    created = (await createLook(db(), input(form), who)).id;
  }, ['/admin/looks']);
  if (created) redirect(`/admin/looks/${created}`);
  return result;
}

export async function updateLookAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const id = z.uuid().parse(form.get('id'));
  return run(() => updateLook(db(), id, input(form), who).then(() => {}), ['/admin/looks', `/admin/looks/${id}`]);
}

export async function deleteLookAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const id = z.uuid().parse(form.get('id'));
  const result = await run(() => deleteLook(db(), id, who), ['/admin/looks']);
  if (result.ok) redirect('/admin/looks');
  return result;
}

/** «Use now» (a look's id), «Normal look now» (`default`) or «Follow the dates» (`auto`). */
export async function lookChoiceAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const choice = text(form, 'choice');
  return run(() => setLookChoice(db(), { choice }, who), ['/admin/looks']);
}

/** The home page's seasonal edition: by its dates (`auto`), the classic page, or a season now. */
export async function seasonChoiceAction(_: ActionState, form: FormData): Promise<ActionState> {
  const who = await actor();
  const choice = text(form, 'choice');
  if (!isSeasonChoice(choice)) return { error: 'catalog.errors.invalid' };
  return run(() => setSeasonChoice(db(), { choice }, who), ['/admin/looks']);
}
