import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { pickTexts, STORE_TEXTS } from '@/i18n/client-texts';

/** The order form's and the design preview's own texts, for the pages that have one (the other pages don't download them). */
export async function StoreTexts({ children }: { children: ReactNode }) {
  return <NextIntlClientProvider messages={pickTexts(await getMessages(), STORE_TEXTS)}>{children}</NextIntlClientProvider>;
}
