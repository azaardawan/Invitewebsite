/**
 * The café's guests at work (owner, 2026-12-14): people sitting at a table doing their own thing (KOUP: two doctors
 * with laptops and notebooks, an architect with his mouse and pad). Each is a node `GUEST_<P>` (in its chair's item, so
 * it goes where the owner moves the chair) with one recorded loop `<P>:loop` in the model (tours/koupup/guests.js);
 * the tour only plays it, and only while the guest is near enough to be seen.
 */
import * as THREE from 'three';

/** How far away a guest still moves (metres): farther, the loop waits (nothing to draw for it). */
const NEAR = 14;

export class Guests {
  private list: { node: THREE.Object3D; mixer: THREE.AnimationMixer }[] = [];
  private at = new THREE.Vector3();

  constructor(root: THREE.Object3D, clips: THREE.AnimationClip[]) {
    root.traverse((o) => {
      const m = /^GUEST_(\w+)$/.exec(o.name);
      if (!m) return;
      const clip = clips.find((c) => c.name === `${m[1]}:loop`);
      if (!clip) return;
      const mixer = new THREE.AnimationMixer(o);
      // each guest starts somewhere in their loop (they don't all lean forward at once)
      const action = mixer.clipAction(clip);
      action.play();
      mixer.setTime((this.list.length * 7.3) % clip.duration);
      this.list.push({ node: o, mixer });
    });
  }

  get count() {
    return this.list.length;
  }

  /** Moves the guests near `eye` on by `dt` seconds; true when one of them moved (the frame needs drawing). */
  update(dt: number, eye: THREE.Vector3) {
    let moved = false;
    for (const g of this.list) {
      g.node.getWorldPosition(this.at);
      if (this.at.distanceToSquared(eye) > NEAR * NEAR) continue;
      g.mixer.update(dt);
      moved = true;
    }
    return moved;
  }
}
