'use client';

import { preload } from 'react-dom';
import { usePathname } from '@/i18n/navigation';

/**
 * The display lettering (Aref Ruqaa) and the header's damask arrive with the page, so a first visit never shows it in a stand-in font first. Not on
 * the home page, which is written in the designer's own typefaces.
 */
export function LetteringPreload({ rtl }: { rtl: boolean }) {
  if (usePathname() !== '/') {
    preload('/album/floral-stone.webp', { as: 'image', fetchPriority: 'high' });
    for (const file of rtl ? ['arabic-700', 'arabic-400'] : ['latin-700', 'latin-400'])
      preload(`/fonts/aref-ruqaa/aref-ruqaa-${file}-normal.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
  return null;
}
