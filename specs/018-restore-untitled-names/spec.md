# Feature Specification: Los documentos "Sin título N" se recuperan con su nombre

**Feature Branch**: `018-restore-untitled-names`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Quiero que al tener un archivo nombrado 'Sin título N', después al recuperarse vuelva a aparecer con ese título (Sin título 1, Sin título 2, o lo que corresponda) y no con el título 'Recuperado'."

**Modifica**: `001` (US4: sesión y recuperación).

## Contexto verificado (2026-12-06)

- Un documento nuevo se llama "Sin título N" (N = 1, 2, 3… según el orden de creación en esa sesión).
- Al cerrar la aplicación (o si se cierra de golpe) con documentos sin guardar en disco, su contenido se guarda y se restaura al volver a abrir.
- Hoy los documentos que nunca se guardaron en disco vuelven con el nombre "Recuperado" (todos con el mismo nombre): el nombre "Sin título N" no se conserva.
- Además, la numeración se reinicia: el siguiente documento nuevo vuelve a ser "Sin título 1".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Volver con el mismo nombre (Priority: P1)

Quien tenía abiertos "Sin título 1" y "Sin título 3" con texto, cierra la aplicación (o se cierra inesperadamente) y la vuelve a abrir: las pestañas reaparecen como "Sin título 1" y "Sin título 3", con su contenido, en el mismo orden.

**Why this priority**: Es el pedido completo.

**Independent Test**: Crear dos documentos nuevos, escribir en ambos, cerrar la aplicación, abrirla: los nombres de las pestañas son los mismos que antes de cerrar.

**Acceptance Scenarios**:

1. **Given** "Sin título 2" con texto sin guardar, **When** se cierra y se vuelve a abrir la aplicación, **Then** la pestaña se llama "Sin título 2" (no "Recuperado") y conserva el texto y la marca de cambios sin guardar.
2. **Given** varios documentos sin título, **When** se restauran, **Then** cada uno conserva su número y el orden de las pestañas.
3. **Given** un cierre inesperado de la aplicación, **When** se vuelve a abrir, **Then** el resultado es el mismo que con un cierre normal.
4. **Given** "Sin título 1" restaurado, **When** se guarda, **Then** se propone el nombre de archivo como hoy para un documento sin título.

---

### User Story 2 - La numeración sigue después de restaurar (Priority: P2)

Después de restaurar "Sin título 1" y "Sin título 3", crear un documento nuevo no repite un nombre en uso.

**Why this priority**: Sin esto aparecerían dos pestañas con el mismo nombre.

**Independent Test**: Restaurar "Sin título 3", crear un documento nuevo: se llama "Sin título 4".

**Acceptance Scenarios**:

1. **Given** restaurados "Sin título 1" y "Sin título 3", **When** se crea un documento nuevo, **Then** se llama "Sin título 4" (sigue al número más alto restaurado).
2. **Given** ningún documento sin título restaurado, **When** se crea uno nuevo, **Then** se llama "Sin título 1", como hoy.

### Edge Cases

- Documento sin título vacío (sin texto): no se restaura, como hoy; su número no cuenta.
- Documentos sin guardar de una versión anterior de la aplicación (sin nombre guardado): reciben el siguiente "Sin título N" libre en vez de "Recuperado".
- Documento con archivo en disco que ya no existe: sigue volviendo con el nombre de su archivo, como hoy.
- Documento con archivo en disco: sin cambios (vuelve con el nombre del archivo).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Al restaurar, un documento que nunca se guardó en disco MUST mostrar el mismo nombre que tenía al cerrarse ("Sin título N").
- **FR-002**: Lo mismo MUST valer tras un cierre inesperado.
- **FR-003**: Después de restaurar, el siguiente documento nuevo MUST numerarse a partir del mayor N restaurado + 1.
- **FR-004**: Un documento sin guardar cuyo nombre no se conozca (guardado por una versión anterior) MUST recibir el siguiente "Sin título N" libre; el nombre "Recuperado" MUST dejar de usarse.
- **FR-005**: Contenido, orden de pestañas, pestaña activa y marca de cambios sin guardar MUST restaurarse como hoy.

### Key Entities

- **Documento sin guardar (recuperación)**: además del contenido, conserva el nombre que se mostraba en su pestaña.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de los documentos "Sin título N" con texto reaparecen con el mismo nombre tras cerrar y abrir la aplicación (normal o inesperado).
- **SC-002**: 0 pestañas llamadas "Recuperado" tras restaurar.
- **SC-003**: 0 nombres de pestaña repetidos al crear documentos nuevos después de restaurar.

## Assumptions

- Solo cambia el nombre que se muestra; el comportamiento de guardar, el aviso de restauración ("Se restauraron N documento(s)…") y el resto de la recuperación no cambian.
- La numeración sigue al mayor número restaurado; no se rellenan huecos (con "Sin título 1" y "Sin título 3", el nuevo es 4, no 2).
- Si la persona renombró la pestaña (si eso existiera), se conserva el nombre que tenía; hoy los documentos sin título no se renombran sin guardarlos.
