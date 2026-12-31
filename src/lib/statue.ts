import { z } from 'zod';

/**
 * A customer's own statue in the museum (room 3), put in place of the usual one by the owner in Admin (2026-12-31). The stored
 * file stands on the ground and is one tall, less for a pose too wide for the circle (src/server/statue/prepare.ts); `size` 1 is then
 * the usual statue's own height, and even the largest size stays inside the silk and under its rail.
 */
export const STATUE_SIZE = { min: 0.6, max: 1.2, step: 0.01 } as const;
/**
 * `size`: 1 = as high as the usual statue; `turn`: degrees round itself, so its front faces the visitors; `colours`: the file's own
 * colours instead of white marble (owner, 2026-12-31).
 */
export type StatueLook = { size: number; turn: number; colours?: boolean };
export const statueLook = z.object({ size: z.number().min(STATUE_SIZE.min).max(STATUE_SIZE.max), turn: z.number().min(-180).max(180), colours: z.boolean().optional() });
/** Which model of the museum the owner replaces on one invitation: room 3's marble couple, or room 4's dinosaur. */
export type StatueSlot = 'statue' | 'beast';
/** Models of ours for the dinosaur's place, chosen in Admin without uploading (owner, 2026-12-31): `public/museum/<key>.glb`, at the size the owner picked. */
export const READY_BEASTS = { duck: { file: 'duck.glb', size: 1.2 } } as const;
export type ReadyBeast = keyof typeof READY_BEASTS;
/** The most an uploaded statue may weigh; what is kept is made small (a few MB). */
export const STATUE_UPLOAD_MB = 100;
