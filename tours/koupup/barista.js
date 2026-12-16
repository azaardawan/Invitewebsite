// The café's barista (owner, 2026-11-23): he stands behind the counter in the KOUP T-shirt and, when a visitor asks
// (the tour page's «Get a coffee» / «Get a cookie»), makes their coffee at the machine or fetches a cookie from the pile
// on the back counter and hands it over. The tour page moves him (src/components/tour/barista.ts) by his joints' names.
//
// Since 2026-12-08 (owner: Parts 3 and 4) he and the second member of staff are real people, the owner's MakeHuman body
// moved by the owner's Mixamo clips (real.js); the shirt's prints are the owner's photos of the shirt.
import * as THREE from 'three';
import { root, mat, cyl, ball, group } from './lib.js';
import { realPerson } from './real.js';

const FI = -1.24;
const NAVY = '#222a3e';

/** The cookies' look (as the tour page's cookie): golden, with chocolate chips. */
export const COOKIE = '#c68a4c';
function cookie(parent, x, y, z, rx, ry) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20), mat(COOKIE, { rough: 0.9 }));
  c.position.set(x, y, z);
  c.rotation.set(rx, ry, 0);
  parent.add(c);
  for (let k = 0; k < 5; k++) {
    const a = k * 2.4 + x * 40,
      r = 0.012 + (k % 3) * 0.01;
    ball(0.007, mat('#3b2416'), Math.cos(a) * r, 0.006, Math.sin(a) * r, 1, 0.6, 1, c);
  }
}

export async function barista() {
  // He stands behind the counter's free end (between the card machine and the cake case), facing the customers.
  // A real person (owner, 2026-12-08, Part 3): the owner's MakeHuman body (models/barista1.fbx) with a full dark beard
  // and moustache ("add a beard"), dark hair, hazel-green eyes and the small mole on his right cheek, in the navy KOUP
  // T-shirt with its prints, jeans and dark shoes; he moves by the owner's Mixamo clips (real.js).
  await realPerson('BARISTA', 0.62, 6.12, Math.PI, {
    skin: '#dcae90',
    shirt: NAVY,
    jeans: '#454b57',
    hair: 'crop',
    hairColour: '#2a1d16',
    eyes: '#6e6b45',
    beard: '#2b1e16',
    beardStyle: 'boxed',
    mole: true,
    prints: ['models/shirt_front.jpg', 'models/shirt_back.jpg'],
    // the boss's visit (owner, 2026-12-15): he laughs while the waiter is knocked down
    clips: { laugh: ['Laughing', false] },
  });

  // where he works: the coffee machine (facing it) and the cookie pile on the back counter; the steam's place
  const station = (name, x, z, ry, y = FI) => {
    const o = new THREE.Object3D();
    o.name = name;
    o.position.set(x, y, z);
    o.rotation.y = ry;
    root.add(o);
  };
  station('BARISTA_coffee', 1.45, 5.96, Math.PI);
  station('BARISTA_cookies', 1.12, 7.72, 0.76);
  // (the machine's places, the cups and the syrup bottles: bar.js)
  station('BARISTA_handout', 0.64, 5.5, 0, FI + 1.0);
  // the top of the cookie pile (he takes the one lying there)
  station('BARISTA_pile', 1.55, 8.12, 0, FI + 0.94 + 0.081);

  // the pile of cookies on the back counter, on a wooden board
  const pile = group(1.55, FI + 0.94, 8.12, 0, 'cookie_pile');
  cyl(0.15, 0.15, 0.02, mat('#a8743f', { rough: 0.6 }), 0, 0, 0, 28, pile);
  let k = 0;
  for (const [n, r, y] of [
    [7, 0.09, 0.026],
    [5, 0.055, 0.04],
    [3, 0.03, 0.054],
    [1, 0, 0.068],
  ])
    for (let i = 0; i < n; i++, k++) {
      const a = (i / n) * Math.PI * 2 + y * 30;
      cookie(pile, Math.cos(a) * r, y, Math.sin(a) * r, 0.18 * Math.sin(k * 1.7), k);
    }
}

/**
 * The second member of staff (owner, 2026-11-23): the same KOUP T-shirt in olive green, a different (cartoon) young man
 * with short curly hair, who goes round the café with a cloth, wiping the tables. His round is the named points
 * `CLEANER_stop_<n>` (in order, looping): where he stands, the way he faces (+Z), and `wipe` (seconds; 0 = he walks on).
 */
export async function cleaner() {
  // A real person too (owner, 2026-12-08: "for the other server change it up a bit"): the same body, changed: darker
  // skin, his hair cut close, brown eyes, no beard, a little shorter and broader, the olive KOUP T-shirt, darker jeans.
  await realPerson('CLEANER', -1.3, 1.15, Math.PI, {
    skin: '#b9805e',
    shirt: '#5e6842',
    jeans: '#2f3138',
    hair: 'quiff',
    hairColour: '#16110e',
    eyes: '#3a2416',
    beard: '#17120f',
    beardStyle: 'full',
    prints: ['models/shirt_front_olive.jpg', 'models/shirt_back_olive.jpg'],
    height: 0.97,
    build: 1.05,
    // the boss's visit (owner, 2026-12-15): knocked down by a punch (falls back) or a kick (swept off his feet), gets
    // up, and cries a little; the falls and getting up move his body (the tour moves him to where he lies)
    clips: { fall: ['Fall_Over', true], sweep: ['Sweep_Fall', true], getup: ['Getting_Up', true], cry: ['Crying', false] },
  });
  // his cloth, in his right hand (light blue)
  // his cloth, folded in his right palm (light blue): under the palm's face, so it is between his hand and a table
  const wrist = root.getObjectByName('CLEANER_wristR');
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.1, 0.085), mat('#8fc3d6', { rough: 0.95 }));
  cloth.position.set(0.022, -0.06, 0.0); // the right hand's palm faces +x
  cloth.name = 'CLEANER_cloth';
  wrist.add(cloth);

  // his round (FI, the main floor): the middle room's tables, the tall table, the lounge's coffee table, and back
  const stops = [
    [-1.3, 1.15, Math.PI, 5], // the first round table (facing it, north)
    [0.3, 1.15, 0, 0],
    [0.3, 2.35, 0, 0],
    [-1.3, 2.35, 0, 5], // the second round table (south)
    [0.3, 2.35, 0, 0],
    [0.3, -0.25, 0, 0],
    [-2.45, -0.4, Math.PI, 6], // the long walnut table
    [0.35, -0.3, 0, 0],
    [1.15, -1.3, Math.PI / 2, 4], // the tall table by the window
    [0.3, -2.4, 0, 0],
    [-1.0, -3.2, 0, 0],
    [-1.0, -5.5, 0, 0],
    [-1.85, -5.5, -Math.PI / 2, 5], // the lounge's coffee table, between the sofas
    [-1.0, -5.5, 0, 0],
    [-1.0, -3.2, 0, 0],
    [0.3, -0.25, 0, 0],
    [0.3, 1.15, 0, 0],
  ];
  stops.forEach(([x, z, ry, wipe], i) => {
    const o = new THREE.Object3D();
    o.name = `CLEANER_stop_${i}`;
    o.position.set(x, FI, z);
    o.rotation.y = ry;
    o.userData = { wipe };
    root.add(o);
  });
}
