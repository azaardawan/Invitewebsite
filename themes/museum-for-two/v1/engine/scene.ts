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
  path(): Promise<void>;
  /** The letter is folded into its envelope again (3D only). */
  fold?(): Promise<void>;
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
}
