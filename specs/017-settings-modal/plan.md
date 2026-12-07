# Implementation Plan: Ventana Configuración (General y Temas)

**Spec**: [spec.md](./spec.md) · **Fecha**: 2026-12-06

## Resumen técnico

- Menú nativo: "Configuración" queda solo con "Configuración…" (`settings.open`, Ctrl+,). Se quitan los estilos y casillas del menú y los
  comandos `set_style_menu` / `set_custom_styles_menu`; `set_view_menu` sincroniza solo la barra de herramientas (`menu.rs`, `commands/app.rs`, `state.rs`, `lib.rs`, `ipc.ts`).
- Atajo Ctrl+, en `src/features/shortcuts/manager.ts`; `menuBridge.ts`: `settings.open` → General, `settings.themes` → Temas.
- `src/features/settings/window/`: `store.ts` (abierta, sección), `SettingsHost.tsx` (carga diferida), `SettingsWindow.tsx`
  (min(1480 px, 98 %) × alto de Temas, navegación izquierda, Escape/Cerrar), `GeneralSection.tsx` (cada cambio se guarda al instante).
- Temas: `ThemesPanel.tsx` pasa a ser la sección (sin fondo ni Cerrar propios) y expone a la ventana su "Cambios sin aplicar" (`leaveRef`).
- Preferencia `contentMargin` (0–50, por defecto 0) en `app_data.rs`, `contracts.ts`, `DEFAULT_PREFS`. `EditorAdapter` fija
  `--mdw-content-padding: 12px calc(16px + N/2 %)` en su contenedor: no alcanza exportaciones ni la vista previa de Temas.
- Pruebas: Rust (defecto y límite), UI `tests/e2e/ui/settings-window.spec.ts`; se adaptan `themes-zoom`, `editor-options`, `editor-styles`, `shortcuts-appearance`.
