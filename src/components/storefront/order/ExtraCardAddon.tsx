'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { Price } from '../currency';
import type { OrderFormExtras } from './OrderForm';
import { SignaturePad } from './SignaturePad';

type Offer = NonNullable<OrderFormExtras['extraCard']>;

/** The customer's details as typed so far, for the preview (the sample's until then). */
function typed(form: HTMLFormElement | null | undefined): Record<string, string> {
  if (!form) return {};
  const data = new FormData(form);
  // The order form's fields are named `f.<key>`.
  const get = (k: string) => (typeof data.get(`f.${k}`) === 'string' ? String(data.get(`f.${k}`)).trim() : '');
  const plain = (k: string) => (typeof data.get(k) === 'string' ? String(data.get(k)).trim() : '');
  // The occasion picked on the form (a design sold in several) and a wedding's Nishani / henna night / own words.
  // How many signatures are drawn (or kept): they go on the back in place of the names.
  const sg = ['signature', 'signature2'].filter((k) => /^(data:|keep$)/.test(plain(k))).length;
  return { n1: get('person_1_name'), n2: get('person_2_name'), d: get('event_date'), v: get('venue_name'), o: plain('occasion'), ek: plain('eventKind'), ew: plain('eventName'), sg: sg ? String(sg) : '' };
}

/**
 * A separate printable card (owner, 2026-12-06), at the end of the order form: ticked, it opens in place to choose a
 * card (each with its price), the paragraph for its back (a ready one in the invitation's language, or their own words)
 * and the QR codes it shows (the invitation's when the design has one; the guests' photos' when bought), with a live
 * preview (watermarked). The server checks every choice and prices the card again at checkout.
 */
export function ExtraCardAddon({
  offer,
  lang,
  photosOn,
  error,
  required = false,
  occasion = null,
}: {
  offer: Offer;
  lang: Locale;
  photosOn: boolean;
  error?: { card?: string; paragraph?: string; signature?: string };
  /** The order itself (Add ons → Card): always open, no tick box. */
  required?: boolean;
  /** The occasion the invitation is for, when known (the card's welcome follows it). */
  occasion?: string | null;
}) {
  const t = useTranslations('store.extraCard');
  const ts = useTranslations('store.signature');
  const site = useLocale() as Locale;
  const cur = offer.current;
  const [on, setOn] = useState(Boolean(cur) || required);
  const [cardId, setCardId] = useState(cur?.cardId && offer.cards.some((c) => c.id === cur.cardId) ? cur.cardId : offer.cards[0]!.id);
  const card = offer.cards.find((c) => c.id === cardId) ?? offer.cards[0]!;
  const ready = card.paragraphs[lang] ?? card.paragraphs.ar ?? [];
  const initialChoice = cur?.choice ?? (ready.length ? 'ready:0' : 'own');
  const [choice, setChoice] = useState(initialChoice);
  const [own, setOwn] = useState(cur?.choice === 'own' ? cur.paragraph : '');
  const [qi, setQi] = useState(cur ? cur.qr.invitation : offer.online);
  const [qp, setQp] = useState(cur ? cur.qr.photos : true);
  const ref = useRef<HTMLFieldSetElement>(null);
  const [details, setDetails] = useState<Record<string, string>>({});

  // The names, date and venue as the customer types them (a moment after they stop).
  useEffect(() => {
    const form = ref.current?.form;
    if (!form || !on) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = () => setDetails(typed(form));
    read();
    const onInput = () => {
      clearTimeout(timer);
      timer = setTimeout(read, 700);
    };
    form.addEventListener('input', onInput);
    // A signature drawn on a pad (no input event: the pad sets its hidden field when the finger lifts).
    form.addEventListener('pointerup', onInput);
    form.addEventListener('click', onInput);
    return () => {
      clearTimeout(timer);
      form.removeEventListener('input', onInput);
      form.removeEventListener('pointerup', onInput);
      form.removeEventListener('click', onInput);
    };
  }, [on]);

  const readyIndex = /^ready:(\d+)$/.exec(choice)?.[1];
  const showInvitationQr = offer.online && qi;
  const showPhotoQr = photosOn && qp;
  const preview = useMemo(() => {
    const q = new URLSearchParams({ qi: showInvitationQr ? '1' : '0', qp: showPhotoQr ? '1' : '0' });
    if (readyIndex !== undefined) q.set('r', readyIndex);
    else if (own.trim()) q.set('p', own.trim().slice(0, offer.max));
    if (occasion) q.set('o', occasion);
    for (const [k, v] of Object.entries(details)) if (v) q.set(k, v.slice(0, k === 'v' ? 120 : k === 'ew' ? 40 : 60));
    return (side: 'front' | 'back') => `/t/${lang}/xcard/${card.id}?side=${side}&${q}`;
  }, [card.id, lang, readyIndex, own, details, showInvitationQr, showPhotoQr, offer.max, occasion]);

  const name = (c: Offer['cards'][number]) => c.name[site] || c.name.ar;

  return (
    <fieldset ref={ref} data-extra-card-addon="" className={`flex flex-col gap-4 rounded-[22px] border-2 px-5 py-4 ${on ? 'border-accent bg-accent/5' : 'border-line bg-paper'}`}>
      <input type="hidden" name="xc.sent" value="1" />
      <input type="hidden" name="xc.on" value={on ? '1' : '0'} />
      <input type="hidden" name="xc.card" value={card.id} />
      <input type="hidden" name="xc.choice" value={readyIndex !== undefined ? choice : 'own'} />
      <input type="hidden" name="xc.qi" value={showInvitationQr ? '1' : '0'} />
      <input type="hidden" name="xc.qp" value={showPhotoQr ? '1' : '0'} />
      <legend className="px-1 text-xs font-semibold tracking-wide text-gold uppercase">{t('addOn')}</legend>
      <label className="flex cursor-pointer items-start justify-between gap-4">
        <span className="flex flex-col gap-1">
          <span className="text-lg font-semibold text-heading">{t('title')}</span>
          <span className="text-sm leading-relaxed text-muted">{t(required ? 'helpAlone' : 'help')}</span>
          <span className="text-sm font-medium text-heading">
            {t('from')} <Price iqd={Math.min(...offer.cards.map((c) => c.priceIqd))} />
          </span>
        </span>
        {required ? null : <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="mt-1 size-6 shrink-0 accent-accent" aria-label={t('title')} />}
      </label>

      {on ? (
        <div className="flex flex-col gap-5" data-extra-card-open="">
          <div className="flex flex-col gap-2">
            <p className="text-[15px] font-semibold text-heading">{t('step1')}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label={t('step1')}>
              {offer.cards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={c.id === card.id}
                  onClick={() => setCardId(c.id)}
                  data-extra-card-option={c.number}
                  className={`flex flex-col gap-1 rounded-2xl border-2 bg-surface p-2 text-start transition ${c.id === card.id ? 'border-accent shadow-[0_6px_16px_rgb(110_31_51/0.18)]' : 'border-line hover:border-accent/50'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- the owner's card artwork */}
                  <img src={c.src} alt="" loading="lazy" className="aspect-[148/210] w-full rounded-xl object-cover" />
                  <span className="text-sm font-medium text-heading">{name(c)}</span>
                  <span className="text-xs text-muted">
                    <Price iqd={c.priceIqd} />
                  </span>
                </button>
              ))}
            </div>
            {error?.card ? <p className="text-sm text-danger">{t('cardError')}</p> : null}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[15px] font-semibold text-heading">{t('step2')}</p>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label={t('step2')}>
              {ready.map((text, i) => (
                <label key={i} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed has-[:checked]:border-accent has-[:checked]:bg-accent/5" dir={lang === 'en' ? 'ltr' : 'rtl'}>
                  <input type="radio" name="xc.pick" checked={choice === `ready:${i}`} onChange={() => setChoice(`ready:${i}`)} className="mt-1 accent-accent" />
                  <span>{text}</span>
                </label>
              ))}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                <input type="radio" name="xc.pick" checked={choice === 'own'} onChange={() => setChoice('own')} className="mt-1 accent-accent" />
                <span className="font-medium">{t('writeOwn')}</span>
              </label>
              {choice === 'own' ? (
                <textarea
                  name="xc.text"
                  value={own}
                  onChange={(e) => setOwn(e.target.value)}
                  maxLength={offer.max}
                  rows={4}
                  dir={lang === 'en' ? 'ltr' : 'rtl'}
                  placeholder={t('ownPlaceholder')}
                  className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base"
                />
              ) : (
                <input type="hidden" name="xc.text" value="" />
              )}
              {error?.paragraph ? <p className="text-sm text-danger">{t(`paragraphError.${error.paragraph === 'tooLong' ? 'tooLong' : 'required'}`)}</p> : null}
            </div>
          </div>

          {offer.online || photosOn ? (
            <div className="flex flex-col gap-2">
              <p className="text-[15px] font-semibold text-heading">{t('step3')}</p>
              {offer.online ? (
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={qi} onChange={(e) => setQi(e.target.checked)} className="size-5 accent-accent" />
                  {t('qrInvitation')}
                </label>
              ) : null}
              {photosOn ? (
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={qp} onChange={(e) => setQp(e.target.checked)} className="size-5 accent-accent" />
                  {t('qrPhotos')}
                </label>
              ) : null}
            </div>
          ) : null}

          {offer.signs ? (
            <div className="flex flex-col gap-2" data-extra-card-sign={offer.signs}>
              {offer.signs === 'above' ? (
                <>
                  <p className="text-[15px] font-semibold text-heading">{t('step4')}</p>
                  <p className="text-sm text-muted">{t('signAbove')}</p>
                </>
              ) : (
                <SignaturePad
                  current={offer.signatures ?? []}
                  labels={{
                    heading: t('step4'),
                    help: t('signHelp'),
                    pad: ts('pad'),
                    clear: ts('clear'),
                    include: t('signInclude'),
                    count: ts('count'),
                    one: ts('one'),
                    two: ts('two'),
                    first: ts('first'),
                    second: ts('second'),
                    current: ts('current'),
                    redraw: ts('redraw'),
                  }}
                  error={error?.signature ? ts('invalid') : undefined}
                />
              )}
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <p className="text-[15px] font-semibold text-heading">{t('preview')}</p>
            <div className="flex flex-wrap items-start gap-3" dir="ltr" data-extra-card-preview="">
              {/* Both sides at a quarter of their print size (A5 with a landscape back, or the card style's own size). */}
              {(['front', 'back'] as const).map((side) => {
                const [w, h] = card.sides[side].map((v) => Math.round((v * 96) / 25.4));
                return (
                  <div key={side} className="overflow-hidden rounded-xl border border-line bg-white" style={{ width: w! / 4, height: h! / 4 }}>
                    <iframe title={t(side)} src={preview(side)} loading="lazy" style={{ width: w, height: h, border: 0, transform: 'scale(0.25)', transformOrigin: '0 0' }} />
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted">{t('previewNote')}</p>
          </div>
          <p className="text-sm font-medium text-heading">
            + <Price iqd={card.priceIqd} />
          </p>
        </div>
      ) : null}
    </fieldset>
  );
}
