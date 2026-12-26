'use server';

import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { db } from '@/server/db/client';
import { requestContext } from '@/server/auth/request-context';
import { OrderError } from '@/server/orders/common';
import { createDraft, updateDraft } from '@/server/orders/drafts';
import type { OrderExtras } from '@/server/orders/extras';
import { createOrder } from '@/server/orders/checkout';
import { startPayment } from '@/server/payments/service';
import { markOrderPaid } from '@/server/orders/payment';
import { CUSTOMER_VIEW_LEVEL, customerViewOfDraft, endCustomerView, inCustomerView } from '@/server/storefront/customer-view';
import { fieldValuesFromForm } from '@/catalog/fields';

/** What storefront order forms get back when something needs fixing. Codes are keys under `store`. */
export type OrderFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** What the customer typed, so a failed submit never loses it. */
  values?: Record<string, string>;
};

function str(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === 'string' ? v : '';
}

function fieldValues(form: FormData): Record<string, string> {
  return fieldValuesFromForm(form);
}

/** Everything typed, so a failed submit puts it all back (fields plus the card back). */
function typedValues(form: FormData): Record<string, string> {
  return { ...fieldValues(form), 'cb.title': str(form, 'cb.title'), 'cb.message': str(form, 'cb.message'), occasion: str(form, 'occasion'), stickerShape: str(form, 'stickerShape'), ...(form.has('cardChoicesSent') ? { cardChoices: form.getAll('cardChoices').map(String).join(',') } : {}), bottleSize: str(form, 'bottleSize'), eventKind: str(form, 'eventKind'), eventName: str(form, 'eventName'), birthDateStyle: str(form, 'birthDateStyle'), birthDateDigits: str(form, 'birthDateDigits'), dateLanguage: str(form, 'dateLanguage'), ...wordingValues(form) };
}

/** The changeable-line choices as typed (`w.<key>`, `w.<key>.text`), so a failed submit keeps them. */
function wordingValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (/^(w\.[a-zA-Z0-9]+(\.text)?|s\.[a-zA-Z0-9]+|sw\.[a-zA-Z0-9]+)$/.test(k) && typeof v === 'string') values[k] = v;
  return values;
}

/** The optional order-form sections (card back, signature, colour set); absent sections are left alone. */
function orderExtras(form: FormData): OrderExtras {
  const extras: OrderExtras = {};
  if (form.has('cb.title') || form.has('cb.message')) extras.cardBack = { title: str(form, 'cb.title'), message: str(form, 'cb.message') };
  if (form.has('signature')) extras.signature = str(form, 'signature');
  if (form.has('signature2')) extras.signature2 = str(form, 'signature2');
  if (form.has('signatureStrokes')) extras.signatureStrokes = str(form, 'signatureStrokes');
  if (form.has('signature2Strokes')) extras.signature2Strokes = str(form, 'signature2Strokes');
  if (form.has('palette')) extras.paletteId = str(form, 'palette');
  if (form.has('stickerShape')) extras.stickerShape = str(form, 'stickerShape');
  // Ticked cards (several allowed); the hidden `cardChoicesSent` tells "none ticked" from "no such section".
  if (form.has('cardChoicesSent')) extras.cardChoices = form.getAll('cardChoices').map(String);
  if (form.has('bottleSize')) extras.bottleSize = str(form, 'bottleSize');
  if (form.has('birthDateStyle')) extras.birthDateStyle = str(form, 'birthDateStyle');
  if (form.has('birthDateDigits')) extras.birthDateDigits = str(form, 'birthDateDigits');
  if (form.has('dateLanguage')) extras.dateLanguage = str(form, 'dateLanguage');
  if (form.has('eventKind')) {
    extras.eventKind = str(form, 'eventKind');
    extras.eventName = str(form, 'eventName');
  }
  if (form.has('sb.sent')) extras.signatureBoard = { on: form.get('sb.on') === '1' };
  if (form.has('xc.sent'))
    extras.extraCard = { on: form.get('xc.on') === '1', cardId: str(form, 'xc.card'), choice: str(form, 'xc.choice'), text: str(form, 'xc.text'), qr: { invitation: form.get('xc.qi') === '1', photos: form.get('xc.qp') === '1' } };
  if (form.has('gp.sent')) extras.guestPhotos = { on: form.get('gp.on') === '1', cap: Number(str(form, 'gp.cap')), perGuest: Number(str(form, 'gp.perGuest')) };
  // The design's changeable lines: radio `w.<key>` (ar | lang | custom) and the text `w.<key>.text`.
  for (const [k, v] of form.entries()) {
    const key = /^w\.([a-zA-Z0-9]+)$/.exec(k)?.[1];
    if (key && typeof v === 'string') (extras.wording ??= {})[key] = { choice: v, text: str(form, `w.${key}.text`) };
  }
  // The design's yes/no choices: a hidden `sw.<key>` marks each one shown, the tick box `s.<key>` is on.
  for (const [k] of form.entries()) {
    const key = /^sw\.([a-zA-Z0-9]+)$/.exec(k)?.[1];
    if (key) (extras.switches ??= {})[key] = form.get(`s.${key}`) === '1';
  }
  return extras;
}

function siteLocale(form: FormData): Locale {
  const l = str(form, 'siteLocale');
  return isLocale(l) ? l : 'ar';
}

function invitationLocale(form: FormData, fallback: Locale): Locale {
  const l = str(form, 'invitationLocale');
  return isLocale(l) ? l : fallback;
}

function failure(e: unknown, values?: Record<string, string>): OrderFormState {
  if (e instanceof OrderError) return { error: `errors.${e.code}`, fieldErrors: e.fieldErrors, values };
  throw e;
}

const reviewPath = (locale: Locale, token: string) => getPathname({ locale, href: `/order/${token}` });

/** Step 1: the customer's details become a private draft, then they see it in their theme. */
export async function startOrderAction(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  const locale = siteLocale(form);
  const values = fieldValues(form);
  let token: string;
  try {
    ({ previewToken: token } = await createDraft(
      db(),
      { themeKey: str(form, 'themeKey'), packageId: str(form, 'packageId'), locale: invitationLocale(form, locale), values, extras: orderExtras(form), occasion: str(form, 'occasion') || undefined },
      await requestContext(),
      new Date(),
      // In customer view: the design need not be on sale (a test draft, not counted).
      { test: await inCustomerView(str(form, 'themeKey')) },
    ));
  } catch (e) {
    return failure(e, typedValues(form));
  }
  redirect(reviewPath(locale, token));
}

/** Corrections before paying; the preview link stays the same. */
export async function editDraftAction(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  const locale = siteLocale(form);
  const token = str(form, 'token');
  const values = fieldValues(form);
  try {
    await updateDraft(db(), token, { values, locale: invitationLocale(form, locale), extras: orderExtras(form) }, new Date(), await requestContext());
  } catch (e) {
    return failure(e, typedValues(form));
  }
  redirect(reviewPath(locale, token));
}

/** Step 2: the order is created from the draft; the customer lands on their private receipt. */
export async function placeOrderAction(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  const discount = str(form, 'discount') === 'rewards' ? 'rewards' : 'code';
  const values = { name: str(form, 'name'), phone: str(form, 'phone'), email: str(form, 'email'), coupon: discount === 'code' ? str(form, 'coupon') : '', discount };
  let receiptToken: string;
  let orderId: string;
  let amountIqd: number;
  // A payment that failed or was left (owner, 2026-11-26): this browser placed the order, so pressing pay again from
  // the preview goes back to that order and on to paying it. Only this browser holds the key (never a shared link).
  const jar = await cookies();
  const checkoutCookie = `bahja_co_${createHash('sha256').update(str(form, 'token')).digest('hex').slice(0, 16)}`;
  const earlier = jar.get(checkoutCookie)?.value;
  const idempotencyKey = earlier && /^[A-Za-z0-9_-]{16,64}$/.test(earlier) ? earlier : str(form, 'idempotencyKey');
  // In customer view (owner, 2026-12-26): a test order, paid at once, no real payment.
  const viewer = await customerViewOfDraft(str(form, 'token'));
  try {
    ({ receiptToken, orderId, amountIqd } = await createOrder(
      db(),
      {
        previewToken: str(form, 'token'),
        customer: values,
        acceptedTerms: form.get('terms') === 'on',
        idempotencyKey,
        // One discount: the code, or the customer's rewards (checked again on the server).
        couponCode: values.coupon,
        useRewards: discount === 'rewards' && form.get('useRewards') === '1',
        rewardsProof: discount === 'rewards' ? str(form, 'rewardsProof') : null,
      },
      await requestContext(),
      new Date(),
      viewer ? { test: CUSTOMER_VIEW_LEVEL } : {},
    ));
  } catch (e) {
    return failure(e, values);
  }
  if (viewer) {
    await markOrderPaid(db(), orderId, { kind: 'TEST', adminId: viewer });
    redirect(`/r/${receiptToken}`);
  }
  jar.set(checkoutCookie, idempotencyKey, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  // A 100% coupon: already paid and published, nothing to collect.
  if (amountIqd === 0) redirect(`/r/${receiptToken}`);
  // Straight on to WAYL; if that isn't possible right now, the receipt page offers "Pay now".
  const pay = await startPayment(db(), orderId).catch((e) => {
    console.error('[payments] start after checkout failed', e);
    return { kind: 'error' as const };
  });
  if (pay.kind === 'redirect') redirect(pay.url);
  redirect(`/r/${receiptToken}${pay.kind === 'error' ? '?pay=error' : ''}`);
}


/** «Leave customer view»: this browser back to the website as it is. */
export async function leaveCustomerViewAction() {
  await endCustomerView();
  redirect('/admin');
}
