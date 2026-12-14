# Plan de pruebas — Representante: formulario de Faena legacy, validaciones, dependencias y envío (ofrecimientos-faena-representante)

- Ambiente: https://stage.dcac.ar/ · Rol: Representante (USER_AGENT, auto-login MCP `agent`) · Fecha de exploración: 2026-11-27
- Contrato: `config/ofrecimientos-faena-representante.yaml` · Estado: **aprobado por revisión humana (2026-11-27)**
- Fuentes: exploración black-box con Playwright MCP; `knowledge/ofrecimientos-faena-exploration.md` (Cliente, 2026-11-17), `knowledge/representante-exploration.md`, `knowledge/open-questions.md`, `knowledge/faena.md`; plan previo `specs/ofrecimientos-representante-core.md` (TC-AGT-001..028).
- No se registran nombres reales, IDs, credenciales ni URLs con tokens. No se creó ninguna tropa, sociedad ni establecimiento, ni se subieron archivos.

## 1. Charter

**Misión:** validar, como Representante, los campos obligatorios, formatos, mensajes y reglas condicionales del formulario de Faena legacy (`/__dcac/venderHacienda?solicitud_directo&rapido`), compararlos con lo observado para el Cliente el 2026-11-17, y preparar el flujo completo de envío (AGT-03) según los datos disponibles en stage tras la pisada de base.

**Riesgos:** creación accidental de tropas reales (Critical); aceptación de datos inválidos (High); diferencias de reglas entre roles (High); falta de datos de cliente/sociedad/establecimiento que bloquea AGT-03 (High); mensajes de validación inconsistentes (Medium).

**Fuera de alcance:** navegación base y cascada aislada (TC-AGT-001..028), Invernada, Faena React, DCP, correos, Matomo, mobile, altas de cliente/sociedad/establecimiento, carga de video/planilla.

## 2. Supuestos y estado inicial

- Cada caso parte de una sesión nueva del Representante y de una carga nueva del formulario.
- Clientes y sociedades se descubren en runtime: "el primer cliente que carga sociedades" y "su primera sociedad". Si ninguno carga, el caso queda en skip por datos (TST-AGT-001).
- Estado de datos al 2026-11-27: 6 clientes en `#idClienteRepresentante`; 1 carga 2 sociedades; ninguna sociedad tiene establecimientos. Por eso todo envío queda bloqueado por `Establecimiento`. Los casos de validación no dependen de ese bloqueo: siempre dejan vacío al menos un obligatorio.
- Ningún caso automatizable hace clic en `Ofrecer tropa` con el formulario válido.

## 3. Field inventory

| Campo | Selector | Tipo | Obligatorio (observado) | Estado inicial / notas |
|---|---|---|---|---|
| Cliente | `#send-pasos #idClienteRepresentante` (`ng_usuario`) | select (select2) | sin mensaje (OQ-075) | `Seleccionar` + 6 clientes |
| + Nuevo cliente | `#send-pasos .agr_cliente` | botón | — | no se usa |
| Sociedad | `#sociedad_select` (`ng_sociedad_vendedora`) | select | sí | `No hay sociedades disponibles` + `+ Nueva Sociedad` (`crear`) |
| Establecimiento | `#estab` / `select[name='ng_establecimiento']` | select | sí | oculto; visible tras elegir sociedad (`Seleccionar un establecimiento` "", `+ Nuevo establecimiento` `crear`) + `Provincia:` / `Partido:` |
| Tipo de Jaula | `label[for='simple'\|'doble']` (`ng_tipo_jaula`) | radio | sí | sin selección |
| Categoría | `select[name='ng_categoria']` | select | sí | `Seleccionar` + 29 |
| Terminación | `label[for='a_campo'\|'racionado'\|'feedlot']` (`ng_terminacion`) | radio | sí | sin selección |
| Días de encierre | `input[name='ng_dias_encierre']` (`#dias_encierre`) | texto | no | oculto; visible con Racionado/Feedlot |
| Destino | `label[for='consumo'\|'hilton'\|'UE'\|'cuota']` (`ng_destino`) | radio | sí | sin selección |
| Apto China | `label[for='apto_china_si'\|'apto_china_no']` | radio | no | sin selección |
| Raza 1..3 | `select[name='ng_raza']`, `ng_raza2` (`#raza1`), `ng_raza3` (`#raza2`) | select | sí (sólo `ng_raza`) | `Seleccionar` (value `0`) + 24; 2 y 3 ocultos |
| + Agregar otra raza | `.agr_raza` | botón | — | visible |
| Peso mín. / máx. / promedio | `input[name='ng_peso_min'\|'ng_peso_max'\|'ng_peso']` | texto | sí, sólo `ng_peso` | vacíos |
| Disponibilidad de Carga | `#fecha_I` (`ng_disp_carga`), placeholder `Ingrese una fecha` | texto + datepicker jQuery UI | sí | vacío |
| Planilla / Video | `.btn_agregar_planilla` + `#selPlanilla`; `input[type=button].btn_subir_video` (`Adjuntar Filmación`) + `#fileuploadVideo` | archivo | no | fuera de alcance (persisten en servidor) |
| Aclaraciones | `textarea[name='ng_aclaracion']` | textarea | no | sin maxlength |
| Plazo de venta | `input[name='ng_condiciones_plazo_cotizacion']` | texto | no | unidad Días |
| Pesada | `label[for='con_encierre'\|'sin_encierre']` | radio | no | — |
| Desbaste | `input[name='ng_condiciones_desbaste']` | texto | no | unidad % |
| Flete | `label[for='a_retirar'\|'puesto_planta']` | radio | no | — |
| Enviar | `div._boot.btn_agregar_listado.env` con texto `Ofrecer tropa` | botón | — | — |

## 4. Validation matrix

| Entrada | Mensajes observados (`.alert_input_faltante:visible`) | POST `crearLote` | Caso |
|---|---|---|---|
| Todo vacío | Sociedad, Establecimiento, Tipo de Jaula, Categoría, Terminación, Destino, Raza, Peso, Disponibilidad de Carga | no | TC-AGT-029 |
| Completo salvo X (X ∈ 8 obligatorios) | X + Establecimiento (sin Sociedad: Sociedad + Establecimiento) | no | TC-AGT-030 |
| Completo salvo Establecimiento | sólo Establecimiento | no | TC-AGT-031 |
| Sólo peso mín. / mín.+máx. | Peso | no | TC-AGT-032 |
| Peso `0` / espacios | Peso | no | TC-AGT-033 |
| Peso `abc` / `-10` / `425,5` | sin mensaje de Peso | no | TC-AGT-034 (OQ-079) |
| Plazo `abc`, Desbaste `150`, Días `abc`, mín. `x1`, máx. `-5` | ninguno | no | TC-AGT-035 (OQ-080) |
| Fecha tipeada `abc` | campo vacío + Disponibilidad de Carga | no | TC-AGT-036 |
| Fecha tipeada `01/01/2020` | ninguno | no | TC-AGT-037 (OQ-081) |
| Aclaraciones 5000 caracteres | ninguno | no | TC-AGT-038 |
| Sólo `ng_raza2` elegido | Raza | no | TC-AGT-045 |
| Feedlot sin días | sin mensaje de días | no | TC-AGT-041 |
| Corregir y reenviar | resultado inconsistente | no | TC-AGT-039 (OQ-049) |

## 5. Dependency matrix

| Disparador | Efecto (Representante, 2026-11-27) | Cliente (2026-11-17) | Caso |
|---|---|---|---|
| Elegir cliente | carga sociedades (sólo 1 de 6) | n/a (sociedades directas) | cubierto en TC-AGT-013 |
| Elegir sociedad | `#estab` visible + Provincia/Partido; 0 establecimientos reales | establecimientos reales | TC-AGT-050 |
| Terminación A campo / Racionado / Feedlot | días oculto / visible / visible; el valor se conserva al ocultar | igual (no se registró la conservación) | TC-AGT-040, 042 |
| `+ Agregar otra raza` sin raza previa | agrega fila (hasta 3) | **no agregaba** | TC-AGT-044 |
| `+ Agregar otra raza` con raza previa | agrega hasta 3; el 4.º clic no agrega | igual | TC-AGT-043 |
| Categoría (29) | sin cambios de controles | igual | TC-AGT-047 |
| Jaula / destino / apto China / pesada / flete | sin cambios de controles | igual | TC-AGT-048 |
| Cambio de cliente | Sociedad se reinicia; `#estab` sigue visible (OQ-074) | n/a | TC-AGT-016/017 (previos) |

## 6. Combination matrix

| Combinación | Cobertura | Estado |
|---|---|---|
| Representante × 8 obligatorios omitidos uno a uno | TC-AGT-030 | automatable |
| Terminación (3) × días (vacío/valor) | TC-AGT-040, 041, 042 | 040/041 automatable; 042 bloqueado |
| Razas: 0/1/2/3 elegidas × clics (1..4) | TC-AGT-043, 044, 045, 046 | 043/045 automatable |
| Peso: {mín, máx, mín+máx, prom} × {válido, 0, espacios, texto, negativo, coma} | TC-AGT-032, 033, 034 | 034 bloqueado |
| 29 categorías × controles visibles | TC-AGT-047 | automatable |
| Envío válido: cliente × sociedad × establecimiento real | TC-AGT-050, 051 | missing_authorized_data |
| Producto cartesiano terminación × destino × flete | — | out_of_scope (reducido en TC-FAE-025 del Cliente) |

## 7. Casos de prueba

### AGT-02 — Obligatorios, formatos y mensajes

**TC-AGT-029: envío vacío como Representante** (validation, negative · High · automatable)
1. Abrir el formulario como Representante sin completar nada.
2. Registrar un intercept pasivo de `POST **/MODULOS/directo/modulo_crearLote/index.php*`.
3. Hacer clic en `Ofrecer tropa`.

Esperado: visibles exactamente los 9 mensajes `Debe completar el campo X` (Sociedad, Establecimiento, Tipo de Jaula, Categoría, Terminación, Destino, Raza, Peso, Disponibilidad de Carga); 0 POST `crearLote`; el título `Publicar una tropa de Gordo` sigue visible y la confirmación no aparece. No se afirma nada sobre Cliente (OQ-075).

**TC-AGT-030: cada obligatorio por separado** (validation · High · automatable, data-driven)
1. Elegir el primer cliente que carga sociedades y su primera sociedad.
2. Completar todos los obligatorios con valores base (Simple, Terneros, A campo, Consumo, Hereford, peso promedio 350, fecha a +10 días en el datepicker), salvo uno de: Sociedad, Tipo de Jaula, Categoría, Terminación, Destino, Raza, Peso, Disponibilidad de Carga.
3. Hacer clic en `Ofrecer tropa`.

Esperado: se informa ese campo y además `Establecimiento`. No se elige establecimiento aunque la sociedad tenga uno real (igual que en Invernada y React): así el envío nunca puede quedar completo ni crear una tropa en stage si la validación del campo omitido cambia. Antes de enviar se verifica que no haya un establecimiento real elegido. Sin POST `crearLote` y sin navegar. Skip si ningún cliente carga sociedades.

**TC-AGT-031: completo salvo Establecimiento** (validation, negative · High · automatable)
1. Como TC-AGT-030, sin omitir nada, con Feedlot y 45 días, apto China No y Vaca gorda / Hereford / 425.
2. No elegir establecimiento y enviar.

Esperado: sólo `Debe completar el campo Establecimiento`; sin POST `crearLote`; confirmación no visible.

**TC-AGT-032: peso mínimo/máximo sin promedio** (validation · High · automatable)
- Base completa sin `ng_peso`, con sólo mín. `300`, y luego con mín. `300` + máx. `500`.
- Esperado: `Peso` aparece en ambos envíos (coincide con OQ-069 del Cliente).

**TC-AGT-033: peso promedio 0 o sólo espacios** (boundary · Medium · automatable)
- Base completa con `ng_peso` = `0`; en otra carga, `ng_peso` = tres espacios.
- Esperado: aparece `Peso` en ambos (observación del 2026-11-27; si cambia, revisar antes de clasificar).

**TC-AGT-034: peso promedio no numérico, negativo o con coma** (negative · blocked_by_open_question OQ-079)
- Hoy `abc`, `-10` y `425,5` satisfacen el obligatorio sin mensaje. No se automatiza hasta definir la regla.

**TC-AGT-035: opcionales sin validación de formato** (negative, boundary · blocked_by_open_question OQ-080)
- Hoy Plazo `abc`, Desbaste `150`, Días `abc`, Peso mín. `x1` y máx. `-5` no generan mensaje.

**TC-AGT-036: fecha con texto no válido** (validation, negative · Medium · automatable)
- Base completa; en `#fecha_I` tipear `abc` y presionar Escape; enviar.
- Esperado: `#fecha_I` queda vacío y aparece `Disponibilidad de Carga`.
- Observado con el teclado de Playwright; el generator debe confirmarlo con Cypress `type` (si difiere, documentarlo, no forzarlo).

**TC-AGT-037: fecha pasada tipeada** (boundary · blocked_by_open_question OQ-081)
- `01/01/2020` tipeado se acepta sin mensaje. Difiere de la nota del Cliente del 2026-11-17 ("pierde los separadores").

**TC-AGT-038: aclaraciones largas** (boundary · Low · automatable)
- Escribir 5000 caracteres en `ng_aclaracion` y enviar con el resto vacío.
- Esperado: el valor conserva 5000 caracteres y ningún mensaje menciona Aclaraciones; siguen los 9 obligatorios.

**TC-AGT-039: limpieza de mensajes al corregir** (validation · blocked_by_open_question OQ-049)
- Comportamiento inconsistente entre corridas (a veces se limpian al reenviar, a veces persisten). Manual hasta definir lo esperado.

### AGT-02 — Reglas condicionales y dependencias

**TC-AGT-040: días de encierre según terminación** (dependency · High · automatable)
- Esperado: no visible al inicio ni con A campo; visible con Racionado y con Feedlot (etiqueta `Días de Encierre (aprox)`, unidad Días); se oculta al volver a A campo.

**TC-AGT-041: días de encierre no obligatorio** (validation · Medium · automatable)
- Feedlot sin días y enviar.
- Esperado: no hay mensaje de Días de encierre ni de Terminación.

**TC-AGT-042: valor oculto de días al volver a A campo** (data-integrity · blocked_by_open_question OQ-082)
- Hoy el valor `30` se conserva en el campo oculto. Verificar persistencia en el legajo cuando exista envío autorizado.

**TC-AGT-043: máximo 3 razas** (boundary · High · automatable)
- Elegir Hereford; `+ Agregar otra raza`; Braford; `+ Agregar otra raza`; Charolais; cuarto clic.
- Esperado: 3 selects visibles (`ng_raza`, `ng_raza2`, `ng_raza3`) antes y después del cuarto clic; el botón sigue visible.

**TC-AGT-044: agregar raza sin raza previa** (dependency · blocked_by_open_question OQ-083)
- Como Representante agrega filas (1 → 2 → 3) sin raza elegida; el Cliente no lo hacía el 2026-11-17.

**TC-AGT-045: sólo la primera raza cuenta** (validation · Medium · automatable)
- `+ Agregar otra raza`, elegir sólo `ng_raza2` = Braford y enviar.
- Esperado: aparece `Raza`.

**TC-AGT-046: raza duplicada** (negative · blocked_by_open_question OQ-083)
- Hereford en `ng_raza` y en `ng_raza2` sin mensaje.

**TC-AGT-047: categorías sin campos dinámicos** (dependency · Medium · automatable)
- Recorrer las 29 categorías comparando los controles visibles con el estado inicial.
- Esperado: conjunto idéntico en todas.

**TC-AGT-048: radios sin campos dinámicos y etiquetas** (dependency · Medium · automatable)
- Hacer clic en cada radio de jaula, destino, apto China, pesada y flete.
- Esperado: los controles visibles no cambian. Etiquetas: Simple, Doble, A campo, Racionado, Feedlot, Consumo, Exportación Hilton, Exportación UE, Cuota 481, Si, No, Con encierre, Sin encierre, A retirar, Puesto en planta.

**TC-AGT-049: catálogos iguales al Cliente** (data-integrity · Medium · automatable)
- Esperado: las opciones de `ng_categoria` (sin `Seleccionar`) son `FAENA_CATEGORIES` (29) y las de `ng_raza` son `FAENA_BREEDS` (24), en el mismo orden.

### AGT-03 — Creación/envío como Representante

**TC-AGT-050: envío completo crea la tropa** (positive, data-integrity · Critical · missing_authorized_data)
- Precondición: un cliente del Representante cuya sociedad cargue en el formulario con ≥1 establecimiento real. Al 2026-11-27 no existe (TST-AGT-004), y además hace falta aprobación humana para crear una tropa de prueba.
- Pasos previstos:
  1. Recorrer clientes y sociedades hasta encontrar un establecimiento real; si no hay, skip.
  2. Elegirlo y verificar Provincia/Partido.
  3. Completar el perfil base.
  4. Registrar el intercept pasivo `crearLote` y hacer clic en `Ofrecer tropa`.
- Esperado (procedencia: flujo **Cliente** del mismo formulario, TC-FAE-006/019, 2026-09-03 y 2026-11-17; no observado como Representante): respuesta 200 con el número de lote en texto y `Su tropa ha sido creada correctamente` visible.
- Sin `@smoke`.

**TC-AGT-051: tropa del Representante en Pendientes y legajo Admin** (data-integrity · High · missing_authorized_data + blocked_by_open_question OQ-084)
- Con el lote de TC-AGT-050 en memoria, verificar dónde la ve el Representante (OQ-084).
- En Admin: `?ofrecimientos=&secc=f&tit=0&busqueda=<lote>` → `#fila_<lote>` → `Ver Legajo` (`span.s-turque`) → panel `#agregardirecto` con Sociedad, Representante, categoría, peso y establecimiento enviados.
- Procedencia de los selectores Admin: exploración Cliente/Admin del 2026-11-17.

## 8. Coverage ledger

| Item del contrato | Casos | Estado |
|---|---|---|
| AGT-02 obligatorios y mensajes | TC-AGT-029, 030, 031, 032, 045 | automatable |
| AGT-02 límites | TC-AGT-033, 036, 038, 043 | automatable |
| AGT-02 formatos no validados | TC-AGT-034, 035, 037 | blocked_by_open_question (OQ-079/080/081) |
| AGT-02 limpieza de mensajes | TC-AGT-039 | blocked_by_open_question (OQ-049) |
| AGT-02 terminación → días | TC-AGT-040, 041 | automatable |
| AGT-02 días ocultos conservados | TC-AGT-042 | blocked_by_open_question (OQ-082) |
| AGT-02 razas sin previa / duplicadas | TC-AGT-044, 046 | blocked_by_open_question (OQ-083) |
| AGT-02 categoría, jaula, destino, flete, condiciones | TC-AGT-047, 048, 049 | automatable |
| AGT-03 envío completo | TC-AGT-050 | missing_authorized_data |
| AGT-03 trazabilidad Pendientes/Admin | TC-AGT-051 | missing_authorized_data + OQ-084 |
| Planilla y video como Representante | — | out_of_scope (persisten en servidor; cubiertos para Cliente en TC-FAE-021/022) |
| Altas `+ Nuevo cliente`, `+ Nueva Sociedad`, `+ Nuevo establecimiento` | — | out_of_scope |
| Cliente obligatorio | — | blocked_by_open_question (OQ-075, TC-AGT-018) |
| Cascada y navegación | TC-AGT-001..028 | out_of_scope (iteración 1) |

## 9. Evidence index

Carpeta `artifacts/exploration/ofrecimientos-faena-representante/` (no versionar; 02 y 03 muestran nombres reales seleccionados):
- `ofrecimientos-faena-representante-01-empty-submit.png`: envío vacío, 9 mensajes.
- `ofrecimientos-faena-representante-02-only-establishment-missing.png`: sólo falta Establecimiento.
- `ofrecimientos-faena-representante-03-format-boundary.png`: valores de formato/límite.
- `ofrecimientos-faena-representante-04-dependencies.png`: terminación, razas, categorías y radios.
- `ofrecimientos-faena-representante-05-add-breed-without-breed.png`: 3 razas sin raza elegida.
- Snapshots/consola MCP: `.playwright-mcp/page-2026-11-27T13-47-*.yml`, `.playwright-mcp/console-2026-11-27T13-47-43-808Z.log` (pueden contener tokens: no copiar).

## 10. Riesgos

- Si aparecen establecimientos reales, un spec de validación mal diseñado podría crear tropas. Siempre omitir un obligatorio además de Establecimiento y afirmar 0 POST `crearLote`.
- Dependencia de un único cliente con sociedades (OQ-073): los casos de runtime pueden quedar en skip.
- La carga de sociedades para clientes sin sociedades tarda hasta el límite de 10 s por cliente; usar la espera por condición existente (`findClientWithSocieties`).
- La limpieza inconsistente de mensajes (OQ-049) obliga a recargar el formulario entre variantes del mismo caso.
- El tipeo de fechas puede comportarse distinto entre Playwright y Cypress: usar el datepicker salvo en TC-AGT-036.

## 11. Hallazgos y preguntas abiertas

| # | Hallazgo | Clasificación | Referencia |
|---|---|---|---|
| B1 | Peso acepta texto, negativo y coma; `0` y espacios cuentan como vacío | needs_investigation | OQ-079 |
| B2 | Opcionales sin validación de formato o rango | observation / needs_investigation | OQ-080 |
| B3 | Fecha pasada tipeada aceptada; separadores conservados (difiere del registro Cliente) | needs_investigation | OQ-081 |
| B4 | Días de encierre conserva el valor oculto | needs_investigation | OQ-082 |
| B5 | `+ Agregar otra raza` sin raza previa agrega filas (difiere del Cliente); duplicadas permitidas | potential_defect / needs_investigation | OQ-083 |
| B6 | Mensajes de validación se limpian de forma inconsistente | needs_investigation | OQ-049 |
| B7 | Sigue sin existir un cliente con sociedad y establecimiento en el formulario | observation (datos) | OQ-073, TST-AGT-004 |
| B8 | Las filas de Clientes con establecimientos sólo tienen sociedades sin nombre | needs_investigation | OQ-073/076 |
| B9 | Sin cambio: `#estab` sigue visible tras cambiar a un cliente sin sociedades | potential_defect | OQ-074 |
| B10 | Destino de la tropa creada por el Representante | needs_investigation | OQ-084 |

## Automation Handoff

**Target specs** (functional area `ofrecimientos-representante`; folder `cypress/e2e/ofrecimientos-faena-representante/`; tags `@representante @agent @faena @regression`):
- `representante-faena-validaciones.cy.js`: TC-AGT-029, 030, 031, 032, 033, 036, 038, 045.
- `representante-faena-dependencias.cy.js`: TC-AGT-040, 041, 043, 047, 048, 049.
- **Do not create `representante-faena-envio.cy.js` in this iteration.** TC-AGT-050 and TC-AGT-051 stay documented in this plan only as `missing_authorized_data` (051 also `blocked_by_open_question` OQ-084): no spec file, no `it.skip`, no placeholder test. When authorized data and human approval exist, a later iteration will add the submit spec (tag `@submit`, **never `@smoke`**).
- Not automated: TC-AGT-034, 035, 037, 039, 042, 044, 046 (blocked_by_open_question), 050, 051 (missing_authorized_data; no spec generated).

**Observed selectors (2026-11-27, Representante) and POM ownership.** All of these already exist in `FaenaOfferPage`; reuse them, don't duplicate:
- `clientSelect()` / `chooseClient()`: `#send-pasos #idClienteRepresentante`, with select2, so select with `force`.
- `societySelect()`: `#sociedad_select`.
- `establishmentMenu()`: `#estab`; `establishmentSelect()`: `select[name='ng_establecimiento']`.
- `radioLabel(id)` / `chooseRadio(id)` for ids `simple`, `doble`, `a_campo`, `racionado`, `feedlot`, `consumo`, `hilton`, `UE`, `cuota`, `apto_china_si`, `apto_china_no`, `con_encierre`, `sin_encierre`, `a_retirar`, `puesto_planta`.
- `categorySelect()`, `breedSelect()`, `breedSelectAt(i)` (`ng_raza`, `ng_raza2`, `ng_raza3`), `visibleBreedSelects()`, `addBreedButton()` (`.agr_raza`, text `+ Agregar otra raza`).
- `confinementDaysField()` (`input[name='ng_dias_encierre']`), `assertNoConfinementDays()`.
- `minWeightField()`, `maxWeightField()`, `averageWeightField()`, `loadDateField()` (`#fecha_I`).
- Datepicker: `datepickerTitle()`, `datepickerNext()` (`.ui-datepicker-next`), `datepickerDay()` (`.ui-datepicker-calendar td[data-handler="selectDay"] a`), `pickLoadDate(days)`.
- `commentsField()`, `salePeriodField()`, `shrinkageField()`, `submitButton()` / `submitOffer()` (`div._boot.btn_agregar_listado.env` containing `Ofrecer tropa`).
- `requiredMessages()` (`.alert_input_faltante`), `assertRequiredMessage()`, `assertNoRequiredMessage()`, `assertOnlyRequiredMessages()`, `assertVisibleRequiredMessageCount()`, `assertOfferFormStillShown()`, `visibleControlNames()`, `breedOptionNames()`, `confirmationMessage()`.
- `societyRequiredMessage()` / `establishmentRequiredMessage()`.
- Other observed message classes: `.required-ng_tipo_jaula`, `.required-ng_categoria`, `.required-ng_terminacion`, `.required-ng_destino`, `.required-ng_raza`, `.required-ng_peso`, `.required-ng_disp_carga`. Hidden ones, not to assert: `.required-cl_nombre`, `.required-cl_apellido`, `.required-cl_provincia`, `.required-cl_partido`.

**New POM methods needed (FaenaOfferPage):**
- `requiredMessageFor(fieldName)`: `.alert_input_faltante.required-${fieldName}`. Optional; the existing text-based asserts are enough.
- `typeLoadDate(text)`: `#fecha_I` `.clear().type(text).type('{esc}')`, used only by TC-AGT-036.
- `categoryOptionNames()`: mirror of `breedOptionNames()` on `select[name='ng_categoria']`, used by TC-AGT-049.
- `assertBreedSelectCount(n)`, or reuse `visibleBreedSelects().should('have.length', n)`.
- Note: `selectFirstAvailableEstablishment()` fails with 0 real establecimientos. For the Representante, call `fillOffer(offer, { omit: ['establishment', ...] })`; `fillOffer` already skips the establishment when `establishment` is omitted.

**Helpers**
- Reuse: `agentCredentials()`, `visitAgentOfferForm('faena', credentials)`, `findClientWithSocieties('faena', this)`, `selectSociety('faena', society)`, `assertEstablishmentSelectorShown('faena')` (representante_helper); `observeFaenaLotRequest()`, `captureFaenaLot()`, `validateCreatedLotInAdmin()`, `FAENA_OFFER_PATH` (faena_offer_helper); `skipWhenCredentialsAreMissing` (login_helper).
- Add to `representante_helper.js`:
  - **Discover once, reload per variant.** In `representante-faena-validaciones.cy.js`, resolve the client with sociedades and its first sociedad **a single time per spec run** (e.g. in a `before` hook, or lazily on first use cached in a module-level variable), calling `findClientWithSocieties('faena')` once and storing only the option `value`s of the client and the sociedad in memory (no names or IDs written to files, fixtures or logs). If none is found, the cases that need it skip with reason `missing_authorized_data` (TC-AGT-030 skips as a whole; TC-AGT-029 and TC-AGT-038 don't need it).
  - `prepareAgentFaenaForm(target)`: `visitAgentOfferForm('faena')` (fresh form load, required by OQ-049 between variants), then `chooseClient(target.clientValue)`, then wait by condition for the sociedad options and `selectSociety('faena', target.societyValue)`, then `FaenaOfferPage.establishmentMenu().should('be.visible')`. It must **not** call `findClientWithSocieties` again.
  - Use it in TC-AGT-030 (all 8 data-driven variants), TC-AGT-031, 032, 033, 036 and 045: each variant reloads the form and reselects the cached values; client discovery happens once.
  - Note: Cypress resets the page between `it` blocks but not module/closure variables, so the cached values survive across the 8 iterations; aliases (`this.*`) do not survive `before` → `it` across tests and must not be used for this cache.
- Add to `faena_offer_helper.js`: `observeNoLotRequest()`, a passive `cy.intercept('POST', '**/MODULOS/directo/modulo_crearLote/index.php*', spy)` with a counter, plus `assertNoLotRequest()` that expects 0 calls. Never stub; never read the body except via the existing `captureFaenaLot()` in the submit spec.

**Data**
- Env: `USER_AGENT` / `PASSWORD` (`TEST_AGENT_*` fallbacks); `TEST_ADMIN_*` only for TC-AGT-051.
- Reuse `BASE_OFFER`, `REQUIRED_FIELDS`, `FAENA_CATEGORIES`, `FAENA_BREEDS`, `MESSAGES` from `faena_offer_data.js`.
- Add Representante-only labels to `representante_data.js`:
  - `RADIO_LABELS` (the 15 observed texts);
  - `CONFINEMENT_DAYS_LABEL = 'Días de Encierre (aprox)'`;
  - `ADD_BREED_TEXT = '+ Agregar otra raza'`;
  - `ZERO_WEIGHT = '0'`;
  - `INVALID_DATE_TEXT = 'abc'`;
  - `LONG_COMMENT_LENGTH = 5000`.
- Clients, sociedades and establecimientos are discovered at runtime; no names or IDs in specs or fixtures. Load date is picked at runtime (+10 days in the datepicker).
- TC-AGT-030 never chooses an establecimiento, even when the sociedad has a real one: expected messages are always `[label, 'Establecimiento']`. Submit through `submitAgentFaenaWithoutEstablishment()` (`representante_helper.js`), which first asserts that no real option of `#estab` is selected (same safety net as Invernada and React).
- Black box only: no `cy.request`; `cy.intercept` passive only.
- No video or planilla uploads; never click `.agr_cliente`, `+ Nueva Sociedad` or `+ Nuevo establecimiento`.
- Validation specs must always leave at least one required field other than Establecimiento empty, or assert `assertNoLotRequest()`.

**Provenance of the AGT-03 oracle:** `Su tropa ha sido creada correctamente`, the POST `**/MODULOS/directo/modulo_crearLote/index.php` returning the plain lot number, the `operaciones` link, `/operacion/faena/venta/pendiente-publicacion` and the Admin legajo selectors (`#fila_<lote>`, `span.s-turque` `Ver Legajo`, `#agregardirecto`) were observed in the **Cliente** flow of the same form (2026-09-03, 2026-11-17). None of them were observed as Representante. Where the Representante lands after confirmation is open (OQ-084).

**Related specs:** `cypress/e2e/ofrecimientos-representante/representante-cascada-faena.cy.js` (TC-AGT-011..018), `cypress/e2e/ofrecimientos-faena/ofrecimientos-faena-campos.cy.js` (TC-FAE-014..018), `ofrecimientos-faena-categorias.cy.js` (TC-FAE-012/013), `ofrecimientos-faena-envio.cy.js` (TC-FAE-019/020), `cypress/e2e/login/login-dcac.cy.js`.
