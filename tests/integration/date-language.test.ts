import { beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { invitations } from '@/server/db/schema';
import { createDraft, updateDraft } from '@/server/orders/drafts';
import { invitationRenderData } from '@/server/invitation/load';
import { randomToken } from '@/lib/crypto';
import { activeTheme, weddingValues } from '../fixtures';
import { ctx } from '../helpers';

let shop: Awaited<ReturnType<typeof activeTheme>>;
beforeAll(async () => {
  shop = await activeTheme();
});

describe('the language the date is written in (owner, 2026-11-28)', () => {
  it('is the invitation language unless the couple choose English, on the invitation and the cards', async () => {
    const visitor = { ...ctx, ipHash: randomToken(8) };
    const values = weddingValues({ event_date: '2027-07-17' });
    const d = await createDraft(db(), { themeKey: shop.theme.key, packageId: shop.full.id, locale: 'ar', values }, visitor);
    const load = async () => {
      const [inv] = await db().select().from(invitations).where(eq(invitations.id, d.invitationId));
      return { inv: inv!, props: (await invitationRenderData(db(), inv!, 'preview')).props };
    };
    let { inv, props } = await load();
    expect(inv.dateLanguage).toBe('invitation');
    expect(props.event.date?.weekday).toBe('السبت');

    await updateDraft(db(), d.previewToken, { values, locale: 'ar', extras: { dateLanguage: 'en' } }, new Date(), visitor);
    ({ inv, props } = await load());
    expect(inv.dateLanguage).toBe('en');
    expect(props.event.date).toMatchObject({ weekday: 'Saturday', month: 'July', year: '2027' });
    expect(props.locale).toBe('ar');

    // English on the printed cards only: the online invitation keeps Arabic.
    await updateDraft(db(), d.previewToken, { values, locale: 'ar', extras: { dateLanguage: 'cards' } }, new Date(), visitor);
    ({ inv, props } = await load());
    expect(inv.dateLanguage).toBe('cards');
    expect(props.event.date?.weekday).toBe('السبت');

    // Anything else is refused.
    await expect(updateDraft(db(), d.previewToken, { values, locale: 'ar', extras: { dateLanguage: 'fr' } }, new Date(), visitor)).rejects.toMatchObject({
      fieldErrors: { dateLanguage: 'invalid' },
    });
  });
});
