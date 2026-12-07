# Implementation Plan: Plantilla de nombre para documentos nuevos

**Spec**: [spec.md](./spec.md) · **Fecha**: 2026-12-06

## Resumen técnico

- `src/features/documents/newName.ts`: plantilla con texto libre, `{N}` (obligatorio, 3 dígitos mínimo, crece después de 999),
  `{fecha:FORMATO}` (AAAA, AA, MM, DD) y `{hora:FORMATO}` (hh, mm, ss) en cualquier orden. `nextName` numera por "texto alrededor del número",
  así cada prefijo (y cada día, si la fecha está en la plantilla) cuenta aparte. `templateProblem` rechaza: sin número, número repetido,
  caracteres prohibidos por Windows, más de 100 caracteres, nombre vacío.
- Preferencia `newDocNameTemplate` (por defecto "Sin título {N}"; Rust la restablece si no tiene `{N}`).
- `store.ts`: `newDocument()` usa la plantilla; `untitledCounter` se reemplaza por `issued` (no se repite un número en la sesión).
- Configuración > General: campo con ejemplo en vivo, mensaje de error y "Restablecer".
- Pruebas: unitarias `tests/unit/new-name.spec.ts`, UI `settings-window.spec.ts`; los nombres esperados pasan a "Sin título 001".
