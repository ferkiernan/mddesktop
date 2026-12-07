# Implementation Plan: Rueda del mouse sobre las pestañas

**Spec**: [spec.md](./spec.md) · **Fecha**: 2026-12-06

## Resumen técnico

- `src/features/tabs/TabBar.tsx`: listener `wheel` no pasivo sobre `.app-tabs`; si el movimiento es vertical (y sin Ctrl, que sigue siendo zoom)
  desplaza `scrollLeft` (líneas y páginas convertidas a píxeles) y cancela el desplazamiento vertical. La pestaña activa no cambia.
- Prueba UI en `tests/e2e/ui/tabs.spec.ts` (20 pestañas).
