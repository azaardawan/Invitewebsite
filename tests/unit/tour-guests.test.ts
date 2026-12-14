import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Guests } from '@/components/tour/guests';
import { collectItems, mergeItems } from '@/components/tour/items';

/** A café's guests at work (owner, 2026-12-14): `GUEST_<P>` in its chair's item, its loop `<P>:loop`. */
function cafe() {
  const root = new THREE.Group();
  const chair = new THREE.Group();
  chair.name = 'ITEM_112';
  chair.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 1), new THREE.MeshStandardMaterial()));
  const guest = new THREE.Group();
  guest.name = 'GUEST_DOCA';
  const pen = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.14, 0.01), new THREE.MeshStandardMaterial());
  pen.name = 'DOCA_pen';
  guest.add(pen);
  chair.add(guest);
  root.add(chair);
  const clip = new THREE.AnimationClip('DOCA:loop', 2, [new THREE.VectorKeyframeTrack('DOCA_pen.position', [0, 1, 2], [0, 0, 0, 0, 1, 0, 0, 0, 0])]);
  return { root, chair, guest, pen, clip };
}

describe('guests at work', () => {
  it('plays each guest’s loop, only near the visitor', () => {
    const { root, pen, clip } = cafe();
    const guests = new Guests(root, [clip]);
    expect(guests.count).toBe(1);
    expect(guests.update(0.5, new THREE.Vector3(50, 0, 0))).toBe(false);
    expect(pen.position.y).toBe(0);
    expect(guests.update(0.5, new THREE.Vector3(2, 1.6, 0))).toBe(true);
    expect(pen.position.y).toBeCloseTo(0.5);
  });

  it('a guest without a loop is left alone', () => {
    const { root } = cafe();
    expect(new Guests(root, []).count).toBe(0);
  });

  it('a guest in a chair’s item is never merged with the furniture', () => {
    const { root, guest, pen } = cafe();
    mergeItems(root, collectItems(root));
    expect(pen.parent).toBe(guest);
    expect(root.getObjectByName('GUEST_DOCA')).toBe(guest);
    // the chair's own mesh was merged
    expect(root.getObjectByName('ITEMS')!.children.length).toBe(1);
  });
});
