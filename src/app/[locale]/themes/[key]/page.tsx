import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localized } from "@/lib/localized";
import type { Locale } from "@/i18n/config";
import { isFeatureKey } from "@/catalog/features";
import { storefrontTheme } from "@/server/storefront/catalog";
import { ThemeShowcase } from "@/components/storefront/theme/ThemeShowcase";
import { AdEvent } from "@/components/ads/AdPixels";
import { publicContact } from "@/server/settings/public";
import { whatsappHref } from "@/lib/contact-links";
import { env } from "@/server/env";
import { RankBadge } from "@/components/storefront/RankBadge";
import { manifestByCodeRef } from "@/theme-registry";
import { packageDetailLines } from "@/lib/package-details";
import { designCards } from "@/server/documents/data";
import { ThemeCards } from "@/components/storefront/theme/ThemeCards";

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/themes/[key]">): Promise<Metadata> {
  const { locale, key } = (await params) as { locale: Locale; key: string };
  const th = await storefrontTheme(key);
  if (!th) return {};
  return {
    title: localized(th.name, locale),
    description: th.description ? localized(th.description, locale) : undefined,
    openGraph: th.coverUrl ? { images: [th.coverUrl] } : undefined,
  };
}

export default async function ThemePage({
  params,
  searchParams,
}: PageProps<"/[locale]/themes/[key]">) {
  const { locale, key } = (await params) as { locale: Locale; key: string };
  setRequestLocale(locale);
  const th = await storefrontTheme(key);
  if (!th) notFound();
  // A design sold in several occasions keeps the one the customer came from (wording, order).
  const { occasion: occasionParam } = await searchParams;
  const occasion =
    th.occasions.length > 1
      ? th.occasions.find((o) => o.key === occasionParam)
      : undefined;
  const t = await getTranslations("store");
  const home = await getTranslations("home");
  const common = await getTranslations("common");
  const { whatsapp } = await publicContact();
  const fieldLabels = th.fields.map((f) => ({
    key: f.key,
    label: localized(f.label, locale),
  }));
  const detailWords = {
    pair: (a: string, b: string) => t("includesPair", { a, b }),
    when: t("includesWhen"),
  };
  // The printed cards this design offers, with the packages that include each (owner, 2026-11-18).
  const manifest = manifestByCodeRef(th.codeRef);
  const cardQuery = occasion ? `&occasion=${occasion.key}` : "";
  const cards = (manifest ? designCards(manifest) : [])
    .map((c) => ({
      key: c.key,
      name: c.label ? localized(c.label, locale) : t("cardA5"),
      packages: th.packages
        .filter((p) => p.featureKeys.includes(c.feature))
        .map((p) => localized(p.name, locale)),
      sides: (["front", "back"] as const).map((side) => ({
        side,
        ...(side === "front" ? c.front : c.back),
        src: `/t/${locale}/${th.key}/card?card=${c.key}&side=${side}${cardQuery}`,
      })),
    }))
    .filter((c) => c.packages.length);
  const pageUrl = `${env().APP_URL.replace(/\/$/, "")}${locale === "ar" ? "" : `/${locale}`}/themes/${th.key}`;

  return (
    <div className="relative isolate">
      <AdEvent event="ViewContent" design={th.key} />
      {/* The design's background on the website (owner, 2026-12-28: everywhere, not only the home page), softened
          under the title and fading into the page. The largest thing in view, so asked for first (`e2e/perf.spec.ts`). */}
      <div
        aria-hidden
        data-design-backdrop=""
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden lg:h-[720px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the owner's or the designer's background */}
        <img
          src={th.scene}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="size-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, color-mix(in srgb, var(--color-canvas) 55%, transparent) 0%, color-mix(in srgb, var(--color-canvas) 72%, transparent) 55%, var(--color-canvas) 100%)",
          }}
        />
      </div>
      <div className="mx-auto max-w-[1440px] px-6 pt-10 lg:px-[110px] lg:pt-16">
        <div className="flex flex-col items-center gap-2 text-center lg:items-start lg:text-start">
          <p className="flex flex-wrap justify-center gap-x-2 text-sm font-medium text-gold lg:justify-start">
            {(occasion
              ? [
                  occasion,
                  ...th.occasions.filter((o) => o.key !== occasion.key),
                ]
              : th.occasions
            ).map((o, i) => (
              <span key={o.key}>
                {i > 0 ? <span aria-hidden>· </span> : null}
                <Link href={`/occasions/${o.key}`} className="hover:underline">
                  {localized(o.name, locale)}
                </Link>
              </span>
            ))}
          </p>
          <RankBadge
            rank={th.rank}
            labels={{
              bestSeller: home("bestSeller"),
              topPick: home("topPick"),
            }}
          />
          <h1 className="bh-rise font-display text-[42px] leading-[1.3] font-bold text-heading lg:text-[64px]">
            {localized(th.name, locale)}
          </h1>
          {th.description ? (
            <p className="bh-rise-2 max-w-2xl text-[15px] leading-relaxed text-muted lg:text-lg">
              {localized(th.description, locale)}
            </p>
          ) : null}
        </div>
        <div className="mt-10 lg:mt-14">
          <ThemeShowcase
            themeKey={th.key}
            lang={locale}
            occasion={occasion?.key}
            filesOnly={
              manifestByCodeRef(th.codeRef)?.onlineInvitation === false
            }
            packages={th.packages.map((p) => ({
              id: p.id,
              name: localized(p.name, locale),
              description: p.description
                ? localized(p.description, locale)
                : null,
              priceIqd: p.priceIqd,
              onlineFor: common(`onlineFor.${p.lifetime}`),
              features: p.featureKeys
                .filter(isFeatureKey)
                .map((f) =>
                  f === "photos" && th.manifest.photos
                    ? t("photosUpTo", { max: th.manifest.photos.max })
                    : t(`features.${f}`),
                ),
              details: packageDetailLines(
                fieldLabels,
                p.fieldKeys,
                detailWords,
              ),
            }))}
          />
        </div>
        {cards.length ? (
          <ThemeCards
            cards={cards}
            labels={{
              title: t("cardsTitle"),
              intro: t("cardsIntro"),
              front: t("cardSideFront"),
              back: t("cardSideBack"),
              includedIn: t("cardsIncludedIn"),
              open: t("cardOpen"),
            }}
          />
        ) : null}
        {whatsapp ? (
          <p className="mt-10 text-center text-[15px] text-muted">
            {t("askTheme")}{" "}
            <a
              href={whatsappHref(
                whatsapp,
                t("askThemeText", {
                  theme: localized(th.name, locale),
                  url: pageUrl,
                }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent underline"
            >
              {t("askThemeLink")}
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
}
