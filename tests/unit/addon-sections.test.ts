import { describe, expect, it } from 'vitest';
import { addonOffered } from '@/catalog/addons';
import { addonSectionSettings, settingsData } from '@/server/settings/schema';

// Add ons by section (owner, 2026-12-31): the owner unticks the sections where an add-on isn't offered.
describe('add ons by section', () => {
  it('offers an add-on in every section until the owner unticks one', () => {
    expect(addonOffered([], 'couples')).toBe(true);
    expect(addonOffered(['couples'], 'couples')).toBe(false);
    expect(addonOffered(['couples'], 'wedding')).toBe(true);
    // A new section the owner hasn't seen yet: offered.
    expect(addonOffered(['couples', 'friends'], 'graduation')).toBe(true);
  });

  it('a design sold in several sections offers it while any of them does; an unknown section is offered', () => {
    expect(addonOffered(['couples'], ['couples', 'friends'])).toBe(true);
    expect(addonOffered(['couples', 'friends'], ['couples', 'friends'])).toBe(false);
    expect(addonOffered(['couples'], [])).toBe(true);
    expect(addonOffered(['couples'], null)).toBe(true);
  });

  it('settings saved before this offer both add-ons everywhere', () => {
    expect(settingsData.parse({}).addonSections).toEqual({ cardOff: [], photoQrOff: [] });
    expect(addonSectionSettings.safeParse({ cardOff: ['Couples!'], photoQrOff: [] }).success).toBe(false);
  });
});
