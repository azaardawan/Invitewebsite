import { describe, expect, it } from 'vitest';
import { db } from '@/server/db/client';
import { draftContent, updatePrivacyDraftForAds, withAdsLines } from '@/server/legal/seed';
import { currentPolicy, policyAdminView, publishDraft, saveDraft } from '@/server/legal/policies';
import { purchaseEventId } from '@/server/ads/purchase';

// The privacy policy's advertising lines (owner, 2026-12-29: Meta and TikTok pixels).
describe('privacy policy: advertising', () => {
  it('replaces «no advertising cookies» and adds the section before «Why we use it», in all four languages, once', () => {
    const next = withAdsLines(draftContent('PRIVACY'))!;
    expect(next.en).not.toContain('We use no advertising cookies.');
    expect(next.en).toMatch(/## Advertising[\s\S]*Iraqi dinars[\s\S]*\n\n## Why we use it/);
    expect(next.ar).toMatch(/## الإعلانات[\s\S]*\n\n## لماذا نستخدمها/);
    expect(next.ckb).toMatch(/## ڕیکلام[\s\S]*\n\n## بۆچی بەکاری دەهێنین/);
    expect(next.bdn).toMatch(/## ڕیکلام[\s\S]*\n\n## بۆچی بکار دئینین/);
    expect(next.ckb).not.toContain('کووکیزی ڕیکلام بەکارناهێنین.');
    expect(withAdsLines(next)).toBeNull();
  });

  it('the owner rewording the section never brings the old one back', () => {
    const next = withAdsLines(draftContent('PRIVACY'))!;
    expect(withAdsLines({ ...next, en: next.en.replace(/## Advertising\n[^#]*/, '## Advertising\n- Our own words.\n\n') })).toBeNull();
  });

  it('goes into a draft and is never published by itself', async () => {
    const actor = { adminId: null, ipHash: null };
    if (!(await currentPolicy(db(), 'PRIVACY'))) {
      await saveDraft(db(), 'PRIVACY', draftContent('PRIVACY'), actor);
      await publishDraft(db(), 'PRIVACY', actor);
    }
    const published = await currentPolicy(db(), 'PRIVACY');
    await updatePrivacyDraftForAds(db());
    const { draft } = await policyAdminView(db(), 'PRIVACY');
    expect(draft?.content.en).toContain('## Advertising');
    expect((await currentPolicy(db(), 'PRIVACY'))?.version).toBe(published?.version);
  });

  it('a purchase event id is the same for both pixels and is not the order id', () => {
    const id = '7a1c3e4f-0000-4000-8000-000000000001';
    expect(purchaseEventId(id)).toBe(purchaseEventId(id));
    expect(purchaseEventId(id)).toMatch(/^[a-f0-9]{24}$/);
    expect(purchaseEventId(id)).not.toContain('7a1c3e4f');
  });
});
