import { getLocale, getTranslations } from "next-intl/server";
import { db } from "@/server/db/client";
import { requireAdmin } from "@/server/auth/guard";
import { getSettings } from "@/server/settings/service";
import { formatIqd, formatUsd } from "@/lib/currency";
import { ActionForm, Field, SubmitButton } from "@/components/admin/forms";
import { Card } from "@/components/admin/bits";
import {
  addonSectionsSettingsAction,
  adsSettingsAction,
  contactSettingsAction,
  currencySettingsAction,
  guestPhotoSettingsAction,
  paymentSettingsAction,
  signatureBoardSettingsAction,
} from "@/app/admin/_actions/settings";
import { STEP } from "@/catalog/guest-photos";
import { I18nInputs } from "@/components/admin/I18nInputs";
import { listSections } from "@/server/catalog/sections";
import { localized } from "@/server/catalog/common";
import { ADDONS_KEY } from "@/catalog/addons";

export default async function SettingsPage() {
  await requireAdmin({ permission: "settings.manage" });
  const t = await getTranslations("admin.settings");
  const locale = (await getLocale()) === "ar" ? "ar-IQ" : "en-US";
  const {
    currency,
    payment,
    contact,
    guestPhotos,
    signatureBoard,
    ads,
    addonSections,
  } = await getSettings(db());
  // The storefront's own Add ons section is not one a design is sold in.
  const sectionRows = (await listSections(db())).filter(
    (r) => r.section.key !== ADDONS_KEY,
  );
  const lang = locale === "ar-IQ" ? "ar" : "en";
  const example = 75000;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">{t("heading")}</h1>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t("currencyHeading")}</h2>
        <p className="text-sm text-muted">{t("currencyIntro")}</p>
        <ActionForm action={currencySettingsAction} className="space-y-4">
          <div className="w-64">
            <Field
              label={t("usdRate")}
              name="usdRateIqd"
              inputMode="numeric"
              dir="ltr"
              required={false}
              defaultValue={
                currency.usdRateIqd ? String(currency.usdRateIqd) : undefined
              }
            />
          </div>
          <p className="text-xs text-muted">{t("usdRateHint")}</p>
          {currency.usdRateIqd ? (
            <p className="text-sm">
              {t("example", {
                iqd: formatIqd(example, locale),
                usd: formatUsd(example / currency.usdRateIqd, locale),
              })}
            </p>
          ) : null}
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
      <Card className="space-y-3" data-guest-photo-settings>
        <h2 className="text-lg font-semibold">{t("guestPhotosHeading")}</h2>
        <p className="text-sm text-muted">
          {t("guestPhotosIntro", { base: guestPhotos.baseCap, step: STEP })}
        </p>
        <ActionForm action={guestPhotoSettingsAction} className="space-y-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={guestPhotos.enabled}
            />
            {t("guestPhotosEnabled")}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label={t("guestPhotosBaseCap", { step: STEP })}
              name="baseCap"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.baseCap)}
            />
            <Field
              label={t("guestPhotosBase", { base: guestPhotos.baseCap })}
              name="basePriceIqd"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.basePriceIqd)}
            />
            <Field
              label={t("guestPhotosStep", { step: STEP })}
              name="stepPriceIqd"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.stepPriceIqd)}
            />
            <Field
              label={t("guestPhotosMax")}
              name="maxCap"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.maxCap)}
            />
          </div>
          <h3 className="pt-2 font-semibold">
            {t("guestPhotosWindowHeading")}
          </h3>
          <p className="text-sm text-muted">{t("guestPhotosWindowIntro")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label={t("guestPhotosDaysBefore")}
              name="daysBefore"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.daysBefore)}
            />
            <Field
              label={t("guestPhotosDaysAfter")}
              name="daysAfter"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.daysAfter)}
            />
          </div>
          <h3 className="pt-2 font-semibold">{t("guestPhotosAloneHeading")}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field
              label={t("guestPhotosAloneDays")}
              name="aloneDays"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.aloneDays)}
            />
            <Field
              label={t("guestPhotosAlonePrice")}
              name="alonePriceIqd"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.alonePriceIqd)}
            />
            <Field
              label={t("guestPhotosWithCardPrice")}
              name="withCardPriceIqd"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(guestPhotos.withCardPriceIqd)}
            />
          </div>
          <p className="text-sm">
            {t("guestPhotosExample", {
              cap: (guestPhotos.baseCap + 5 * STEP).toLocaleString(),
              price: formatIqd(
                guestPhotos.basePriceIqd + 5 * guestPhotos.stepPriceIqd,
                locale,
              ),
            })}
          </p>
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t("boardHeading")}</h2>
        <p className="text-sm text-muted">{t("boardIntro")}</p>
        <ActionForm action={signatureBoardSettingsAction} className="space-y-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={signatureBoard.enabled}
            />
            {t("boardEnabled")}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label={t("boardPrice")}
              name="priceIqd"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(signatureBoard.priceIqd)}
            />
            <Field
              label={t("boardPerBoard")}
              name="perBoard"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(signatureBoard.perBoard)}
            />
          </div>
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
      <div data-addon-sections>
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">{t("addonSectionsHeading")}</h2>
          <p className="text-sm text-muted">{t("addonSectionsIntro")}</p>
          <ActionForm
            action={addonSectionsSettingsAction}
            className="space-y-4"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-start text-muted">
                  <th className="py-2 text-start font-medium">
                    {t("addonSectionsSection")}
                  </th>
                  <th className="w-32 py-2 text-center font-medium">
                    {t("addonSectionsCard")}
                  </th>
                  <th className="w-32 py-2 text-center font-medium">
                    {t("addonSectionsQr")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sectionRows.map(({ section }) => (
                  <tr
                    key={section.key}
                    className="border-b border-line last:border-0"
                  >
                    <td className="py-2">
                      <input type="hidden" name="section" value={section.key} />
                      {localized(section.name, lang)}
                    </td>
                    <td className="py-2 text-center">
                      <input
                        type="checkbox"
                        name={`card:${section.key}`}
                        aria-label={`${t("addonSectionsCard")}: ${localized(section.name, lang)}`}
                        defaultChecked={
                          !addonSections.cardOff.includes(section.key)
                        }
                        className="size-4"
                      />
                    </td>
                    <td className="py-2 text-center">
                      <input
                        type="checkbox"
                        name={`qr:${section.key}`}
                        aria-label={`${t("addonSectionsQr")}: ${localized(section.name, lang)}`}
                        defaultChecked={
                          !addonSections.photoQrOff.includes(section.key)
                        }
                        className="size-4"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <SubmitButton>{t("save")}</SubmitButton>
          </ActionForm>
        </Card>
      </div>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t("paymentHeading")}</h2>
        <p className="text-sm text-muted">{t("paymentIntro")}</p>
        <ActionForm action={paymentSettingsAction} className="space-y-4">
          <div className="w-72">
            <Field
              label={t("whatsapp")}
              name="whatsapp"
              type="tel"
              dir="ltr"
              required={false}
              defaultValue={payment.whatsapp ?? undefined}
            />
          </div>
          <p className="text-xs text-muted">{t("whatsappHint")}</p>
          <I18nInputs
            name="manualInstructions"
            label={t("manualInstructions")}
            multiline
            required={false}
            maxLength={1000}
            defaultValue={payment.manualInstructions ?? undefined}
          />
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{t("contactHeading")}</h2>
        <p className="text-sm text-muted">{t("contactIntro")}</p>
        <ActionForm action={contactSettingsAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t("phone")}
              name="phone"
              type="tel"
              dir="ltr"
              required={false}
              defaultValue={contact.phone ?? undefined}
            />
            <Field
              label={t("email")}
              name="email"
              type="email"
              dir="ltr"
              required={false}
              defaultValue={contact.email ?? undefined}
            />
            <Field
              label={t("instagram")}
              name="instagram"
              dir="ltr"
              required={false}
              defaultValue={contact.instagram ?? undefined}
            />
            <Field
              label={t("facebook")}
              name="facebook"
              dir="ltr"
              required={false}
              defaultValue={contact.facebook ?? undefined}
            />
            <Field
              label={t("tiktok")}
              name="tiktok"
              dir="ltr"
              required={false}
              defaultValue={contact.tiktok ?? undefined}
            />
          </div>
          <p className="text-xs text-muted">{t("handleHint")}</p>
          <I18nInputs
            name="address"
            label={t("address")}
            required={false}
            maxLength={300}
            defaultValue={contact.address ?? undefined}
          />
          <I18nInputs
            name="hours"
            label={t("hours")}
            required={false}
            maxLength={200}
            defaultValue={contact.hours ?? undefined}
          />
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
      <div data-ads-settings>
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adsHeading")}</h2>
          <p className="text-sm text-muted">{t("adsIntro")}</p>
          <ActionForm action={adsSettingsAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={t("metaPixelId")}
                name="metaPixelId"
                dir="ltr"
                inputMode="numeric"
                required={false}
                defaultValue={ads.metaPixelId ?? undefined}
              />
              <Field
                label={t("tiktokPixelId")}
                name="tiktokPixelId"
                dir="ltr"
                required={false}
                defaultValue={ads.tiktokPixelId ?? undefined}
              />
            </div>
            <SubmitButton>{t("save")}</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </div>
  );
}
