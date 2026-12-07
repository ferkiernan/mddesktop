---
description: "Tareas: Ventana Configuración (General y Temas)"
---

# Tasks: Ventana Configuración (General y Temas)

- [X] T001 Menú nativo reducido a "Configuración…" y comandos de menú eliminados (`menu.rs`, `commands/app.rs`, `state.rs`, `lib.rs`, `ipc.ts`, `catalog.ts`)
- [X] T002 [US1] Ventana Configuración con navegación General/Temas en `src/features/settings/window/`; `App.tsx` y `menuBridge.ts`
- [X] T003 [US1] Atajo Ctrl+, en `src/features/shortcuts/manager.ts`
- [X] T004 [US2] Sección General: estilo, historial, corrector, barras, zoom, margen, plantilla de nombre (`GeneralSection.tsx`)
- [X] T005 [US3] Temas como sección con "Cambios sin aplicar" al salir o cerrar (`ThemesPanel.tsx`)
- [X] T006 [US2] Preferencia `contentMargin` (Rust, contrato, defecto) y margen aplicado en `EditorAdapter.tsx`
- [X] T007 Pruebas: Rust, UI nueva `settings-window.spec.ts`, pruebas existentes adaptadas
