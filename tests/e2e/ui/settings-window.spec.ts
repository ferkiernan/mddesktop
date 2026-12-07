// Spec 017 (Configuración window), 019 (name template) and 018 (restored untitled names) in the UI.
import { expect, test, type Page } from "@playwright/test";
import { baseResponses, calls, gotoApp, installTauri, menu, PREFS } from "./support";

const win = (page: Page) => page.getByRole("dialog", { name: "Configuración" });
const editor = (page: Page) => page.locator(".editor-slot:not([hidden]) .ProseMirror");

async function open(page: Page, prefs: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) {
  await installTauri(
    page,
    baseResponses({
      settings_load: { ...PREFS, ...prefs },
      settings_save: { __reject: { code: "IO", message: "offline" } }, // keeps the optimistic values in this stub
      styles_load: { styles: [], recovered: false },
      styles_save: { __echoArg: "styles" },
      set_view_menu: null,
      ...extra,
    }),
  );
  await gotoApp(page);
}

test("Ctrl+, opens Configuración on General; the nav switches to Temas; Escape and Cerrar close it", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Control+Comma");
  await expect(win(page)).toBeVisible();
  await expect(win(page).getByRole("tab", { name: "General" })).toHaveAttribute("aria-selected", "true");
  await expect(win(page).getByRole("heading", { name: "General" })).toBeVisible();
  const box = (await win(page).boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.width).toBeGreaterThan(Math.min(1480, vp.width * 0.98) - 2);
  await win(page).getByRole("tab", { name: "Temas" }).click();
  await expect(win(page).getByRole("heading", { name: "Temas" })).toBeVisible();
  await expect(win(page).getByRole("option", { name: /Winamp/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(win(page)).toHaveCount(0);
  await menu(page, "settings.themes"); // the old menu entry opens straight on Temas
  await expect(win(page).getByRole("tab", { name: "Temas" })).toHaveAttribute("aria-selected", "true");
  await win(page).getByRole("button", { name: "Cerrar" }).click();
  await expect(win(page)).toHaveCount(0);
});

test("leaving Temas with unapplied changes asks first; Cancelar stays", async ({ page }) => {
  await open(page);
  await menu(page, "settings.themes");
  await win(page).getByRole("button", { name: "Duplicar" }).click();
  await win(page).getByRole("tab", { name: "General" }).click();
  const ask = page.getByRole("dialog", { name: "Cambios sin aplicar" });
  await ask.getByRole("button", { name: "Cancelar" }).click();
  await expect(win(page).getByRole("tab", { name: "Temas" })).toHaveAttribute("aria-selected", "true");
  await win(page).getByRole("tab", { name: "General" }).click();
  await ask.getByRole("button", { name: "Descartar" }).click();
  await expect(win(page).getByRole("heading", { name: "General" })).toBeVisible();
  expect(await calls(page, "styles_save")).toHaveLength(0);
});

test("General applies each option at once: style, toolbar, status bar, zoom and content margin", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Control+n");
  await editor(page).waitFor();
  await menu(page, "settings.open");
  const w = win(page);

  await w.getByRole("combobox", { name: "Estilo del editor" }).selectOption({ label: "Winamp" });
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.editorStyle)).toBe("winamp");

  await w.getByRole("checkbox", { name: "Mostrar barra de estado" }).uncheck();
  await expect(page.locator(".app-status")).toHaveCount(0);
  await w.getByRole("checkbox", { name: "Mostrar barra de herramientas" }).uncheck();
  await expect(page.locator(".editor-slot:not([hidden]) .MarkdownEditor_toolbar")).toHaveCount(0);

  await w.getByRole("slider", { name: "Zoom del contenido" }).fill("150");
  await expect(w).toContainText("150 %");
  await expect.poll(async () => (await calls(page, "settings_save")).some((c) => (c as { patch: { contentZoom?: number } }).patch.contentZoom === 1.5)).toBe(true);

  // margin: 0 % = the editor's own 16 px; 40 % = 20 % more on each side
  const padLeft = () => editor(page).evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
  const before = await padLeft();
  expect(before).toBeCloseTo(16, 0);
  await w.getByRole("slider", { name: "Margen del contenido" }).fill("40");
  await expect(w).toContainText("40 %");
  await expect.poll(padLeft).toBeGreaterThan(before + 50);
  const width = await editor(page).evaluate((el) => el.parentElement!.getBoundingClientRect().width);
  expect(await padLeft()).toBeCloseTo(16 + width * 0.2, -1);
  await w.getByRole("button", { name: "0 %", exact: true }).click();
  await expect.poll(padLeft).toBeCloseTo(16, 0);
});

test("name template: live example, errors for invalid templates, new documents use it (spec 019)", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Control+n");
  await expect(page.getByRole("tab", { selected: true })).toContainText("Sin título 001");
  await menu(page, "settings.open");
  const field = win(page).getByRole("textbox", { name: "Plantilla del nombre" });
  await expect(field).toHaveValue("Sin título {N}");
  await expect(win(page)).toContainText("Próximo: Sin título 002");

  await field.fill("Notas");
  await expect(win(page).getByRole("alert")).toHaveText("La plantilla debe incluir el número");
  await field.fill("a:b {N}");
  await expect(win(page).getByRole("alert")).toHaveText("El nombre no puede contener el carácter :");
  await field.fill("NN_{N}");
  await expect(win(page)).toContainText("Próximo: NN_001");
  await expect.poll(async () => (await calls(page, "settings_save")).some((c) => (c as { patch: { newDocNameTemplate?: string } }).patch.newDocNameTemplate === "NN_{N}")).toBe(true);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+n");
  await page.keyboard.press("Control+n");
  await expect(page.getByRole("tab", { selected: true })).toContainText("NN_002");
});

test("untitled documents are restored with their own name, not 'Recuperado' (spec 018)", async ({ page }) => {
  const entry = (documentId: string, content: string, fileName?: string) => ({
    documentId, filePath: null, baseFingerprint: null, eol: "lf", encoding: "utf-8", bom: false, content, writtenAt: 1,
    ...(fileName ? { fileName } : {}),
  });
  await open(page, {}, {
    session_load: {
      version: 1, savedAt: 1, activeDocumentId: "d1",
      tabs: [
        { documentId: "d1", filePath: null, fingerprint: null, hasRecovery: true },
        { documentId: "d2", filePath: null, fingerprint: null, hasRecovery: true },
      ],
    },
    recovery_list: [entry("d1", "uno", "Sin título 004"), entry("d2", "dos")],
  });
  const tabs = page.locator("[role=tab] .tab-name");
  await expect(tabs).toHaveText(["Sin título 004", "Sin título 005"]);
  await page.keyboard.press("Control+n");
  await expect(page.getByRole("tab", { selected: true })).toContainText("Sin título 006");
});
