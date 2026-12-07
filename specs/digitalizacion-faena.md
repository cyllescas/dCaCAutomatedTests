# Plan de pruebas — Digitalización de venta de faena (DVEF)

- Feature: `digitalizacion-faena`
- Ambiente: `https://stage.dcac.ar/` (ingreso) → `https://react-stage.dcac.ar/digitalizar/faena` (formulario React)
- Estado: APROBADO (aprobación humana confirmada por el usuario el 2026-12-04)
- Trazabilidad: `config/digitalizacion-faena.yaml`, `specs/digitalizacion-faena-cases.md`, `knowledge/digitalizacion-faena-exploration.md` (`FL-DVEF-001..003`, `VAL-DVEF-001..007`, `MAP-DVEF-001..004`, `TST-DVEF-001..003`, `FL-DVEF-004`, `OQ-DVEF-a..r`)
- Rol: cliente vendedor y admin. Cypress usa `TEST_CLIENT_USERNAME`/`TEST_CLIENT_PASSWORD` y `TEST_ADMIN_USERNAME`/`TEST_ADMIN_PASSWORD`; la exploración con Playwright MCP usa `USER_CLIENT`/`USER_ADMIN` con `PASSWORD`. Admin verifica DVEF-006 y DVEF-008.
- Precondición común: sesión cliente con `loginWithSession`, cookie del gate de stage vigente y estado fresco (sin borrador abierto). Datos (sociedad con ≥1 establecimiento, matrícula, frigorífico) elegidos en runtime.
- Exploración: 2026-11-24, stage, rol client, Playwright MCP.

## DVEF-01 — Ingreso, beneficios y condiciones

### DVEF-001-01 — Ingreso por Operaciones > Digitalizar Venta > Faena
Tipo: positive/navigation. Prioridad: High.
1. Abrir `/__dcac/` como cliente.
2. Abrir `Operaciones` y pasar el puntero sobre "Digitalizar Venta".
3. Activar "Faena".
Resultado: navega a `react-stage.dcac.ar/digitalizar/faena` y muestra la pantalla de beneficios. Automatizable.

### DVEF-001-02 — Ingreso desde el header React
Tipo: navigation. Prioridad: Medium.
1. Estando en react-stage, abrir `#menu` > Operaciones > Digitalizar Venta > Faena.
Resultado: `/digitalizar/faena` con beneficios. Automatizable. Actualizado el 2026-12-07 (OQ-DVEF-a respondida): no hay botón de header independiente; el único acceso es Operaciones > Digitalizar Venta > Faena.

### DVEF-001-03 — Contenido de beneficios y mensaje de condiciones
Tipo: positive. Prioridad: High.
Resultado: se ven "Ya tenés las condiciones de tu venta acordada con el comprador", deCampoLogística, deCampoPagos, deCampoDigital y "Digitalizar la operación tiene un costo total del <N>% en todo concepto sobre el importe de venta."; al activar "Continuar" aparece el encabezado "Digitalización de Venta". Automatizable. Actualizado el 2026-12-07 (aprobado por el usuario, OQ-DVEF-c): <N> es la comisión configurada en Admin y cambia si se la modifica (observado 1.00% y 5.00%), así que no se fija: el test lee el valor una vez cargado (el cartel muestra "0%" mientras carga) y lo usa en DVEF-008-01.

## DVEF-02 — Paso 1: Nueva venta

### DVEF-002-01 — Validación de envío vacío
Tipo: validation. Prioridad: High.
1. Continuar y activar "Siguiente" sin datos.
Resultado: 8 mensajes "Este campo es obligatorio" (Razón Social, Cabezas, Categoría, Peso, Raza, Terminación, Destino, Apto China); el formulario sigue en el Paso 1. Automatizable.

### DVEF-002-02 — Dependencias Sociedad → Establecimiento → Provincia/Partido
Tipo: positive. Prioridad: High.
Resultado: `#establishment` con clase `disabled` hasta elegir sociedad; al elegir establecimiento, Provincia y Partido dejan de mostrar "-". Automatizable.

### DVEF-002-03 — Terminación y Días de encierre
Tipo: validation. Prioridad: High.
1. Con "De Campo": `#confinementDays` deshabilitado; se avanza sin él.
2. Con "Feedlot" y días vacíos: "Este campo es obligatorio".
3. Con días = 0: avanza.
Automatizable.

### DVEF-002-04 — Límites de Cabezas y Peso
Tipo: boundary. Prioridad: Medium.
Tipear "abc", "-5", "0" y "99999999" en `#heads` y `#weight`.
Resultado observado: "", "5", "1", "9.999". Automatizable como caracterización; como regla de negocio queda pendiente de OQ-DVEF-j.

### DVEF-002-05 — Opciones de Categoría, Raza y botones
Tipo: data-integrity. Prioridad: Low.
Resultado: Categoría incluye "Vaca gorda" y "Novillos", entre otras; Raza es de selección única (la segunda elección reemplaza a la primera); Destino ofrece Consumo, Exportación Hilton, Exportación NO Hilton y Cuota 481. Automatizable.

### DVEF-002-06 — Opción "undefined" en Razón Social
Tipo: data-integrity. Prioridad: Low. No automatizable (blocked_by_open_question, OQ-DVEF-i).

## DVEF-03 — Paso 2: Condiciones de venta

### DVEF-003-01 — Validación de envío vacío
Tipo: validation. Prioridad: High.
Resultado: mensajes en Matrícula compradora, Plazo de Venta, "A partir de la fecha de" y coordinación de viaje, más "Fila 1: El precio es obligatorio, Seleccionar una categoría es obligatorio." y "Jaula 1: Seleccionar tipo de jaula, Elegir una fecha de carga, Elegir una fecha de faena.". Automatizable.

### DVEF-003-02 — Valores preseleccionados
Tipo: positive. Prioridad: Medium.
Resultado: "+ IVA", "Kilo Carne" y "Puesto en planta" aparecen seleccionados. Automatizable (estado seleccionado por estilo; ver Handoff).

### DVEF-003-03 — Transporte: Puesto en planta vs A retirar
Tipo: positive. Prioridad: High.
1. Con matrícula, frigorífico y tipo de jaula elegidos, activar "Puesto en planta": aparecen "El costo aproximado de …" y "¿Querés que deCampoaCampo coordine el viaje?".
2. Activar "A retirar": desaparecen los dos.
Automatizable.

### DVEF-003-04 — "Otra Fecha" y dependencias de la tabla de precio
Tipo: validation. Prioridad: Medium.
Resultado: "Otra Fecha" muestra `#anotherDate` (obligatorio) y "Faena" lo oculta; Grasa se habilita al elegir Tipificación. Automatizable.

### DVEF-003-05 — Límites numéricos del Paso 2
Tipo: boundary. Prioridad: Medium.
- Precio: "1500,50" → "150.050"; "0" → "1".
- `#saleTerm`: "99999" → "99"; "0" → "1".
- Aclaraciones: 520 caracteres → 500 y "500/500".
Automatizable como caracterización (OQ-DVEF-j).

### DVEF-003-06 — Jaulas: agregar, quitar y fechas iguales
Tipo: positive. Prioridad: Medium.
1. Activar el segundo "+ Agregar fila": aparece "Jaula 2" (`tableCage.1.*`).
2. Marcar `#equalDatesCheckbox`: las fechas de la Jaula 2 se copian y quedan deshabilitadas.
3. Quitar la fila: queda 1 jaula.
Automatizable (el borrado usa un `svg` sin selector estable; ver Handoff).

### DVEF-003-07 — Fecha de faena anterior a la de carga
Tipo: boundary. Prioridad: Medium.
Resultado: en el datepicker de faena, los días anteriores a la fecha de carga no son seleccionables y "Confirmar" queda deshabilitado. Automatizable.

### DVEF-003-08 — Fecha de carga anterior a hoy
Tipo: boundary. Prioridad: Medium. Regla confirmada por el usuario el 2026-12-04 (OQ-DVEF-h): la fecha de carga puede ser anterior al día de hoy.
Resultado: se elige el día de ayer en el datepicker de carga, "Confirmar" lo acepta y el campo queda con valor. Automatizable (se saltea si ayer cae en el mes anterior).

## DVEF-04 — Buscadores de matrícula y frigorífico

### DVEF-004-01 — Mínimo de 3 caracteres
Tipo: validation. Prioridad: High.
Resultado: con "Qa" o "Qa " (con espacio), "Buscar" queda deshabilitado y se ve "Escribí al menos 3 caracteres para buscar.". Automatizable.

### DVEF-004-02 — Búsqueda sin resultados
Tipo: negative. Prioridad: High.
Buscar un texto sin coincidencias generado en runtime (cadena aleatoria).
Resultado: "Sin resultados." en `#matricula` y en `#establecimientoFaenador`. Automatizable.

### DVEF-004-03 — Búsqueda válida y selección
Tipo: positive. Prioridad: High.
1. Buscar la matrícula con el término de `DVEF_BUYER_SEARCH` y elegir el primer `[name="matricula"]`.
2. Se habilita `#establecimientoFaenador`.
3. Buscar con `DVEF_PLANT_SEARCH` y elegir el primer resultado.
Resultado: los dos dejan de mostrar "Seleccionar". Automatizable.

### DVEF-004-04 — Crear nueva matrícula o establecimiento
Tipo: validation. Actualizado el 2026-12-04 (`MAP-DVEF-010`).
"+ Crear Nueva matrícula": vacío → "Este campo es obligatorio" en Razón Social y CUIT; CUIT "123" → "El CUIT debe tener 11 dígitos."; "Cancelar" cierra el formulario. Automatizable (sin enviar un CUIT de 11 dígitos, que crea la matrícula). Dígito verificador: blocked_by_open_question, OQ-DVEF-o. "+ Crear Nuevo establecimiento": out_of_scope, no explorado.

## DVEF-05 — Alta completa y mensaje de éxito

### DVEF-005-01 — Alta con flete a cargo de dCaC
Tipo: positive/data-integrity. Prioridad: Critical.
1. Completar el Paso 1 con datos válidos elegidos en runtime.
2. En el Paso 2 completar matrícula, frigorífico, precio, categoría, Desde/Hasta (kg; el rango debe contener el peso del Paso 1, si no la fila queda incompleta y el precio no se guarda), plazo, "Faena", tipo de jaula, fechas, "Puesto en planta", coordinación "Sí" y aclaración con un marcador único.
3. Activar "Finalizar".
Resultado: "Datos guardados correctamente" y "En instantes nos comunicaremos con vos…". Automatizable (crea datos reales; autorización vigente, TST-DVEF-003).

### DVEF-005-02 — Alta con flete propio
Igual que DVEF-005-01, con coordinación "No". Resultado: el mismo mensaje. Automatizable.

### DVEF-005-03 — Alta con "A retirar"
Tipo: positive. Prioridad: Medium. Actualizado el 2026-12-04 (OQ-DVEF-e respondida por observación, #123055).
Resultado: mensaje de éxito; el cliente queda en `/operacion/faena/venta/a-cargar` y ve la tarjeta con "A retirar"; en Admin, FAENA > Tropas a Cargar con el cartel "DIGITALIZACIÓN". Automatizable.

## DVEF-06 — Seguimiento de la tropa (Admin)

Actualizado el 2026-12-04 (aprobado por el usuario): la tropa se verifica en Mis Operaciones del cliente y en
Admin (`MAP-DVEF-006`). El cliente ve las tropas de la sociedad con la que opera (OQ-DVEF-l respondida), por lo
que la sociedad vendedora se fija con `DVEF_SELLER_SOCIETY` (entorno local). Las ventas no se dan de baja al
final para que sigan visibles del lado cliente.

### DVEF-006-01 — Flete dCaC queda en Vendidas
Tipo: positive/data-integrity. Prioridad: Critical.
Tras DVEF-005-01, "Finalizar" lleva al cliente a `/operacion/faena/venta/vendido`. Con sesión admin, FAENA > Vendidas.
Resultado: fila `#fila_<id>` (id capturado en runtime) con el cartel "DIGITALIZACIÓN" y sociedad, "J. Simple", categoría, "<peso> Kg", terminación y destino enviados. Automatizable. El precio del listado no se verifica: muestra "$0" hasta que admin edita la venta (blocked_by_open_question, OQ-DVEF-m; ticket t26099).

### DVEF-006-02 — Flete propio queda en Tropas a Cargar
Tras DVEF-005-02: el cliente queda en `/operacion/faena/venta/a-cargar`; en Admin, FAENA > Tropas a Cargar muestra la fila con el cartel "DIGITALIZACIÓN" y los mismos datos. Automatizable.

### DVEF-006-03 — Canal comercial y consignataria operadora
Tipo: positive. Prioridad: Medium. Actualizado el 2026-12-07 (aprobado por el usuario, OQ-DVEF-d respondida).
Tras DVEF-005-01/02/03: la tarjeta del cliente muestra "Canal Comercial" "Digitalización de venta" y, en un bloque aparte, "Consignataria operadora" con el nombre de la consignataria (no se fija cuál). Automatizable (se verifica dentro de la aserción de la tarjeta de DVEF-006).

## DVEF-07 — Confirmación al comprador y cancelar venta

### DVEF-007-01 — Confirmación al comprador (admin)
No automatizable (missing_observed_selector: no se exploró con admin; OQ-DVEF-g).

### DVEF-007-02 — Cancelar venta desde el cliente
Tipo: negative/permission. Resultado observado: no hay acción de cancelar en las tarjetas de Vendidas ni de A cargar. No automatizable (blocked_by_open_question, OQ-DVEF-f).

### DVEF-007-03 — Cancelar venta por admin (Dar de baja / No Concretada)
Tipo: positive. Prioridad: High. Actualizado el 2026-12-04 (aprobado por el usuario; `MAP-DVEF-008`).
1. En FAENA > Vendidas o Tropas a Cargar, "Eliminar" de la fila (`#fila_<id> span.eliminar-listado`) y aceptar "¿Desea eliminar la tropa #<id> de los listados de Faena?".
2. En el panel, "Dar de baja" con motivo "Prueba / Testing", o "No Concretada" con motivo "No la comercializó", 1 jaula y aclaración (aceptar "¿Está seguro de pasar la tropa a No Concretedas?").
Resultado: alerta "La tropa #<id> se ha pasado a "Dadas de Baja"." / "…"No Concretadas"."; la fila sale del listado de origen y aparece en FAENA > Dadas de baja / No concretadas con el cartel "DIGITALIZACIÓN" (y el motivo en No concretadas). Probado a mano el 2026-12-04 en Vendidas (#122841, #122858) y Cargadas (#122715, #120856). Automatizado en helpers (`dropSaleInAdmin`, `markNoConcretadaInAdmin`) pero no se ejecuta en cada corrida: manual_only por decisión del usuario (las ventas deben quedar visibles para el cliente).
Desde Tropas Cargadas: mismo flujo, probado a mano con #122715 y #120856; No automatizable (missing_authorized_data: las ventas del test no llegan a Cargadas).

## DVEF-08 — Comisión y legajo (stretch)

### DVEF-008-01 — Comisión de la venta = comisión del cartel
Actualizado el 2026-12-07 (aprobado por el usuario, OQ-DVEF-c). La venta con flete dCaC queda con la comisión que mostró el cartel de beneficios: "Gastos Comerciales <N> %" en la tarjeta del cliente (Vendidas) y "Comisión: <N>" en el legajo admin (sección del vendedor). Observado con la venta #123259: 5.00% → "5 %" → "Comisión: 5". Automatizable sobre DVEF-006-01 y DVEF-008-02. Si la comisión va por usuario o por sociedad queda sin investigar (decisión del usuario).

### DVEF-008-02 — Legajo admin de la venta digitalizada
Tipo: positive/data-integrity. Prioridad: High. Complemento de DVEF-006-01 (aprobado por el usuario el 2026-12-04).
1. Con sesión admin, escribir el id de tropa en el buscador global y presionar Enter.
2. Elegir la opción "Faena".
Resultado: se abre el legajo con "Lote en: Vendidas", "#<id>", "Flete coordinado" y "Comisión: 1". Automatizable.

## DVEF-09 — Digitalizar desde una tropa no concretada (cliente)

**Estado: APROBADO por el usuario el 2026-12-07 (DVEF-009-01 a 04 y 06; 05 bloqueado).** Exploración: 2026-12-07, stage, usuario de transportes
(`USER_TRANSPORTES`), Playwright MCP (`FL-DVEF-004`). Indicación del usuario: si la tropa no trae un dato
obligatorio (Cabezas, Días de encierre), el test lo completa.
Alcance de esta etapa (usuario, 2026-12-07): verificar que los datos que la tropa sí tiene cargados lleguen
bien al formulario; los faltantes (p. ej. Cabezas) se completan y quedan para revisar con producto (OQ-DVEF-p,
q, r). Días de encierre no se compara con la tarjeta (defecto T26121).
Precondición: sesión con `user_transportes`/`password` (Cypress env, ya mapeados en `cypress.config.js`); la
pestaña "No concretadas" tiene al menos una tarjeta. La tropa se elige en runtime (primera tarjeta); no se
fija ningún id.

### DVEF-009-01 — Botón "Digitalizar Venta" en No concretadas
Tipo: positive. Prioridad: High.
1. Ir a Mis Operaciones > Venta para faena > "No concretadas" (`/operacion/faena/venta/no-concretado`).
Resultado: cada tarjeta muestra "¿Cerraste esta venta por fuera de deCampoaCampo?" y el botón "Digitalizar
Venta". Automatizable.

### DVEF-009-02 — El Paso 1 se precarga con los datos de la tropa
Tipo: positive/data-integrity. Prioridad: High.
1. En la primera tarjeta, leer sociedad, establecimiento, categoría, peso, raza, terminación y destino.
2. Click en "Digitalizar Venta" → pantalla de beneficios → "Continuar".
Resultado: `/digitalizar/faena`, Paso 1 con `#society`, `#establishment`, `#category`, `#weight`, `#race`
iguales a la tarjeta, Provincia/Partido completos, y Terminación y Destino de la tarjeta marcados. Si la
terminación no es "De Campo", `#confinementDays` viene con valor (observado: 90; no se compara con la
tarjeta, que no muestra días).
Automatizable.

### DVEF-009-03 — Completar lo que falta y pasar al Paso 2
Tipo: positive. Prioridad: Medium.
1. Tras DVEF-009-02, si `#heads` está vacío, completarlo; si `#confinementDays` está habilitado y vacío,
   completarlo (indicación del usuario, 2026-12-07).
2. "Siguiente".
Resultado: Paso 2 con el resumen de la tropa (sociedad, cabezas, categoría, peso, raza, terminación,
destino) y Datos del comprador / Condiciones / Logística vacíos ("+ IVA", "Kilo Carne", "Puesto en planta"
preseleccionados). No se finaliza. Automatizable.

### DVEF-009-04 — Datos precargados editables
Tipo: characterization. Prioridad: Low. Tras DVEF-009-02, los campos precargados no están deshabilitados.
Automatizable como caracterización (OQ-DVEF-q, sin regla confirmada).

### DVEF-009-06 — Cabezas y Días de encierre vacíos son obligatorios
Tipo: negative. Prioridad: Medium. Observado el 2026-12-07.
1. Tras DVEF-009-02, dejar `#heads` vacío y borrar `#confinementDays` (si está habilitado).
2. "Siguiente".
Resultado: no pasa al Paso 2; "Este campo es obligatorio" bajo Cabezas y bajo Días de encierre.
Automatizable.

### DVEF-009-05 — Finalizar y destino de la tropa original
No automatizable por ahora (blocked_by_open_question, OQ-DVEF-r; además crea una venta real y consume
una de las pocas tropas no concretadas del usuario: requiere autorización).

## Navegación y permisos

### DVEF-NAV-01 — Anterior y Siguiente conservan los datos
Tipo: navigation. Prioridad: High. Con los dos pasos completos, "Anterior" y luego "Siguiente" mantienen los valores de ambos pasos. Automatizable.

### DVEF-NAV-02 — Abandonar sin persistir
Tipo: navigation. Prioridad: High. Cargar datos en el Paso 1 y recargar: vuelven los beneficios y el Paso 1 queda vacío; no se crea ninguna tarjeta nueva. Automatizable.

### DVEF-PERM-01 — Acceso sin sesión o con otro rol
Tipo: permission. Actualizado el 2026-12-04 (`MAP-DVEF-009`).
Sin sesión, `/digitalizar/faena` redirige a `/login` sin mostrar el formulario; el usuario agente no tiene "Digitalizar Venta" (`#digitalizacion_faena_menu` ausente). Automatizable (`dvef-permisos.cy.js`). Admin: no explorado.

## Riesgos y límites

- Las altas crean ventas reales con transporte asignado: usar marcadores únicos y la frecuencia que acuerde el líder.
- Los límites de entrada se registran como caracterización, no como regla (OQ-DVEF-j).
- Los selectores de clase de styled-components (`sc-*`) no son estables: no usarlos.

## Automation Handoff

Automate only after human approval. Observed selectors only.

**Entry**
- Legacy: `a.operaciones_menu` (click), then hover `#digitalizacion_faena_menu`, then `#submenu_digitalizacion_faena a` (text `Faena`, href contains `react-stage.dcac.ar/digitalizar/faena?token=`).
- React header: `#menu`, link `a[href="/digitalizar/faena"]` with text "Faena" (DVEF-001-02).
- Benefits: texts `Ya tenés las condiciones de tu venta acordada con el comprador`, `Digitalizar la operación tiene un costo total del 1.00% en todo concepto sobre el importe de venta.`; `cy.contains('div','Continuar')`; heading `h1` `Digitalización de Venta`.

**Step 1**
- Dropdowns `#society`, `#establishment` (class `disabled` until a society is chosen), `#category`, `#race`.
- Options `[name="society"]`, `[name="establishment"]`, `[name="category"]`, `[name="race"]`, matched by exact text.
- `+ Agregar nuevo establecimiento` (`.add`).
- Inputs `#heads`, `#weight`, `#confinementDays`.
- Buttons by text (`cy.contains('button', …)`): `De Campo`, `Racionada`, `Feedlot`, `Consumo`, `Exportación Hilton`, `Exportación NO Hilton`, `Cuota 481`, `No`, `Sí`, `Siguiente`.
- Error text `Este campo es obligatorio`.

**Step 2**
- Search dropdowns:
  - `#matricula` with `#matricula input[placeholder="Escriba el CUIT o la Razón Social..."]`, `#matricula button` (`Buscar`), results `[name="matricula"]`.
  - `#establecimientoFaenador` with the same input/button structure, results `[name="establecimientoFaenador"]`.
  - Texts `Escribí al menos 3 caracteres para buscar.`, `Sin resultados.`, `+ Crear Nueva matrícula`.
- Buttons `+ IVA`, `Final`, `Kilo Vivo`, `Kilo Carne`, `A retirar`, `Puesto en planta`, `Faena`, `Otra Fecha`, `+ Agregar fila` (index 0 = price row, index 1 = cage row), `No`/`Sí` (coordinate trip), `Anterior`, `Finalizar`.
- Selected state: computed `background-color: rgb(195, 222, 236)`.
- Price table: `[id="tableCondition.0.price"]`, `[id="tableCondition.0.category"]`, `[id="tableCondition.0.classification"]`, `[id="tableCondition.0.fat"]`, `[id="tableCondition.0.from"]`, `[id="tableCondition.0.to"]`; options `[name="tableCondition.0.category"]`, etc.
- `#saleTerm`, `#anotherDate`.
- Cages: `[id="tableCage.N.typeCage"]` with options `[name="tableCage.N.typeCage"]` (`J. Simple`, `J. Doble`), `[id="tableCage.N.dateUpload"]`, `[id="tableCage.N.dateFaena"]` (readonly, placeholder `Seleccionar`).
- `#equalDatesCheckbox`.
- Cage row delete: last `td` `svg` of `tr:contains("Jaula 2")`.
- Datepicker: portal `body > div` containing `Confirmar`; title `Fecha de carga`/`Fecha de faena`; day by exact text; buttons `Confirmar`/`Cancelar`.
- `#clarifications` (counter `/500`).
- Texts `El costo aproximado de`, `¿Querés que deCampoaCampo coordine el viaje?`, `Fila 1: El precio es obligatorio, Seleccionar una categoría es obligatorio.`, `Jaula 1: Seleccionar tipo de jaula, Elegir una fecha de carga, Elegir una fecha de faena.`.

**Success and Mis Operaciones**
- Texts `Datos guardados correctamente`, `ya podés ver la tropa en Mis Operaciones`; `cy.contains('p','Finalizar')`.
- Routes `/operacion/faena/venta/vendido`, `/operacion/faena/venta/a-cargar`.
- Client card (not verified since 2026-12-04, OQ-DVEF-l): `cy.contains('#<id>')` and its ancestor card; texts `Canal Comercial`, `Digitalización de venta`, `Consignataria operadora` (followed by a name, DVEF-006-03), `Coordinado por dCaC`, `Gastos Comerciales`.

**Admin (observed 2026-12-04, primary origin, no cy.origin)**
- Session: `loginWithSession(TEST_ADMIN_USERNAME, TEST_ADMIN_PASSWORD, 'admin', { landingPath: '/', validatePath: '/' })` after `cy.visit('/__dcac/?logout')`.
- Listings: FAENA > Vendidas `/?vendidas_directo&secc=f&tit=2`; FAENA > Tropas a Cargar `/?tropas_a_cargar&secc=f&tit=3`.
- Row `#fila_<id>`; tag `.tag_digitalizacion` with text `DIGITALIZACIÓN`.
- Global search `#busca_i` (reuse `AdminSearchPage.searchInput()`), Enter, option `#busca label.btn` with text `Faena`.
- Legajo panel `#agregardirecto`; `h4` `Lote en: Vendidas`; `.a_id_negocio` `#<id>`; texts `Flete coordinado`, `Comisión: 1`.
- Capture the created id with `cy.intercept('POST','**/v1/faena/digitalizada').as('dvefCreate')` and read `response.body.jaula_0.data.id` (observation/wait only; never `cy.request()`).
- Optional wait aliases: `GET **/v1/MisSociedades/sociedades/buscar*`, `GET **/v1/MisSociedades/frigorificos/buscar*`, `POST **/v1/faena/digitalizada/flete/costoEstimado`.

**POM and helpers** (keep the existing structure; only new files — existing POMs/helpers are imported, not edited)
- New `cypress/pages/DigitalizacionFaenaPage.js`: legacy entry menu (`a.operaciones_menu`, `#digitalizacion_faena_menu`, `#submenu_digitalizacion_faena a`), React header entry, benefits, step 1, step 2, datepicker, success.
- New `cypress/pages/FaenaSalesOperationsPage.js`: Mis Operaciones venta faena tabs and card.
- Reuse `LoginPage` and `login_helper.loginWithSession(..., 'client')` with `applyAuthGateCookie` via import.
- New helper `cypress/support/helpers/digitalizacion_faena_helper.js`: `openFromOperaciones`, `continueBenefits`, `fillStep1`, `fillStep2({ coordinateTrip })`, `pickDate`, `searchAndSelect(rootId, term)`, `submitAndCaptureId`, `assertTropaInState`.
- New data `cypress/support/data/digitalizacion_faena_data.js`: categoría, raza, terminación, destino, precio, plazo, tipo de jaula and relative dates (today +2/+3); unique clarification marker (`QA DVEF ${Date.now()}`).
- Search terms from `Cypress.env('DVEF_BUYER_SEARCH')` and `Cypress.env('DVEF_PLANT_SEARCH')` (local `.env`, never committed).
- Society: first one with ≥1 establishment, discovered at runtime.

**Specs** under `cypress/e2e/digitalizacion-faena/`, tags `@faena @digitalizacion @dvef`:
- `dvef-ingreso.cy.js` (DVEF-01)
- `dvef-paso1.cy.js` (DVEF-02)
- `dvef-paso2.cy.js` (DVEF-03)
- `dvef-buscadores.cy.js` (DVEF-04)
- `dvef-alta-mis-operaciones.cy.js` (DVEF-05/06/008-01/008-02; `@smoke` for DVEF-005-01)
- New `cypress/pages/AdminDigitalizedSalesPage.js`: admin listings, digitalization tag, search → Faena and legajo.
- `dvef-navegacion.cy.js`
- `dvef-permisos.cy.js` (DVEF-PERM-01)

**Admin retire (DVEF-007-03, observed 2026-12-04)**
- Delete `#fila_<id> span.eliminar-listado` → native confirm; panel `.botones` with `button.btn-primary` `Dar de baja` and `button.btn_noconcretada`.
- `.dar_de_baja`: `select[name="motivo_baja_id"]` (1 = Prueba / Testing), submit → alert. `.no_concretada`: `select[name="motivo"]` (2 = No la comercializó), `select[name="jaula_cantidad"]`, `textarea[name="aclaraciones"]`, submit → confirm → alert.
- Listings `/?dadas_de_baja&secc=f&tit=11`, `/?no_concretadas&secc=f&tit=12`. Dialogs handled with `cy.on('window:confirm' / 'window:alert')`.

DVEF-007-01, DVEF-007-02 and the cases marked blocked stay unautomated until the OQs are resolved.

**No concretadas (DVEF-09, observed and approved 2026-12-07)**
- Tab link `a[href="/operacion/faena/venta/no-concretado"]` (or visit the route). Cards located like the other tabs: ancestor of the `#<id>` text that holds `Canal Comercial`.
- Card button: `button` with exact text `Digitalizar Venta` inside the card (no id; do not use `sc-*` classes). Card text: `¿Cerraste esta venta por fuera de deCampoaCampo?`.
- After Continuar: same Step 1 selectors; selected toggles have background `rgb(195, 222, 236)` (MAP-DVEF-003).
- New spec `cypress/e2e/digitalizacion-faena/dvef-no-concretadas.cy.js`; extend `FaenaSalesOperationsPage` with the `no-concretado` route and the card button; helpers in `digitalizacion_faena_helper.js`.
- Credentials: `credentialsFor('user_transportes', 'password')`; skip when missing.

**Data required**
- Env `TEST_CLIENT_USERNAME`/`TEST_CLIENT_PASSWORD` and `TEST_ADMIN_USERNAME`/`TEST_ADMIN_PASSWORD` (Cypress), the gate cookie, a client account with a society that has ≥1 establishment, and buyer/plant search terms that return results.
- Never hardcode CUITs, matrículas, company names or tropa ids.
- Persistent sales require current authorization.
