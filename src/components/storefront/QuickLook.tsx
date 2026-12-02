"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Price } from "./currency";
import {
  quickLook,
  type QuickLook as Data,
} from "@/app/[locale]/_actions/quick-look";

/**
 * "Quick look" beside every design (owner, 2026-12-02): before choosing a package, a visitor sees the whole invitation
 * working in a phone, and everything that comes with it (the fullest package's features, the printed cards, the
 * prices), in a window over the page. Its details load only when it is opened.
 */
export function QuickLookButton({
  themeKey,
  name,
  className = "",
  tabIndex,
}: {
  themeKey: string;
  name: string;
  className?: string;
  tabIndex?: number;
}) {
  const t = useTranslations("quickLook");
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Data | null | "loading">(null);

  // The window is made on the first tap, at the top of the page (outside the card: the carousel's copies are hidden
  // from screen readers, and it must not be).
  const [made, setMade] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const open = () => {
    setMade(true);
    setOpenCount((n) => n + 1);
    if (data === null) {
      setData("loading");
      void quickLook(themeKey, locale).then((d) => setData(d));
    }
  };
  useEffect(() => {
    const d = dialog.current;
    if (!d || !openCount) return;
    if (!d.open) d.showModal();
    // Escape closes it; so does a tap on the backdrop.
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, [openCount]);

  const look = data && data !== "loading" ? data : null;
  const src = look
    ? `/t/${locale}/${themeKey}?${new URLSearchParams({ ...(look.fullest ? { pkg: look.fullest.id } : {}), names: "short" })}`
    : null;

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        tabIndex={tabIndex}
        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line bg-surface/90 px-3.5 text-[13px] font-medium text-heading transition hover:border-accent hover:text-accent ${className}`}
        data-quick-look={themeKey}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>{t("button")}</span>
        <span className="sr-only">{name}</span>
      </button>
      {made
        ? createPortal(
            <dialog
              ref={dialog}
              aria-label={t("title", { name })}
              className="m-auto max-h-[94dvh] w-[min(980px,94vw)] overflow-y-auto rounded-[28px] bg-canvas p-0 text-ink shadow-[0_40px_80px_rgb(58_21_32/0.35)] backdrop:bg-[#2a1a1f]/55 backdrop:backdrop-blur-[2px]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-canvas/95 px-5 py-3.5">
                <h2 className="truncate text-lg font-semibold text-heading">
                  {name}
                </h2>
                <form method="dialog">
                  <button
                    type="submit"
                    className="flex size-9 items-center justify-center rounded-full border border-line text-lg leading-none text-heading"
                    aria-label={t("close")}
                  >
                    ×
                  </button>
                </form>
              </div>
              {data === "loading" || data === null ? (
                <p className="p-10 text-center text-muted">{t("loading")}</p>
              ) : !look ? (
                <p className="p-10 text-center text-muted">
                  {t("unavailable")}
                </p>
              ) : (
                <div className="grid gap-8 p-5 md:grid-cols-[340px_minmax(0,1fr)] md:p-8">
                  <div className="mx-auto w-full max-w-[340px]">
                    {look.filesOnly ? (
                      <iframe
                        src={src!}
                        title={t("preview")}
                        className="block aspect-[9/16] w-full rounded-[18px] bg-surface shadow-[0_20px_40px_rgb(58_21_32/0.18)]"
                      />
                    ) : (
                      <div className="relative rounded-[40px] bg-heading p-2.5 shadow-[0_24px_48px_rgb(58_21_32/0.25)]">
                        <span
                          aria-hidden
                          className="absolute top-4 left-1/2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-full bg-[#ffffff33]"
                        />
                        <iframe
                          src={src!}
                          title={t("preview")}
                          className="block h-[560px] w-full rounded-[31px] bg-surface md:h-[620px]"
                        />
                      </div>
                    )}
                    <p className="mt-2 text-center text-xs text-muted">
                      {t("previewHint")}
                    </p>
                  </div>
                  <div className="flex flex-col gap-6">
                    {look.description ? (
                      <p className="text-[15px] leading-relaxed text-muted">
                        {look.description}
                      </p>
                    ) : null}
                    {look.fullest ? (
                      <section className="flex flex-col gap-3">
                        <h3 className="font-semibold text-heading">
                          {t("comesWith", { pkg: look.fullest.name })}
                        </h3>
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {[
                            ...look.fullest.features,
                            look.fullest.onlineFor,
                          ].map((f) => (
                            <li
                              key={f}
                              className="flex items-start gap-2 text-sm"
                            >
                              <span
                                aria-hidden
                                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
                              />
                              {f}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                    {look.cards.length ? (
                      <section className="flex flex-col gap-2">
                        <h3 className="font-semibold text-heading">
                          {t("cards")}
                        </h3>
                        <p className="flex flex-wrap gap-2">
                          {look.cards.map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-blush px-3 py-1 text-sm text-heading"
                            >
                              {c}
                            </span>
                          ))}
                        </p>
                      </section>
                    ) : null}
                    <section className="flex flex-col gap-2">
                      <h3 className="font-semibold text-heading">
                        {t("packages")}
                      </h3>
                      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
                        {look.packages.map((p) => (
                          <li
                            key={p.id}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                          >
                            <span>{p.name}</span>
                            <span className="font-semibold text-heading">
                              <Price iqd={p.priceIqd} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <Link
                      href={`/themes/${look.key}`}
                      className="inline-flex h-[52px] items-center justify-center rounded-full bg-accent px-8 text-base font-semibold text-accent-ink shadow-[0_10px_22px_rgb(110_31_51/0.25)] transition hover:bg-accent-deep"
                    >
                      {t("choose")}
                    </Link>
                  </div>
                </div>
              )}
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
