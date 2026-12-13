import type { ThemeBorderSpec } from '@/theme-sdk';
import pearls from './assets/pearls.webp';

/** The curtains' double pearl strand down both edges: the same on the invitation, the card and the keepsake. */
export const PEARL_BORDER: ThemeBorderSpec = { kind: 'strips', src: pearls.src, size: 9, inset: 22 };
