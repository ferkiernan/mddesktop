import { expect, test } from "@playwright/test";
import { baseResponses, installTauri , gotoApp } from "./support";

const names = (page: import("@playwright/test").Page) => page.locator("[role=tab] .tab-name").allTextContents();

test.beforeEach(async ({ page }) => {
  await installTauri(page, baseResponses());
  await gotoApp(page);
});

test("new tabs, switching, and at most 3 editors stay mounted", async ({ page }) => {
  for (let i = 0; i < 4; i++) await page.keyboard.press("Control+n");
  await expect(page.getByRole("tab")).toHaveCount(4);
  await expect(page.getByRole("tab", { selected: true })).toContainText("Sin título 004");
  await expect(page.locator(".editor-slot .ProseMirror")).toHaveCount(3); // pool cap
  await page.getByRole("tab", { name: /Sin título 001/ }).click(); // evicted tab remounts on demand
  await expect(page.locator(".editor-slot:not([hidden]) .ProseMirror")).toHaveCount(1);
  await expect(page.getByRole("tab", { selected: true })).toContainText("Sin título 001");
});

test("typing in one tab marks only that tab as modified", async ({ page }) => {
  await page.keyboard.press("Control+n");
  await page.keyboard.press("Control+n");
  await page.locator(".editor-slot:not([hidden]) .ProseMirror").click();
  await page.keyboard.type("cambio");
  await expect(page.getByRole("img", { name: "Cambios sin guardar" })).toHaveCount(1);
  await expect(page.getByRole("tab", { name: /Sin título 002/ }).getByRole("img")).toBeVisible();
});

test("tabs can be reordered by dragging with the pointer", async ({ page }) => {
  for (let i = 0; i < 3; i++) await page.keyboard.press("Control+n");
  const first = page.getByRole("tab", { name: /Sin título 001/ });
  const last = page.getByRole("tab", { name: /Sin título 003/ });
  const a = (await first.boundingBox())!;
  const c = (await last.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width - 2, c.y + c.height / 2, { steps: 8 });
  await page.mouse.up();
  expect(await names(page)).toEqual(["Sin título 002", "Sin título 003", "Sin título 001"]);
});

test("close others / close all from the context menu (clean documents)", async ({ page }) => {
  for (let i = 0; i < 3; i++) await page.keyboard.press("Control+n");
  await page.getByRole("tab", { name: /Sin título 002/ }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Cerrar otras" }).click();
  expect(await names(page)).toEqual(["Sin título 002"]);
  await page.getByRole("tab").first().click({ button: "right" });
  await page.getByRole("menuitem", { name: "Cerrar todas" }).click();
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.getByText("Ningún documento abierto.")).toBeVisible();
});

// spec 016: the mouse wheel over the tab bar scrolls it sideways without changing the active tab
test("the wheel over the tab bar scrolls it horizontally and keeps the active tab", async ({ page }) => {
  for (let i = 0; i < 20; i++) await page.keyboard.press("Control+n");
  const bar = page.getByRole("tablist", { name: "Documentos abiertos" });
  await bar.evaluate((el) => (el.scrollLeft = 0));
  const active = await page.getByRole("tab", { selected: true }).textContent();
  const box = (await bar.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const max = await bar.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(max).toBeGreaterThan(0);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => bar.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  for (let i = 0; i < 60; i++) await page.mouse.wheel(0, 100);
  await expect.poll(() => bar.evaluate((el) => el.scrollLeft)).toBeGreaterThanOrEqual(max - 1); // reaches the last tab
  await page.mouse.wheel(0, -100);
  await expect.poll(() => bar.evaluate((el) => el.scrollLeft)).toBeLessThan(max - 1);
  expect(await page.getByRole("tab", { selected: true }).textContent()).toBe(active);
});
