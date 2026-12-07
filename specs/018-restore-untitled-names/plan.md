# Implementation Plan: Restaurar documentos sin título con su nombre

**Spec**: [spec.md](./spec.md) · **Fecha**: 2026-12-06

## Resumen técnico

- `RecoveryEntry.file_name` opcional (`app_data.rs`, `#[serde(default)]`) y `fileName` en `contracts.ts`.
- `recoveryWriter.ts` guarda el nombre de los documentos sin archivo; `restore.ts` lo usa en lugar de "Recuperado" (pestañas y entradas huérfanas).
- `store.ts`: `addUntitled(null, …)` pide el próximo nombre libre (entradas de versiones anteriores). La numeración sigue después del
  número más alto en uso porque `nextName` mira los nombres abiertos y los ya entregados en la sesión (`issued`).
- Pruebas: Rust (serialización), unitarias en `tests/unit/recovery-session.spec.ts`, UI en `settings-window.spec.ts`.
