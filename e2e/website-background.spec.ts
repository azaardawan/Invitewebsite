import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import postgres from "postgres";
import sharp from "sharp";
import { E2E_DATABASE_URL, signInAsNewOwner } from "./helpers";

// Website background (owner, 2026-12-26): Admin → the design chooses the picture behind its cover at the top of the
// home page: one of the designer's sets, or the owner's own picture; «Automatic» goes back to the design's colours.
test("the owner chooses the background behind a design on the home page", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop");
  test.setTimeout(120_000);
  // The demo wedding design on sale, with a cover (like the home page's own test).
  execFileSync(
    "pnpm",
    [
      "exec",
      "tsx",
      "--conditions=react-server",
      "--env-file-if-exists=.env",
      "e2e/scripts/make-extras-theme.ts",
    ],
    { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL } },
  );
  const sql = postgres(E2E_DATABASE_URL, { max: 1 });
  await page.goto("/en");
  const first = page.locator(".showcase-card").first();
  const name = await first.getAttribute("aria-label");
  const [theme] = await sql<
    { id: string }[]
  >`select id from themes where name_i18n->>'en' = ${name!} and status = 'ACTIVE'`;
  const backdrop = page.locator(".backdrops img").first();
  const before = await backdrop.getAttribute("src");
  const pick = before?.includes("scene-graduation") ? "forest" : "graduation";
  try {
    await signInAsNewOwner(page);
    await page.goto(`/admin/themes/${theme!.id}`);
    const section = page.locator("[data-scene-section]");
    await section
      .locator("label", { has: page.locator(`input[value=${pick}]`) })
      .click();
    await expect(section.locator(`input[value=${pick}]`)).toBeChecked();
    await section.screenshot({ path: info.outputPath("admin.png") });
    await section.getByRole("button").last().click();
    await expect
      .poll(
        async () =>
          (await sql`select scene_set from themes where id = ${theme!.id}`)[0]!
            .scene_set,
      )
      .toBe(pick);
    await page.goto("/en");
    await expect(backdrop).toHaveAttribute("src", `/album/scene-${pick}.webp`);
    await page.goto(
      `/en/themes/${(await sql<{ key: string }[]>`select key from themes where id = ${theme!.id}`)[0]!.key}`,
    );
    await expect(page.locator("[data-design-backdrop] img")).toHaveAttribute(
      "src",
      `/album/scene-${pick}.webp`,
    );

    // The owner's own picture takes its place.
    await page.goto(`/admin/themes/${theme!.id}`);
    const buffer = await sharp({
      create: { width: 1920, height: 1080, channels: 3, background: "#2050a0" },
    })
      .jpeg()
      .toBuffer();
    await section
      .locator("input[type=file]")
      .setInputFiles({ name: "sky.jpg", mimeType: "image/jpeg", buffer });
    await expect(section.locator("input[name=sceneAssetId]")).not.toHaveValue(
      "",
    );
    await section.getByRole("button").last().click();
    await expect
      .poll(
        async () =>
          (
            await sql`select scene_asset_id from themes where id = ${theme!.id}`
          )[0]!.scene_asset_id,
      )
      .not.toBeNull();
    await page.goto("/en");
    await expect(backdrop).toHaveAttribute("src", /\/media\//);
    const own = await backdrop.getAttribute("src");
    // Everywhere (owner, 2026-12-28): behind its pages further down the home page, and on its own design page.
    await page.locator("#collections").scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page.evaluate(
          (src) =>
            document.querySelectorAll(
              `img.flatlay[src="${src}"], img.stage-image[src="${src}"]`,
            ).length,
          own,
        ),
      )
      .toBeGreaterThan(0);
    const [key] = await sql<
      { key: string }[]
    >`select key from themes where id = ${theme!.id}`;
    await page.goto(`/en/themes/${key!.key}`);
    await expect(page.locator("[data-design-backdrop] img")).toHaveAttribute(
      "src",
      own!,
    );
    await page.screenshot({ path: info.outputPath("home.png") });
  } finally {
    await sql`update themes set scene_set = null, scene_asset_id = null where id = ${theme!.id}`;
    await sql.end();
  }
});
