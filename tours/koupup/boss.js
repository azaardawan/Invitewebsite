// The boss (owner, 2026-12-15): the owner's Mixamo character in his hat, jacket and cigar, who waits in the men's
// toilet with its door closed. When a visitor types one of the owner's codes (and shows the waiter no mercy), he comes
// out, punches or kicks the waiter and goes back in (src/components/tour/boss.ts). He moves by the owner's clips:
// standing, walking, the hook punch and the martelo kick, on the tour's skeleton (real.js's mixamoPerson).
import * as THREE from 'three';
import { root } from './lib.js';
import { mixamoPerson } from './real.js';

const FI = -1.24;

export async function boss() {
  // inside the men's toilet, by its east wall (clear of the door's swing), facing its door (north)
  const { root: person } = await mixamoPerson('BOSS', 'models/boss/boss.fbx', -1.62, FI, 9.25, Math.PI, {
    idle: ['Standing_Idle', false],
    walk: ['Walking', false],
    punch: ['models/boss/boss.fbx', true],
    kick: ['Martelo_2', true],
  });
  person.userData.door = 'DOOR_wc_m';
  // where he waits (his place and the way he faces), and the walkway point outside his door
  const wait = new THREE.Object3D();
  wait.name = 'BOSS_wait';
  wait.position.set(-1.62, FI, 9.25);
  wait.rotation.y = Math.PI;
  wait.userData = { nav: 34 };
  root.add(wait);
  return person;
}
