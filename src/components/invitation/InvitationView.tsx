import type React from 'react';
import type { ThemeProps, GuestAnswer, GuestResponseInput, GuestSubmitResult } from '@/theme-sdk/types';
import { ThemeHost } from '@/theme-registry/loaders.generated';
import { InvitationRuntime } from '@/theme-sdk/runtime';
import { ThemeErrorBoundary } from './ThemeErrorBoundary';
import { LiveThemeHost } from './LiveThemeHost';
import styles from './platform.module.css';
import { WatermarkLayer, type WatermarkText } from '@/components/print/watermark';
import { textsToShrink } from '@/catalog/text-limits';
import { FitLongTexts } from './FitLongTexts';
import { ReferralNote } from './ReferralNote';
import { AssetEdits } from './AssetEdits';
import { oneLayout } from '@/lib/asset-edits';
import { manifestByCodeRef } from '@/theme-registry';
import type { AssetEdits as Edits } from '@/lib/asset-edits';

/** The customer's texts by the keys their limits use (fields, `wording.<key>`). */
export function customerTexts(props: Pick<ThemeProps, 'fields' | 'wording'>): Record<string, string | null | undefined> {
  return { ...props.fields, ...Object.fromEntries(Object.entries(props.wording ?? {}).map(([k, v]) => [`wording.${k}`, v])) };
}

/**
 * Renders one theme with the platform around it: runtime (music, guest form),
 * error boundary and — outside `live` mode — a PREVIEW/SAMPLE ribbon the theme
 * cannot remove or restyle. `watermark`: the full preview watermark over the whole page (designs sold
 * only as files, whose preview is the product itself).
 */
export function InvitationView({
  codeRef,
  props,
  ribbon,
  errorText,
  submitGuestResponse,
  submitGuestAnswer,
  turnstileSiteKey,
  watermark,
  referral,
  assetEdits,
}: {
  codeRef: string;
  props: ThemeProps;
  ribbon: string | null;
  errorText: { message: string; retry: string };
  submitGuestResponse?: (input: GuestResponseInput, captchaToken?: string) => Promise<GuestSubmitResult>;
  /** Sends the guest's answer to the customer's question (the live invitation only). */
  submitGuestAnswer?: (answer: GuestAnswer) => Promise<GuestSubmitResult>;
  turnstileSiteKey?: string | null;
  watermark?: WatermarkText | null;
  /** The couple's referral code at the foot of their published invitation (live only), with its words. */
  referral?: { code: string; text: string; linkText: string; href: string } | null;
  /** The owner's placement of the design's decorations (Admin → the design → Move decorations). */
  assetEdits?: Edits;
}) {
  const guest = {
    enabled: props.features.includes('rsvp'),
    withMessage: props.features.includes('congratulations'),
    submit: submitGuestResponse,
    turnstileSiteKey: turnstileSiteKey ?? null,
    attendance: props.attendance,
    locale: props.locale,
    // A newborn's guests just reply: no "how many of you" (owner, 2026-11-27).
    party: props.occasion !== 'newborn',
    // A birth has no event to attend: a newborn's guests may just send congratulations (owner, 2026-11-28).
    attendanceRequired: props.occasion !== 'newborn',
  };
  return (
    <InvitationRuntime mode={props.mode} labels={props.labels} musicSrc={props.music?.src ?? null} guest={guest} answer={submitGuestAnswer}>
      <div
        data-bahja-theme={codeRef}
        data-asset-surface="invitation"
        lang={props.lang}
        dir={props.dir}
        // The theme's colour slots as CSS variables (customer's colour set, or the theme's defaults).
        style={Object.fromEntries(Object.entries(props.colors).map(([k, v]) => [`--bahja-color-${k}`, v])) as React.CSSProperties}
      >
        <ThemeErrorBoundary codeRef={codeRef} message={errorText.message} retry={errorText.retry}>
          {/* Designs with the customer's photos follow the photo editor live; others render as they are. */}
          {props.features.includes('photos') ? <LiveThemeHost codeRef={codeRef} props={props} /> : <ThemeHost codeRef={codeRef} {...props} />}
        </ThemeErrorBoundary>
      </div>
      {assetEdits ? <AssetEdits edits={assetEdits} lang={props.lang} one={oneLayout(manifestByCodeRef(codeRef)?.sections)} /> : null}
      {referral && props.mode === 'live' ? <ReferralNote {...referral} dir={props.dir} lang={props.lang} /> : null}
      {/* Texts longer than the design holds at its size are written smaller (src/catalog/text-limits.ts). */}
      <FitLongTexts texts={textsToShrink(codeRef.split('@')[0], customerTexts(props))} root="[data-bahja-theme]" />
      {ribbon ? (
        <div className={styles.ribbon} role="note">
          {ribbon}
        </div>
      ) : null}
      {watermark ? <WatermarkLayer text={watermark} fixed /> : null}
    </InvitationRuntime>
  );
}
