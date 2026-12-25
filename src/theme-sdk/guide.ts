import type { ComponentType } from 'react';
import type { FeatureKey } from '@/catalog/features';
import type { InvitationLocale, ThemeVoice } from './types';

/** The customer's photo in a guided form: as the design gets it. */
export type GuidePhoto = { src: string; width: number; height: number; focus: { x: number; y: number; zoom: number } };

/**
 * What a guided design's own form (`Guide.tsx`, manifest `guide`) receives. The form only draws and asks; the platform
 * checks, saves and stores everything.
 */
export type GuideProps = {
  /** The language the form itself is written in (the website's), its direction. */
  locale: InvitationLocale;
  dir: 'rtl' | 'ltr';
  /** The language the design will be in; null `setDesignLocale` once ordered. */
  designLocale: InvitationLocale;
  setDesignLocale: ((locale: InvitationLocale) => void) | null;
  /** Every answer by its key (`field:person_1_name`, `wording:letter`…): the customer's, or the line's start. */
  values: Readonly<Record<string, string>>;
  /** The longest each may be, by the same key. */
  limits: Readonly<Record<string, number>>;
  /** Shows the change at once and saves it (typing is saved after a short pause). */
  set: (key: string, value: string) => void;
  features: readonly FeatureKey[];
  /** The customer's photos by place. */
  photos: Readonly<Record<number, GuidePhoto>>;
  uploadPhoto: (place: number, file: File) => Promise<boolean>;
  removePhoto: (place: number) => Promise<void>;
  setPhotoFocus: (place: number, focus: { x: number; y: number; zoom: number }) => void;
  /** The voice note, or null (none yet, or a package without `voice_note`). */
  voice: ThemeVoice | null;
  uploadVoice: (sound: Blob) => Promise<boolean>;
  removeVoice: () => Promise<void>;
  /** A photo or voice note is on its way. */
  busy: boolean;
  saving: 'idle' | 'saving' | 'saved' | 'failed';
  /** What went wrong last, ready to show, or null. */
  error: string | null;
  /** The design as its guest will see it (opens in a new tab). */
  previewUrl: string;
  /** Saves what is still being typed, then goes on (to the checkout, or back to the receipt). */
  finish: () => void;
  published: boolean;
};

export type GuideComponent = ComponentType<GuideProps>;
