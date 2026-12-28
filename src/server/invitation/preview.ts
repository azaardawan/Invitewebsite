import 'server-only';
import { sampleWording } from '@/catalog/sample-wording';
import { and, eq } from 'drizzle-orm';
import type { DbOrTx } from '@/server/db/client';
import { assets, musicTracks, subsections, themeVersions, themes } from '@/server/db/schema';
import { packagesWithShape } from '@/server/catalog/themes';
import type { Locale } from '@/i18n/config';
import { pageText, type ThemeManifest } from '@/theme-sdk/manifest';
import { publicMediaUrl } from '@/server/storage';
import { themeBorder } from '@/server/catalog/border';
import { buildThemeProps, sampleValues } from './theme-props';
import { occasionKey } from './load';
import { themeOccasions } from '@/server/catalog/occasions';
import { themeNumber } from '@/theme-registry';
import { fieldDefs } from '@/server/orders/common';
import { testValues } from '@/server/orders/test-values';

export type SampleRequest = {
  themeKey: string;
  locale: Locale;
  version?: number;
  packageId?: string;
  stateIndex?: number;
  /** Any combination of the theme's features/fields (admin checks), instead of a package or designed state. */
  custom?: { features: string[]; fields: string[] };
  names?: 'short' | 'long';
  /** A colour set to try (Admin palette preview); omitted = the theme's defaults. */
  colors?: Record<string, string>;
  /** Which occasion to show (a design sold in several); omitted = its main one. */
  occasion?: string;
  /** Kurdish example names (the storefront sample of a design with manifest `sample.names: 'kurdish'`). */
  kurdishNames?: boolean;
  /** Admin checks: texts to try instead of the sample's (fields by key, wording lines by key). */
  values?: Record<string, string>;
  wording?: Record<string, string>;
  /** The live preview (and admin checks): the event a wedding or engagement is held as (occasion-wording.ts). */
  eventKind?: string | null;
  eventName?: string | null;
  /** The design editor's «Longest texts» view (owner, 2026-12-05): every text at the most the design takes. */
  longest?: boolean;
};

/**
 * Everything needed to render a theme with sample content: which version,
 * which package state (a real package, or one of the designed states), and props.
 */
export async function resolveSample(db: DbOrTx, req: SampleRequest) {
  const [theme] = await db.select().from(themes).where(eq(themes.key, req.themeKey));
  if (!theme) return null;
  const [version] = await db
    .select()
    .from(themeVersions)
    .where(
      req.version
        ? and(eq(themeVersions.themeId, theme.id), eq(themeVersions.version, req.version))
        : eq(themeVersions.id, theme.currentVersionId ?? '00000000-0000-0000-0000-000000000000'),
    );
  if (!version) return null;
  const manifest = version.manifest as ThemeManifest;

  let features: string[];
  let fieldKeys: string[];
  const pkg = req.packageId ? (await packagesWithShape(db, theme.id)).find((p) => p.id === req.packageId) : undefined;
  if (pkg) {
    features = pkg.featureKeys;
    fieldKeys = pkg.fieldKeys;
  } else if (req.custom) {
    features = manifest.features.filter((f) => req.custom!.features.includes(f));
    fieldKeys = manifest.fields.filter((k) => req.custom!.fields.includes(k));
  } else {
    const complete = manifest.validStates.findIndex((s) => s.features.length === manifest.features.length && s.fields.length === manifest.fields.length);
    const state = manifest.validStates[req.stateIndex ?? complete] ?? manifest.validStates[complete]!;
    features = state.features;
    fieldKeys = state.fields;
  }

  const [music] = theme.musicTrackId
    ? await db
        .select({ key: assets.storageKey })
        .from(musicTracks)
        .innerJoin(assets, eq(assets.id, musicTracks.assetId))
        .where(eq(musicTracks.id, theme.musicTrackId))
    : [];

  // A design in the newborn "girl" group shows a girl's example name.
  const [group] = theme.subsectionId ? await db.select({ key: subsections.key }).from(subsections).where(eq(subsections.id, theme.subsectionId)) : [];

  const props = buildThemeProps({
    mode: 'sample',
    locale: req.locale,
    fieldKeys,
    features,
    values: {
      ...sampleValues(req.locale, req.names ?? 'short', { babyGender: group?.key === 'girl' ? 'girl' : 'boy', seed: themeNumber(theme.key), kurdishNames: req.kurdishNames }),
      ...(req.longest ? testValues('max', req.locale, fieldKeys, await fieldDefs(db, fieldKeys, version.id), { seed: themeNumber(theme.key) ?? 0, girl: group?.key === 'girl' }) : {}),
      ...req.values,
    },
    musicSrc: music ? publicMediaUrl(music.key) : null,
    border: await themeBorder(db, theme.id),
    colorSlots: manifest.colors?.slots ?? [],
    colors: req.colors ?? null,
    wordingLines: manifest.wording ?? [],
    wording: { ...sampleWording(theme.key, manifest.wording ?? []), ...req.wording },
    switchDefs: manifest.switches ?? [],
    // A package may sell fewer photos than the design holds (e.g. fewer rooms of a gallery): its preview shows that many.
    photoSpec: manifest.photos && pkg?.photoLimit != null ? { ...manifest.photos, max: Math.min(manifest.photos.max, pkg.photoLimit) } : (manifest.photos ?? null),
    // As many video places as the package sells (designs with several screens).
    videoPlaces: Math.min(manifest.videos?.max ?? 1, pkg?.videoLimit ?? manifest.videos?.max ?? 1),
    openLabel: pageText(manifest, 'open', req.locale),
    occasion: (await themeOccasions(db, theme.id, theme.sectionId)).find((k) => k === req.occasion) ?? (await occasionKey(db, theme.sectionId)),
    eventKind: req.eventKind ?? null,
    eventName: req.eventName ?? null,
  });
  return { theme, version, manifest, props };
}
