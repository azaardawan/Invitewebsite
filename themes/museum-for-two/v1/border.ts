import type { ThemeBorderSpec } from '@/theme-sdk';
import corner from './assets/corner.svg';

/** A brass fan in the top right corner, turned in the bottom left (the owner can replace it in Admin). */
export const FAN_BORDER: ThemeBorderSpec = { kind: 'corners', src: corner.src, size: 44, inset: 6 };
