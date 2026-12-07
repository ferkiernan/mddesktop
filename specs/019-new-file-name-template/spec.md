# Feature Specification: Plantilla para el nombre de los documentos nuevos

**Feature Branch**: `019-new-file-name-template`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Deseo que en la configuración me permita elegir un prefijo para los archivos nuevos. Por el momento la fórmula parece ser 'Sin título ' + N. Me gustaría que se pueda escribir el string inicial, por ejemplo 'NN_'."

**Depende de**: `017-settings-modal` (sección General), `018-restore-untitled-names` (nombres restaurados).

## Contexto verificado (2026-12-06)

- Hoy cada documento nuevo se llama "Sin título N" (N = 1, 2, 3… sin ceros), contando desde 1 en cada sesión.
- "Guardar como" propone como nombre de archivo el nombre de la pestaña.

## Decisiones de la persona (2026-12-06)

- El nombre se arma con una plantilla: texto libre (prefijo), **fecha**, **hora** y **número**, en el orden que la persona quiera, con el formato de fecha y hora que quiera.
- El número tiene 3 dígitos por defecto (001); al pasar de 999 usa automáticamente 4 dígitos (1000), y así sucesivamente.
- La numeración es independiente para cada prefijo y se reinicia cada día cuando la plantilla incluye la fecha.
- El formato 001 aplica también al nombre por defecto: "Sin título 001".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Elegir el prefijo (Priority: P1)

En Configuración → General, la persona escribe "NN_" como plantilla seguida del número; los documentos nuevos se llaman "NN_001", "NN_002"…

**Why this priority**: Es el pedido original.

**Independent Test**: Escribir la plantilla "NN_" + número, crear tres documentos nuevos: "NN_001", "NN_002", "NN_003".

**Acceptance Scenarios**:

1. **Given** una instalación nueva, **When** se crea un documento, **Then** se llama "Sin título 001".
2. **Given** la plantilla "NN_" + número, **When** se crean documentos nuevos, **Then** se llaman "NN_001", "NN_002"…
3. **Given** "Sin título 003" abierto y la plantilla cambiada a "NN_" + número, **When** se crea uno nuevo, **Then** se llama "NN_001" (cada prefijo cuenta por separado); "Sin título 003" no cambia de nombre.
4. **Given** "NN_999" ya usado, **When** se crea el siguiente, **Then** se llama "NN_1000".
5. **Given** un documento nuevo, **When** se usa "Guardar como", **Then** el nombre propuesto es el de la pestaña (p. ej. "NN_001.md").

---

### User Story 2 - Fecha y hora en el orden y formato elegidos (Priority: P1)

La plantilla puede combinar texto, fecha, hora y número en cualquier orden, con el formato de fecha y hora que la persona elija (por ejemplo "NN_" + fecha año-mes-día + "_" + número, o fecha día-mes-año + " " + hora horas-minutos + " " + número).

**Why this priority**: Pedido explícito de la persona.

**Independent Test**: Plantilla "NN_" + fecha (AAAA-MM-DD) + "_" + número; crear dos documentos el 6/12/2026: "NN_2026-12-06_001" y "NN_2026-12-06_002".

**Acceptance Scenarios**:

1. **Given** una plantilla con fecha, **When** se crea un documento, **Then** la fecha es la del momento de crearlo, en el formato elegido.
2. **Given** una plantilla con fecha, **When** cambia el día, **Then** la numeración vuelve a 001.
3. **Given** una plantilla con hora, **When** se crea un documento, **Then** la hora es la del momento de crearlo, en el formato elegido.
4. **Given** cualquier plantilla, **When** se la edita, **Then** se ve en vivo un ejemplo del próximo nombre.
5. **Given** cualquier orden de las partes (número primero, fecha al final, etc.), **When** se crean documentos, **Then** el nombre respeta ese orden.

---

### User Story 3 - Plantillas no válidas (Priority: P2)

La aplicación no acepta plantillas que generarían nombres imposibles de guardar como archivo o repetidos.

**Why this priority**: El nombre se usa como nombre de archivo al guardar.

**Independent Test**: Escribir una plantilla con ":" o sin número: aparece un aviso y se sigue usando la última plantilla válida.

**Acceptance Scenarios**:

1. **Given** una plantilla que produciría caracteres no permitidos en nombres de archivo de Windows (\ / : * ? " < > |), **When** se escribe, **Then** se muestra un aviso que indica el carácter y no se guarda.
2. **Given** una plantilla sin número, **When** se escribe, **Then** se muestra el aviso "La plantilla debe incluir el número" y no se guarda.
3. **Given** una plantilla vacía, **When** se confirma, **Then** vuelve a la plantilla por defecto ("Sin título " + número).

### Edge Cases

- Documentos restaurados (spec 018): conservan su nombre; el próximo nuevo con el mismo prefijo (y misma fecha, si la incluye) sigue al mayor número en uso.
- Documento nuevo que se guarda con otro nombre: su número queda usado en esa sesión (no se reutiliza mientras la aplicación esté abierta).
- Plantilla con hora: dos documentos en el mismo minuto comparten prefijo, fecha y hora, y se distinguen por el número.
- Nombres muy largos: la plantilla resultante no puede pasar de 100 caracteres.
- Archivo de preferencias antiguo sin plantilla: se usa la plantilla por defecto.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Configuración → General MUST tener el campo "Nombre de documentos nuevos" para escribir la plantilla, con forma de insertar fecha, hora y número en cualquier posición, y un ejemplo en vivo del próximo nombre.
- **FR-002**: La plantilla MUST admitir texto libre, fecha, hora y número, en cualquier orden; fecha y hora MUST admitir el formato que la persona elija (año con 4 o 2 dígitos, mes, día, horas, minutos, segundos, en el orden y con los separadores que quiera).
- **FR-003**: El número MUST escribirse con 3 dígitos como mínimo (001) y crecer automáticamente (1000, 10000…) cuando hace falta.
- **FR-004**: La numeración MUST ser independiente por prefijo y reiniciarse cada día cuando la plantilla incluye la fecha; MUST seguir al mayor número en uso (abiertos o restaurados) con el mismo prefijo y fecha.
- **FR-005**: La plantilla por defecto MUST ser "Sin título " + número (resultado: "Sin título 001").
- **FR-006**: La aplicación MUST rechazar plantillas sin número, con caracteres no permitidos en nombres de archivo, o que produzcan más de 100 caracteres, mostrando el motivo y conservando la última plantilla válida.
- **FR-007**: La plantilla MUST guardarse con las demás preferencias y aplicarse a los documentos creados después de cambiarla; los ya abiertos MUST conservar su nombre.
- **FR-008**: "Guardar como" MUST seguir proponiendo el nombre de la pestaña.

### Key Entities

- **Plantilla de nombre**: secuencia de partes (texto, fecha con su formato, hora con su formato, número); se guarda con las preferencias.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Configurar la plantilla "NN_" + número lleva menos de 30 segundos.
- **SC-002**: El 100 % de los documentos nuevos siguen la plantilla vigente al crearlos.
- **SC-003**: 0 nombres repetidos entre documentos abiertos creados con la misma plantilla.
- **SC-004**: El ejemplo en vivo coincide con el nombre del siguiente documento nuevo el 100 % de las veces (salvo cambio de minuto/día entre ver el ejemplo y crearlo).

## Assumptions

- Prefijo = el texto que aparece antes del número (incluye fecha y hora si van antes); dos documentos comparten numeración cuando todo lo que no es el número coincide. Con hora en la plantilla, eso significa que la numeración vuelve a 001 cuando cambia la hora/minuto mostrado.
- La plantilla debe incluir el número (para que no se repitan nombres); fecha y hora son opcionales.
- Fecha y hora se toman del reloj del equipo al crear el documento; no cambian después.
- La plantilla se edita en la sección General de la ventana Configuración (spec 017).
