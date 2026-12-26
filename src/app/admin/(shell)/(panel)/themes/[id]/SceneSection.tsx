import { getTranslations } from "next-intl/server";
import {
  SCENE_SETS,
  isSceneSet,
  sceneSetFor,
  type SceneSet,
} from "@/catalog/album-scenes";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Card } from "@/components/admin/bits";
import { themeSceneAction } from "@/app/admin/_actions/catalog";

/** Admin → the design → Website background: the picture behind the design's cover on the home page (owner, 2026-12-26). */
export async function SceneSection({
  themeId,
  themeKey,
  sectionKey,
  chosen,
  own,
}: {
  themeId: string;
  themeKey: string;
  sectionKey: string;
  chosen: string | null;
  own: { id: string; url: string } | null;
}) {
  const t = await getTranslations("admin.catalog.themes.scene");
  const auto = sceneSetFor(themeKey, sectionKey);
  const current = isSceneSet(chosen) ? chosen : null;
  const option = (value: SceneSet | "", set: SceneSet, label: string) => (
    <label key={value || "auto"} className="group block cursor-pointer">
      <input
        type="radio"
        name="sceneSet"
        value={value}
        defaultChecked={(current ?? "") === value}
        className="peer sr-only"
      />
      <span className="block overflow-hidden rounded-lg border-2 border-line transition peer-checked:border-accent peer-checked:shadow-[0_0_0_3px_rgb(110_31_51/0.15)] peer-focus-visible:outline-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- the designer's own background, shown small */}
        <img
          src={`/album/scene-${set}.webp`}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover"
          style={{ objectPosition: `${SCENE_SETS[set].focal}% center` }}
        />
      </span>
      <span className="mt-1 block text-xs font-medium peer-checked:text-accent">
        {label}
      </span>
    </label>
  );
  return (
    <div data-scene-section>
      <Card>
        <h2 className="mb-1 text-lg font-semibold">{t("heading")}</h2>
        <p className="mb-4 text-sm text-muted">{t("hint")}</p>
        <ActionForm action={themeSceneAction} className="space-y-5">
          <input type="hidden" name="id" value={themeId} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t("set")}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {option("", auto, t("auto", { name: t(`sets.${auto}`) }))}
              {(Object.keys(SCENE_SETS) as SceneSet[]).map((s) =>
                option(s, s, t(`sets.${s}`)),
              )}
            </div>
            <p className="mt-2 text-xs text-muted">{t("setHint")}</p>
          </fieldset>
          <div className="max-w-md">
            <ImageUpload name="sceneAssetId" label={t("own")} initial={own} />
            <p className="mt-1 text-xs text-muted">{t("ownHint")}</p>
          </div>
          <SubmitButton>{t("save")}</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}
