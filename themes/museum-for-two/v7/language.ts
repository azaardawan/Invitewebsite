import { useSyncExternalStore } from 'react';
import type { InvitationLocale } from '@/theme-sdk';
import { FRIENDS_TEXTS } from './friends-words';
import { JOKES, LETTER, TEXTS } from './texts';

/** The museum's languages, each by its own name, its direction and its `lang`. */
export const TONGUES: Record<InvitationLocale, { name: string; dir: 'rtl' | 'ltr'; lang: string }> = {
  ar: { name: 'العربية', dir: 'rtl', lang: 'ar-IQ' },
  en: { name: 'English', dir: 'ltr', lang: 'en' },
  ckb: { name: 'کوردی - سۆرانی', dir: 'rtl', lang: 'ckb-IQ' },
  bdn: { name: 'کوردی - بادینی', dir: 'rtl', lang: 'kmr-Arab-IQ' },
};

/** Our own ready lines are said in the visitor's language; what the customer wrote themselves stays as they wrote it. */
const READY = [...TEXTS.map((t) => t.text), ...JOKES, LETTER, ...Object.values(FRIENDS_TEXTS)];
export function inTongue(text: string, from: InvitationLocale, to: InvitationLocale): string {
  if (from === to || !text) return text;
  return READY.find((t) => t[from] === text.trim())?.[to] ?? text;
}

const EVENT = 'museum-language';
/** Private windows keep it for this visit only. */
const now = new Map<string, InvitationLocale>();
const key = () => `mft:${window.location.pathname}:language`;
function read(): InvitationLocale | null {
  const k = key();
  try {
    const v = now.get(k) ?? window.localStorage.getItem(k);
    return v && v in TONGUES ? (v as InvitationLocale) : null;
  } catch {
    return now.get(k) ?? null;
  }
}
const listen = (tell: () => void) => {
  window.addEventListener(EVENT, tell);
  return () => window.removeEventListener(EVENT, tell);
};
/** The language whoever holds this phone chose at the doors, kept on the device; the customer's own until then. */
export function useTongue(own: InvitationLocale): InvitationLocale {
  return useSyncExternalStore(listen, read, () => null) ?? own;
}
export function chooseTongue(locale: InvitationLocale) {
  now.set(key(), locale);
  try {
    window.localStorage.setItem(key(), locale);
  } catch {
    // Kept above.
  }
  window.dispatchEvent(new Event(EVENT));
}
