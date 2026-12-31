import { readFileSync } from 'node:fs';
import * as T from 'three';
import { figure, type Body } from '../../themes/museum-for-two/v6/engine/dance';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { RISEN, thread } from '../../themes/museum-for-two/v6/engine/woven';
import { inflate, unpack } from '../../themes/museum-for-two/v6/engine/unpack';
import { contact, GLOBE } from '../../themes/museum-for-two/v6/engine/globe';
import { arrange, CREST, DESK, FOSSIL, CIRCLE, PLASMA, PULL, Roam, stages, TASSEL, THEATER, WALKS } from '../../themes/museum-for-two/v6/engine/roam';

const canvas = { width: 1, height: 1 } as HTMLCanvasElement;
const DT = 1 / 30;

async function roomOf(id: number) {
  const file = await inflate(new Uint8Array(readFileSync(`themes/museum-for-two/v6/assets/models/rooms/${id === 12 ? '12-govend' : String(id).padStart(2, '0')}.glb`)));
  const { scene } = await new GLTFLoader().parseAsync(unpack(file), '');
  arrange(scene, WALKS[id]!);
  return scene;
}
/** What the room does at its exhibit: the curtain is gathered. */
function reveal(room: T.Object3D) {
  for (const o of room.children) {
    if (/_Drape[LR]$/.test(o.name)) o.visible = false;
  }
}
function run(roam: Roam, seconds: number, until: () => boolean = () => false) {
  for (let t = 0; t < seconds; t += DT) {
    roam.step(DT, false);
    if (until()) return true;
  }
  return false;
}

describe('Museum for Two: walking freely', () => {
  beforeAll(() => {
    (globalThis as { self?: unknown }).self ??= globalThis;
  });

  it.each(Object.keys(WALKS).map(Number))('room %i: every place can be walked to from the one before, the door last', async (id) => {
    const pair = new T.Group();
    const room = await roomOf(id);
    const roam = new Roam(room, pair, WALKS[id]!, canvas);
    for (const [name, spot] of Object.entries(WALKS[id]!.spots)) {
      if (name === 'door') roam.open = true;
      // The knights' swords are lifted out of the way.
      if (name === 'door' && id === 5) {
        for (const o of room.children) if (/_Sword[LR]$/.test(o.name)) o.visible = false;
        roam.reread();
      }
      let there = false;
      roam.aim(name, () => (there = true));
      roam.goTo(false);
      // Walked, not put there.
      expect(there).toBe(false);
      let jump = 0;
      const last = pair.position.clone();
      run(roam, 25, () => {
        if (last.lengthSq()) jump = Math.max(jump, Math.hypot(pair.position.x - last.x, pair.position.z - last.z));
        last.copy(pair.position);
        return there;
      });
      expect(there, name).toBe(true);
      expect(jump, name).toBeLessThan(0.06);
      expect(Math.hypot(pair.position.x - spot.at[0], pair.position.z - spot.at[1])).toBeLessThan(0.6);
      if (name === 'exhibit') {
        reveal(room);
        roam.reread();
      }
    }
  }, 30_000);

  it('the joystick leads them, they stop at the exhibit and the closed gate, and stand still after', async () => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(6), pair, WALKS[6]!, canvas);
    roam.steer(0, -1);
    run(roam, 6);
    // Up is into the room, as far as the globe's stand.
    expect(pair.position.z).toBeLessThan(1.6);
    expect(pair.position.z).toBeGreaterThan(0.9);
    roam.steer(0, 0);
    run(roam, 1.5);
    const rest = pair.position.clone();
    expect(roam.step(DT, false).gait).toBe(0);
    run(roam, 1);
    expect(pair.position.distanceTo(rest)).toBeLessThan(0.001);
    // Any way they are led, for a while: never out of the room or through the gate.
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5);
      expect(Math.abs(pair.position.x)).toBeLessThan(3.35);
      expect(pair.position.z).toBeGreaterThan(-4);
      expect(pair.position.z).toBeLessThan(5.75);
      // Never into the stand.
      expect(Math.hypot(pair.position.x, pair.position.z)).toBeGreaterThan(0.95);
    }
  }, 30_000);

  it.each([
    [10, (x: number, z: number) => Math.abs(x) < 1.1 && z > 0.65 && z < 1.75],
    [11, (x: number) => Math.abs(x) > 0.82],
  ] as const)('room %i: led any way, never into the recliner, the lanterns or the streams, nor through the shut gate', async (id, solid) => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(id), pair, WALKS[id]!, canvas);
    const { z } = WALKS[id]!.bounds!;
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5, () => {
        const { x, z: at } = pair.position;
        expect(solid(x, at), `${x}, ${at}`).toBe(false);
        expect(at).toBeGreaterThan(z[0] - 0.1);
        expect(at).toBeLessThan(z[1] + 0.1);
        return false;
      });
    }
  }, 30_000);

  it('they dance with real steps: the foot that carries never slides, the hands stay together, and nobody is stretched', () => {
    // The joints as the two were made (metres, z up), and how the held hands hang as they walk.
    const [m, w] = [
      { Hips: [-0.264, 0, 1.02], Chest: [-0.264, 0, 1.19], Head: [-0.264, 0, 1.66], SleeveR: [-0.4534, 0, 1.5062], SleeveL: [-0.0746, 0, 1.5062], ThighR: [-0.3471, 0, 1.02], ThighL: [-0.1809, 0, 1.02], FootR: [-0.3471, 0, 0.07], FootL: [-0.1809, 0, 0.07] },
      { Hips: [0.264, 0, 0.94], Chest: [0.264, 0, 1.14], Head: [0.264, 0, 1.5076], SleeveR: [0.1232, 0, 1.3961], SleeveL: [0.4048, 0, 1.3961], ThighR: [0.1893, 0, 0.94], ThighL: [0.3387, 0, 0.94], FootR: [0.1893, 0, 0.09], FootL: [0.3387, 0, 0.09] },
    ].map((o) => new Map(Object.entries(o).map(([k, p]) => [k, new T.Vector3(...(p as [number, number, number]))])));
    const at = { p: new T.Vector3(0, -0.13, 0.91), q: new T.Quaternion() };
    const hand = (x: number) => ({ p: new T.Vector3(x, -0.112, 0.969), q: new T.Quaternion() });
    const bodies = { man: { heads: m!, inner: 'L', held: { Hold: at, at, HandL: hand(-0.046) } }, woman: { heads: w!, inner: 'R', held: { Hold: at, at, HandR: hand(0.05) } } } as Record<'man' | 'woman', Body>;
    const reach = { man: { leg: 0.95, arm: 0.559 }, woman: { leg: 0.85, arm: 0.494 } };
    for (const dance of ['govend', 'chobi', 'waltz'] as const) {
      const was: Record<string, T.Vector3> = {};
      let far = 0;
      for (let i = 0; i <= 900; i++) {
        const now = { t: i / 900, arms: 1, look: Math.max(0, (i - 800) / 100) };
        const two = { man: figure(dance, bodies.man, -1, now), woman: figure(dance, bodies.woman, 1, now) };
        expect(two.man.spots.Hold!.p.distanceTo(two.woman.spots.Hold!.p), dance).toBeLessThan(1e-6);
        for (const who of ['man', 'woman'] as const) {
          const { spots, feet } = two[who];
          const { heads, inner } = bodies[who];
          const hips = spots.Hips!;
          far = Math.max(far, Math.abs(hips.p.x - (who === 'man' ? -1 : 1) * 0.36));
          const moved = (['L', 'R'] as const).map((k) => {
            const old = was[who + k];
            was[who + k] = feet[k].p.clone();
            const hip = heads.get(`Thigh${k}`)!.clone().sub(heads.get('Hips')!).applyQuaternion(hips.q).add(hips.p);
            expect(hip.distanceTo(feet[k].p), `${dance} ${who} leg ${i}`).toBeLessThan(reach[who].leg);
            return old ? old.distanceTo(feet[k].p) : 0;
          });
          // One of the two always carries (as they turn to each other at the very end, both settle).
          if (i < 830) expect(Math.min(...moved), `${dance} ${who} feet ${i}`).toBeLessThan(0.0025);
          const shoulder = heads.get(`Sleeve${inner}`)!.clone().sub(heads.get('Hips')!).applyQuaternion(spots.Chest!.q).add(hips.p);
          expect(shoulder.distanceTo(spots[`Hand${inner}`]!.p), `${dance} ${who} arm ${i}`).toBeLessThan(reach[who].arm + 0.01);
        }
        if (dance === 'waltz') expect(two.man.spots.HandR!.p.distanceTo(two.woman.spots.HandL!.p)).toBeLessThan(0.1);
      }
      expect(far, dance).toBeGreaterThan(0.08);
    }
  });

  it('the words of a place go as they walk on, and are there again when they come back', async () => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(6), pair, WALKS[6]!, canvas);
    const told: boolean[] = [];
    let there = false;
    roam.aim('exhibit', () => (there = true));
    roam.goTo(false);
    run(roam, 15, () => there);
    roam.stay((here) => told.push(here));
    roam.steer(0, 1);
    run(roam, 1);
    // Time enough to read them.
    expect(told).toEqual([]);
    run(roam, 2);
    expect(told).toEqual([false]);
    roam.steer(0, 0);
    roam.aim('exhibit');
    roam.goTo(false);
    run(roam, 15, () => told.length > 1);
    expect(told).toEqual([false, true]);
  });

  it('a stamp offered where they already stand is seen, and theirs after a step; round the ring into the doorway counts as on it', async () => {
    const at = WALKS[6]!.spots.stamp!.at;
    const roam = new Roam(await roomOf(6), new T.Group(), WALKS[6]!, canvas);
    roam.stand(at[0], at[1] + 0.3, Math.PI);
    let there = 0;
    roam.aim('stamp', () => Boolean(++there));
    run(roam, 1);
    roam.frame(1 / 30, false, 0, false, () => {});
    const { mark, stamp } = roam as unknown as { mark: T.Group; stamp: T.Object3D };
    expect([there, mark.visible, stamp.visible]).toEqual([0, true, true]);
    roam.steer(0, -1);
    run(roam, 1.5, () => there > 0);
    expect(there).toBe(1);
    roam.steer(0, 0);
    // The doorway: only when that is where they were going, and again until the visit answers.
    let asked = 0;
    roam.aim('stamp', () => (asked += 100) > 0);
    roam.stand(3, 0, 0);
    roam.reached('door');
    run(roam, 0.5);
    expect(asked).toBe(0);
    roam.aim('door', () => ++asked > 2);
    roam.reached('door');
    run(roam, 0.5);
    expect(asked).toBe(3);
  });

  it('a push of the joystick takes over from the button', async () => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(4), pair, WALKS[4]!, canvas);
    let there = false;
    roam.aim('stamp', () => (there = true));
    roam.goTo(false);
    run(roam, 0.5);
    roam.steer(0, 1);
    run(roam, 0.3);
    roam.steer(0, 0);
    run(roam, 12);
    expect(there).toBe(false);
  });

  it('the marble couple: whoever the guest is, their free hand comes to the tassel; then down the stair by the gate', async () => {
    const plan = WALKS[3]!;
    for (const who of ['man', 'woman'] as const) {
      const pair = new T.Group();
      const spot = PULL[who].spot;
      const roam = new Roam(await roomOf(3), pair, { ...plan, spots: { ...plan.spots, exhibit: spot } }, canvas);
      roam.walkTo(...spot.at, spot.face!);
      run(roam, 15, () => roam.still);
      const { x, z, heading } = roam.place;
      const [dx, dz] = [TASSEL[0] - x, TASSEL[1] - z];
      const [ahead, aside] = [dx * Math.sin(heading) + dz * Math.cos(heading), dx * Math.cos(heading) - dz * Math.sin(heading)];
      expect(ahead, who).toBeCloseTo(0.42, 1);
      // His right hand, her left one: the hands that aren't held.
      expect(aside, who).toBeCloseTo(who === 'man' ? -0.415 : 0.4, 1);
      roam.open = true;
      let there = false;
      let step = 0;
      let y = pair.position.y;
      roam.aim('door', () => (there = true));
      roam.goTo(false);
      run(roam, 25, () => {
        step = Math.max(step, Math.abs(pair.position.y - y));
        y = pair.position.y;
        // Never through the silk's rail.
        expect(Math.hypot(pair.position.x, pair.position.z + 0.255)).toBeGreaterThan(1.6);
        return there;
      });
      expect(there).toBe(true);
      expect(pair.position.y).toBeLessThan(-1.2);
      expect(step).toBeLessThan(0.06);
    }
  }, 30_000);

  it('the dinosaur hall: led any way, never into the skeleton; the footprints lie on the way, and the tunnel opens only by the gate', async () => {
    const pair = new T.Group();
    const plan = WALKS[4]!;
    const roam = new Roam(await roomOf(4), pair, plan, canvas);
    // Up is on along the hall: by the button they walk on the footprints, more or less.
    let there = false;
    let aside = 0;
    roam.aim('exhibit', () => (there = true));
    roam.goTo(false);
    run(roam, 25, () => {
      const i = Math.max(0, Math.min(15, Math.round((pair.position.x + 8.257) / 0.758)));
      aside = Math.max(aside, Math.abs(pair.position.z - FOSSIL.print(i)[1]));
      return there;
    });
    expect(there).toBe(true);
    expect(aside).toBeLessThan(1.4);
    const { x, z } = pair.position;
    expect(Math.hypot(x - FOSSIL.stop[0], z - FOSSIL.stop[1])).toBeLessThan(0.5);
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5, () => {
        const { x: X, z: Z } = pair.position;
        expect(Math.abs(X)).toBeLessThan(8.35);
        expect(Z).toBeLessThan(4.35);
        // The skeleton's island, and its plaque.
        expect(X > -5.3 && X < 4 && Z < 1.2 && Z > -1.4).toBe(false);
        return false;
      });
    }
    roam.steer(0, 0);
    there = false;
    roam.open = true;
    roam.aim('door', () => (there = true));
    roam.goTo(false);
    run(roam, 30, () => there);
    expect(pair.position.x).toBeGreaterThan(13.5);
  }, 30_000);

  it('the hall of knights: led any way, never into a knight nor past the crest until it is joined; then under the swords', async () => {
    const pair = new T.Group();
    const plan = WALKS[5]!;
    const room = await roomOf(5);
    const roam = new Roam(room, pair, plan, canvas);
    roam.fence = CREST.fence;
    const knights = [-2.464, 0.022, 2.526, 5.161].flatMap((y) => [-2.283, 2.283].map((x) => [x, -y] as const));
    roam.steer(0, -1);
    run(roam, 14);
    // Straight on up the runner, to the two halves.
    expect(pair.position.z).toBeLessThan(-3.3);
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5, () => {
        const { x, z } = pair.position;
        // The foot of the stone (0.69), and from the middle of the two to the outer foot.
        for (const [a, b] of knights) expect(Math.hypot(x - a, z - b)).toBeGreaterThan(1.05);
        expect(z).toBeGreaterThanOrEqual(CREST.fence);
        expect(z).toBeLessThan(7.25);
        return false;
      });
    }
    roam.steer(0, 0);
    roam.fence = -Infinity;
    room.children.filter((o) => /_Sword[LR]$/.test(o.name)).forEach((o) => (o.visible = false));
    roam.reread();
    let there = false;
    roam.open = true;
    roam.aim('door', () => (there = true));
    roam.goTo(false);
    run(roam, 30, () => there);
    expect(pair.position.z).toBeLessThan(-11.5);
  }, 30_000);

  it('the love letter: led any way, never into the desk or the cabinets, nor in the lift before the stamp; then round the desk into it', async () => {
    const pair = new T.Group();
    const plan = WALKS[8]!;
    const roam = new Roam(await roomOf(8), pair, plan, canvas);
    const clear = () => {
      const { x, z } = pair.position;
      expect(Math.abs(x)).toBeLessThanOrEqual(2.9);
      // The desk: 2.56 by about 1.4 metres, and their feet.
      expect(Math.abs(x) < 1.3 && Math.abs(z) < 0.75).toBe(false);
      return false;
    };
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5, () => {
        expect(pair.position.z).toBeGreaterThanOrEqual(-3.3);
        return clear();
      });
    }
    roam.steer(0, 0);
    for (const at of ['exhibit', 'stamp', 'door'] as const) {
      let there = false;
      if (at === 'door') roam.open = true;
      roam.aim(at, () => (there = true));
      roam.goTo(false);
      run(roam, 30, () => clear() || there);
      expect(there, at).toBe(true);
      if (at === 'exhibit') expect(pair.position.z).toBeGreaterThan(DESK.near);
    }
    // Both of them inside, before its back wall.
    expect(pair.position.z).toBeLessThan(-5);
    expect(pair.position.z).toBeGreaterThan(-5.9);
  }, 30_000);

  it('the future memories: only the stages that have a dream, side by side in the middle, whichever are left empty', () => {
    const gap = THEATER.apart;
    expect(stages(['a', 'b', 'c'])).toEqual([-gap, 0, gap]);
    // The middle one left out: the two others close up.
    expect(stages(['a', '', 'c'])).toEqual([-gap / 2, null, gap / 2]);
    expect(stages(['a', 'b', ''])).toEqual([-gap / 2, gap / 2, null]);
    expect(stages(['', 'b', 'c'])).toEqual([null, -gap / 2, gap / 2]);
    for (const i of [0, 1, 2]) expect(stages([0, 1, 2].map((j) => (i === j ? 'a' : '')))[i]).toBe(0);
    // Nothing written yet: the room as it is, its curtains down.
    expect(stages(['', '', ''])).toEqual([-gap, 0, gap]);
  });

  it('the future memories: led any way, never into a stage, nor through the star doors before the key', async () => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(9), pair, WALKS[9]!, canvas);
    for (let i = 0; i < 40; i++) {
      roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
      run(roam, 1.5, () => {
        expect(pair.position.z).toBeGreaterThan(-0.95);
        expect(Math.abs(pair.position.x)).toBeLessThan(4.35);
        return false;
      });
    }
    roam.steer(0, 0);
    roam.open = true;
    let there = false;
    roam.aim('door', () => (there = true));
    roam.goTo(false);
    run(roam, 30, () => there);
    expect(there).toBe(true);
    // Down the star walk, between its walls.
    expect(pair.position.x).toBeGreaterThan(9.4);
    expect(Math.abs(pair.position.z - 1.27)).toBeLessThan(0.95);
  }, 30_000);

  it('the souvenir boutique: led any way, never into the counters or the stand (on either side), nor onto the bridge before the doors', async () => {
    for (const side of [-1, 1]) {
      const pair = new T.Group();
      const room = await roomOf(13);
      const stand = room.children.find((o) => o.name.endsWith('_Stand'))!;
      stand.position.x = side * 0.427;
      const roam = new Roam(room, pair, WALKS[13]!, canvas);
      let there = false;
      roam.aim('exhibit', () => (there = true));
      roam.goTo(false);
      run(roam, 30, () => there);
      expect(there).toBe(true);
      expect(Math.hypot(pair.position.x, pair.position.z + 0.2)).toBeLessThan(0.45);
      for (let i = 0; i < 40; i++) {
        roam.steer(Math.sin(i * 2.4), Math.cos(i * 1.7));
        run(roam, 1.5, () => {
          expect(pair.position.z).toBeGreaterThan(-2.8);
          expect(Math.abs(pair.position.x)).toBeLessThan(1.32);
          expect(Math.hypot(pair.position.x - side * 0.427, pair.position.z - 0.557)).toBeGreaterThan(0.334);
          return false;
        });
      }
      roam.steer(0, 0);
      roam.open = true;
      there = false;
      roam.aim('door', () => (there = true));
      roam.goTo(false);
      run(roam, 40, () => there);
      expect(there).toBe(true);
      expect(pair.position.z).toBeLessThan(-5);
      expect(Math.abs(pair.position.x)).toBeLessThan(0.45);
    }
  }, 30_000);

  it('the woven lights: two threads, each other\'s mirror, from their shoes to one point over the heart', () => {
    const [left, right] = [thread(-1), thread(1)];
    expect(left).toHaveLength(right.length);
    // They leave the floor inside the circle, one each side of where the two stand.
    for (const p of [left[0]!, right[0]!]) expect(Math.hypot(p.x - CIRCLE[0], p.z - CIRCLE[1])).toBeLessThan(0.4);
    left.forEach((p, i) => {
      expect(p.x).toBeCloseTo(-right[i]!.x, 5);
      expect(p.y).toBeCloseTo(right[i]!.y, 5);
      expect(p.y).toBeGreaterThan(0.01);
    });
    // Walking out, what is left of them hangs over their heads.
    for (const p of [...left, ...right].filter((_, i) => (i % left.length) / (left.length - 1) >= RISEN)) expect(p.y).toBeGreaterThan(2.1);
    expect(left.at(-1)!.distanceTo(right.at(-1)!)).toBeLessThan(0.12);
  });

  it('the plasma globe: each round it on their own side, clear of its stand, a fingertip exactly on the glass', () => {
    for (const way of [PLASMA.there, PLASMA.on]) {
      const curve = new T.CatmullRomCurve3(way.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
      for (const p of curve.getSpacedPoints(60)) {
        // The stand (0.75) and their feet; the two of them never nearer to each other than hand in hand.
        expect(Math.hypot(p.x, p.z)).toBeGreaterThan(1);
        expect(p.x).toBeGreaterThan(0.25);
      }
    }
    expect(PLASMA.on[0]).toEqual(PLASMA.there.at(-1));
    for (const t of [0, 0.25, 0.5])
      for (const side of [-1, 1] as const) {
        const p = contact(side, t);
        expect(p.distanceTo(new T.Vector3(...GLOBE.at))).toBeCloseTo(GLOBE.r, 5);
        expect(Math.sign(p.x)).toBe(side);
      }
  });

  it('the court: the guest walks alone past the one who waits, then the two of them up the stair behind the doors', async () => {
    const pair = new T.Group();
    const plan = WALKS[1]!;
    const roam = new Roam(await roomOf(1), pair, plan, canvas);
    roam.solo({ x: -0.264, z: 0 });
    for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0], [0.7, -0.7]] as const) {
      roam.steer(x, y);
      run(roam, 5, () => {
        const { x: X, z: Z } = pair.position;
        expect(Math.hypot(X + 0.264, Z)).toBeGreaterThan(0.43);
        expect(Math.abs(X)).toBeLessThanOrEqual(5.4);
        expect(Z).toBeGreaterThan(-4.85);
        return false;
      });
    }
    roam.steer(0, 0);
    roam.solo(null);
    roam.stand(0, 0, 0);
    roam.open = true;
    let there = false;
    let step = 0;
    let y = 0;
    roam.aim('door', () => (there = true));
    roam.goTo(false);
    run(roam, 25, () => {
      step = Math.max(step, Math.abs(pair.position.y - y));
      y = pair.position.y;
      return there;
    });
    expect(there).toBe(true);
    // Up the stair, without a jump.
    expect(pair.position.y).toBeGreaterThan(0.6);
    expect(step).toBeLessThan(0.06);
  }, 30_000);
});
