# Feature Specification: Ventana "Configuración" con secciones General y Temas

**Feature Branch**: `017-settings-modal`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Deseo crear un modal que se llame 'Configuración'. Debe ser del mismo alto que la ventana de 'Temas' pero más ancha. Tendrá un listado de ítems a la izquierda para ir configurando. En principio 2 ítems: 'General' y 'Temas'. En General deben estar las opciones de menú actuales. En Temas debe estar prácticamente el contenido de la ventana Temas actual." Agregado: "También quiero una barra de desplazamiento que me permita aumentar el margen del padding interior de ancho."

**Modifica**: `004-custom-themes` y siguientes (la ventana "Temas" pasa a ser una sección), `003` y `015` (opciones del menú "Configuración").

## Contexto verificado (2026-12-06)

- Menú "Configuración" hoy: submenú "Estilo del editor" (7 estilos incluidos + los propios), "Temas…", "Historial de versiones" (marcado por defecto) y "Desactivar corrector ortográfico" (sin marcar por defecto).
- Menú "Ver": alternar claro/oscuro, acercar/alejar/tamaño normal del contenido, mostrar/ocultar barra de estado, mostrar barra de herramientas.
- Ventana "Temas": hasta 1280 px de ancho (96 % de la ventana) y 860 px de alto (94 %); lista de estilos, edición, vista previa, "Ajuste tamaño de barra" en el encabezado, botones Cerrar / Aplicar.
- El texto del documento está a 16 px de los bordes laterales del área del editor (12 px arriba y abajo), fijo.

## Decisiones de la persona (2026-12-06)

- El menú "Configuración" queda con un solo ítem, "Configuración…", que abre la ventana; las demás opciones salen del menú y viven en la ventana.
- Se agrega un control deslizante para aumentar y disminuir el margen lateral del contenido (el "espacio interior" del editor que hoy está fijo en 16 px a cada lado).
- General: opciones de los menús "Configuración" y "Ver" (el menú "Ver" no cambia) más el margen del contenido.
- Las opciones de General se aplican al instante; "Aplicar" sigue solo en Temas.
- Ancho de la ventana: hasta 1480 px o 98 % de la ventana.
- Margen del contenido: de 0 % a 50 %, como suma de ambos lados (25 % por lado como máximo), encima de los 16 px actuales; 0 % por defecto = como hoy.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Una sola ventana de configuración (Priority: P1)

Quien usa la aplicación abre "Configuración…" desde el menú (o con Ctrl+,) y ve una ventana con una lista a la izquierda ("General", "Temas"); al elegir un ítem, el panel de la derecha muestra sus opciones.

**Why this priority**: Es la estructura que pide la persona; las demás historias se apoyan en ella.

**Independent Test**: Abrir "Configuración…", alternar entre General y Temas, cerrar.

**Acceptance Scenarios**:

1. **Given** la aplicación abierta, **When** se abre el menú "Configuración", **Then** contiene solo "Configuración…" (con su atajo Ctrl+,).
2. **Given** el menú, **When** se elige "Configuración…" o se pulsa Ctrl+,, **Then** se abre la ventana "Configuración" con "General" seleccionado.
3. **Given** la ventana, **When** se mira su tamaño, **Then** tiene el mismo alto que la ventana "Temas" actual y es más ancha (hasta 1480 px o 98 % del ancho de la ventana).
4. **Given** la ventana, **When** se elige "Temas" en la lista, **Then** el panel derecho muestra el contenido de "Temas"; con "General", las opciones generales.
5. **Given** la ventana, **When** se pulsa "Cerrar" o Escape, **Then** se cierra (con el aviso de cambios sin aplicar de Temas si corresponde).
6. **Given** la lista de ítems, **When** se navega con el teclado (flechas, Tab), **Then** se puede cambiar de sección y llegar a cada opción.

---

### User Story 2 - Opciones generales (Priority: P1)

En "General" están las opciones que hoy se cambian desde los menús, cada una aplicada al instante y guardada.

**Why this priority**: Al salir del menú, deben seguir disponibles.

**Independent Test**: En General, cambiar cada opción y comprobar el efecto inmediato y que sigue igual al reiniciar.

**Acceptance Scenarios**:

1. **Given** General, **When** se mira, **Then** contiene: "Estilo del editor" (selector con los estilos incluidos y propios), "Historial de versiones" (casilla), "Desactivar corrector ortográfico" (casilla), "Mostrar barra de herramientas" (casilla), "Mostrar barra de estado" (casilla), "Zoom del contenido" (valor actual con acercar / alejar / normal) y "Margen del contenido" (control deslizante en %).
2. **Given** cualquier opción, **When** se cambia, **Then** se aplica al instante y se guarda; al reiniciar sigue igual.
3. **Given** un cambio hecho desde el menú "Ver" o un atajo (por ejemplo Ctrl++), **When** se mira General, **Then** muestra el valor actual.
4. **Given** el selector de estilo en General, **When** se elige otro estilo, **Then** se aplica como hoy desde el submenú.

---

### User Story 3 - Margen del contenido (Priority: P2)

En General, un control deslizante "Margen del contenido" aumenta o disminuye el espacio a izquierda y derecha del texto dentro del editor, para leer con líneas más cortas o más largas.

**Why this priority**: Pedido explícito, nuevo.

**Independent Test**: Llevar el deslizador a 50 %: el texto ocupa la mitad central del editor; volver a 0 %: queda como hoy.

**Acceptance Scenarios**:

1. **Given** una instalación nueva, **When** se mira el deslizador, **Then** está en 0 % y el editor se ve igual que hoy (16 px a cada lado).
2. **Given** el deslizador en N %, **When** se mira el editor, **Then** a cada lado del texto hay 16 px más N/2 % del ancho del editor (en 50 %: 25 % a cada lado, el texto ocupa la mitad).
3. **Given** el deslizador, **When** se mueve, **Then** el margen cambia en vivo, en todas las pestañas, en la vista visual y en la vista Markdown, y se muestra el valor (%).
4. **Given** la ventana de la aplicación cambia de tamaño, **When** se mira el editor, **Then** el margen sigue siendo el mismo porcentaje del nuevo ancho.
5. **Given** el margen cambiado, **When** se reinicia, **Then** se conserva.
6. **Given** el margen cambiado, **When** se exporta, **Then** la exportación no cambia (usa sus propios márgenes de página).

---

### User Story 4 - Temas dentro de Configuración (Priority: P1)

La sección "Temas" contiene lo que hoy tiene la ventana "Temas": lista de estilos, edición básica/avanzada, vista previa, "Ajuste tamaño de barra", Duplicar / Eliminar / Nuevo a partir de este, y "Aplicar".

**Why this priority**: La ventana "Temas" deja de existir como ventana aparte.

**Independent Test**: En Configuración → Temas, duplicar un estilo, cambiar un color, pulsar Aplicar: queda guardado y aplicado, como hoy.

**Acceptance Scenarios**:

1. **Given** Configuración → Temas, **When** se usa, **Then** todo lo que se podía hacer en la ventana "Temas" se puede hacer igual (mismos controles, mismos mensajes, mismo "Aplicar").
2. **Given** cambios sin aplicar en Temas, **When** se cambia a General o se cierra la ventana, **Then** aparece el aviso "Cambios sin aplicar" (Cancelar / Descartar / Aplicar), como hoy.
3. **Given** un estilo aplicado en Temas, **When** se vuelve a General, **Then** el selector "Estilo del editor" muestra ese estilo.

### Edge Cases

- Ventana de la aplicación chica: la ventana Configuración ocupa casi todo el ancho y el alto; el contenido de cada sección se desplaza verticalmente si no entra.
- Estilo propio eliminado en Temas: desaparece del selector de General al instante.
- Abrir Configuración con un diálogo ya abierto (exportar, Acerca de): no se abren dos ventanas a la vez.
- Archivo de preferencias antiguo sin margen guardado: se toma 0 %.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El menú "Configuración" MUST contener solo "Configuración…" (atajo Ctrl+,), que abre la ventana "Configuración"; "Estilo del editor", "Temas…", "Historial de versiones" y "Desactivar corrector ortográfico" MUST salir del menú.
- **FR-002**: La ventana MUST tener el alto de la ventana "Temas" actual y un ancho de hasta 1480 px (98 % de la ventana de la aplicación como máximo).
- **FR-003**: La ventana MUST tener una lista de secciones a la izquierda con "General" y "Temas", y mostrar a la derecha la sección elegida.
- **FR-004**: General MUST ofrecer: Estilo del editor, Historial de versiones, Desactivar corrector ortográfico, Mostrar barra de herramientas, Mostrar barra de estado, Zoom del contenido y Margen del contenido.
- **FR-005**: Cada opción de General MUST aplicarse al instante, guardarse y reflejar cambios hechos por otros medios (menú Ver, atajos).
- **FR-006**: Margen del contenido MUST ir de 0 % (por defecto) a 50 % en pasos de 1 %, como suma de ambos lados: cada lado = 16 px + la mitad del porcentaje del ancho del editor. MUST aplicarse en vivo, en todas las pestañas y en ambas vistas, seguir al ancho de la ventana y no afectar las exportaciones.
- **FR-007**: Temas MUST conservar todas las funciones y mensajes de la ventana "Temas" actual, incluido el aviso de cambios sin aplicar al salir de la sección o cerrar.
- **FR-008**: El menú "Ver" MUST conservar sus opciones actuales.
- **FR-009**: La ventana MUST poder usarse solo con teclado y cerrarse con Escape.

### Key Entities

- **Preferencia "margen del contenido"**: porcentaje entero (0–50, suma de ambos lados), guardado con las demás preferencias.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Llegar a cualquier opción de configuración requiere como máximo 2 acciones después de abrir la ventana (elegir sección, cambiar opción).
- **SC-002**: El 100 % de las opciones que salen del menú "Configuración" están en la ventana y funcionan igual que antes.
- **SC-003**: El 100 % de las opciones de General se conservan tras reiniciar.
- **SC-004**: Con el margen en 0 % el editor se ve idéntico a hoy; con cualquier otro valor, el margen izquierdo y derecho del texto difieren en no más de 1 px y suman el porcentaje elegido (±1 %) más 32 px.

## Assumptions

- "Margen ancho del contenido" = el espacio interior que el editor ya permite fijar (hoy 12 px arriba y abajo, 16 px a los lados); el deslizador cambia solo los lados.
- "Alternar estilo claro/oscuro" queda solo en el menú "Ver" (el selector de estilo de General lo cubre).
- "Ajuste tamaño de barra" sigue en Temas, donde se ve su efecto en la vista previa.
- Atajo Ctrl+, (habitual en aplicaciones de escritorio); no choca con atajos actuales.
- La ventana se abre siempre en "General".
