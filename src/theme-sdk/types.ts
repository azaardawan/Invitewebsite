import type { SignatureStrokes } from '@/lib/signature-strokes';
import type { FeatureKey } from '@/catalog/features';
import type { ThemeBorderSpec } from './border';
import type { FieldKey } from '@/catalog/fields';

/** `sample`: storefront/admin demo with sample data · `preview`: customer's pre-payment preview · `live`: published invitation. */
import type { EventWords } from '@/catalog/occasion-wording';

export type InvitationMode = 'sample' | 'preview' | 'live';

export type InvitationLocale = 'ar' | 'en' | 'ckb' | 'bdn';

/** Localized platform strings a theme may show. Themes never hard-code UI text. */
export type ThemeLabels = {
  openInvitation: string;
  musicPlay: string;
  musicPause: string;
  countdownDays: string;
  countdownHours: string;
  countdownMinutes: string;
  countdownSeconds: string;
  eventStarted: string;
  openMap: string;
  date: string;
  time: string;
  venue: string;
  guestFormTitle: string;
  guestName: string;
  attendanceQuestion: string;
  attending: string;
  notAttending: string;
  message: string;
  submit: string;
  sending: string;
  sent: string;
  sentPreview: string;
  errorRequired: string;
  errorTooLong: string;
  errorGeneric: string;
  /** Heading of the public guest messages list. */
  guestbookTitle: string;
  /** Shown when the public list is on but nobody has written yet. */
  guestbookEmpty: string;
  /** Heading of the public reply count (how many are coming / not coming). */
  attendanceTitle: string;
  /** Label under the number of guests coming. */
  attendingCount: string;
  /** Label under the number of guests not coming. */
  notAttendingCount: string;
  /** The platform's "how many of you" control under the guest form's name: its label and its two buttons. */
  partySize: string;
  partyFewer: string;
  partyMore: string;
  /** The platform's signature pad under the guest form's message: its label, the button that clears it, and the hint inside. */
  signHere: string;
  signClear: string;
  signHint: string;
  /** Word between two names ("و" / "&"), in the invitation's language. */
  and: string;
  /** Newborn: "It's a boy" / "It's a girl" (for `fields.baby_gender` = `boy` / `girl`). */
  itsABoy: string;
  itsAGirl: string;
  /** Newborn: caption before the date of birth, e.g. "Born on". */
  bornOn: string;
};

/** One guest message shown under the invitation (only when the customer made them public). */
export type GuestbookMessage = { guestName: string; message: string };

export type EventDateParts = {
  /** e.g. "الخميس، ١٢ تشرين الثاني ٢٠٢٦" — already localized. */
  full: string;
  weekday: string;
  day: string;
  month: string;
  year: string;
};

/**
 * THE THEME CONTRACT. Everything a theme receives. The platform has already
 * validated, sanitized and localized it. Values are plain text: themes must
 * render them as text, never as HTML.
 */
export type ThemeProps = {
  mode: InvitationMode;
  locale: InvitationLocale;
  dir: 'rtl' | 'ltr';
  /** BCP-47 tag for `lang` attributes. */
  lang: string;
  /** Only the fields enabled by the purchased package are present. */
  fields: Partial<Record<FieldKey, string>>;
  /** Features enabled by the package. Anything absent must not be rendered. */
  features: FeatureKey[];
  labels: ThemeLabels;
  event: {
    /** ISO timestamp (Baghdad time) of the event start, for countdowns. Null if no date. */
    startsAt: string | null;
    date: EventDateParts | null;
    /** Localized time, e.g. "٧:٣٠ م". */
    time: string | null;
  };
  /** Validated map link (https, known map providers), or null. */
  mapUrl: string | null;
  /** Assigned song; null when the package has no music or none is assigned. */
  music: { src: string } | null;
  /**
   * Guest messages to show under the invitation, newest first: an array (possibly empty) when the
   * customer chose to show them to everyone; null when they stay private (keepsake only) or the
   * package has no messages. Render nothing when null.
   */
  guestbook: GuestbookMessage[] | null;
  /**
   * How many guests replied "coming" / "not coming", when the customer chose to show it to everyone;
   * null when it stays private or the package has no guest form. `GuestFormSlot` already shows it
   * above the form; a theme that draws its own passes `summary={false}` to the slot.
   */
  attendance: { attending: number; notAttending: number } | null;
  /**
   * The customer's drawn signatures (packages with `signature`, when they chose to include them): one,
   * or two side by side (e.g. both of the couple), as the customer chose. Empty when none. Show them
   * where the design has its signature spot with `<Signature signatures={props.signatures} />` (dark ink,
   * transparent background). Samples and previews show an example signature. On the online invitation
   * `strokes` (how the customer drew it) lets `<Signature>` draw it again; themes never read it themselves.
   */
  signatures: { src: string; strokes?: SignatureStrokes | null }[];
  /**
   * The theme's colour slots (manifest `colors`) with the customer's chosen colour set, or the
   * defaults. The platform also sets them as CSS variables `--bahja-color-<key>` around the theme,
   * so CSS can use `var(--bahja-color-accent)`. Empty when the theme declares no slots.
   */
  colors: Record<string, string>;
  /** The owner's replacement border from Admin, or null to use the theme's own. Render it with `<ThemeBorder>`. */
  border: ThemeBorderSpec | null;
  /**
   * Which occasion this invitation is for, as the section key (e.g. `wedding`, `engagement`). A design sold
   * in several occasions (manifest `sections`) uses it to pick its wording ("حفل الخطوبة" or "حفل الزفاف");
   * a design for one occasion can ignore it. Null only when unknown.
   */
  occasion: string | null;
  /**
   * A wedding or engagement held as another event (owner, 2026-11-26): a Nishani, a Henna night, or the customer's own
   * words. When set, every line that names the wedding (or engagement) uses these phrases instead, in the invitation's
   * language (src/catalog/occasion-wording.ts). Null for the section's own event.
   */
  eventWording: EventWords | null;
  /** Newborn: the date of birth (`fields.birth_date`) in the invitation's language, or null. */
  birthDate: BirthDateParts | null;
  /**
   * The design's changeable lines (manifest `wording`), by key: the customer's choice, or the Arabic default.
   * Always has every declared key.
   */
  wording: Readonly<Record<string, string>>;
  /** The design's yes/no choices (manifest `switches`), by key: the customer's answer or the default. */
  switches: Readonly<Record<string, boolean>>;
  /**
   * The customer's own photos (packages with `photos`), in order, at most the manifest's `photos.max`. There may be
   * fewer than the design holds (even none): show what is there and leave the rest out. Samples show placeholder
   * pictures for every place. Draw each with `<Photo photo={…} />`, which keeps the customer's placement in the frame.
   */
  photos: ThemePhoto[];
  /**
   * How many photo places this invitation has (its package may sell fewer than the design's `photos.max`); 0 without
   * `photos`. Template designs show that many frames in the editor; elsewhere draw only `photos`.
   */
  photoPlaces: number;
  /**
   * The customer's own video (packages with `video`): an MP4 of at most a minute and a still from it (`poster`), or
   * null (none added yet, samples, or a package without it). Play it with `<VideoSlot>` from `@/theme-sdk`.
   */
  video: ThemeVideo | null;
  /**
   * Every video place, in order (designs with several screens, manifest `videos`; one place otherwise): the customer's
   * video there, or null. As many as the package sells (empty without `video`); `videos[0]` is `video`. Template
   * designs draw each with `<VideoSlot place={n}>`.
   */
  videos: readonly (ThemeVideo | null)[];
  /** The customer's voice note (packages with `voice_note`): an MP3 of at most a minute, or null. Play it only on a tap. */
  voice: ThemeVoice | null;
  /**
   * The customer's own statue (designs with manifest `statue`), made for them and uploaded in Admin; null for everyone else. A
   * plain .glb, one tall, on the ground, its materials named `skin`, `hair`, `cloth`, `deep`. `size`: 1 = as high as the design's
   * own statue; `turn`: degrees round itself; `colours`: show the file's own colours instead of the
   * design's marble (a material's colour, vertex colours, and its picture: a JPEG in the buffer view `extras.picture`). When it can't be loaded, show the design's own.
   */
  statue: ThemeStatue | null;
  /** What the owner put in place of the dinosaur (designs with manifest `beast`), on this invitation only; read and made the same way. */
  beast: ThemeStatue | null;
  /** Only in Admin, for a design with manifest `rooms`: offer every room at once, so the owner can check them. */
  inspect: boolean;
  /**
   * The couple's own opening film (designs with manifest `film`): an MP4 made for them after payment, or null (samples
   * and previews, or not ready yet: it takes about ten minutes, and again after the names or date change). A design
   * with a sample film shows that in samples and previews, and opens straight onto its pages while this is null.
   * `poster`: a picture of the film's last frame (null for a film made before 2026-11-28 until it is taken), for
   * wherever the video can't play, such as the picture a WhatsApp link shows.
   */
  film: { src: string; poster: string | null } | null;
};

/** The customer's own statue. */
export type ThemeStatue = { src: string; size: number; turn: number; colours: boolean };

/** The customer's voice note. */
export type ThemeVoice = { src: string; durationSeconds: number };

/** The customer's video: where it is, its still, and its pixel size. */
export type ThemeVideo = { src: string; poster: string; width: number; height: number };

/**
 * One customer photo: its place (`index`, the same as in `props.photos`), its address (sized for the screen; print designs get the full size), its pixel size,
 * where the customer placed it in the design's frame (`focus`, as `<Photo>` applies it), and the design's name for
 * that place (manifest `photos.labels`) in the invitation's language, or null.
 */
export type ThemePhoto = {
  index: number;
  src: string;
  width: number;
  height: number;
  focus: { x: number; y: number; zoom: number };
  label: string | null;
  /** The customer's own title and few words for this photo (template designs), or null. */
  title: string | null;
  caption: string | null;
};

/**
 * The date of birth: its parts, plus `lines`, the date written the way the customer chose on the order
 * form (Gregorian, numeric, Hijri, or Gregorian + Hijri as two lines). Show `lines` wherever the date is printed.
 */
export type BirthDateParts = EventDateParts & { lines: string[] };

export type ThemeComponent = (props: ThemeProps) => React.ReactNode;

export function hasFeature(props: Pick<ThemeProps, 'features'>, feature: FeatureKey): boolean {
  return props.features.includes(feature);
}

/** Guest form limits, shared by the theme runtime and the server. */
/** `party`: the most people one reply can be for. */
export const GUEST_LIMITS = { name: 80, message: 500, party: 20 } as const;

/** The answers a guest can give to the customer's question (manifest `asks`). */
export type GuestAnswer = 'YES' | 'NO' | 'LATER';

export type GuestAttendance = 'ATTENDING' | 'NOT_ATTENDING';
/**
 * `partySize`: how many people the reply is for (1 when left out). Themes don't need to send it: the platform adds a
 * "how many of you" control under the form's name field and fills it in.
 */
/**
 * How a guest signed (optional, with a message): the pad's size in CSS px and each stroke as `x, y, t, …` (the same
 * format as the customer's signature, src/lib/signature-strokes.ts). Themes don't send it: the platform adds the pad.
 */
export type GuestSignature = { w: number; h: number; s: number[][] };
export type GuestResponseInput = { name: string; attendance: GuestAttendance | null; message?: string; partySize?: number; signature?: GuestSignature | null };
export type GuestSubmitResult = { ok: true } | { ok: false; error: 'invalid' | 'rateLimited' | 'closed' | 'failed' };

/** Numbers in the invitation's script: Arabic-Indic digits for Arabic and Kurdish, Western for English. */
export function formatNumber(value: number, locale: InvitationLocale): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'ar-IQ', { useGrouping: false }).format(value);
}
