import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DEFAULT_WAITER_WORDS, normCode, pickOther, unfinished, WAITER_NEXT, WAITER_TOPICS, waiterWords } from '@/catalog/waiter-talk';
import { randomCode, startingCodes, waiterInput } from '@/server/tours/waiter';
import { planFight } from '@/components/tour/boss';

describe('the waiter talk (owner, 2026-12-15)', () => {
  it('reads codes typed in any digits, with spaces, any case', () => {
    expect(normCode('٣٠٨ ٤٣')).toBe('30843');
    expect(normCode('۳۰۸۴۳')).toBe('30843');
    expect(normCode(' koup ')).toBe('KOUP');
  });

  it('never picks the same wrong-code reply twice in a row', () => {
    let last = -1;
    for (let i = 0; i < 200; i++) {
      const n = pickOther(7, last);
      expect(n).not.toBe(last);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
      last = n;
    }
    expect(pickOther(1, 0)).toBe(0);
  });

  it('fills what a tour has not saved from the defaults, and hides unfinished replies', () => {
    const w = waiterWords({ wrong: ['', '  '], thanks: 'سوپاس' });
    expect(w.wrong).toEqual(DEFAULT_WAITER_WORDS.wrong);
    expect(w.thanks).toBe('سوپاس');
    expect(w.after).toHaveLength(5);
    expect(unfinished(w.topics.hours.say)).toBe(true);
    expect(unfinished(w.topics.where.say)).toBe(false);
    for (const k of WAITER_TOPICS) for (const n of WAITER_NEXT[k]) expect(WAITER_TOPICS).toContain(n);
  });

  it('starts a tour with two different five-digit codes, punch and kick', () => {
    const [a, b] = startingCodes();
    expect(a!.code).toMatch(/^\d{5}$/);
    expect(b!.code).toMatch(/^\d{5}$/);
    expect(a!.code).not.toBe(b!.code);
    expect([a!.act, b!.act]).toEqual(['punch', 'kick']);
    expect(randomCode(['12345'])).not.toBe('12345');
  });

  it('checks what Admin saves', () => {
    const ok = waiterInput.safeParse({ ...DEFAULT_WAITER_WORDS, codes: [{ code: '٣٠٨٤٣', act: 'kick', once: true, until: '', on: true }] });
    expect(ok.success && ok.data.codes[0]!.code).toBe('30843');
    expect(waiterInput.safeParse({ ...DEFAULT_WAITER_WORDS, codes: [{ code: 'a b', act: 'kick', once: true, until: '', on: true }] }).success).toBe(false);
    expect(waiterInput.safeParse({ ...DEFAULT_WAITER_WORDS, codes: [{ code: '12345', act: 'dance', once: true, until: '', on: true }] }).success).toBe(false);
  });
});

describe('where the fight goes', () => {
  const open = () => true;
  it('keeps the visitor out of the fall and the blow, across their view', () => {
    const w = new THREE.Vector3(0, 0, 0);
    const viewer = new THREE.Vector3(0, 1.6, -1.5);
    const side = planFight(w, viewer, 0.6, open)!;
    expect(side).not.toBeNull();
    // across the view: the fight's line is sideways to the visitor
    expect(Math.abs(side.z)).toBeLessThan(0.2);
  });
  it('takes the side the boss comes from', () => {
    const w = new THREE.Vector3(0, 0, 0);
    const viewer = new THREE.Vector3(0, 1.6, -1.5);
    expect(planFight(w, viewer, 0.6, open, new THREE.Vector3(-5, 0, 0))!.x).toBeLessThan(0);
    expect(planFight(w, viewer, 0.6, open, new THREE.Vector3(5, 0, 0))!.x).toBeGreaterThan(0);
  });
  it('finds no room where everything is blocked', () => {
    expect(planFight(new THREE.Vector3(), new THREE.Vector3(0, 1.6, -1.5), 0.6, () => false)).toBeNull();
  });
});
