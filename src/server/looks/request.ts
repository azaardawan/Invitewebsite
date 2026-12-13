import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { db } from '@/server/db/client';
import { safeEqual } from '@/lib/crypto';
import type { LookDesignInput, WornLook } from '@/lib/site-looks';
import { currentLook, getLook, lookAssetUrls, type SiteLook } from './looks';

/** The preview cookie (`<look id>.<its preview key>`), set from Admin → Website looks → Preview, for one hour. */
export const LOOK_PREVIEW_COOKIE = 'bahja_look_preview';


/**
 * The look this request's customer page wears: the one being previewed (an admin's preview cookie), else the live one.
 * Read once per request; never throws (if the database can't be reached, the page keeps the normal look).
 */
export const lookForRequest = cache(async (): Promise<WornLook | null> => {
  try {
    const raw = (await cookies()).get(LOOK_PREVIEW_COOKIE)?.value ?? '';
    const [id, key] = raw.split('.');
    if (id && key && /^[0-9a-f-]{36}$/i.test(id)) {
      const look = await getLook(db(), id);
      if (look && safeEqual(look.previewKey, key)) return worn(look, true);
    }
    const look = await currentLook(db());
    return look ? worn(look, false) : null;
  } catch {
    return null;
  }
});

async function worn(look: SiteLook, preview: boolean): Promise<WornLook> {
  return { id: look.id, name: look.name, design: look.design as LookDesignInput, urls: await lookAssetUrls(db(), look.design), preview };
}
