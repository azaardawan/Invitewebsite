import 'server-only';
import { cardSidesMm } from '@/catalog/card-styles';
import { DEFAULT_PER_GUEST, addonPhotoPricing, baseCapOf, guestPhotoPrice } from '@/catalog/guest-photos';
import { ADDONS_KEY, addonKindOf, addonOffered } from '@/catalog/addons';
import { boardSection } from '@/catalog/signature-board';
import { boardOffered } from '@/server/board/data';
import { getSettings } from '@/server/settings/service';
import { EVENT_KIND_SECTIONS, EVENT_NAME_MAX, showsEventWording } from '@/catalog/occasion-wording';
import { cardBackLimits, themeTextLimit } from '@/catalog/text-limits';
import { hasPosters, includedPosters, type PosterOrientation } from '@/catalog/posters';
import { posterTextDefault } from '@/lib/poster-texts';
import type { CoverFocus } from '@/lib/cover-focus';
import { isPlaceOptional } from '@/catalog/fields';
import { customMusicIncluded, customSong } from '@/server/music/custom';
import { MAIN_CARD, chosenCards, shapeIncluded, type FeatureKey } from '@/catalog/features';
import { connection } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { invitations, packages, sections, themeVersions, themes, type CardOptions, type ExtraCardChoice } from '@/server/db/schema';
import { cardOnSale, cardParagraphs, listExtraCards } from '@/server/extra-cards/cards';
import { PARAGRAPH_MAX } from '@/catalog/extra-cards';
import { listPhotos, photoSpec, POSTER_PHOTO_PLACE } from '@/server/photos/photos';
import { customerVideos, videoIncluded, videoPlaces } from '@/server/video/video';
import { customerVoice } from '@/server/voice/voice';
import { cardBackPortrait, codeRef, wordingStart } from '@/theme-sdk/manifest';
import { manifestByCodeRef } from '@/theme-registry';
import type { CardShape, DesignSwitch, ThemeManifest, WordingLine } from '@/theme-sdk/manifest';
import type { Locale } from '@/i18n/config';
import { localized } from '@/lib/localized';
import { withKurdishLabel } from '@/server/catalog/kurdish-labels';
import { signatureUrls } from '@/server/invitation/load';
import { CARD_BACK_LIMITS } from '@/server/orders/extras';
import { listPalettes, themeColorSlots } from '@/server/catalog/palettes';
import type { OrderFormExtras } from '@/components/storefront/order/OrderForm';
import { findByPreviewToken } from '@/server/orders/drafts';
import { POLICY_SLUGS, termsPolicyFor } from '@/server/legal/policies';
import { orderFields } from './catalog';
import { BOTTLE_SIZE_KEYS, DEFAULT_BOTTLE_SIZE, type BottleSize } from '@/catalog/products';
import { BIRTH_DATE_DIGITS, BIRTH_DATE_STYLES, formatBirthDate, type DateStyle, type DigitStyle } from '@/lib/birth-date-format';
import { localeMeta, locales } from '@/i18n/config';
import { eventDateTime, invitationMessages, resolveWording } from '@/server/invitation/theme-props';
import { baghdadToday } from '@/server/orders/validation';

/** Everything the review and edit screens need about a customer's draft, found by its preview token. */
export async function draftByToken(token: string) {
  await connection();
  const inv = await findByPreviewToken(db(), token);
  if (!inv) return null;
  const [row] = await db()
    .select({ theme: themes, pkg: packages, codeRef: themeVersions.codeRef, manifest: themeVersions.manifest, version: themeVersions.version })
    .from(themes)
    .innerJoin(packages, eq(packages.id, inv.packageId))
    .innerJoin(themeVersions, eq(themeVersions.id, inv.themeVersionId))
    .where(eq(themes.id, inv.themeId));
  if (!row) return null;
  const [section] = inv.sectionId ? await db().select({ key: sections.key }).from(sections).where(eq(sections.id, inv.sectionId)) : [];
  return {
    status: inv.status,
    /** The terms this order will accept (newborn invitations have their own): its /legal/… page. */
    termsSlug: POLICY_SLUGS[await termsPolicyFor(db(), section?.key)] as 'terms' | 'terms-newborn',
    locale: inv.locale,
    values: inv.fieldValues,
    /** A birthday: the place is the customer's choice on the form. */
    optionalPlace: isPlaceOptional(section?.key),
    /** Its section: which suggested paragraphs the form offers (a newborn's own). */
    sectionKey: section?.key ?? null,
    featureKeys: inv.featureKeys,
    fields: await orderFields(inv.themeId, inv.sectionId, inv.fieldKeys),
    themeId: inv.themeId,
    current: {
      cardOptions: inv.cardOptions,
      signatureSrcs: await signatureUrls(db(), inv),
      colors: inv.colors,
      paletteIds: inv.paletteIds,
      stickerShape: inv.stickerShape,
      cardChoices: inv.cardChoices,
      cardShapes: (row.manifest as ThemeManifest).print?.shapes ?? [],
      /** The A5 card's back is drawn upright like the front (manifest `print.card.back`). */
      cardBackPortrait: cardBackPortrait(row.manifest as ThemeManifest),
      bottleSize: inv.bottleSize,
      birthDate: { style: inv.birthDateStyle, digits: inv.birthDateDigits, value: inv.fieldValues.birth_date ?? null },
      dateLanguage: { current: inv.dateLanguage, date: inv.fieldValues.event_date ?? null, time: inv.fieldValues.event_time ?? null },
      wordingLines: (row.manifest as ThemeManifest).wording ?? [],
      wording: inv.wording,
      switchDefs: (row.manifest as ThemeManifest).switches ?? [],
      switches: inv.switches,
      guestPhotos: inv.guestPhotosCap ? { cap: inv.guestPhotosCap, perGuest: inv.guestPhotosPerGuest ?? DEFAULT_PER_GUEST } : null,
      signatureBoard: inv.signatureBoard,
      extraCard: inv.extraCard,
      online: manifestByCodeRef(row.codeRef)?.onlineInvitation !== false,
      event: { occasion: section?.key ?? null, kind: inv.eventKind, name: inv.eventName, version: row.version },
    },
    fieldKeys: inv.fieldKeys,
    /** Guest photo sharing chosen on the form (its price is added at checkout), or null. */
    guestPhotos: inv.guestPhotosCap ? { cap: inv.guestPhotosCap, priceIqd: guestPhotoPrice(inv.guestPhotosCap, await photoPricingFor(row.theme.key, inv.fieldKeys)) } : null,
    /** The signature board chosen on the form (its price is added at checkout), or null. */
    signatureBoard: inv.signatureBoard ? { priceIqd: (await getSettings(db())).signatureBoard.priceIqd } : null,
    /** The separate card chosen on the form (its price is added at checkout), or null. */
    extraCard: inv.extraCard ? await chosenCardLine(inv.extraCard.cardId, inv.locale) : null,
    theme: { key: row.theme.key, name: row.theme.name },
    /** False for a design sold only as files (no online invitation). */
    onlineInvitation: manifestByCodeRef(row.codeRef)?.onlineInvitation !== false,
    pkg: { id: row.pkg.id, name: row.pkg.name, priceIqd: row.pkg.priceIqd, lifetime: row.pkg.lifetime },
    /** The design's photo places and the customer's photos so far (packages with `photos`), or null. */
    photos: await photoState(inv),
    song: await songState(inv),
    /** A template design (manifest `editor: 'template'`): what the customer fills in place, or null for the order form. */
    template: (row.manifest as ThemeManifest).editor === 'template' ? await templateState(inv, row.manifest as ThemeManifest) : null,
  };
}

/**
 * The poster step (couple posters): the posters the package sells, each with its frame, its own uploaded picture (if
 * any), and its texts (name, the customer's words or what it starts from, and that starting text to go back to).
 */
async function posterState(inv: typeof invitations.$inferSelect, manifest: ThemeManifest, locale: Locale, still: string | null) {
  const orientations = includedPosters(inv.featureKeys);
  const own = await listPhotos(db(), inv.id, { posters: true });
  const page = { fields: inv.fieldValues, wording: resolveWording(manifest.wording ?? [], inv.wording, locale), and: invitationMessages(locale).and, locale };
  const defs = manifest.posters?.texts ?? [];
  return {
    choices: inv.posterChoices,
    still,
    orientations,
    frames: manifest.posters?.frames ?? { landscape: 1.36, portrait: 1 },
    own: Object.fromEntries(
      orientations.map((o) => {
        const p = own.find((x) => x.position === POSTER_PHOTO_PLACE[o]);
        return [o, p ? { src: p.src, width: p.width, height: p.height, focus: p.focus } : null];
      }),
    ) as Partial<Record<PosterOrientation, { src: string; width: number; height: number; focus: CoverFocus } | null>>,
    texts: Object.fromEntries(
      orientations.map((o) => [
        o,
        defs
          .filter((d) => d.on.includes(o))
          .map((d) => {
            const start = posterTextDefault(d, page);
            const mine = inv.posterChoices[o]?.texts?.[d.key];
            return { key: d.key, label: localized(d.label, locale), value: mine ?? start, start, maxLength: d.maxLength, multiline: Boolean(d.multiline) };
          }),
      ]),
    ) as Partial<Record<PosterOrientation, { key: string; label: string; value: string; start: string; maxLength: number; multiline: boolean }[]>>,
  };
}

/** Longest text the template editor offers for a field without its own limit (as validation.ts). */
const TEXT_MAX = { text: 80, longtext: 500 } as const;

/**
 * What a template design's editor needs: the texts the customer writes in place (the package's text fields, then the
 * design's wording lines) with their current values, and the video (packages with `video`).
 */
export async function templateState(inv: typeof invitations.$inferSelect, manifest: ThemeManifest) {
  const locale = inv.locale as Locale;
  const fields = await orderFields(inv.themeId, inv.sectionId, inv.fieldKeys);
  const texts = [
    ...fields
      .filter((f) => f.type === 'text' || f.type === 'longtext')
      .map((f) => ({
        key: `field:${f.key}`,
        label: localized(f.label, locale),
        required: !f.optional,
        maxLength: f.maxLength ?? TEXT_MAX[f.type as 'text' | 'longtext'],
        multiline: f.type === 'longtext',
        value: inv.fieldValues[f.key] ?? '',
      })),
    ...(manifest.wording ?? [])
      .filter((w) => w.custom !== false)
      .map((w) => ({
        key: `wording:${w.key}`,
        label: localized(w.label, locale),
        required: false,
        maxLength: themeTextLimit(manifest.key, `wording.${w.key}`, w.maxLength),
        multiline: Boolean(w.multiline),
        value: inv.wording[w.key] ?? wordingStart(w, locale),
      })),
  ];
  const included = videoIncluded(inv);
  // Every video place (designs with several screens: as many as the package sells), each screen's name.
  const videos = included ? await customerVideos(db(), inv, videoPlaces(inv, manifest)) : [];
  const video = videos[0] ?? null;
  const videoLabels = videos.map((_, i) => (manifest.videos?.labels?.[i] ? localized(manifest.videos.labels[i]!, locale) : ''));
  // The poster step (couple_poster): the customer's choices so far and the video's still, one of the pictures to choose.
  const posters = hasPosters(inv.featureKeys) ? await posterState(inv, manifest, locale, video?.poster ?? null) : null;
  // Colour choice: the sets to pick from, shown above the design in the editor.
  const colors = inv.featureKeys.includes('color_choice') ? await paletteChoice(inv.themeId, inv.colors ?? null, locale, inv.paletteIds) : null;
  // Background music (packages with music): on, or off when the customer chose none.
  const music: 'on' | 'off' | null = inv.featureKeys.includes('music') ? (inv.musicOff ? 'off' : 'on') : null;
  // A guided design (manifest `guide`) asks for every line in its own form, its choices included.
  const wording = manifest.guide ? (manifest.wording ?? []) : [];
  const starts = Object.fromEntries(wording.map((w) => [`wording:${w.key}`, wordingStart(w, locale)]));
  const guide = manifest.guide
    ? {
        codeRef: codeRef(manifest),
        designLocale: locale,
        values: { ...starts, ...Object.fromEntries(texts.map((x) => [x.key, x.value])), ...Object.fromEntries(wording.flatMap((w) => (inv.wording[w.key] ? [[`wording:${w.key}`, inv.wording[w.key]!]] : []))) },
        starts,
        limits: { ...Object.fromEntries(wording.map((w) => [`wording:${w.key}`, w.maxLength])), ...Object.fromEntries(texts.map((x) => [x.key, x.maxLength])) },
        features: inv.featureKeys as FeatureKey[],
        voice: await customerVoice(db(), inv),
      }
    : null;
  return { texts, videoIncluded: included, video, videos, videoLabels, posters, colors, music, guide };
}

/** The customer's own song (packages with `custom_music`): theirs so far, and whether the design has one of its own. */
export async function songState(inv: typeof invitations.$inferSelect) {
  if (!customMusicIncluded(inv)) return null;
  return { song: await customSong(db(), inv), hasDesignSong: Boolean(inv.musicTrackId) };
}

/** A design's photo places (how many, their frame and names in the invitation's language) and the photos so far. */
export async function photoState(inv: typeof invitations.$inferSelect) {
  const spec = await photoSpec(db(), inv);
  if (!spec) return null;
  const list = await listPhotos(db(), inv.id, { attached: true });
  return {
    max: spec.max,
    /** Photos attached to things in the design (e.g. drawers), from ATTACHED_PHOTO_PLACE: each optional, on its own. */
    attached: spec.attached,
    min: spec.min,
    aspect: spec.aspect,
    aspects: spec.aspects,
    /** Places come in sets of this many (the design's rows); all places are one set without them. */
    set: spec.set,
    names: Array.from({ length: spec.max }, (_, i) => {
      const l = spec.labels?.[i];
      return l ? (l[inv.locale] ?? l.ar) : null;
    }),
    photos: list.map((p) => ({ position: p.position, src: p.src, width: p.width, height: p.height, focus: p.focus, title: p.title, caption: p.caption })),
  };
}

/** A design's key (its texts' limits are kept by key, src/catalog/text-limits.ts). */
async function themeKey(themeId: string): Promise<string | null> {
  const [row] = await db().select({ key: themes.key }).from(themes).where(eq(themes.id, themeId));
  return row?.key ?? null;
}

/**
 * The optional order-form sections for a package: back of the card (print_card), signature pad
 * (signature) and colour sets (color_choice, when the owner made some), with the current choices.
 */
/**
 * The choice of the language the event's date is written in (owner, 2026-11-28): the invitation's own or English,
 * each shown on the customer's date (or one six weeks ahead, until they enter it), in every invitation language
 * (the form changes the language as the customer picks it).
 */
export function dateLanguageExtra(
  current: { current: 'invitation' | 'en' | 'cards'; date: string | null; time: string | null } | undefined,
  printed: boolean,
): NonNullable<OrderFormExtras['dateLanguage']> {
  const date = current?.date && /^\d{4}-\d{2}-\d{2}$/.test(current.date) ? current.date : new Date(Date.now() + 42 * 86400_000).toISOString().slice(0, 10);
  const time = current?.time && /^\d{2}:\d{2}$/.test(current.time) ? current.time : '19:30';
  const written = (locale: Locale, lang: 'invitation' | 'en') => {
    const w = eventDateTime(locale, lang, date, time);
    return [w.date?.full, w.time].filter(Boolean).join(' · ');
  };
  const examples: Record<string, { invitation: string; en: string }> = {};
  for (const l of locales) examples[l] = { invitation: written(l, 'invitation'), en: written(l, 'en') };
  return { current: current?.current ?? 'invitation', examples, printed };
}

export async function orderFormExtras(
  locale: Locale,
  themeId: string,
  featureKeys: readonly string[],
  current: {
    cardOptions?: CardOptions | null;
    signatureSrcs?: string[];
    colors?: Record<string, string> | null;
    /** The colour sets the package offers (null = all). */
    paletteIds?: readonly string[] | null;
    stickerShape?: 'round' | 'square' | 'both';
    /** The design's shaped cards (manifest `print.shapes`) and the cards chosen (`a5` and/or shape keys). */
    cardShapes?: readonly CardShape[];
    cardChoices?: readonly string[];
    bottleSize?: BottleSize;
    birthDate?: { style: DateStyle; digits: DigitStyle; value: string | null };
    /** The language the event's date is written in, and the date entered so far. */
    dateLanguage?: { current: 'invitation' | 'en' | 'cards'; date: string | null; time: string | null };
    /** The design's changeable lines (manifest `wording`) and what the customer chose so far. */
    wordingLines?: readonly WordingLine[];
    wording?: Record<string, string>;
    /** The design's yes/no choices (manifest `switches`) and the customer's answers so far. */
    switchDefs?: readonly DesignSwitch[];
    switches?: Record<string, boolean>;
    /** Guest photo sharing chosen so far (null = not). */
    guestPhotos?: { cap: number; perGuest: number } | null;
    /** The signature board chosen so far. */
    signatureBoard?: boolean;
    /** The separate card chosen so far, and whether the design has an online invitation (for its QR code). */
    extraCard?: ExtraCardChoice | null;
    online?: boolean;
    /** The occasion (section key; null = still to choose among the design's) and the event chosen so far. */
    event?: { occasion: string | null; kind?: string | null; name?: string | null; choices?: readonly string[]; version?: number | null };
  } = {},
  fieldKeys: readonly string[] = [],
): Promise<OrderFormExtras> {
  const extras: OrderFormExtras = {};
  const designKey = await themeKey(themeId);
  if (featureKeys.includes('print_card')) {
    extras.cardBack = { title: current.cardOptions?.backTitle ?? '', message: current.cardOptions?.backMessage ?? '', limits: cardBackLimits(designKey, CARD_BACK_LIMITS) };
  }
  if (featureKeys.includes('signature')) extras.signature = { current: current.signatureSrcs ?? [] };
  if (featureKeys.includes('sticker')) extras.sticker = { current: current.stickerShape ?? 'round' };
  // Only the shapes this package sells (the leaf and the heart are separate features).
  const shapes = (current.cardShapes ?? []).filter((x) => shapeIncluded(featureKeys, x.key));
  if (shapes.length) {
    extras.cardShape = {
      current: chosenCards(featureKeys, current.cardChoices ?? [MAIN_CARD], shapes.map((x) => x.key)),
      options: shapes.map((x) => ({ key: x.key, label: localized(x.label, locale), widthMm: x.widthMm, heightMm: x.heightMm, outline: x.outline })),
    };
  }
  if (featureKeys.includes('bottle_label')) extras.bottle = { current: current.bottleSize ?? DEFAULT_BOTTLE_SIZE, sizes: BOTTLE_SIZE_KEYS };
  if (fieldKeys.includes('birth_date')) {
    // Each style shown on the customer's own date (or today's, until they enter it).
    const example = current.birthDate?.value ?? baghdadToday();
    const names = invitationMessages(locale);
    const examples: Record<string, string> = {};
    for (const style of BIRTH_DATE_STYLES) {
      for (const digits of BIRTH_DATE_DIGITS) {
        examples[`${style}:${digits}`] = (formatBirthDate(example, style, digits, { locale, intlLocale: localeMeta[locale].intlLocale }, names) ?? []).join('\n');
      }
    }
    extras.birthDate = { style: current.birthDate?.style ?? 'long', digits: current.birthDate?.digits ?? 'arab', examples, showDigits: locale !== 'en' };
  }
  if (fieldKeys.includes('event_date')) extras.dateLanguage = dateLanguageExtra(current.dateLanguage, featureKeys.includes('print_card'));
  if (current.wordingLines?.length) {
    extras.wording = {
      lines: current.wordingLines.map((l) => ({
        key: l.key,
        label: localized(withKurdishLabel(l.label), locale),
        ar: l.ar,
        versions: l.versions ?? {},
        defaultIn: [...(l.defaultIn ?? [])],
        options: [...(l.options ?? [])],
        custom: l.custom !== false,
        maxLength: themeTextLimit(designKey, `wording.${l.key}`, l.maxLength),
      })),
      current: current.wording ?? {},
    };
  }
  if (current.switchDefs?.length) {
    extras.switches = current.switchDefs.map((d) => ({ key: d.key, label: localized(withKurdishLabel(d.label), locale), on: current.switches?.[d.key] ?? d.default }));
  }
  if (featureKeys.includes('color_choice')) {
    const choice = await paletteChoice(themeId, current.colors ?? null, locale, current.paletteIds);
    if (choice) extras.palettes = { current: choice.current, original: choice.original, options: choice.options };
  }
  // A wedding or engagement held as a Nishani, a Henna night or the customer's own words (owner, 2026-11-26).
  const occasions = current.event ? (current.event.occasion ? [current.event.occasion] : (current.event.choices ?? [])) : [];
  // Only where the design's version shows it (EVENT_WORDING_SINCE); a choice that changes nothing is never offered.
  if (occasions.length && occasions.every((o) => (EVENT_KIND_SECTIONS as readonly string[]).includes(o)) && showsEventWording(designKey, current.event!.version)) {
    extras.event = { own: current.event!.occasion, current: current.event!.kind ?? '', name: current.event!.name ?? '', max: EVENT_NAME_MAX };
  }
  // Guest photo sharing: an add-on at the end of the form while the owner offers it (Admin → Settings).
  // From Add ons (src/catalog/addons.ts): the card is the order, or the photo QR is; the QR at its flat price.
  const addon = designKey === ADDONS_KEY ? addonKindOf(fieldKeys) : null;
  if (addon) extras.addon = addon;
  const { guestPhotos: settings, addonSections } = await getSettings(db());
  const pricing = addon ? addonPhotoPricing(settings, addon === 'card') : settings;
  // Only in the sections the owner offers it in (Admin → Settings → Add ons by section); one already chosen stays.
  if ((pricing.enabled && (addon || addonOffered(addonSections.photoQrOff, occasions))) || current.guestPhotos) {
    extras.guestPhotos = {
      pricing: { basePriceIqd: pricing.basePriceIqd, stepPriceIqd: pricing.stepPriceIqd, maxCap: pricing.maxCap, baseCap: baseCapOf(pricing) },
      current: current.guestPhotos ?? null,
    };
  }
  // The signature board: weddings and newborns, on designs whose board artwork the owner uploaded, with guest messages.
  const { signatureBoard: board } = await getSettings(db());
  if ((board.enabled || current.signatureBoard) && featureKeys.includes('congratulations') && occasions.some(boardSection) && (await boardOffered(db(), themeId, occasions.find(boardSection)))) {
    extras.signatureBoard = { priceIqd: board.priceIqd, perBoard: board.perBoard, current: current.signatureBoard ?? false };
  }
  // A separate printable card (owner, 2026-12-06): every design, while the owner sells cards and has one on sale.
  const cardHere = Boolean(addon) || Boolean(current.extraCard) || addonOffered(addonSections.cardOff, occasions);
  const extraCards = addon === 'qr' || !cardHere ? null : await extraCardOffer(current.extraCard ?? null, current.online !== false && !addon, current.event?.occasion ?? (occasions.length === 1 ? occasions[0]! : null));
  // Their signatures go on the card's back in place of the names (owner, 2026-12-22): drawn in the card's own section
  // when the package has no signature pads of its own.
  if (extraCards) extras.extraCard = featureKeys.includes('signature') ? { ...extraCards, signs: 'above' } : { ...extraCards, signs: 'here', signatures: current.signatureSrcs ?? [] };
  return extras;
}

/**
 * The cards on sale for the order form's card picker: each with its picture, price and ready paragraphs in every
 * language (the form shows the invitation's language), what is chosen so far, and whether the invitation's QR can be on it.
 */
export async function extraCardOffer(current: ExtraCardChoice | null, online: boolean, occasion: string | null = null): Promise<OrderFormExtras['extraCard'] | null> {
  const { extraCards: settings } = await getSettings(db());
  if (!settings.enabled) return null;
  const cards = await listExtraCards(db(), { onSale: true });
  if (!cards.length) return null;
  return {
    cards: await Promise.all(
      cards.map(async (c) => ({
        id: c.id,
        number: c.number,
        name: c.name,
        priceIqd: c.priceIqd,
        src: c.front!.src,
        sides: cardSidesMm(c.style),
        paragraphs: Object.fromEntries(await Promise.all(locales.map(async (l) => [l, await cardParagraphs(db(), c, l, occasion)] as const))) as Record<Locale, string[]>,
      })),
    ),
    current,
    online,
    max: PARAGRAPH_MAX,
  };
}

/** The chosen card's line on the order summary: its name and today's price (null once it's no longer on sale). */
async function chosenCardLine(cardId: string, locale: Locale) {
  const card = await cardOnSale(db(), cardId);
  return card ? { name: localized(card.name, locale), priceIqd: card.priceIqd } : null;
}

/**
 * The colour sets a customer may pick (packages with colour choice): each with its name and swatches (one per colour
 * slot of the design), the design's own colours, which one is chosen ('' = the design's own), and the slot's name when
 * the design has one slot (e.g. "The museum's wall colour"). Null when the design has no slots or no sets on offer.
 * `offered`: the package's own colour sets (null or none = all of them).
 */
export async function paletteChoice(themeId: string, colors: Record<string, string> | null, locale: Locale, offered?: readonly string[] | null) {
  const [slots, all] = await Promise.all([themeColorSlots(db(), themeId), listPalettes(db(), themeId, { activeOnly: true })]);
  const palettes = offered?.length ? all.filter((p) => offered.includes(p.id)) : all;
  if (!slots.length || !palettes.length) return null;
  const swatches = (c: Record<string, string>) => slots.map((s) => c[s.key] ?? s.default);
  const same = (a: Record<string, string>, b: Record<string, string>) => slots.every((s) => (a[s.key] ?? s.default).toLowerCase() === (b[s.key] ?? s.default).toLowerCase());
  return {
    current: colors ? (palettes.find((p) => same(p.colors, colors))?.id ?? '') : '',
    original: swatches({}),
    options: palettes.map((p) => ({ id: p.id, name: localized(p.name, locale), swatches: swatches(p.colors) })),
    slotName: slots.length === 1 ? localized(slots[0]!.label, locale) : null,
  };
}

/** The ticked printed cards as ExtrasPreview pictures them: key, the shape's name, and each side's width ÷ height. */
export function cardPictures(featureKeys: readonly string[], choices: readonly string[] | null | undefined, shapes: readonly CardShape[], locale: Locale, backPortrait = false) {
  return chosenCards(featureKeys, choices, shapes.map((x) => x.key)).map((key) => {
    const s = shapes.find((x) => x.key === key);
    if (!s) return { key, ratio: 148 / 210, backRatio: backPortrait ? 148 / 210 : 210 / 148 };
    return { key, label: localized(s.label, locale), ratio: s.widthMm / s.heightMm, backRatio: s.backSideways ? s.heightMm / s.widthMm : s.widthMm / s.heightMm };
  });
}


/** The guests' photo QR's pricing: the design orders' (by its total), or from Add ons the owner's flat price. */
export async function photoPricingFor(themeKey: string, fieldKeys: readonly string[]) {
  const { guestPhotos } = await getSettings(db());
  return themeKey === ADDONS_KEY ? addonPhotoPricing(guestPhotos, addonKindOf(fieldKeys) === 'card') : guestPhotos;
}
