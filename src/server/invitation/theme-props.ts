import 'server-only';
import { occasionEventWords } from '@/catalog/occasion-wording';
import type { SignatureStrokes } from '@/lib/signature-strokes';
import { sampleNames, type SampleNameLists } from '@/catalog/sample-names';
import type { ThemeBorderSpec } from '@/theme-sdk/border';
import type { FeatureKey } from '@/catalog/features';
import type { FieldKey } from '@/catalog/fields';
import { localeMeta, type Locale } from '@/i18n/config';
import { messagesFor } from '@/i18n/messages';
import { eventStartIso, formatEventDate, formatEventTime, safeMapUrl, type CalendarNames } from '@/lib/invitation-format';
import { DEFAULT_BIRTH_DATE_FORMAT, formatBirthDate, type BirthDateFormat } from '@/lib/birth-date-format';
import type { InvitationMode, ThemeLabels, ThemeProps } from '@/theme-sdk/types';
import { wordingDefault, wordingStart, type DesignSwitch, type WordingLine, ATTACHED_PHOTO_PLACE } from '@/theme-sdk/manifest';

type InvitationMessages = ThemeLabels &
  CalendarNames & { previewRibbon: string; sampleRibbon: string; renderError: string; retry: string; previewExpired: string; and: string; youreInvited: string; endedTitle: string; endedBody: string; brand: string };

export function invitationMessages(locale: Locale): InvitationMessages {
  return (messagesFor(locale) as unknown as { invitation: InvitationMessages }).invitation;
}

const LABEL_KEYS = [
  'openInvitation', 'musicPlay', 'musicPause', 'countdownDays', 'countdownHours', 'countdownMinutes',
  'countdownSeconds', 'eventStarted', 'openMap', 'date', 'time', 'venue', 'guestFormTitle', 'guestName',
  'attendanceQuestion', 'attending', 'notAttending', 'message', 'submit', 'sending', 'sent', 'sentPreview',
  'errorRequired', 'errorTooLong', 'errorGeneric', 'guestbookTitle', 'guestbookEmpty', 'and',
  'attendanceTitle', 'attendingCount', 'notAttendingCount', 'itsABoy', 'itsAGirl', 'bornOn', 'partySize', 'partyFewer',
  'partyMore', 'signHere', 'signClear', 'signHint',
] as const satisfies readonly (keyof ThemeLabels)[];

/**
 * A date such as a receipt or policy date ("1 November 2026"), in the site
 * language. Badini uses its approved month names (no standard locale data).
 */
export function formatLongDate(at: Date, locale: Locale): string {
  if (locale !== 'bdn') return new Intl.DateTimeFormat(localeMeta[locale].intlLocale, { dateStyle: 'long', timeZone: 'Asia/Baghdad' }).format(at);
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baghdad' }).format(at).split('-').map(Number);
  const digits = new Intl.NumberFormat('ar-IQ', { useGrouping: false });
  const months = (invitationMessages('bdn') as unknown as { months: Record<string, string> }).months;
  return `${digits.format(d!)} ${months[`m${m}`] ?? ''} ${digits.format(y!)}`;
}

/** Badini has no standard calendar locale data; its names come from owner-approved translations. */
function calendarLocale(locale: Locale): string | null {
  return locale === 'bdn' ? null : localeMeta[locale].intlLocale;
}

/**
 * The event's date and time as the designs get them: in the invitation's language, or in English when the couple
 * chose it (owner, 2026-11-28). The order form shows the same, so the choice looks exactly as it will.
 */
export function eventDateTime(locale: Locale, dateLanguage: 'invitation' | 'en' | undefined, date: string | undefined, time: string | undefined) {
  const cal = dateLanguage === 'en' ? localeMeta.en.intlLocale : calendarLocale(locale);
  const msgs = invitationMessages(locale);
  return { date: date ? formatEventDate(date, cal, msgs) : null, time: time ? formatEventTime(time, cal, msgs) : null };
}

/**
 * Builds the exact data a theme receives. Only package-enabled fields and
 * features are passed, so a theme cannot show something that wasn't bought.
 */
/**
 * Whether this invitation's guests are never asked if they're coming: a newborn's guests who send congratulations
 * (the designs' form then has no coming / not coming choice, InvitationView `attendanceRequired`).
 */
export function attendanceUnasked(occasion: string | null | undefined, features: readonly string[]): boolean {
  return occasion === 'newborn' && features.includes('congratulations');
}

export function buildThemeProps(input: {
  mode: InvitationMode;
  locale: Locale;
  fieldKeys: readonly string[];
  features: readonly string[];
  values: Partial<Record<string, string>>;
  musicSrc: string | null;
  /** Public guest messages (live, customer opted in); omitted = private. Sample mode shows examples. */
  guestbook?: { guestName: string; message: string }[] | null;
  /** The owner's replacement border (Admin); omitted/null = the theme's own. */
  border?: ThemeBorderSpec | null;
  /** Reply counts (live, customer opted in); omitted = private. */
  attendance?: { attending: number; notAttending: number } | null;
  /** URLs of the customer's signature images (none, one or two), when they included them. */
  signatureSrcs?: readonly string[];
  /** How each signature was drawn (same order); given only where the design should draw them again. */
  signatureStrokes?: readonly (SignatureStrokes | null)[];
  /** The theme's colour slots (manifest) and the customer's chosen colours (or none = defaults). */
  colorSlots?: readonly { key: string; default: string }[];
  colors?: Record<string, string> | null;
  /** The occasion (section key) the invitation is for. */
  occasion?: string | null;
  /** A wedding or engagement held as a Nishani, a Henna night or the customer's own words (occasion-wording.ts). */
  eventKind?: string | null;
  eventName?: string | null;
  /** The language the event's date and time are written in: the invitation's (default) or English. */
  dateLanguage?: 'invitation' | 'en';
  /** How the customer wants the date of birth written (newborn); omitted = Gregorian, Arabic-Indic digits. */
  birthDateFormat?: BirthDateFormat;
  /** The design's changeable lines (manifest) and the customer's choices (absent = the Arabic default). */
  wordingLines?: readonly WordingLine[];
  wording?: Record<string, string> | null;
  /** The design's yes/no choices (manifest) and the customer's answers (absent = the default). */
  switchDefs?: readonly DesignSwitch[];
  switches?: Record<string, boolean> | null;
  /** The customer's photos in order (packages with `photos`), and the design's photo settings (for samples and names). */
  photos?: readonly { src: string; width: number; height: number; focus: { x: number; y: number; zoom: number }; title?: string | null; caption?: string | null }[];
  photoSpec?: { max: number; labels?: readonly { ar: string; en: string; ckb?: string; bdn?: string }[] } | null;
  /** The customer's own video (packages with `video`), or null. */
  video?: { src: string; poster: string; width: number; height: number } | null;
  /** Every video place (designs with several screens), and how many places the package sells. */
  videos?: readonly ({ src: string; poster: string; width: number; height: number } | null)[];
  videoPlaces?: number;
  /** The customer's voice note (packages with `voice_note`), or null. */
  voice?: { src: string; durationSeconds: number } | null;
  /** The customer's own statue (designs with manifest `statue`), or null. */
  statue?: { src: string; size: number; turn: number; colours?: boolean } | null;
  /** What stands in place of the dinosaur (manifest `beast`), or null. */
  beast?: { src: string; size: number; turn: number; colours?: boolean } | null;
  /** The couple's own opening film (designs with manifest `film`), once made; live invitations only. */
  film?: { src: string; poster: string | null } | null;
  /** The design's own words for the "Open" button (manifest `pageTexts.open`), for a design that is not an invitation. */
  openLabel?: string | null;
}): ThemeProps {
  const msgs = invitationMessages(input.locale);
  const fields: Partial<Record<FieldKey, string>> = {};
  for (const key of input.fieldKeys) {
    const v = input.values[key];
    if (typeof v === 'string' && v.trim() !== '') fields[key as FieldKey] = v.trim();
  }
  const features = [...input.features] as FeatureKey[];
  const cal = calendarLocale(input.locale);
  // The couple may want the date in English on an Arabic or Kurdish invitation (owner, 2026-11-28).
  const when = eventDateTime(input.locale, input.dateLanguage, fields.event_date, fields.event_time);
  const labels = Object.fromEntries(LABEL_KEYS.map((k) => [k, msgs[k]])) as ThemeLabels;
  if (input.openLabel) labels.openInvitation = input.openLabel;

  return {
    mode: input.mode,
    locale: input.locale,
    dir: localeMeta[input.locale].dir,
    lang: localeMeta[input.locale].htmlLang,
    fields,
    features,
    labels,
    event: {
      startsAt: eventStartIso(fields.event_date, fields.event_time),
      date: when.date,
      time: when.time,
    },
    mapUrl: features.includes('map') ? safeMapUrl(fields.venue_map_url) : null,
    music: features.includes('music') && input.musicSrc ? { src: input.musicSrc } : null,
    guestbook: !features.includes('congratulations')
      ? null
      : input.mode === 'sample'
        ? sampleGuestbook(input.locale)
        : (input.guestbook ?? null),
    // A newborn's guests who send congratulations are never asked whether they're coming (owner, 2026-11-28), so
    // there is nothing to count: no «0 coming · 0 not coming» under the form (owner, 2026-12-10).
    attendance: features.includes('rsvp') && !attendanceUnasked(input.occasion, features) ? (input.attendance ?? null) : null,
    signatures: !features.includes('signature') ? [] : input.mode === 'sample' ? [{ src: SAMPLE_SIGNATURE }] : (input.signatureSrcs ?? []).map((src, i) => (input.signatureStrokes ? { src, strokes: input.signatureStrokes[i] ?? null } : { src })),
    colors: resolveColors(input.colorSlots ?? [], input.colors ?? null),
    border: input.border ?? null,
    occasion: input.occasion ?? null,
    eventWording: occasionEventWords(input.occasion, input.eventKind, input.eventName, input.locale),
    birthDate: birthDateParts(fields.birth_date, input.locale, cal, msgs, input.birthDateFormat ?? DEFAULT_BIRTH_DATE_FORMAT),
    wording: resolveWording(input.wordingLines ?? [], input.wording ?? null, input.locale, input.mode === 'sample'),
    switches: resolveSwitches(input.switchDefs ?? [], input.switches ?? null),
    photos: resolvePhotos(features, input.mode, input.locale, input.photos ?? [], input.photoSpec ?? null),
    photoPlaces: features.includes('photos') ? (input.photoSpec?.max ?? 0) : 0,
    video: !features.includes('video') ? null : input.mode === 'sample' ? null : (input.video ?? input.videos?.[0] ?? null),
    videos: !features.includes('video')
      ? []
      : Array.from({ length: Math.max(1, input.videoPlaces ?? input.videos?.length ?? 1) }, (_, i) =>
          input.mode === 'sample' ? null : ((i === 0 ? (input.video ?? input.videos?.[0]) : input.videos?.[i]) ?? null),
        ),
    voice: features.includes('voice_note') ? (input.voice ?? null) : null,
    statue: input.statue ? { src: input.statue.src, size: input.statue.size, turn: input.statue.turn, colours: input.statue.colours ?? false } : null,
    beast: input.beast ? { src: input.beast.src, size: input.beast.size, turn: input.beast.turn, colours: input.beast.colours ?? false } : null,
    inspect: false,
    film: input.mode === 'live' && input.film ? input.film : null,
  };
}

/** Placeholder pictures for samples (no real people), used in turn for every place a design has. */
export const SAMPLE_PHOTOS = [1, 2, 3, 4, 5, 6].map((n) => `/samples/photos/photo-${n}.webp`);

/** The photos a theme shows: the customer's (or placeholders in samples), each with the design's name for its place. */
export function resolvePhotos(
  features: readonly string[],
  mode: InvitationMode,
  locale: Locale,
  photos: readonly { src: string; width: number; height: number; focus: { x: number; y: number; zoom: number }; title?: string | null; caption?: string | null; position?: number }[],
  spec: { max: number; labels?: readonly { ar: string; en: string; ckb?: string; bdn?: string }[]; attached?: number } | null,
): ThemeProps['photos'] {
  if (!features.includes('photos')) return [];
  const label = (i: number) => {
    const l = spec?.labels?.[i];
    return l ? (l[locale] ?? l.ar) : null;
  };
  if (mode === 'sample') {
    return Array.from({ length: spec?.max ?? 1 }, (_, i) => ({ index: i, src: SAMPLE_PHOTOS[i % SAMPLE_PHOTOS.length]!, width: 900, height: 1200, focus: { x: 50, y: 50, zoom: 1 }, label: label(i), title: null, caption: null }));
  }
  // Each photo keeps its place (`index`): in a design with sets a whole set may be empty while a later one is filled.
  return photos
    .map((p, i) => ({ ...p, place: p.position ?? i }))
    // The design's places, and the photos attached to things in it (`photos.attached`, from ATTACHED_PHOTO_PLACE).
    .filter((p) => p.place < (spec?.max ?? Infinity) || (p.place >= ATTACHED_PHOTO_PLACE && p.place < ATTACHED_PHOTO_PLACE + (spec?.attached ?? 0)))
    .map((p) => ({ index: p.place, src: p.src, width: p.width, height: p.height, focus: p.focus, label: label(p.place), title: p.title ?? null, caption: p.caption ?? null }));
}

/** Each yes/no choice: the customer's answer, else the design's default. */
export function resolveSwitches(defs: readonly DesignSwitch[], chosen: Record<string, boolean> | null): Record<string, boolean> {
  return Object.fromEntries(defs.map((d) => [d.key, typeof chosen?.[d.key] === 'boolean' ? chosen[d.key]! : d.default]));
}

/** Each changeable line: the customer's text when they chose one, else the default for the language. */
export function resolveWording(lines: readonly WordingLine[], chosen: Record<string, string> | null, locale: Locale, sample = false): Record<string, string> {
  // Lines the customer starts empty (guided designs) show their example only in samples.
  return Object.fromEntries(lines.map((l) => [l.key, chosen?.[l.key]?.trim() || (sample ? wordingDefault(l, locale) : wordingStart(l, locale))]));
}

/** The date of birth's parts plus its lines in the customer's chosen style. */
function birthDateParts(date: string | undefined, locale: Locale, cal: string | null, msgs: InvitationMessages, format: BirthDateFormat) {
  const parts = date ? formatEventDate(date, cal, msgs) : null;
  if (!parts) return null;
  const lines = formatBirthDate(date, format.style, format.digits, { locale, intlLocale: localeMeta[locale].intlLocale }, msgs) ?? [parts.full];
  return { ...parts, lines };
}

/** The theme's colours: each slot's chosen colour (when valid) or its default. */
export function resolveColors(slots: readonly { key: string; default: string }[], chosen: Record<string, string> | null): Record<string, string> {
  const hex = /^#[0-9a-fA-F]{6}$/;
  return Object.fromEntries(slots.map((s) => [s.key, chosen?.[s.key] && hex.test(chosen[s.key]!) ? chosen[s.key]! : s.default]));
}

/** CSS variables for a theme's colours (`--bahja-color-<key>`), set by the platform around the theme. */
export function colorVariables(colors: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--bahja-color-${k}`, v]));
}

/** An example signature (dark ink, transparent) for samples and theme previews. */
export const SAMPLE_SIGNATURE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 90"><path d="M12 62c18-30 34-46 42-40s-14 44-6 46 26-40 34-38-8 34 0 34 22-26 30-24-4 22 4 22 18-14 26-14 10 10 22 8 30-10 40-12" fill="none" stroke="#1d1d1f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)}`;

/** Example messages so theme samples and Admin previews show the public messages section. */
function sampleGuestbook(locale: Locale) {
  const s = (messagesFor(locale) as unknown as { invitationSamples: Record<string, string> }).invitationSamples;
  return [1, 2, 3].map((i) => ({ guestName: s[`m${i}Name`] ?? '', message: s[`m${i}Text`] ?? '' })).filter((m) => m.guestName && m.message);
}

/**
 * Sample content for theme previews (short or long names), in the invitation language. `seed` (the design's
 * permanent number) picks its own example names, so designs don't all show the same ones; a design for a girl
 * shows a girl's name.
 */
export function sampleValues(
  locale: Locale,
  variant: 'short' | 'long',
  opts: { now?: Date; babyGender?: 'boy' | 'girl'; seed?: number; kurdishNames?: boolean } = {},
): Record<string, string> {
  const { names: plain, kurdishNames, ...all } = (
    messagesFor(locale) as unknown as { invitationSamples: Record<'short' | 'long', Record<string, string>> & { names: SampleNameLists; kurdishNames?: SampleNameLists } }
  ).invitationSamples;
  // Kurdish example names (manifest `sample.names`): Sorani and Badini names are Kurdish already; English has its own list.
  const names = opts.kurdishNames && kurdishNames ? kurdishNames : plain;
  const now = opts.now ?? new Date();
  const babyGender = opts.babyGender ?? 'boy';
  const date = new Date(now.getTime() + 45 * 86400000).toISOString().slice(0, 10);
  const born = new Date(now.getTime() - 5 * 86400000).toISOString().slice(0, 10);
  return {
    ...all[variant],
    ...sampleNames(names, { seed: opts.seed, variant, babyGender }),
    event_date: date,
    event_time: '19:30',
    venue_map_url: 'https://maps.google.com/?q=Baghdad',
    baby_gender: babyGender,
    birth_date: born,
  };
}
