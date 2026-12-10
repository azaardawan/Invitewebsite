import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { themeManifests } from '@/theme-registry';
import { cleanEventName, eventWords, isEventKind, occasionEventWords, showsEventWording, EVENT_KIND_SECTIONS, EVENT_NAME_MAX } from '@/catalog/occasion-wording';
import { attendanceUnasked } from '@/server/invitation/theme-props';

describe('occasion wording (owner, 2026-11-26)', () => {
  it('names a Nishani and a henna night in each language, with the English name for lettered artwork', () => {
    expect(eventWords('henna', null, 'ar')?.details).toBe('تفاصيل ليلة الحنّة');
    expect(eventWords('henna', null, 'en')?.ofThe).toBe('The henna night of');
    expect(eventWords('nishani', null, 'ckb')?.latin).toBe('Nishani');
    expect(eventWords('nishani', null, 'bdn')?.name).toBe('ئاهەنگا نیشانیێ');
  });
  it('puts the customer’s own words in every phrase', () => {
    const w = eventWords('custom', '  Our   Nikah\nceremony ', 'en')!;
    expect(w.name).toBe('Our Nikah ceremony');
    expect(w.invitedTo).toContain('Our Nikah ceremony');
    expect(w.latin).toBe('Our Nikah ceremony');
  });
  it('is null for the section’s own event, an unknown kind or empty own words', () => {
    expect(eventWords(null, null, 'ar')).toBeNull();
    expect(eventWords('birthday', null, 'ar')).toBeNull();
    expect(eventWords('custom', '   ', 'ar')).toBeNull();
    expect(isEventKind('henna')).toBe(true);
    expect(isEventKind('wedding')).toBe(false);
  });
  it('keeps own words to one short line without markup', () => {
    expect(cleanEventName('<b>x</b>')).toBe('bx/b');
    expect(cleanEventName('a'.repeat(60))!.length).toBe(EVENT_NAME_MAX);
  });
  it('is only offered on design versions that show it', () => {
    expect(showsEventWording('espresso-ivory', 4)).toBe(true);
    expect(showsEventWording('espresso-ivory', 5)).toBe(true);
    expect(showsEventWording('espresso-ivory', 3)).toBe(false);
    expect(showsEventWording('royal-olive-crest', 4)).toBe(false);
    expect(showsEventWording('cherry-confetti', 9)).toBe(false);
    expect(showsEventWording(null, 4)).toBe(false);
  });
  it('is offered on every wedding and engagement design (owner, 2026-12-02), whose newest version shows it', () => {
    const newest = new Map<string, ReturnType<typeof themeManifests>[number]>();
    for (const m of themeManifests()) if ((newest.get(m.key)?.version ?? 0) < m.version) newest.set(m.key, m);
    const themesDir = path.resolve(import.meta.dirname, '../../themes');
    const code = (dir: string): string =>
      readdirSync(dir, { withFileTypes: true })
        .map((e) => (e.isDirectory() ? code(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? readFileSync(path.join(dir, e.name), 'utf8') : ''))
        .join('\n');
    for (const m of newest.values()) {
      // The demo designs only exist for the tests.
      if (m.key.startsWith('demo-') || !m.sections.some((s) => (EVENT_KIND_SECTIONS as readonly string[]).includes(s))) continue;
      expect(showsEventWording(m.key, m.version), `${m.key} v${m.version}: add it to EVENT_WORDING_SINCE (src/catalog/occasion-wording.ts)`).toBe(true);
      expect(code(path.join(themesDir, m.key, `v${m.version}`)), `${m.key} v${m.version} never reads props.eventWording`).toContain('eventWording');
    }
  });
  it('names the Nishani on a Nishan section unless the couple chose otherwise (owner, 2026-12-10)', () => {
    expect(occasionEventWords('nishan', null, null, 'ar')?.name).toBe('حفل النيشان');
    expect(occasionEventWords('nishan', 'henna', null, 'en')?.name).toBe('Henna night');
    expect(occasionEventWords('nishan', 'custom', 'Our Nikah', 'en')?.name).toBe('Our Nikah');
    expect(occasionEventWords('wedding', null, null, 'ar')).toBeNull();
    expect(occasionEventWords('wedding', 'nishani', null, 'ckb')?.latin).toBe('Nishani');
    expect(occasionEventWords('birthday', 'henna', null, 'ar')).toBeNull();
    expect(EVENT_KIND_SECTIONS).toContain('nishan');
  });
});

describe('attendance counts (owner, 2026-12-10)', () => {
  it('are not shown where a newborn’s guests are never asked whether they’re coming', () => {
    expect(attendanceUnasked('newborn', ['rsvp', 'congratulations'])).toBe(true);
    expect(attendanceUnasked('newborn', ['rsvp'])).toBe(false);
    expect(attendanceUnasked('wedding', ['rsvp', 'congratulations'])).toBe(false);
  });
});
