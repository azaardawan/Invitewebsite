import type { DanceKey, GiftKey, Museum } from './data';

export type Scenes = readonly (HTMLCanvasElement | null)[];

/** What the visit asks of the museum around it: the 3D stage (`stage.ts`), or pictures where there is no 3D (`flat.ts`). */
export interface Scene {
  readonly flat: boolean;
  reduced: boolean;
  /** The room's surprise has been shown (the curtain is open, the glass lifted…). */
  revealed: boolean;
  dance: DanceKey;
  init(progress: (share: number) => void): Promise<void>;
  dispose(): void;
  redraw(): void;
  dress(m: Museum): void;
  intro(): void;
  /** At the doors: the `n`th «No», or the «Yes» (3D only). */
  plead?(answer: number | 'yes'): void;
  /** `scenes`: the customer's photos for the little stages of room 9, by dream (null: its own little world). */
  place(id: number, m: Museum, photo: HTMLCanvasElement | null, scenes?: Scenes): Promise<void>;
  /** Room `room` comes next: it is downloaded while they are here (3D only). */
  ahead?(room: number, dance: DanceKey, gift: GiftKey): void;
  /** The next dream shown is this one (from 0). */
  reveal(dream: number): void;
  displayGift(key: GiftKey, name: string): Promise<void>;
  carry(): void;
  drop(): void;
  openGate(n: number): Promise<void>;
  /** On to the next room. True: they walked into it, and are there (3D only; else the visit places them in it). */
  path(): Promise<boolean>;
  /** The next room is built behind the doorway at the end of this one's way on, to be walked into (3D only). */
  join?(m: Museum, photo: () => Promise<HTMLCanvasElement | null>, scenes: () => Promise<Scenes>, gift: GiftKey): void;
  /** They stand before doors that are still closed: the room behind them isn't there yet (3D only). */
  readonly waiting?: boolean;
  /** The letter is folded into its envelope again (3D only). */
  fold?(): Promise<void>;
  /** Room 6 between friends: the guest holds the globe or lets go; how full the meter is (3D only). */
  press?(on: boolean): void;
  filling?: ((level: number) => void) | null;
  /** Which sheet of the letter is read, of how many; the next one or the one before (3D only). */
  readonly sheet?: readonly [at: number, of: number];
  turnSheet?(by: 1 | -1): Promise<void>;
  glide(mode: 'performance' | 'detail' | 'gate' | 'walking', duration: number): Promise<void>;
  /** The rooms are walked freely (3D only, `roam.ts`): the joystick, a finger on the view, and the next place to go. */
  readonly roaming?: boolean;
  steer?(x: number, y: number): void;
  turnView?(dx: number, dy: number): void;
  view?(name: string): void;
  aim?(spot: string | null, arrive?: () => boolean): void;
  goTo?(): void;
  /** Back at a place before something plays there, if they have walked a step or two on. */
  come?(spot: string): Promise<void>;
  /** Tells when they walk on from where they are now, and when they come back. */
  stay?(tell: ((here: boolean) => void) | null): void;
  /** Room 14: the two take their pose for the photograph: a look at each other, or into the camera (3D only). */
  frame?(glance: boolean): Promise<void>;
  snapshot(cutout?: boolean): HTMLCanvasElement | null;
  /** Each of two friends alone, head and shoulders, nothing behind them. */
  faces?(): HTMLCanvasElement[] | null;
}
