import { ATTACHED_PHOTO_PLACE } from '@/theme-sdk';

/** The customer's photo for each dream (room 9): its place among their photos (manifest `photos.attached`). */
export const DREAM_PLACES = [0, 1, 2].map((i) => ATTACHED_PHOTO_PLACE + i);
