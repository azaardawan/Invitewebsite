import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { Roam, WALKS } from '../../themes/museum-for-two/v1/engine/roam';

const canvas = { width: 1, height: 1 } as HTMLCanvasElement;
const DT = 1 / 30;

async function roomOf(id: number) {
  const file = gunzipSync(readFileSync(`themes/museum-for-two/v1/assets/models/rooms/${String(id).padStart(2, '0')}.glb`));
  const { scene } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer, '');
  return scene;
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
    const roam = new Roam(await roomOf(id), pair, WALKS[id]!, canvas);
    for (const [name, spot] of Object.entries(WALKS[id]!.spots)) {
      if (name === 'door') roam.open = true;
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
    }
  }, 30_000);

  it('the joystick leads them, they stop at the exhibit and the closed gate, and stand still after', async () => {
    const pair = new T.Group();
    const roam = new Roam(await roomOf(4), pair, WALKS[4]!, canvas);
    roam.steer(0, -1);
    run(roam, 4);
    // Up is into the room, as far as the dinosaur's base and plate.
    expect(pair.position.z).toBeLessThan(0.9);
    expect(pair.position.z).toBeGreaterThan(-0.9);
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
      expect(Math.abs(pair.position.x)).toBeLessThan(3.1);
      expect(pair.position.z).toBeGreaterThan(-4.4);
      expect(pair.position.z).toBeLessThan(5);
    }
  }, 30_000);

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
});
