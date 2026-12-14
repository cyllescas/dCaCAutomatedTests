# Plan de pruebas — Representante: Ofrecimientos de Faena (React) — AGT-04

- Feature: `config/ofrecimientos-faena-react-representante.yaml`
- Ambiente: `https://stage.dcac.ar/` → `https://react-stage.dcac.ar/cotizar/faena`
- Rol: Representante (`USER_AGENT`)
- Fecha de exploración: 2026-12-01 (Playwright MCP, black-box)
- Estado: **aprobado** (2026-12-01), con oráculos ajustados después del healing a lo observado en Cypress (ver "Ajustes posteriores a la aprobación").
- Tags: `@representante @agent @faena-react @regression`. Ningún caso lleva `@smoke`.
- Conocimiento: `MAP-AGT-005`, `FL-AGT-009..012`, `VAL-AGT-013..019`, `TST-AGT-008..011`; preguntas `OQ-090..OQ-097` (más evidencia nueva en `OQ-073/074/075/083/084`).

## Ajustes posteriores a la aprobación (2026-12-01, healing en Cypress)
Lo observado en Cypress corrigió cinco puntos de la exploración. Los oráculos de abajo ya están actualizados; el texto original se conserva tachado donde cambió.
1. **TC-AGT-078:** `#customers` sí ofrece una opción de alta, `+ Agregar nuevo cliente` (`.add`, primera de la lista). El oráculo es: 6 clientes reales = filas de Clientes, más la opción de alta primero.
2. **TC-AGT-084 / TC-AGT-085 (V1, V2):** en la cascada sin selección previa (Cliente en el envío vacío; Sociedad y Establecimiento deshabilitados), los nodos de mensaje existen pero tienen `visibility: hidden`, así que no se ven. La exploración los había contado porque leyó el texto del DOM. Envío vacío: 13 mensajes visibles (los de la tropa). Tropa completa sin cascada: sólo Cliente. Queda como `OQ-097` para la Iteración 5.
3. **TC-AGT-093:** `Seleccionar (3 como máximo)` es texto visible en la caja del picker (el hermano siguiente de la etiqueta `Raza(s) de la tropa`) y sólo aparece con 0 razas. Con 1 o 2 razas la caja muestra sólo los chips; con 3 desaparece la lista (`ul`/`li`). Al quitar un chip, lo que vuelve es la lista de opciones, no el texto.
4. **TC-AGT-100:** el encabezado son dos `p` hoja, `Operaciones` (título) y `Venta para faena` (subtítulo), sin guion.
5. **Selectores y espera:** las etiquetas usan la clase `.InputSelect-label` (`p` o `label`, texto exacto sin asterisco; la unidad es un nodo aparte). Antes de navegar desde `/inicio` hay que esperar su título `Inicio`; si no, la sesión React no termina de establecerse y `/cotizar/faena` redirige a `/login`.
- Los casos no automatizables (TC-AGT-089, 099, 101, 102) se documentan sólo en este plan, sin `it.skip` en el código.

## 1. Resumen de la exploración
- Faena React se alcanza como Representante sólo así: login legacy → enlace `DCP REACT` (misma pestaña, origen `https://react-stage.dcac.ar`, ruta `/inicio`) → navegar a `/cotizar/faena`.
- Ningún menú lleva al formulario:
  - `Cotizar` (legacy y React) abre `/__dcac/venderHacienda` (legacy).
  - La ruta React directa sin transferencia de sesión redirige a `/login` (`OQ-094`).
- El formulario agrega `Cliente` (`#customers`) antes de Sociedad. Al cargar, `#society` y `#establishment` tienen la clase `disabled`.
- Datos al 2026-12-01:
  - `#customers` lista 6 clientes; sólo el 3.º carga sociedades (2).
  - Ninguna sociedad tiene establecimientos: el desplegable sólo ofrece `+ Agregar nuevo establecimiento`.
  - El envío completo no es posible sin crear datos.
- No se envió ningún ofrecimiento ni se creó sociedad o establecimiento. Hubo 0 peticiones no-GET a `api.dcac.ar`.

## 2. Inventario de campos (field_inventory)
| Campo | Control (selector) | Tipo | Obligatorio (envío vacío) | Observaciones |
|---|---|---|---|---|
| Cliente | `#customers` → opciones `[name="customers"]`, alta `.add` (`+ Agregar nuevo cliente`) | dropdown | Sí (mensaje oculto en el envío vacío, `OQ-097`) | 6 clientes + opción de alta primero (corregido 2026-12-01; la exploración decía "sin opción de alta") |
| Sociedad | `#society` → `[name="society"]`, alta `.add` (`+ Agregar nueva sociedad`) | dropdown | Sí | `disabled` hasta elegir cliente |
| Establecimiento | `#establishment` → `[name="establishment"]`, alta `.add` (`+ Agregar nuevo establecimiento`) | dropdown | Sí | `disabled` hasta elegir sociedad |
| Provincia / Partido | texto `-` junto a las etiquetas `Provincia` / `Partido` | sólo lectura | — | `-` sin establecimiento |
| Categoría | `#category` → `[name="category"]` | dropdown | Sí | 29 opciones (incluye MEJ) |
| Cantidad | `#quantity` (sufijo `Cabezas`) | texto con máscara | Sí | ver VAL-AGT-015 |
| Raza(s) de la tropa | disparador con texto `Seleccionar (3 como máximo)`; opciones `li`; quitar `[title="Remover"]` | multiselección | Sí: `Debe haber al menos una raza` | 22 razas (19 + Cruza 2 + Otros 1) |
| Peso mínimo / promedio / máximo | `#minWeight`, `#averageWeight`, `#maxWeight` | texto con máscara | Sí (los 3) | rango estricto mín < prom < máx |
| Terminación | botones `De Campo`, `Racionada`, `Feedlot` | elección única | Sí | — |
| Días de encierre | `#confinementDays` | texto con máscara | Condicional (Feedlot) | `disabled` y vacío con De Campo |
| Destino | `Consumo`, `Exportación Hilton`, `Exportación NO Hilton`, `Cuota 481` | elección única | Sí | — |
| Apto China | `No`, `Sí` | elección única | Sí | — |
| Disponibilidad de carga | `#dateCarga` (readonly, placeholder `Seleccionar`) + modal | fecha | Sin mensaje (viene precargada) | precarga = hoy + 2 (`OQ-092`) |
| Encierre | `Sin Encierre`, `Con Encierre` | elección única | Sí | — |
| Desbaste | `#desbaste` (`%`) | texto con máscara | Sí | — |
| Balanza | `Sociedad Rural`, `Establecimiento`, `Balanza Pública` | elección única | Sí | `Establecimiento` quita `#distancia` |
| Distancia | `#distancia` (`km`) | texto con máscara | Sí (cuando está visible) | — |
| Videos | `input[type="file"]` ×2 (Vertical / Horizontal) | archivo | No | fuera de alcance |
| Aclaraciones | `#comentario` (`textarea[name="comentario"]`) | texto | No | máx. 500, contador `n/500` |
| Enviar | botón `Cotizar Tropa` | botón | — | — |

## 3. Matriz de validaciones (validation_matrix)
| ID | Entrada | Resultado observado |
|---|---|---|
| V1 | Envío vacío | 13 mensajes visibles: `Este campo es obligatorio` en Categoría, Cantidad, los 3 pesos, Terminación, Destino, Apto China, Encierre, Desbaste, Balanza y Distancia; `Debe haber al menos una raza` en Raza. Cliente, Sociedad y Establecimiento sin mensaje visible (`visibility: hidden`, `OQ-097`). Sin POST. ~~Exploración: 16 mensajes, incluida la cascada.~~ |
| V2 | Tropa completa sin Cliente / Sociedad / Establecimiento | Sólo Cliente visible; Sociedad y Establecimiento (deshabilitados) sin mensaje visible (`OQ-097`). ~~Exploración: esos 3 mensajes.~~ |
| V3 | Todo completo salvo Establecimiento | Sólo `Establecimiento: Este campo es obligatorio`; sigue en `/cotizar/faena`; sin POST |
| V4 | Letras (`abc`) en Cantidad, pesos, Desbaste, Distancia o Días | No se aceptan: el campo queda vacío y aparece `Este campo es obligatorio` |
| V5 | Cantidad `0`/`-5`/`50,5`/`99999999999` | Se normalizan a `1`/`5`/`505`/`9999`, sin mensaje (`OQ-090`) |
| V6 | Peso `0` → `1`; `99999` → `9999` | Normalización (`OQ-090`) |
| V7 | Pesos 350/425/500 | Sin mensajes |
| V8 | 350/600/500 | prom: `Debe ser menor que el peso máximo`; máx: `Debe ser mayor que el peso promedio` |
| V9 | 350/350/500 | mín: `Debe ser menor que el peso promedio`; prom: `Debe ser mayor que el peso mínimo` |
| V10 | 350/500/500 | prom: `Debe ser menor que el peso máximo`; máx: `Debe ser mayor que el peso promedio` |
| V11 | 500/425/350 | mín: `Debe ser menor que el peso promedio`; prom y máx: `Debe ser mayor que el peso mínimo` |
| V12 | Desbaste `150`→`15`, `100`, `-1`→`1`, `5.5`/`5,5`→`5,5`, `0` | Sin mensaje (`OQ-090`) |
| V13 | Distancia `0`, `-3`→`3`, `999999`→`9.999` | Sin mensaje (`OQ-090`) |
| V14 | Feedlot sin días | Días de encierre: `Este campo es obligatorio` |
| V15 | Aclaraciones de 600 caracteres | Se cortan en 500; contador `500/500` |
| V16 | Quitar todas las razas | Reaparece `Debe haber al menos una raza` sin reenviar |
| V17 | Corregir un campo con mensaje | El mensaje se limpia sin reenviar (Categoría, Cantidad, Destino). Al vaciar Cantidad, el mensaje vuelve. |
| V18 | Elegir Cliente después del envío vacío | El mensaje de Cliente sigue hasta que se cambia otro campo (`OQ-093`) |

## 4. Matriz de dependencias (dependency_matrix)
| Disparador | Efecto observado |
|---|---|
| Carga inicial | `#society` y `#establishment` con `disabled`; Provincia/Partido `-` |
| Cliente sin sociedades | `#society` habilitado; sólo `+ Agregar nueva sociedad`; `#establishment` sigue `disabled` |
| Cliente con sociedades | `#society` habilitado: `+ Agregar nueva sociedad` primero + sociedades reales (<1 s) |
| Elegir sociedad | `#establishment` habilitado; sólo `+ Agregar nuevo establecimiento` (sin datos) |
| Cambiar de cliente | Sociedad vuelve a `Seleccionar`; `#establishment` vuelve a `disabled` (difiere de legacy, `OQ-074`) |
| Cambiar de sociedad | Establecimiento vuelve a `Seleccionar` |
| Terminación `De Campo` | `#confinementDays` `disabled` y vaciado |
| `Racionada` / `Feedlot` / sin terminación | `#confinementDays` habilitado; con Feedlot es obligatorio |
| Balanza `Establecimiento` | `#distancia` sale del DOM (`OQ-091`) |
| Balanza `Sociedad Rural` / `Balanza Pública` | `#distancia` visible |
| Encierre Con/Sin | No cambia controles |
| Razas: 3 elegidas | El disparador `Seleccionar (3 como máximo)` desaparece; no se puede elegir una 4.ª |
| Raza elegida | Sale de la lista (no hay duplicados); la lista queda abierta hasta un nuevo clic en el disparador (Escape no la cierra) |
| `+ Agregar nueva sociedad` | Formulario inline: `#name` (Razón social *), `#cuit` (CUIT *), `Agregar Sociedad` / `Cancelar` |
| `+ Agregar nuevo establecimiento` | Formulario inline: `#nombre` (Nombre del establecimiento *), Provincia *, Partido *, `Agregar Establecimiento` / `Cancelar`. `Cancelar` conserva la sociedad elegida. |

## 5. Matriz de combinaciones (combination_matrix)
| Combinación | Cliente | Sociedad | Estab. | Tropa | Balanza | Terminación | Resultado | Caso |
|---|---|---|---|---|---|---|---|---|
| C1 | — | — | — | vacía | — | — | 13 mensajes visibles (cascada oculta) | TC-AGT-084 |
| C2 | — | — | — | completa | Pública | Feedlot 45 | sólo Cliente (Sociedad y Estab. ocultos) | TC-AGT-085 |
| C3 | con soc. | 1.ª | — | completa | Pública | Feedlot 45 | sólo Estab. | TC-AGT-086 |
| C4 | con soc. | 1.ª | — | completa menos 1 campo | Pública | Feedlot 45 | campo omitido + Estab. | TC-AGT-087 |
| C5 | con soc. | 1.ª | — | completa | Establecimiento | De Campo | sin `#distancia` ni días | TC-AGT-091/092 |
| C6 | con soc. | 1.ª | real | completa | cualquiera | cualquiera | "Cotización en Proceso" (no ejecutable) | TC-AGT-099 |
| C7 | sin soc. | — | — | — | — | — | sólo `+ Agregar nueva sociedad` | TC-AGT-080 |

## 6. Casos de prueba
Estado inicial de todos los casos: navegador limpio, login legacy como Representante, `DCP REACT`, luego `/cotizar/faena`.

### TC-AGT-075 — Cotizar del Representante sólo ofrece formularios legacy (navigation)
1. En `/__dcac/`, clic en `#btn_vender`.
2. **Esperado:** la ruta es `/__dcac/venderHacienda` y se ven sólo los enlaces `Cotizar lote para Faena` (`?solicitud_directo&rapido`) y `Cotizar lote para Invernada / Cría` (`?solicitud_invernada&rapido`).
- Falla si: aparece una entrada React.
- Automatizable: sí. Evidencia `-01`.

### TC-AGT-076 — Ruta React directa sin transferencia de sesión redirige a login (navigation)
1. Con sesión legacy, visitar `https://react-stage.dcac.ar/cotizar/faena` sin pasar por `DCP REACT`.
2. **Esperado:** pathname `/login`; no se muestra `Cotizar tropa para Faena`.
- Automatizable: sí. Evidencia `-02`.

### TC-AGT-077 — Acceso a Faena React vía DCP REACT y estado inicial (positive, navigation)
1. Clic en el enlace `DCP REACT`. **Esperado:** origen `react-stage`, ruta `/inicio`. Sólo se valida origen y ruta; nunca se registra el href.
2. Visitar `/cotizar/faena`.
3. **Esperado:**
   - Título `Cotizar tropa para Faena`.
   - `#customers`, `#society` y `#establishment` muestran `Seleccionar`; `#society` y `#establishment` tienen `.disabled`.
   - Provincia y Partido muestran `-`.
   - Se ve el botón `Cotizar Tropa`.
- Automatizable: sí. Evidencia `-03`.

### TC-AGT-078 — El selector Cliente lista los mismos clientes que la página Clientes más la opción de alta (data-integrity)
1. Leer la cantidad de filas de `/__dcac/misClientes` (`MainAgentPage.clientRowsData`).
2. En React, abrir `#customers`.
3. **Esperado:** la cantidad de clientes reales (`[name="customers"]` sin `.add`) coincide con las filas (6 el 2026-12-01), y la primera opción es `.add` con texto `+ Agregar nuevo cliente` (total = clientes + 1). ~~Exploración: sin opción de alta.~~
- La igualdad de nombres no se verificó en la exploración: el generador sólo puede compararla como chequeo informativo.
- Automatizable: sí (sólo la cantidad).

### TC-AGT-079 — Cliente con sociedades habilita Sociedad (positive, dependency)
1. Recorrer `[name="customers"]` hasta uno cuya Sociedad liste ≥1 `[name="society"]`. Espera condicional: el GET pasivo `**/v1/MisClientes/*/sociedades*`.
2. **Esperado:** primero `.add` `+ Agregar nueva sociedad`, luego ≥1 sociedad real; `#establishment` sigue `.disabled`.
- Si ningún cliente carga sociedades: skip con `missing_authorized_data`.
- Automatizable: sí.

### TC-AGT-080 — Cliente sin sociedades (dependency)
1. Elegir un cliente sin sociedades (descubierto en runtime).
2. **Esperado:** `#society` habilitado, con sólo `+ Agregar nueva sociedad` y 0 `[name="society"]`; `#establishment` `.disabled`.
- Automatizable: sí (skip si todos tienen sociedades).

### TC-AGT-081 — Elegir sociedad habilita Establecimiento (positive, dependency)
1. Usar el cliente de TC-AGT-079 y elegir la 1.ª sociedad.
2. **Esperado:** `#establishment` sin `.disabled`; al abrir, ofrece `+ Agregar nuevo establecimiento`; Provincia y Partido muestran `-`.
- Automatizable: sí. Evidencia `-04`.

### TC-AGT-082 — Cambiar de cliente reinicia la cascada (data-integrity)
1. Con cliente, sociedad y establecimiento habilitado, cambiar a otro cliente.
2. **Esperado:** `#society` muestra `Seleccionar` y no lista las sociedades previas; `#establishment` vuelve a `.disabled`.
- Automatizable: sí.

### TC-AGT-083 — Cambiar de sociedad reinicia Establecimiento (data-integrity)
1. Elegir la sociedad 1 y después la 2.
2. **Esperado:** `#establishment` muestra `Seleccionar` y sigue habilitado.
- Si el cliente tiene menos de 2 sociedades: skip con `missing_authorized_data`.
- Automatizable: sí.

### TC-AGT-084 — Envío vacío (validation)
1. Clic en `Cotizar Tropa`.
2. **Esperado:**
   - Los 13 mensajes visibles de V1, cada uno en el contenedor de su etiqueta.
   - Ningún mensaje visible en Cliente, Sociedad ni Establecimiento (`OQ-097`).
   - Ningún mensaje para Días de encierre, Disponibilidad de carga ni Aclaraciones.
   - 0 llamadas `POST **/v1/MisOperaciones/faena/ofrecimiento`.
- Automatizable: sí. Evidencia `-05`.

### TC-AGT-085 — Tropa completa sin datos de sociedad (validation)
1. Completar Categoría `Vaca gorda`, Cantidad 50, Raza `Aberdeen Angus Negro` (cerrar la lista), pesos 350/425/500, Feedlot + 45 días, Consumo, Apto China No, Sin Encierre, Desbaste 0, Balanza Pública, Distancia 10.
2. Enviar.
3. **Esperado:** sólo el mensaje visible de Cliente; Sociedad y Establecimiento (deshabilitados) sin mensaje visible (`OQ-097`); sin POST.
- Automatizable: sí.

### TC-AGT-086 — Todo completo salvo Establecimiento (validation, envío controlado)
1. Repetir TC-AGT-085 y además elegir cliente y sociedad. No elegir establecimiento.
2. Enviar.
3. **Esperado:** sólo `Establecimiento: Este campo es obligatorio`; la ruta sigue en `/cotizar/faena`; 0 POST.
- Guarda de seguridad: antes de enviar, verificar que `#establishment` muestra `Seleccionar`.
- Automatizable: sí. Evidencia `-09`.

### TC-AGT-087 — Omisión campo por campo (validation, data-driven)
1. Para cada obligatorio de la tropa: Categoría, Cantidad, Raza, Peso mín., Peso prom., Peso máx., Terminación, Destino, Apto China, Encierre, Desbaste, Balanza, Distancia.
2. Recargar, completar todo como en TC-AGT-086 menos ese campo y enviar.
3. **Esperado:** el mensaje del campo omitido + `Establecimiento`; sin POST.
- Automatizable: sí. Los mensajes por campo están observados en V1; la combinación campo + Establecimiento se observó para Peso mín. y Peso máx.

### TC-AGT-088 — Los campos numéricos rechazan letras (validation)
1. Tipear `abc` en `#quantity`, `#minWeight`, `#desbaste`, `#distancia` y `#confinementDays` (este último con Feedlot).
2. Enviar.
3. **Esperado:** cada campo queda vacío y muestra `Este campo es obligatorio`.
- Automatizable: sí.

### TC-AGT-089 — Normalización de valores numéricos (validation, boundary)
- Comportamiento: `0`→`1`, negativos→positivos, Cantidad `50,5`→`505`, máximo de 4 dígitos, Desbaste `150`→`15`, Distancia `9.999`.
- Automatizable: **no**. Motivo: `blocked_by_open_question` (`OQ-090`).

### TC-AGT-090 — Rango de pesos (validation)
1. Probar las combinaciones V7–V11 y enviar en cada una.
2. **Esperado:** los mensajes exactos de la matriz; 350/425/500 sin mensajes.
- Automatizable: sí. Evidencia `-07`.

### TC-AGT-091 — Terminación y Días de encierre (dependency)
1. Sin terminación: `#confinementDays` habilitado.
2. `De Campo`: queda `disabled` y se vacía (también si antes tenía 45).
3. `Racionada` / `Feedlot`: habilitado.
4. `Feedlot` sin días + enviar: `Este campo es obligatorio` en Días de encierre.
- Automatizable: sí. Que sea obligatorio con Racionada no se observó (`OQ-095`): no afirmarlo.

### TC-AGT-092 — Balanza y Distancia (dependency)
1. `Balanza Pública`: `#distancia` visible.
2. `Establecimiento`: `#distancia` no existe.
3. `Sociedad Rural`: `#distancia` visible.
- Automatizable: sí. Nota: rompe el `fillOffer` actual (`OQ-091`).

### TC-AGT-093 — Razas: máximo 3, sin duplicados, quitar (validation, dependency)
1. Abrir el disparador y elegir `Hereford`. **Esperado:** `Hereford` sale de la lista.
2. Elegir `Brahman` y `Jersey`. **Esperado:** 3 chips; el texto `Seleccionar (3 como máximo)` desaparece.
3. Quitar uno con `[title="Remover"]`. **Esperado:** vuelve la lista de opciones (el texto `Seleccionar (3 como máximo)` sólo se ve con 0 razas).
4. Quitar todos. **Esperado:** `Debe haber al menos una raza` (después de un envío previo).
- Automatizable: sí. Evidencia `-06`.

### TC-AGT-094 — Disponibilidad de carga (validation)
1. Clic en `#dateCarga`. **Esperado:** modal con `h2` `Disponibilidad de carga`, botones `<`, `>`, `Cancelar` y `Confirmar`.
2. Elegir hoy + `Confirmar`. **Esperado:** el valor es la fecha de hoy (dd/mm/aaaa).
3. `<` → día 15 del mes anterior → `Confirmar`. **Esperado:** el valor no cambia.
4. En un formulario recién cargado: abrir el modal (muestra el mes del valor precargado), `>` → día 20 del mes siguiente (21 si el precargado es 20), siempre futuro y seleccionable → `Cancelar`. **Esperado:** el valor precargado no cambia. Se hace en un formulario nuevo porque tras el paso 3 el modal puede seguir abierto en el mes anterior, y entonces el día 20 podía ser pasado (actualizado el 2026-12-14, revisión del PR).
- Automatizable: sí. El valor precargado (hoy + 2) no se afirma (`OQ-092`). Evidencia `-08`.

### TC-AGT-095 — Aclaraciones: máximo 500 (validation)
1. Escribir 600 caracteres en `#comentario`.
2. **Esperado:** valor de 500 caracteres; contador `500/500`.
- Automatizable: sí.

### TC-AGT-096 — Revalidación en vivo (validation)
1. Envío vacío.
2. Elegir Categoría, tipear Cantidad 50, elegir Consumo. **Esperado:** esos mensajes desaparecen sin reenviar.
3. Vaciar Cantidad. **Esperado:** su mensaje reaparece.
- Automatizable: sí. La persistencia del mensaje de Cliente queda fuera del oráculo (`OQ-093`).

### TC-AGT-097 — Catálogos (data-integrity)
1. Abrir `#category`. **Esperado:** 29 `[name="category"]`, incluida `MEJ`.
2. Abrir razas. **Esperado:** 22 `li` (19 + grupo `Cruza` con 2 + grupo `Otros` con 1).
- Automatizable: sí.

### TC-AGT-098 — Alta inline de sociedad y establecimiento: abrir y cancelar (positive)
1. `+ Agregar nueva sociedad`. **Esperado:** `#name`, `#cuit`, etiquetas `Razón social *` y `CUIT *`, botones `Agregar Sociedad` y `Cancelar`. Clic en `Cancelar`: el formulario se cierra.
2. Con sociedad elegida, `+ Agregar nuevo establecimiento`. **Esperado:** `#nombre`, `Provincia *`, `Partido *`, botones `Agregar Establecimiento` y `Cancelar`. Clic en `Cancelar`: la sociedad sigue elegida.
- Nunca hacer clic en `Agregar …`.
- Automatizable: sí. Evidencia `-10`.

### TC-AGT-099 — Envío completo controlado (positive)
- Esperado según la línea base del Cliente: `/cotizar/faena/tropa-creada` con "Cotización en Proceso".
- Automatizable: **no**. Motivo: `missing_authorized_data` (ninguna sociedad del Representante tiene establecimientos; crearlo y enviar requiere aprobación humana). Ver también `OQ-084`. Sin `@smoke`.

### TC-AGT-100 — Operaciones > Faena > Ventas en React (navigation)
1. Visitar `/operacion/faena/venta`.
2. **Esperado:** encabezado en dos textos, `Operaciones` seguido de `Venta para faena`; la ruta no cambia. ~~Exploración: `Operaciones - Venta para faena`.~~
- Automatizable: sí (sólo el encabezado). El texto "No hay operaciones…" y la falta de redirección a `pendiente-publicacion` quedan en `OQ-096`. Evidencia `-11`.

### TC-AGT-101 — Alta real de sociedad o establecimiento desde React
- Automatizable: **no**. Motivo: `missing_authorized_data` (crea datos en stage sin aprobación).

### TC-AGT-102 — Videos de la tropa
- Automatizable: **no**. Motivo: `out_of_scope` (AGT-04 no incluye la carga de videos).

### Trazabilidad de los ítems include
- Ítem 1 (acceso + cascada): TC-AGT-075..083, 098, 100.
- Ítem 2 (obligatorios, reglas condicionales, envío controlado): TC-AGT-084..097, 099.

## 7. Índice de evidencia (evidence_index)
Todas bajo `artifacts/exploration/ofrecimientos-faena-react-representante/`, con prefijo `ofrecimientos-faena-react-representante-` (no versionadas):

| Archivo | Contenido | Nota |
|---|---|---|
| `-01-cotizar-legacy-chooser.png` | Pantalla de Cotizar legacy | |
| `-02-react-direct-redirects-login.png` | Ruta directa → login | |
| `-03-form-initial.png` | Formulario inicial | muestra el nombre del usuario |
| `-04-establishment-only-add.png` | Establecimiento sólo con alta | muestra cliente y sociedad |
| `-05-empty-submit.png` | Envío vacío | |
| `-06-three-breeds-max.png` | Tres razas elegidas | |
| `-07-weight-range-messages.png` | Mensajes de rango de pesos | |
| `-08-datepicker.png` | Modal de fecha | |
| `-09-only-establishment-missing.png` | Sólo falta Establecimiento | muestra cliente y sociedad |
| `-10-new-establishment-inline.png` | Alta inline de establecimiento | |
| `-11-operaciones-faena-venta.png` | Operaciones > Faena > Ventas | |

## Automation Handoff

### Selector inventory (all observed 2026-12-01, react-stage)
- Legacy entry:
  - `#btn_vender` → `/__dcac/venderHacienda`
  - `a[href="?solicitud_directo&rapido"]`, `a[href="?solicitud_invernada&rapido"]`
  - React handoff: `cy.contains('a', 'DCP REACT')` (same tab; href carries tokens, never log or alias it; TST-AGT-002)
- React form root:
  - title: text `Cotizar tropa para Faena`
  - submit: `cy.contains('button', 'Cotizar Tropa')`
- Cascade:
  - `#customers` + options `[name="customers"]` + create option `.add` with text `+ Agregar nuevo cliente` (listed first; never clicked)
  - options are rendered inside each control even while closed: scope lookups to the control and filter `:visible`; wait for ≥1 real client before reading the list
  - `#society` + `[name="society"]` + create option `.add` with text `+ Agregar nueva sociedad`
  - `#establishment` + `[name="establishment"]` + `.add` with text `+ Agregar nuevo establecimiento`
  - disabled state: class `disabled` on `#society` / `#establishment`
- Tropa:
  - selects and inputs: `#category` / `[name="category"]`, `#quantity`, `#minWeight`, `#averageWeight`, `#maxWeight`, `#confinementDays`, `#dateCarga`, `#desbaste`, `#distancia`, `#comentario`
  - choice buttons: `cy.contains('main button', <label>)` with exact labels `De Campo`, `Racionada`, `Feedlot`, `Consumo`, `Exportación Hilton`, `Exportación NO Hilton`, `Cuota 481`, `No`, `Sí`, `Sin Encierre`, `Con Encierre`, `Sociedad Rural`, `Establecimiento`, `Balanza Pública`
  - the `Establecimiento` button must be scoped as a `button`, to avoid matching the field label
- Breeds:
  - trigger: the picker box = next sibling of `.InputSelect-label` `Raza(s) de la tropa`; the text `Seleccionar (3 como máximo)` is shown inside it only with 0 breeds; with 3 breeds the `ul`/`li` list is removed
  - options: `li` by exact text
  - chip remove: `[title="Remover"]`
  - close the list by clicking the trigger again; with chips present, the trigger is the grandparent of `[title="Remover"]`. Escape does not close it.
  - **`.sc-hynwKY` no longer exists: replace it.**
- Date modal:
  - `cy.contains('h2', 'Disponibilidad de carga').parent()`
  - buttons `<`, `>`, `Cancelar`, `Confirmar`
  - days are leaf divs with day-number text
- Field error:
  - a leaf `div` with text `Este campo es obligatorio` / `Debe haber al menos una raza` / `Debe ser (menor|mayor) que el peso (mínimo|promedio|máximo)`
  - it is a direct sibling of the control wrapper; its parent also contains the label `.InputSelect-label` (`p` or `label`, exact text, no asterisk; units such as Cabezas/kg/%/km/Días are separate nodes inside the control)
  - message nodes exist from page load with `visibility: hidden`: count only `:visible` ones
  - suggested POM: `fieldError(label)` = `cy.contains('main p, main div', new RegExp('^' + label + '$')).parent().children('div').filter((i, el) => /^(Este campo es obligatorio|Debe .+)$/.test(el.textContent.trim()))`
  - do not use styled-component hashes (`sc-*`)
- Counter: leaf div matching `/^\d+\/500$/`.
- Inline create forms (open and cancel only):
  - sociedad: `#name`, `#cuit`, buttons `Agregar Sociedad` / `Cancelar`
  - establecimiento: `#nombre`, labels `Provincia *` / `Partido *`, buttons `Agregar Establecimiento` / `Cancelar`
- React nav: `/operacion/faena/venta` heading = two leaf `p`, `Operaciones` then `Venta para faena`.
- React home: after clicking `DCP REACT`, wait for the `/inicio` title `Inicio` before navigating (otherwise the session is not established and `/cotizar/faena` redirects to `/login`).
- Screenshots: `Cypress.Screenshot.defaults({ capture: 'viewport' })` in `cypress/support/e2e.js` keeps the Command Log (which can show the tokenized handoff URL) out of failure screenshots.

### Page Objects to extend
- `cypress/pages/FaenaReactOfferPage.js`:
  - add `customers()`, `customerOptions()`, `chooseCustomerAt(i)`, `societyOptions()`, `isDisabled(el)`, `breedTrigger()` (text-based), `removeBreedButtons()`, `closeBreedList()`, `dateModal()`, `fieldError(label)`, `commentCounter()`
  - fix `breedPicker` / `selectBreed`
  - change `fillOffer` so Balanza `Establecimiento` does not fill `#distancia` (add a `scale` option, default `Balanza Pública`)
  - re-run the Cliente suite after the change
- `cypress/pages/MainAgentPage.js`: add `dcpReactLink()` (`cy.contains('a', 'DCP REACT')`); reuse `dcpButton`.

### Helpers
`cypress/support/helpers/representante_helper.js`:
- `visitAgentFaenaReact(credentials)`: `loginWithSession(..., 'agent')`, click `DCP REACT`, then `cy.origin('https://react-stage.dcac.ar', …)` and visit `/cotizar/faena`.
- `findReactClientWithSocieties()`, reusing the discover-once cache pattern of `agentTargetCache`.
- `fillAgentReactTropa({ omit })`.
- `assertNoReactOfferPost()`: passive `cy.intercept('POST', '**/v1/MisOperaciones/faena/ofrecimiento')` counter, never stubbed; register it outside `cy.origin`.
- Passive aliases: `**/v1/MisClientes/*/sociedades*`, `**/v1/MisSociedades/*/establecimientos*`.

### Data
`cypress/support/data/representante_data.js`:
- `REACT_ORIGIN`
- `REACT_FAENA_PATH = '/cotizar/faena'`
- `REACT_LOGIN_PATH = '/login'`
- `REACT_TEXTS` (title, add-society and add-establishment texts, breed trigger, messages)
- `REACT_REQUIRED_LABELS` (16)
- `REACT_WEIGHT_CASES` (V7–V11)
- `REACT_CATEGORY_COUNT = 29`, `REACT_BREED_COUNT = 22`
- `AGENT_REACT_TROPA = { category: 'Vaca gorda', quantity: '50', breed: 'Aberdeen Angus Negro', weights: 350/425/500, termination: 'Feedlot', days: '45', destination: 'Consumo', china: 'No', confinement: 'Sin Encierre', desbaste: '0', scale: 'Balanza Pública', distance: '10' }`

No real names or IDs.

### Related specs
- `cypress/e2e/ofrecimientos-faena-react/ofrecimientos-faena-react.cy.js` (Cliente; uses the stale `.sc-hynwKY`)
- `cypress/e2e/ofrecimientos-representante-core/*`
- `cypress/e2e/ofrecimientos-faena-representante/*`

New spec folder: `cypress/e2e/ofrecimientos-faena-react-representante/`:
- `representante-faena-react-acceso.cy.js` (075–083, 098, 100)
- `representante-faena-react-validaciones.cy.js` (084–097)

### Required data and constraints
- Env: `USER_AGENT` / `PASSWORD` (or `TEST_AGENT_*`).
- Runtime discovery of a client with ≥1 society (and ≥2 for TC-AGT-083); otherwise skip with `missing_authorized_data`.
- TC-AGT-099 needs a society with a real establishment (province and partido) plus human approval.
- Tags: `@representante @agent @faena-react @regression`; never `@smoke`.
- Black box: no `cy.request`; `cy.intercept` only passive.
