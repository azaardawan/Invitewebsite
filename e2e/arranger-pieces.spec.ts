import { expect, test } from "@playwright/test";
import { signInAsNewOwner } from "./helpers";

// Too many pieces on a card's front to click the one wanted (owner, 2026-12-28): the «Pieces» list names every piece
// of the card (searchable, each one lit up on the card as it is pointed at, hidden or shown with its eye), and a click
// where pieces lie on each other asks «Which piece?» with just those.
test("the owner finds a piece by name, and picks one of the pieces under the pointer", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop");
  test.setTimeout(120_000);
  await signInAsNewOwner(page);
  await page.setViewportSize({ width: 1200, height: 1000 });
  await page.goto("/admin/preview/en/card/royal-olive-crest?arrange=1", {
    waitUntil: "networkidle",
  });
  await expect(
    page.locator('[data-asset-arranger] [data-piece="qr:0"]'),
  ).toBeAttached();

  // The list: every piece, by its words or what it is.
  await page.locator("[data-arranger-pieces]").click();
  const list = page.locator("[data-arranger-list]");
  await expect(list).toBeVisible();
  expect(await list.locator("[data-piece-row]").count()).toBeGreaterThan(5);
  await expect(list.locator('[data-piece-row="qr:0"]')).toHaveText(/QR/);
  await page.screenshot({ path: info.outputPath("list.png") });
  await list.locator("[data-arranger-find]").fill("QR");
  await expect(list.locator("[data-piece-row]")).toHaveCount(1);
  await list.locator("[data-piece-row]").hover();
  await expect(page.locator("[data-arranger-hover]")).toBeVisible();
  await list.locator("[data-piece-row]").click();
  await expect(page.locator("[data-arranger-selected]")).toHaveAttribute(
    "data-arranger-selected",
    "qr:0",
  );
  // Its eye hides it and shows it again.
  await list.locator("[data-piece-eye]").click();
  await expect(page.locator("[data-arranger-hide-piece]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await list.locator("[data-piece-eye]").click();
  await expect(page.locator("[data-arranger-hide-piece]")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await list.locator("[data-arranger-find]").fill("");
  await page.locator("[data-arranger-pieces]").click();
  await expect(list).toBeHidden();

  // «Which piece?»: a click where pieces lie on each other lists them, the top one first.
  // A card whose pieces lie on each other, and a place where two pieces' boxes overlap.
  await page.goto('/admin/preview/en/card/burgundy-lace?arrange=1', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-asset-arranger] [data-piece]').first()).toBeAttached();
  const at = await page.evaluate(() => {
    const rs = Array.from(
      document.querySelectorAll("[data-asset-arranger] [data-piece]"),
    ).map((b) => b.getBoundingClientRect());
    for (const a of rs)
      for (const b of rs) {
        if (a === b) continue;
        const x0 = Math.max(a.left, b.left),
          x1 = Math.min(a.right, b.right),
          y0 = Math.max(a.top, b.top),
          y1 = Math.min(a.bottom, b.bottom);
        if (x1 - x0 > 4 && y1 - y0 > 4 && y0 > 0 && y1 < innerHeight - 140)
          return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
      }
    return null;
  });
  expect(at).not.toBeNull();
  const box = { x: at!.x, y: at!.y, width: 0, height: 0 };
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const menu = page.locator("[data-arranger-menu]");
  await expect(menu).toBeVisible();
  const items = menu.locator("[data-piece-row]");
  expect(await items.count()).toBeGreaterThan(1);
  await page.screenshot({ path: info.outputPath("menu.png") });
  const second = await items.nth(1).getAttribute("data-piece-row");
  await items.nth(1).click();
  await expect(menu).toBeHidden();
  await expect(page.locator("[data-arranger-selected]")).toHaveAttribute(
    "data-arranger-selected",
    second!,
  );
  // Escape closes it without picking.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});
