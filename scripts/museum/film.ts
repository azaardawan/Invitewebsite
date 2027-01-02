/** The film of a room (film.cjs): the real stage, one picture at a time on its own clock, without the ring and the arrow. */
import { Stage } from '../../themes/museum-for-two/v7/engine/stage';
import * as art from '../../themes/museum-for-two/v7/engine/pixels';
import { museumOf } from '../../themes/museum-for-two/v7/museum';
import { FRIENDS_TEXTS, wordsFor } from '../../themes/museum-for-two/v7/friends-words';
import { WORDING } from '../../themes/museum-for-two/v7/texts';

const FPS = 30;
type Loose = Record<string, unknown>;
type Any = ReturnType<typeof JSON.parse>;

async function film(room: number, { width, height, photo, look }: { width: number; height: number; photo: boolean; look: Record<string, string> }) {
  const send = (window as Any).frame as (jpeg: string) => Promise<void>;
  const word = (key: string) => {
    const line = (WORDING as readonly Any[]).find((l) => l.key === key);
    return look[key] ?? (look.mode === 'friends' ? FRIENDS_TEXTS[key]?.en : null) ?? line?.versions?.en ?? line?.ar ?? '';
  };
  const museum = museumOf(word as Any, { you: look.you ?? 'Aram', guest: look.guest ?? 'Noor' } as Any, look.date ?? '', 'ltr');
  const canvas = document.querySelector('canvas')!;
  const stage = new Stage(canvas, 'ltr') as Any;
  stage.resize = () => {};
  await stage.init(() => {});
  stage.renderer.setAnimationLoop(null);
  stage.renderer.setPixelRatio(1);
  stage.renderer.setSize(width, height, false);
  stage.camera.aspect = width / height;

  // Its own clock from here on.
  let now = 0;
  let waiting: FrameRequestCallback[] = [];
  performance.now = () => now;
  window.requestAnimationFrame = (fn) => waiting.push(fn);
  const own = stage.look.bind(stage);
  let count = 0;
  /** Not filmed, only played. */
  let dark = false;
  // few=15: one picture in fifteen, to look at the poses quickly.
  const few = Number(look.few ?? 1);
  const draw = stage.renderer.render.bind(stage.renderer);
  let tick = 0;
  const shoot = async () => {
    const skipped = dark || tick++ % few !== 0;
    stage.renderer.render = skipped ? () => {} : draw;
    now += 1000 / FPS;
    const due = waiting;
    waiting = [];
    for (const fn of due) fn(now);
    stage.tick(1 / FPS);
    if (skipped) return;
    await send(canvas.toDataURL('image/jpeg', 0.95).split(',')[1]!);
    count++;
  };
  const hold = async (seconds: number) => {
    for (let i = 0; i < seconds * FPS; i++) await shoot();
  };
  const during = async (scene: Promise<unknown>, most = 40) => {
    let over = false;
    void scene.then(() => (over = true));
    for (let i = 0; !over && i < most * FPS; i++) await shoot();
    if (!over) throw new Error('the scene never ended');
  };
  /** form=<name>: one picture for the customer's form instead of a film; `at` seconds into the scene, `from`, `to` and `fov` for a camera of its own. */
  const keep = async (name: string) => {
    if (look.from) {
      const [from, to] = [look.from, look.to!].map((v) => v.split(',').map(Number));
      own(...from!, ...to!, Number(look.fov ?? 40));
    }
    if (look.alone) stage.pair.visible = stage.second.visible = false;
    draw(stage.scene, stage.camera);
    await (window as Any).keep(name, canvas.toDataURL('image/png').split(',')[1]!);
  };
  const walk = async (spot: string, most = 30, until: () => boolean = () => false) => {
    let there = false;
    stage.aim(spot, () => (there = true));
    stage.goTo();
    for (let i = 0; !there && !until(); i++) {
      if (i > most * FPS) throw new Error(`never reached ${spot}`);
      await shoot();
    }
  };
  /** Filmed from in front as they walk. */
  let ahead: { x: number; z: number } | null = null;
  const front = (on: boolean) => {
    ahead = null;
    stage.look = on
      ? () => {
          const { x, z } = stage.pair.position;
          const y = stage.pair.position.y;
          const turn = stage.pair.rotation.y;
          const goal = { x: x + Math.sin(turn) * 2.7 + Math.cos(turn) * 0.7, z: z + Math.cos(turn) * 2.7 - Math.sin(turn) * 0.7 };
          ahead ??= goal;
          ahead.x += (goal.x - ahead.x) * 0.07;
          ahead.z += (goal.z - ahead.z) * 0.07;
          own(ahead.x, 1.4 + y, ahead.z, x, 0.95 + y, z, 47, 1.9);
        }
      : own;
    if (!on) stage.roam?.cutTo();
  };

  let painting: HTMLCanvasElement | null = null;
  if (photo) painting = art.oil((await art.loadPicture('photo'))!);
  await stage.place(room, museum, painting);
  for (const o of [stage.roam.mark, stage.roam.arrow]) Object.defineProperty(o, 'visible', { get: () => false, set: () => {} });

  // The next room, behind its doorway.
  stage.join(museum, async () => painting, async () => [], (look.gift ?? (look.mode === 'friends' ? 'duck' : 'bear')) as Any);
  await stage.next?.ready;

  if (look.form) {
    dark = true;
    if (room > 12) await stage.displayGift((look.gift ?? 'duck') as Any, look.guest ?? 'Noor');
    if (room === 14) stage.carry();
    if (look.at !== 'door') {
      await walk('exhibit', 60);
      stage.view('exhibit');
      await hold(1);
      const scenes = look.at === '0' ? [] : [() => stage.glide('performance', 1320), ...(look.then === 'detail' ? [() => stage.glide('detail', 1320)] : look.then === 'frame' ? [() => stage.frame(false)] : [])];
      for (const [i, scene] of scenes.entries()) {
        const over = scene();
        if (i === scenes.length - 1 && look.at) {
          void over;
          await hold(Number(look.at));
        } else await during(over);
      }
    }
    await keep(look.form);
    if (look.keepsakes) {
      // Room 14's: the two cut out, two friends' matching pictures, the gift's sticker and the passport.
      stage.renderer.render = draw;
      if (museum.friends) art.stampsFor({ duck: look.giant === 'duck' });
      await art.loadArt();
      const out = (name: string, c: HTMLCanvasElement) => (window as Any).keep(`${look.form}-${name}`, c.toDataURL('image/png').split(',')[1]!);
      const names = [museum.you, museum.guest];
      const dir = look.dir === 'rtl' ? 'rtl' : 'ltr';
      await out('couple', art.expand(art.outlined(stage.snapshot(true)), 9));
      for (const [i, face] of (stage.faces() ?? []).entries()) await out(`friend${i + 1}`, art.avatar(face, i as 0 | 1, names[i]!, dir));
      await out('gift', art.namedGift((look.gift ?? 'duck') as Any, museum.guest, museum));
      const words = wordsFor(dir === 'rtl' ? 'ar' : 'en', Boolean(museum.friends)) as Any;
      await out('passport', art.passport({ front: words.passportFront, back: words.passportBack, names: names.join(' & '), occasion: museum.friends ? words.titles[museum.friends.title] : words.occasion, date: words.admission, done: words.allMemories, number: String, dir }, 'both', 14, stage.snapshot(), {}));
    }
    return 1 / FPS;
  }
  if (look.way) {
    // Only the way on: from the stamp by the open gate to the doorway, and through it into the next room (way=1).
    dark = true;
    if (room === 13) await stage.displayGift((look.gift ?? (look.mode === 'friends' ? 'duck' : 'bear')) as Any, 'Noor');
    if (room === 13) stage.carry();
    stage.revealed = true;
    await during(stage.openGate(room));
    const { stamp, exhibit, door } = stage.roam.plan.spots;
    const [x, z] = (stamp ?? exhibit).at;
    stage.roam.stand(x, z, Math.atan2(door.at[0] - x, door.at[1] - z));
    stage.roam.behind();
    await hold(1);
    dark = false;
    await hold(0.3);
    await walk('door', 40);
    await during(stage.path());
    await hold(0.8);
    return count / FPS;
  }
  await hold(1.8);
  if (room === 1) {
    // scene=1: only what happens there, for a quick look.
    dark = Boolean(look.scene);
    await walk('exhibit');
    dark = false;
    await during(stage.glide('performance', 1320));
    await hold(0.8);
    front(true);
    const doors = stage.openGate(room);
    await walk('door', 30, () => stage.pair.position.z < -1.9);
    void doors;
    front(false);
    await walk('door');
  } else if (room === 3) {
    // The silk stands where a camera in front of them would be.
    await walk('exhibit');
    stage.view('exhibit');
    await during(stage.glide('performance', 1320));
    await hold(2.2);
    await walk('stamp');
    void stage.openGate(room);
    await hold(0.9);
    await walk('door', 40);
  } else if (room === 4) {
    // Behind them first, the footprints coming up ahead; then from in front.
    await walk('exhibit', 30, () => stage.pair.position.x > -4.2);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.x > 1.2);
    front(false);
    await walk('exhibit');
    await during(stage.glide('performance', 1320));
    await hold(2.4);
    await walk('stamp');
    const doors = stage.openGate(room);
    await hold(2.3);
    void doors;
    await walk('door', 40);
  } else if (room === 5) {
    // Behind them up the runner, from in front between the knights, and to the two stars.
    await walk('exhibit', 30, () => stage.pair.position.z < 3.4);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < -0.4);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(2);
    await during(stage.glide('performance', 1320));
    await hold(2.2);
    await walk('stamp');
    const doors = stage.openGate(room);
    await hold(3);
    void doors;
    await walk('door', 40);
  } else if (room === 6) {
    // Behind them towards the globe; each round it to their side; behind it hand in hand, and out between the two lights.
    await walk('exhibit');
    stage.view('ready');
    await hold(1.5);
    await during(stage.glide('performance', 1320));
    if (museum.friends) {
      // The friendship meter: held for a second, let go, held again.
      await hold(0.6);
      const full = stage.glide('detail', 1320);
      stage.press(true);
      await hold(1);
      stage.press(false);
      await hold(0.7);
      stage.press(true);
      await during(full);
    }
    await hold(2);
    await walk('stamp', 40);
    stage.view('gate');
    const doors = stage.openGate(room);
    await hold(2.6);
    void doors;
    await walk('door', 40);
  } else if (room === 7) {
    // Along the two lit lines into the circle; the threads round them, the word; under the heart and out through the beads.
    await walk('exhibit');
    await during(stage.glide('performance', 1320));
    await hold(1);
    await during(stage.glide('detail', 1320));
    await hold(1.8);
    await walk('stamp', 40);
    void stage.openGate(room);
    await hold(2.6);
    await walk('door', 40);
  } else if (room === 8) {
    // Along the runner, from in front past the cabinets, to the desk; the letter, read and folded; round the desk into the lift.
    await walk('exhibit', 30, () => stage.pair.position.z < 4.4);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 2.4);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(1.4);
    await during(stage.glide('performance', 1320));
    await hold(1.2);
    await during(stage.glide('detail', 1320));
    await hold(4);
    // A longer letter: page by page.
    while (stage.sheet[0] + 1 < stage.sheet[1]) {
      await during(stage.turnSheet(1));
      await hold(3.5);
    }
    await during(stage.fold());
    await hold(0.8);
    await walk('stamp', 40);
    const doors = stage.openGate(room);
    await hold(2.2);
    void doors;
    await walk('door', 40);
  } else if (room === 10) {
    // From the star walk to the recliner; the first star, the swans, their words; the whole dome; out to the moonlit terrace.
    await walk('exhibit', 30, () => stage.pair.position.z < 2.9);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 0.9);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(1.4);
    await during(stage.glide('performance', 1320));
    await hold(1.6);
    await during(stage.glide('detail', 850));
    await hold(3);
    stage.view('dome');
    await hold(3.2);
    stage.revealed = true;
    await walk('stamp', 40);
    const doors = stage.openGate(room);
    await hold(2.6);
    void doors;
    await walk('door', 40);
    await hold(2);
  } else if (room === 11) {
    // Between the streams to the dark lantern; the lights run on; the hug; through the gate and the flowers.
    await walk('exhibit', 30, () => stage.pair.position.z < 3.6);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 2.6);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(1.4);
    await during(stage.glide('performance', 1320));
    await hold(2.4);
    await during(stage.glide('detail', 1100));
    await hold(2.6);
    stage.revealed = true;
    await walk('stamp', 40);
    const gate = stage.openGate(room);
    await hold(2.4);
    void gate;
    await walk('door', 40);
    await hold(1);
  } else if (room === 12) {
    // Under the chandeliers to the round floor; the curtain, the dance and the look they share; down the walk between the mirrors.
    await hold(0.8);
    await walk('exhibit', 30, () => stage.pair.position.z < 2.4);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 0.9);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(0.5);
    await during(stage.glide('performance', 1320));
    await hold(1.6);
    stage.revealed = true;
    await walk('stamp', 40);
    const curtain = stage.openGate(room);
    await hold(2.2);
    void curtain;
    await walk('door', 40);
    await hold(1);
  } else if (room === 13) {
    // Between the counters; the display, the gift turning on its stand, the hand-over; the doors, over the bridge to the fountain.
    await stage.displayGift((look.gift ?? (look.mode === 'friends' ? 'duck' : 'bear')) as Any, 'Noor');
    await hold(0.8);
    await walk('exhibit', 30, () => stage.pair.position.z < 2.2);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 0.9);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(1);
    await during(stage.glide('performance', 1320));
    await hold(1.6);
    await during(stage.glide('detail', 1320));
    await hold(1.4);
    stage.revealed = true;
    await walk('stamp', 40);
    const doors = stage.openGate(room);
    await hold(2.2);
    void doors;
    await walk('door', 40, () => stage.pair.position.z < -3.4);
    front(true);
    await walk('door', 40, () => stage.pair.position.z < -4.7);
    front(false);
    await walk('door', 40);
    await hold(1);
  } else if (room === 14) {
    // Under the copper arch onto the bridge; the fountains through the glass, round them, their look, and the photograph.
    await stage.displayGift((look.gift ?? (look.mode === 'friends' ? 'duck' : 'bear')) as Any, 'Noor');
    stage.carry();
    await hold(0.6);
    await walk('exhibit', 30, () => stage.pair.position.z > -3.1);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z > -1.3);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(0.8);
    await during(stage.glide('performance', 1320));
    await hold(1.8);
    await during(stage.frame(false));
    await hold(2.4);
    // The photograph itself, for a moment.
    const still = stage.snapshot();
    const shown = document.createElement('canvas');
    [shown.width, shown.height] = [width, height];
    const g = shown.getContext('2d')!;
    const k = Math.min((width * 0.9) / still.width, (height * 0.86) / still.height);
    for (let i = 0; i < 3 * FPS; i++) {
      g.fillStyle = '#fbf3e2';
      g.fillRect(0, 0, width, height);
      g.drawImage(still, (width - still.width * k) / 2, (height - still.height * k) / 2, still.width * k, still.height * k);
      g.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - i / 14)})`;
      g.fillRect(0, 0, width, height);
      await send(shown.toDataURL('image/jpeg', 0.95).split(',')[1]!);
      count++;
    }
    stage.view('kept');
    await hold(2.4);
  } else if (room === 9) {
    // From the lift to the circle; the three stages, one after another; to the right by the star doors, down the star walk.
    await walk('exhibit', 30, () => stage.pair.position.z < 4.3);
    front(true);
    await walk('exhibit', 30, () => stage.pair.position.z < 2.5);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await hold(1.6);
    for (const dream of [0, 1, 2]) {
      stage.reveal(dream);
      await during(stage.glide('performance', 1320));
      await hold(1.1);
    }
    stage.view('exhibit');
    await hold(1.8);
    await walk('stamp', 40);
    const doors = stage.openGate(room);
    await hold(2.4);
    void doors;
    await walk('door', 40);
  } else {
    front(true);
    await walk('exhibit', 30, () => room === 2 && stage.pair.position.x < 0.9);
    front(false);
    await walk('exhibit');
    stage.view('exhibit');
    await during(stage.glide('performance', 1320));
    await hold(1.6);
    void stage.openGate(room);
    await walk('door', 40);
  }
  // Through the doorway into the next room, and a look at it.
  if (room < 14) {
    await during(stage.path());
    await hold(1.6);
  }
  await hold(0.7);
  return count / FPS;
}
(window as unknown as Loose).film = film;
