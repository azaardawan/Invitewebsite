import { mayStayEmpty } from '@/catalog/fields';
import { themeTextLimit } from '@/catalog/text-limits';
import 'server-only';
import { sceneSetFor } from '@/catalog/album-scenes';
import { inCustomerView } from './customer-view';
import { connection } from 'next/server';
import { and, asc, eq, inArray, ne, or, sql } from 'drizzle-orm';
import { ADDONS_KEY } from '@/catalog/addons';
import { db } from '@/server/db/client';
import { assets, fieldDefinitions, packages, sectionDefaultFields, sections, subsections, themeExtraSections, themeFields, themeVersions, themes, type I18nContent } from '@/server/db/schema';
import { packagesWithShape } from '@/server/catalog/themes';
import { publicMediaUrl } from '@/server/storage';
import { fieldIsOptional, type ThemeManifest } from '@/theme-sdk/manifest';
import { getSettings } from '@/server/settings/service';

/**
 * Read-only queries for the public storefront. Only ACTIVE themes in ACTIVE
 * sections are ever returned; nothing else (drafts, prices of archived
 * packages, customer data) can leak through here.
 */

export async function storefrontSections() {
  await connection();
  const rows = await db()
    .select({
      section: sections,
      imageKey: assets.storageKey,
      // Designs whose main occasion this is, plus designs also sold in it.
      themeCount: sql<number>`(select count(*)::int from ${themes} where ${themes.status} = 'ACTIVE' and (${themes.sectionId} = ${sections.id} or exists (select 1 from "theme_extra_sections" x where x."theme_id" = "themes"."id" and x."section_id" = ${sections.id})))`,
    })
    .from(sections)
    .leftJoin(assets, eq(assets.id, sections.imageAssetId))
    // The Add ons section is never an occasion (src/catalog/addons.ts).
    .where(and(eq(sections.status, 'ACTIVE'), ne(sections.key, ADDONS_KEY)))
    .orderBy(asc(sections.sortOrder), asc(sections.createdAt));
  return rows.map((r) => ({
    key: r.section.key,
    name: r.section.name,
    description: r.section.description,
    imageUrl: r.imageKey ? publicMediaUrl(r.imageKey) : null,
    themeCount: r.themeCount,
  }));
}

export type StorefrontTheme = Awaited<ReturnType<typeof storefrontThemes>>[number];

/**
 * A section's visible subsections that hold at least one theme on sale, in the owner's order
 * (for the occasion page headings and the catalog filters).
 */
export async function storefrontSubsections(sectionKey: string) {
  await connection();
  const rows = await db()
    .select({ sub: subsections })
    .from(subsections)
    .innerJoin(sections, eq(sections.id, subsections.sectionId))
    .where(
      and(
        eq(sections.key, sectionKey),
        eq(subsections.status, 'ACTIVE'),
        sql`exists (select 1 from "themes" t where t."subsection_id" = "subsections"."id" and t."status" = 'ACTIVE')`,
      ),
    )
    .orderBy(asc(subsections.sortOrder), asc(subsections.createdAt));
  return rows.map((r) => ({ key: r.sub.key, name: r.sub.name, description: r.sub.description }));
}

/** The owner's top 3 as theme id → place (1 = best seller, 2 and 3 = top picks). */
async function featuredRanks() {
  const { featured } = await getSettings(db());
  return new Map(featured.themeIds.map((id, i) => [id, i + 1]));
}

/** The owner's top 3 themes that are on sale, best first (for the homepage). */
export async function storefrontTopPicks() {
  const all = await storefrontThemes({ onlyFeatured: true });
  return all.filter((t) => t.rank !== null).sort((a, b) => a.rank! - b.rank!);
}

export async function storefrontThemes(opts: { sectionKey?: string; subsectionKey?: string; limit?: number; onlyFeatured?: boolean } = {}) {
  await connection();
  const ranks = await featuredRanks();
  if (opts.onlyFeatured && !ranks.size) return [];
  const rows = await db()
    .select({
      theme: themes,
      section: sections,
      sub: subsections,
      coverKey: assets.storageKey,
      // The owner's own picture behind the design on the home page (Admin → the design → Website background).
      sceneKey: sql<string | null>`(select a."storage_key" from "assets" a where a."id" = "themes"."scene_asset_id")`,
      minPrice: sql<number | null>`(select min(${packages.priceIqd})::bigint from ${packages} where ${packages.themeId} = ${themes.id} and ${packages.status} = 'ACTIVE')`,
      // Other occasions the design is also sold in (shown on the website only), in the owner's order.
      alsoIn: sql<{ key: string; name: I18nContent }[]>`(select coalesce(json_agg(json_build_object('key', s."key", 'name', s."name_i18n") order by s."sort_order"), '[]'::json) from "theme_extra_sections" x join "sections" s on s."id" = x."section_id" where x."theme_id" = "themes"."id" and s."status" = 'ACTIVE')`,
    })
    .from(themes)
    .innerJoin(sections, eq(sections.id, themes.sectionId))
    .leftJoin(assets, eq(assets.id, themes.coverAssetId))
    // Hidden subsections don't group anything: their themes are listed with the section.
    .leftJoin(subsections, and(eq(subsections.id, themes.subsectionId), eq(subsections.status, 'ACTIVE')))
    .where(
      and(
        eq(themes.status, 'ACTIVE'),
        eq(sections.status, 'ACTIVE'),
        // The Add ons design is never listed (it is sold from Add ons).
        ne(themes.key, ADDONS_KEY),
        opts.sectionKey
          ? or(
              eq(sections.key, opts.sectionKey),
              sql`exists (select 1 from "theme_extra_sections" x join "sections" s on s."id" = x."section_id" where x."theme_id" = "themes"."id" and s."key" = ${opts.sectionKey} and s."status" = 'ACTIVE')`,
            )
          : undefined,
        opts.subsectionKey ? eq(subsections.key, opts.subsectionKey) : undefined,
        opts.onlyFeatured ? inArray(themes.id, [...ranks.keys()]) : undefined,
      ),
    )
    .orderBy(asc(sections.sortOrder), asc(themes.sortOrder), asc(themes.createdAt))
    .limit(opts.limit ?? 100);
  return rows.map((r) => {
    // Every occasion the design is sold in, its main one first ("Wedding · Engagement" in combined lists).
    const occasions = [{ key: r.section.key, name: r.section.name }, ...r.alsoIn];
    // On an occasion's own page, a design listed there through "also sold in" shows that occasion.
    const shown = (opts.sectionKey && occasions.find((o) => o.key === opts.sectionKey)) || occasions[0]!;
    return {
      key: r.theme.key,
      name: r.theme.name,
      description: r.theme.description,
      sectionKey: shown.key,
      sectionName: shown.name,
      occasions,
      // Its subsection belongs to the main occasion only.
      subsection: r.sub && shown.key === r.section.key ? { key: r.sub.key, name: r.sub.name } : null,
      coverUrl: r.coverKey ? publicMediaUrl(r.coverKey) : null,
      coverFocus: r.theme.coverFocus ?? null,
      sceneSet: r.theme.sceneSet,
      sceneUrl: r.sceneKey ? publicMediaUrl(r.sceneKey) : null,
      minPriceIqd: r.minPrice === null ? null : Number(r.minPrice),
      rank: ranks.get(r.theme.id) ?? null,
    };
  });
}

export type StorefrontThemeDetail = NonNullable<Awaited<ReturnType<typeof storefrontTheme>>>;

/** A theme on sale with its packages and the order-form fields (labels resolved theme → section → library). */
export async function storefrontTheme(key: string, opts: { addons?: boolean } = {}) {
  await connection();
  // The Add ons design has no design page: only the Add ons pages load it.
  if ((key === ADDONS_KEY) !== Boolean(opts.addons)) return null;
  const [row] = await db()
    .select({ theme: themes, section: sections, version: themeVersions, coverKey: assets.storageKey, subKey: subsections.key, sceneKey: sql<string | null>`(select a."storage_key" from "assets" a where a."id" = "themes"."scene_asset_id")` })
    .from(themes)
    .innerJoin(sections, eq(sections.id, themes.sectionId))
    .innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId))
    .leftJoin(assets, eq(assets.id, themes.coverAssetId))
    .leftJoin(subsections, and(eq(subsections.id, themes.subsectionId), eq(subsections.status, 'ACTIVE')))
    // In customer view (Admin → the design → Go to customer view), that one design whatever its status, but archived.
    .where(and(eq(themes.key, key), ...((await inCustomerView(key)) ? [ne(themes.status, 'ARCHIVED')] : [eq(themes.status, 'ACTIVE'), eq(sections.status, 'ACTIVE')])));
  if (!row) return null;
  const manifest = row.version.manifest as ThemeManifest;
  const pkgs = (await packagesWithShape(db(), row.theme.id)).filter((p) => p.status === 'ACTIVE').sort((a, b) => a.sortOrder - b.sortOrder);
  const fields = await orderFields(row.theme.id, row.section.id, [...new Set(pkgs.flatMap((p) => p.fieldKeys))]);
  return {
    id: row.theme.id,
    key: row.theme.key,
    name: row.theme.name,
    description: row.theme.description,
    section: { key: row.section.key, name: row.section.name },
    /** Its visible subsection's key within the main occasion (e.g. newborn `boy` / `girl`), if any. */
    subsectionKey: row.subKey ?? null,
    /** Every occasion it is sold in, the main one first (one entry for most designs). */
    occasions: [{ key: row.section.key, name: row.section.name }, ...(await alsoSoldIn(row.theme.id))],
    coverUrl: row.coverKey ? publicMediaUrl(row.coverKey) : null,
    /** Its background on the website (Admin → the design → Website background): the owner's own picture or its set's. */
    scene: row.sceneKey ? publicMediaUrl(row.sceneKey) : `/album/scene-${sceneSetFor(row.theme.key, row.section.key, row.theme.sceneSet)}.webp`,
    rank: (await featuredRanks()).get(row.theme.id) ?? null,
    codeRef: row.version.codeRef,
    version: row.version.version,
    manifest,
    packages: pkgs.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      priceIqd: p.priceIqd,
      lifetime: p.lifetime,
      fieldKeys: p.fieldKeys,
      featureKeys: p.featureKeys,
      /** The colour sets this package offers (null = all). */
      paletteIds: p.paletteIds,
      /** Index of this package's designed state, for sample previews. */
      stateIndex: manifest.validStates.findIndex((s) => s.features.length === p.featureKeys.length && s.features.every((f) => p.featureKeys.includes(f)) && s.fields.length === p.fieldKeys.length && s.fields.every((k) => p.fieldKeys.includes(k))),
    })),
    fields,
  };
}

/** The other occasions (shown on the website) a design is also sold in, in the owner's order. */
async function alsoSoldIn(themeId: string) {
  return db()
    .select({ key: sections.key, name: sections.name })
    .from(themeExtraSections)
    .innerJoin(sections, eq(sections.id, themeExtraSections.sectionId))
    .where(and(eq(themeExtraSections.themeId, themeId), eq(sections.status, 'ACTIVE')))
    .orderBy(asc(sections.sortOrder));
}

export type OrderField = Awaited<ReturnType<typeof orderFields>>[number];

/** Order-form fields for the given keys, labels resolved theme → section → library, in the theme's order. */
export async function orderFields(themeId: string, sectionId: string | null, keys: readonly string[]) {
  if (!keys.length) return [];
  const rows = await db()
    .select({ key: fieldDefinitions.key, type: fieldDefinitions.type, maxLength: fieldDefinitions.maxLength, label: fieldDefinitions.label, themeLabel: themeFields.label, required: themeFields.required, sectionLabel: sectionDefaultFields.label, order: themeFields.sortOrder })
    .from(fieldDefinitions)
    .leftJoin(themeFields, and(eq(themeFields.fieldKey, fieldDefinitions.key), eq(themeFields.themeId, themeId)))
    .leftJoin(sectionDefaultFields, and(eq(sectionDefaultFields.fieldKey, fieldDefinitions.key), sectionId ? eq(sectionDefaultFields.sectionId, sectionId) : sql`false`))
    .where(inArray(fieldDefinitions.key, [...keys]));
  // Which may stay empty: the Field Library's optional fields and the design's own (its current version's `optionalFields`).
  const [version] = await db()
    .select({ manifest: themeVersions.manifest })
    .from(themes)
    .innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId))
    .where(eq(themes.id, themeId));
  const manifest = version?.manifest as ThemeManifest | null | undefined;
  return rows
    .map((f) => ({
      key: f.key,
      type: f.type,
      maxLength: themeTextLimit(manifest?.key, f.key, f.maxLength),
      label: (f.themeLabel ?? f.sectionLabel ?? f.label) as I18nContent,
      order: f.order ?? 999,
      optional: mayStayEmpty(f.key, fieldIsOptional(manifest, f.key), f.required),
    }))
    .sort((a, b) => a.order - b.order);
}
