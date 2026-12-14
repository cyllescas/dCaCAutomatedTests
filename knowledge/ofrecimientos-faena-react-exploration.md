# Hallazgos de exploración — Ofrecimientos de faena React

Resumen consolidado de las exploraciones del 2026-09-03 (UI black-box con Playwright MCP, cliente
autenticado). Ambiente principal `https://react-stage.dcac.ar/`; comparación con
`https://stage.dcac.ar/`. Son observaciones, no reglas de negocio; las diferencias con legacy
están en `ofrecimientos-migracion.md`.

## Navegación y bloqueos

- Menús del cliente: `Operaciones`, `Precios`, `Consultas`, `Perfil`, `Comprar`, `Cotizar`.
- `/operacion/faena/venta` ("Operaciones - Venta para faena"; corregido el 2026-12-01: el encabezado son dos `p`,
  `Operaciones` y `Venta para faena`, sin guion) redirige a
  `/operacion/faena/venta/pendiente-publicacion` ("Pendientes de publicación"), con tarjetas de
  tropas (categoría, peso, raza, terminación, destino, sociedad, establecimiento, lote). La vista se
  alimenta con `GET https://api.dcac.ar/v1/MisOperaciones/faena` (HTTP 200); es evidencia de la UI,
  no un contrato para `cy.request()`.
- El enlace `Cotizar` del menú deriva a `https://stage.dcac.ar/__dcac/login?` (legacy). Aclaración 2026-12-01
  (`FL-AGT-009`, Representante con sesión legacy): `Cotizar` lleva a `/__dcac/venderHacienda`. El destino
  `login?` del 2026-09-03 corresponde a una sesión sólo React, sin sesión legacy. Además,
  `/venderHacienda` en React da `ERROR 44`. La ruta directa **`/cotizar/faena`** sí abre el
  formulario React ("Cotizar tropa para Faena"), por eso la comparación funcional contra legacy
  no pudo ejecutarse (`/__dcac/venderHacienda` redirigió al login).
- ~~Pendiente de resolver: transferencia de autenticación React → legacy, o sesión autorizada que
  entre a `Cotizar`, antes de comparar ambos formularios.~~ Resuelto el 2026-12-01 en el sentido legacy → React:
  login legacy → `DCP REACT` → esperar `Inicio` → `/cotizar/faena` (`TST-AGT-008`, `TST-AGT-011`). No se investigó
  React → legacy, y los tests actuales no lo necesitan.

## Formulario React (`/cotizar/faena`)

- Campos: Sociedad, Establecimiento (se habilita tras sociedad), Categoría, Razas (máx. 3),
  Cantidad, pesos mínimo/promedio/máximo, Terminación (Feedlot…), Días de encierre, Destino
  (Consumo…), Apto China, Disponibilidad de Carga, Encierre, Desbaste, Balanza, Distancia, videos,
  aclaraciones. No se observó Tipo de Jaula ni Plazo de venta.
- Envío vacío: `Este campo es obligatorio` y `Debe haber al menos una raza`.
- Envío completo (Vaca gorda, Aberdeen Angus Negro, 50 cabezas, pesos 350/425/500, Feedlot, 45 días,
  Consumo, Apto China No, Sin Encierre, desbaste 0, balanza Establecimiento, distancia 10 km; hoy esta combinación
  no se reproduce porque Balanza `Establecimiento` quita `#distancia`, ver `OQ-091`, cerrada):
  navega a `/cotizar/faena/tropa-creada` ("Cotización en Proceso", "Ir a Mis Operaciones");
  `POST /v1/MisOperaciones/faena/ofrecimiento` → 200.
- Discrepancia `UNKNOWN`: `#dateCarga` mostró `04/09/2026` y la petición envió `2026-09-03`; no
  fijarla como regla. **Cerrada el 2026-12-04 con `OQ-092`:** `#dateCarga` se precarga con hoy + 2 días y no
  puede vaciarse (comportamiento funcional vigente).

## Selectores observados

| Elemento | Selector / patrón | Nota |
| --- | --- | --- |
| Sociedad / Establecimiento / Categoría | `#society`, `#establishment`, `#category` | Abren opciones (`[name="society"]`, etc.) |
| Razas | caja hermana de la etiqueta `.InputSelect-label` `Raza(s) de la tropa`; ítems `li`; quitar con `[title="Remover"]` | Con 0 razas muestra `Seleccionar (3 como máximo)`. Queda abierta: se cierra con un nuevo clic en la caja. Actualizado el 2026-12-01 (antes `.sc-hynwKY`, `Seleccionar (máx. 3)`; `TST-AGT-009`) |
| Campos | `#quantity`, `#minWeight`, `#averageWeight`, `#maxWeight`, `#confinementDays`, `#dateCarga` (readonly; desde el 2026-12-01, precargada con hoy + 2, `OQ-092`), `#desbaste`, `#distancia` (no existe con Balanza `Establecimiento`, `OQ-091`), `#comentario` (máx. 500) | Editables |
| Botones | `Feedlot`, `Consumo`, `No`, `Sin Encierre`, `Establecimiento`, `Cotizar Tropa` | Operativos |
| Alta de sociedad | texto `+ Agregar nueva sociedad`, botones `Agregar Sociedad`/`Cancelar` | Formulario inline (Razón social, CUIT) |
| Alta de establecimiento | texto `+ Agregar nuevo establecimiento`, botones `Agregar Establecimiento`/`Cancelar` | Formulario inline (Nombre) |
| Pendientes | link `/operacion/faena/venta/pendiente-publicacion` | Tarjetas con datos existentes |

## Sincronización

- Esperar `Cotizar tropa para Faena` y los selectores antes de operar.
- Los clics paralelos generan errores de consola y dropdowns que interceptan clics: operar en
  secuencia y cerrar el selector de razas.
- `#desbaste` y `#distancia` se reinician si se completan antes de las otras selecciones:
  completarlos al final.

## Evidencia

`artifacts/ofrecimientos-faena-react-tropa-creada.png`,
`artifacts/ofrecimientos-faena-react-form-validation.png` y snapshots bajo `.playwright-mcp/`
(`page-2026-09-03T16-*` y `T17-24/25-*`).

## Actualización 2026-12-01 (rol Representante; ver `representante-exploration.md`, `MAP-AGT-005`)
- El disparador de razas ahora dice `Seleccionar (3 como máximo)` y `.sc-hynwKY` ya no existe (`TST-AGT-009`). Los ítems son `li`, el chip se quita con `[title="Remover"]` y la lista se cierra con un nuevo clic en el disparador.
- Balanza `Establecimiento` quita `#distancia` (el 2026-09-03 se completó distancia con esa balanza; `OQ-091`).
- Nuevos mensajes de rango de pesos (`VAL-AGT-016`).
- Aclaraciones: máximo 500.
- Terminación `De Campo` deshabilita Días de encierre.
- `#dateCarga` precargada con hoy + 2 (`OQ-092`, relacionada con la discrepancia `UNKNOWN` previa de la fecha).
- Se conservan las observaciones del Cliente del 2026-09-03.

## Actualización 2026-12-01 (tarde, Cypress; ver `representante-exploration.md`, `TST-AGT-011`)
- Las etiquetas usan `.InputSelect-label` (`p` o `label`) y los mensajes de error existen en el DOM con `visibility: hidden` hasta que corresponden: contar sólo los visibles.
- `Seleccionar (3 como máximo)` sólo se ve con 0 razas; el disparador es la caja al lado de la etiqueta `Raza(s) de la tropa`.
- No verificado para el rol Cliente: la suite del Cliente no se ejecutó en esta iteración (no pasa por `DCP REACT`).
  Estado al 2026-12-04: el POM ya está corregido (a76a6aa); queda pendiente correr la suite del Cliente en un
  entorno de alta (`OQ-091`).

## Actualización 2026-12-14 (rol Cliente; ver `testing-procedures.md`, `TST-FAE-004`)
- Ambiente `https://stage.dcac.ar/` → `https://react-stage.dcac.ar/`, rol Cliente (`USER_CLIENT`), Playwright MCP y Cypress.
- La suite del Cliente fallaba al entrar a React: `cy.visit('/cotizar/faena')` en `react-stage` redirigía a `/login`,
  incluso en `valida el formulario React vacío`, que no se había modificado. Clasificación inicial `UNKNOWN`. Causa
  observada: falta la transferencia de sesión, no un defecto del formulario.
- El Cliente tiene `DCP REACT` en el menú (`MAP-LOGIN-001`), en la misma pestaña. Tras el clic y la espera de `Inicio`,
  `/cotizar/faena` abre `Cotizar tropa para Faena` (`TST-FAE-004`).
- Formulario del Cliente: sin `#customers`; `#society` con opciones, `#establishment` deshabilitado hasta elegir la sociedad
  y habilitado después con establecimientos reales; etiquetas `.InputSelect-label` iguales a las del Representante,
  incluida `Raza(s) de la tropa`, y `Seleccionar (3 como máximo)` visible con 0 razas. Se reutiliza el POM sin cambios.
- Con `Feedlot` y sin Días de encierre, el envío se bloquea con `Días de encierre: Este campo es obligatorio` (`TST-FAE-005`).
  La suite del Cliente no completaba ese campo, así que sus variantes Feedlot no llegaban a `Cotización en Proceso`.
- No se creó ningún dato durante la exploración.
- Cypress (2026-12-14, variante Feedlot / Consumo): el envío completo crea la tropa (POST 200) y navega a `/cotizar/faena/tropa-creada`
  con `Cotización en Proceso`, `Ir a Inicio` e `Ir a Pendientes de Publicación`; ya no se ve `Ir a Mis Operaciones` (`OQ-098`, respondida: el texto nuevo se toma como vigente).

