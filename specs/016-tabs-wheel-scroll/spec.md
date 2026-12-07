# Feature Specification: Desplazar las pestañas con la rueda del mouse

**Feature Branch**: `016-tabs-wheel-scroll`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Cuando estoy sobre los tabs de file, al mover la ruedita, debo tener desplazamiento horizontal para ir viendo los tabs abiertos."

## Contexto verificado (2026-12-06)

- Con muchas pestañas abiertas, la barra de pestañas se desborda hacia la derecha y no muestra barra de desplazamiento.
- Hoy la rueda del mouse sobre la barra no hace nada: las pestañas ocultas solo se alcanzan con el teclado (flechas, Inicio, Fin).
- Ctrl + rueda ya está reservado para el zoom del contenido (spec 007).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recorrer las pestañas con la rueda (Priority: P1)

Con más pestañas de las que entran en la barra, quien usa la aplicación pone el puntero sobre la barra y gira la rueda: la barra se desplaza horizontalmente y van apareciendo las pestañas ocultas.

**Why this priority**: Es el pedido completo.

**Independent Test**: Abrir pestañas hasta que no entren todas, poner el puntero sobre la barra y girar la rueda hacia abajo: aparecen las pestañas de la derecha; hacia arriba: vuelven las de la izquierda.

**Acceptance Scenarios**:

1. **Given** pestañas que no entran en la barra, **When** se gira la rueda hacia abajo (alejándola) sobre la barra, **Then** la barra se desplaza hacia la derecha.
2. **Given** la barra desplazada, **When** se gira la rueda hacia arriba sobre la barra, **Then** se desplaza hacia la izquierda.
3. **Given** cualquier desplazamiento con la rueda, **When** termina, **Then** la pestaña activa, el documento mostrado y su contenido no cambian.
4. **Given** el puntero sobre la barra, **When** se gira la rueda, **Then** el documento de abajo no se desplaza.
5. **Given** un panel táctil o un mouse con rueda horizontal, **When** se desliza hacia los lados sobre la barra, **Then** la barra se desplaza en ese sentido, igual que hoy o mejor.

### Edge Cases

- Todas las pestañas entran en la barra: la rueda no hace nada visible.
- Al llegar al principio o al final, seguir girando no mueve nada más (ni pasa el desplazamiento al documento).
- Ctrl + rueda sobre la barra: sigue como hoy (no desplaza la barra; reservado al zoom).
- Arrastrar pestañas para reordenarlas sigue funcionando después de desplazar la barra.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Con el puntero sobre la barra de pestañas, la rueda vertical MUST desplazar la barra horizontalmente (abajo → derecha, arriba → izquierda).
- **FR-002**: El desplazamiento MUST ser proporcional a lo que se gira la rueda (un paso de rueda mueve una distancia comparable al ancho de una pestaña o menos), sin saltar entre extremos.
- **FR-003**: La rueda sobre la barra MUST NOT cambiar la pestaña activa ni desplazar el documento.
- **FR-004**: Ctrl + rueda sobre la barra MUST conservar el comportamiento actual.
- **FR-005**: El desplazamiento horizontal nativo (panel táctil, rueda horizontal) MUST seguir funcionando.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con 20 pestañas abiertas, se puede llegar de la primera a la última solo con la rueda, sin teclado ni clics.
- **SC-002**: El 100 % de los giros de rueda sobre la barra dejan la misma pestaña activa y el documento sin desplazar.
- **SC-003**: La barra responde al primer paso de rueda, sin demora perceptible.

## Assumptions

- "Tabs de file" = la barra de pestañas de documentos abiertos, arriba del editor.
- Se mantiene sin barra de desplazamiento visible (aspecto actual); solo cambia la respuesta a la rueda.
- Sentido: rueda hacia abajo = avanzar hacia la derecha (convención habitual de barras de pestañas).
- No se agregan flechas ni menús para listar pestañas.
