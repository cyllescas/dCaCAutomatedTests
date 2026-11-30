# Plan de pruebas — Representante: formulario de Invernada legacy, validaciones, dependencias y envío (ofrecimientos-invernada-representante)

- Ambiente: https://stage.dcac.ar/ · Rol: Representante (USER_AGENT, auto-login MCP `agent`) · Fecha de exploración: 2026-11-30
- Contrato: `config/ofrecimientos-invernada-representante.yaml` · Estado: **aprobado por revisión humana (2026-11-30)**
- Fuentes: exploración black-box con Playwright MCP; `knowledge/ofrecimientos-invernada-exploration.md` (Cliente, 2026-10), `knowledge/representante-exploration.md` (FL-AGT-002, VAL-AGT-002, TST-AGT-004/005), `knowledge/open-questions.md`; planes previos `specs/ofrecimientos-invernada.md` (TC-INV-*), `specs/ofrecimientos-representante-core.md` (TC-AGT-020..028) y `specs/ofrecimientos-faena-representante.md` (TC-AGT-029..051).
- No se registran nombres reales, IDs, credenciales ni URLs con tokens. No se creó ninguna tropa, sociedad, establecimiento ni cliente, no se subieron archivos, y toda petición `crearLote` quedó bloqueada durante la exploración (0 intentos).

## 1. Charter

**Misión:** validar, como Representante, los campos obligatorios, los formatos, los mensajes y las reglas condicionales del formulario de Invernada legacy (`/__dcac/venderHacienda?solicitud_invernada&rapido`). Compararlos con lo observado para el Cliente y preparar el flujo completo de envío (AGT-06) según los datos de stage.

**Riesgos:** creación accidental de tropas reales (Critical); aceptación de datos inválidos (High); diferencias de catálogo o de reglas entre roles (High); falta de establecimientos que bloquea AGT-06 (High); mensajes de validación que no se limpian (Medium).

**Fuera de alcance:** navegación base y cascada aislada Cliente → Sociedad → Establecimiento (TC-AGT-001..028), Faena legacy (TC-AGT-029..051), Faena React, DCP, correos, Matomo, mobile, altas (`+ Nuevo Cliente`, `+ Nueva Sociedad`, `+ Nuevo Establecimiento`) y carga de video.

## 2. Supuestos y estado inicial

- Cada caso parte de una sesión nueva del Representante y de una carga nueva del formulario. La recarga es obligatoria entre variantes porque los mensajes no se limpian (OQ-049).
- Clientes y sociedades se descubren en runtime: "el primer cliente que carga sociedades" y "su primera sociedad". Si ninguno carga, el caso queda en skip por datos (TST-AGT-001).
- Estado de datos al 2026-11-30: `#idClienteRepresentante` lista 6 clientes. Sólo 1 (el 3.º en orden) carga sociedades (2). Ninguna sociedad tiene establecimientos: `#estab_soc` sólo ofrece `Seleccionar un establecimiento` y `+ Nuevo Establecimiento`. Todo envío queda bloqueado por `Establecimiento`.
- Ningún caso automatizable hace clic en `Ofrecer Tropa` con el formulario válido. Los specs nunca eligen un establecimiento y verifican 0 POST `crearLote` con un intercept pasivo.

## 3. Field inventory

| Campo | Selector | Tipo | Obligatorio (observado) | Estado inicial / notas |
|---|---|---|---|---|
| Cliente | `#send-pasos-inv #idClienteRepresentante` (`re_usuario`) | select (select2) | sin mensaje (OQ-075) | `Seleccionar` (value "") + 6 |
| + Nuevo Cliente | `#send-pasos-inv .agr_cliente` | botón | — | no se usa |
| Sociedad | `#sociedad_select` (`re_sociedad_vendedora`) | select | sí | `Seleccionar una sociedad` ("") + `+ Nueva Sociedad` (`crear`) |
| Establecimiento | `#estab_soc` (`re_establecimiento`) | select | sí | oculto; visible tras elegir sociedad (<0,5 s) con `Seleccionar un establecimiento` ("") + `+ Nuevo Establecimiento` (`crear`); etiquetas `Provincia`/`Partido` con `#_provincia`/`#_partido` vacíos |
| Ocultos | `[name=re_representante]`, `[name=re_generado_por]`, `#perfil`, `#provincia_input`, `#partido_input` | hidden | — | los tres primeros vienen precargados (no registrar valores) |
| Cantidad | `input[name=re_cantidad]` | texto | sí | sin maxlength |
| Categoría | `#categoriasSelect` (`re_categoria`) | select | sí (mensaje "Categoria") | `Seleccionar` (0) + **16** |
| Peso promedio | `input[name=re_peso]` | texto | **no** (tiene clase `required-re_peso`, nunca visible) | — |
| Segmentación | `in_cabeza_peso`, `in_cabeza_cantidad`, `in_cuerpo_*`, `in_cola_*` | texto | no | — |
| Raza 1..3 | `select[name=re_raza]`, `re_raza2` (`#raza1`), `re_raza3` (`#raza2`) | select | sí (sólo `re_raza`) | `Seleccionar` (0) + 22; 2 y 3 ocultos |
| + Agregar otra raza | `.btn_agregar_listado.agr_raza` | botón | — | visible |
| Estado Corporal | `select[name=in_estado_corporal]` | select | no | 2..5 de a 0,5 (los value son ids) |
| Uniformidad | `label[for=parejo\|desparejo]` | radio | no | sin selección |
| Descarte | `#in_descarte` | texto | no | — |
| Aclaraciones | `textarea[name=re_aclaracion_cliente]` | textarea | no | sin maxlength |
| Plazo de venta | `#plazo_select` (`in_plazo_select`) | select | sí | `Seleccionar` + 7 |
| Plazo (texto) | `input[name=in_plazo]` (placeholder `Ingrese el plazo`) | texto | — | oculto, también con `Otro` (OQ-087) |
| Video | `input.btn_subir_video`, `#Filedata` | archivo | no | fuera de alcance |
| Por categoría | ver dependency matrix | — | no | — |
| Enviar | `div.btn_agregar_listado.btn_ofrecer.env`, texto `Ofrecer Tropa` | botón | — | — |
| Mensajes | `.alert_input_faltante.required-<name>`; texto oculto inicial `Te olvidaste de completar este dato`, visible `Debe completar el campo <Label>` | — | — | además hay ocultos `required-cl_nombre/apellido/provincia/partido` (modal de cliente) |

## 4. Validation matrix

| Entrada (con cliente y sociedad salvo indicación) | Mensajes visibles | POST | Caso |
|---|---|---|---|
| Todo vacío | Sociedad, Establecimiento, Cantidad, Categoria, Raza, Plazo de venta | 0 | TC-AGT-027 (previo, sin cambios) |
| Completo salvo Establecimiento | Establecimiento | 0 | TC-AGT-052 |
| Omitir Sociedad | Sociedad + Establecimiento | 0 | TC-AGT-053 |
| Omitir Cantidad / Categoría / Raza / Plazo | ese campo + Establecimiento | 0 | TC-AGT-053 |
| Sin Cliente, resto completo | Sociedad + Establecimiento (nada de Cliente) | 0 | TC-AGT-054 |
| Cantidad `0` / `   ` | Cantidad + Establecimiento | 0 | TC-AGT-055 |
| Cantidad `-5` / `abc` / `50,5` / `99999999999` | sólo Establecimiento | 0 | TC-AGT-056 (OQ-044/085) |
| Peso vacío | sólo Establecimiento | 0 | TC-AGT-057 |
| Peso `abc` / `-10` / `0`; Descarte `abc`; Cabeza peso `-1`; Cabeza cantidad `x` | ningún mensaje propio | 0 | TC-AGT-058 (OQ-086) |
| Plazo `Otro` sin detalle | sólo Establecimiento; `in_plazo` sigue oculto | 0 | TC-AGT-059 (OQ-087) |
| Aclaraciones de 5000 caracteres | se conservan 5000; ningún mensaje propio | 0 | TC-AGT-060 |
| Sólo `re_raza2` elegido | Raza (más los demás vacíos) | 0 | TC-AGT-070 |
| Corregir y reenviar | el mensaje corregido persiste (Raza y Cantidad, 2 de 2 corridas) | 0 | TC-AGT-061 (OQ-049) |

## 5. Dependency matrix

| Disparador | Efecto (Representante, 2026-11-30) | Cliente (baseline) | Caso |
|---|---|---|---|
| Categoría (16) | mismos `name`/radios que `CATEGORY_FIELD_CASES` para las 16 | igual (17 con MEJ) | TC-AGT-062 |
| Destetados SÍ / Capados SÍ (Terneros) | `in_fecha_destete` / `in_fecha_capado` | igual | TC-AGT-064 |
| Zona Lucha → Sucia → Limpia | agrega `si/no_garrapata`, `si/no_miomio`; Sucia los mantiene; Limpia los oculta | igual | TC-AGT-065 |
| Plan sanitario SÍ | sin cambios | igual (OQ-050) | TC-AGT-067 |
| Tipo de servicio (Vacas preñadas) | ninguno marcado al inicio. Inseminación: `in_fecha_servicio` + `fijo`/`deteccion`, con `A tiempo fijo` marcado. Natural: `in_fecha_servicio2`, oculta fijo/detección. +repaso: `in_inicio_repaso`, `in_fin_repaso`, `in_toro_raza_repaso`, `in_toro_origen_repaso` + fijo/detección | igual ("A tiempo fijo" marcado) | TC-AGT-066 |
| `+ Agregar otra raza` sin raza previa | 1 → 2 → 3 → 3; el botón sigue visible | baseline: 4.º clic no agrega | TC-AGT-068, 069 |
| Plazo `Otro` | no muestra `in_plazo` | no registrado | TC-AGT-059 |
| Elegir cliente | `re_usuario` toma valor; sociedades en ~0,5 s (sólo 1 de 6); las del cliente anterior quedan listadas <250 ms | n/a | cubierto en TC-AGT-022/025 |
| Elegir sociedad | `#estab_soc` visible en <0,5 s; 0 establecimientos | establecimientos reales | TC-AGT-073 |

## 6. Combination matrix

| Combinación | Cobertura | Estado |
|---|---|---|
| Representante × 5 obligatorios omitidos uno a uno | TC-AGT-053 | automatable |
| Cliente ausente × resto completo | TC-AGT-054 | automatable |
| Cantidad × {0, espacios, negativo, texto, coma, enorme} | TC-AGT-055, 056 | 055 automatable; 056 bloqueado |
| 16 categorías × controles visibles | TC-AGT-062 | automatable |
| Zona (3) × Garrapata/Mio-Mio | TC-AGT-065 | automatable |
| Servicio (3) × campos | TC-AGT-066 | automatable |
| Razas: clics 1..4 × raza previa sí/no | TC-AGT-068, 069 | 068 automatable |
| Envío válido: cliente × sociedad × establecimiento real × categoría | TC-AGT-073 | missing_authorized_data |
| 16 categorías × envío (reutilizar SUBMIT_PROFILES) | — | out_of_scope (cubierto para Cliente en TC-INV-032) |

## 7. Casos de prueba

### AGT-05 — Obligatorios, formatos y mensajes

**TC-AGT-052: completo salvo Establecimiento** (validation, negative · High · automatable)
1. Abrir el formulario como Representante.
2. Elegir el primer cliente que carga sociedades y su primera sociedad.
3. Esperar `#estab_soc` visible y no elegir establecimiento.
4. Completar Cantidad `50`, Categoría `Terneros`, Raza `Hereford` y Plazo `Contado`.
5. Registrar el intercept pasivo de `POST **/MODULOS/invernada/modulo_crearLote/index.php*` y hacer clic en `Ofrecer Tropa`.

Esperado: sólo `Debe completar el campo Establecimiento`; 0 POST; `#categoriasSelect` visible; `.titulo_tropa_cargada` no visible.

**TC-AGT-053: cada obligatorio por separado** (validation · High · automatable, data-driven)
- Como TC-AGT-052, omitiendo uno de: Sociedad (cliente elegido, sociedad no), Cantidad, Categoría, Raza o Plazo de venta. El formulario se recarga en cada variante.
- Esperado: el mensaje del omitido (`Sociedad`, `Cantidad`, `Categoria`, `Raza`, `Plazo de venta`) más `Establecimiento`. Si en el futuro existe un establecimiento real, igual no se elige, así que `Establecimiento` siempre aparece. 0 POST. Skip si ningún cliente carga sociedades.

**TC-AGT-054: sin Cliente con el resto completo** (validation, negative · Medium · automatable)
- No elegir Cliente; completar Cantidad, Categoría, Raza y Plazo; enviar.
- Esperado: Sociedad y Establecimiento visibles; Sociedad sólo con placeholder y `crear`; 0 POST. No se afirma nada sobre un mensaje de Cliente (OQ-075).

**TC-AGT-055: Cantidad 0 o sólo espacios** (boundary, validation · High · automatable)
- Como TC-AGT-052 con `re_cantidad` = `0`; en otra carga, tres espacios.
- Esperado: `Cantidad` + `Establecimiento`; 0 POST.
- Difiere del registro Cliente del 2026-10-09 (OQ-044: `0` creó tropa). Ver OQ-085; si el Cliente también rechaza `0`, actualizar OQ-044.

**TC-AGT-056: Cantidad negativa, texto, coma o enorme** (negative · blocked_by_open_question OQ-044/OQ-085)
- Hoy `-5`, `abc`, `50,5` y `99999999999` se conservan y no generan mensaje de Cantidad.

**TC-AGT-057: Peso promedio no es obligatorio** (validation · Medium · automatable)
- TC-AGT-052 sin `re_peso`.
- Esperado: sólo Establecimiento. `.required-re_peso` no visible.

**TC-AGT-058: opcionales sin validación de formato** (negative · blocked_by_open_question OQ-086)
- Hoy Peso `abc`/`-10`/`0`, Descarte `abc`, Cabeza peso `-1` y Cabeza cantidad `x` no generan mensaje.

**TC-AGT-059: Plazo `Otro` sin detalle** (dependency · blocked_by_open_question OQ-087)
- Al elegir `Otro`, `input[name=in_plazo]` sigue oculto y el envío no pide detalle.

**TC-AGT-060: Aclaraciones de 5000 caracteres** (boundary · Low · automatable)
- Escribir 5000 caracteres en `re_aclaracion_cliente` y enviar con el resto vacío.
- Esperado: el valor conserva 5000 caracteres, siguen exactamente los 6 mensajes del envío vacío y 0 POST.

**TC-AGT-061: limpieza de mensajes al corregir** (validation · blocked_by_open_question OQ-049)
- En Invernada como Representante, el mensaje del campo corregido (Raza, Cantidad) persiste sin reenviar y también después de reenviar (2 de 2 corridas). Manual hasta que se defina lo esperado.

### AGT-05 — Reglas condicionales y dependencias

**TC-AGT-062: campos por categoría** (dependency · High · automatable, data-driven)
- Recorrer las 16 categorías y comparar los `name` y los radios visibles con `CATEGORY_FIELD_CASES`, salvo MEJ (caso 46).
- Esperado: coinciden. Solo con Terneros y Terneros y Terneras aparecen `capados`/`no_capados`; Terneras no los muestra.

**TC-AGT-063: catálogo de categorías** (data-integrity · blocked_by_open_question OQ-088)
- Hoy hay 16 opciones reales, sin `MEJ`. El Cliente tenía 17 con MEJ.

**TC-AGT-064: Destetados y Capados** (dependency · Medium · automatable)
- Con Terneros, clic en `label[for=destetados]` muestra `in_fecha_destete`; clic en `label[for=capados]` muestra `in_fecha_capado`.

**TC-AGT-065: Zona** (dependency · Medium · automatable)
- Con Terneros: `lucha` muestra los radios `si_garrapata`, `no_garrapata`, `si_miomio`, `no_miomio`; `sucia` los mantiene; `limpia` los oculta.

**TC-AGT-066: Tipo de servicio** (dependency · Medium · automatable)
- Con Vacas preñadas no hay servicio marcado al inicio.
- `inseminacion` muestra `in_fecha_servicio` y `fijo`/`deteccion`, con `#fijo` marcado.
- `natural` muestra `in_fecha_servicio2` y oculta `fijo`/`deteccion`.
- `mas_repaso` muestra `in_inicio_repaso`, `in_fin_repaso`, `in_toro_raza_repaso`, `in_toro_origen_repaso` y `fijo`/`deteccion`, y oculta `in_fecha_servicio2`.
- Etiquetas: `Inseminación`, `Servicio Natural`, `Inseminación + repaso`, `A tiempo fijo`, `Con detección`.

**TC-AGT-067: Plan sanitario Sí** (dependency · blocked_by_open_question OQ-050)
- `si_plan` no agrega campos.

**TC-AGT-068: máximo 3 razas** (boundary · High · automatable)
- Elegir Hereford, `+ Agregar otra raza`, Braford, `+ Agregar otra raza`, Charolais, cuarto clic.
- Esperado: 3 selects visibles antes y después del cuarto clic; el botón sigue visible.

**TC-AGT-069: agregar raza sin raza previa y raza duplicada** (negative · blocked_by_open_question OQ-083)
- Sin raza elegida: 1 → 2 → 3. Se permite Hereford en `re_raza` y en `re_raza2` sin mensaje.

**TC-AGT-070: sólo la primera raza cuenta** (validation · Medium · automatable)
- `+ Agregar otra raza`, elegir sólo `re_raza2` = Hereford y enviar.
- Esperado: aparece `Raza`; 0 POST.

**TC-AGT-071: catálogos iguales al Cliente** (data-integrity · Medium · automatable)
- `#plazo_select`: Contado, 30 días, 30 y 60 días, 60 días, 30 / 60 y 90 días, 90 días, Otro.
- `in_estado_corporal` (por texto): 2, 2.5, 3, 3.5, 4, 4.5, 5.
- `in_calidad`, `in_tratamiento_nutricional`, `in_denticion`, `in_tipo_rodeo`: según `OPTION_CASES`.
- Radios `parejo`/`desparejo` con etiquetas Parejo/Desparejo.

**TC-AGT-072: catálogo de razas** (data-integrity · blocked_by_open_question OQ-089)
- Hoy hay 22 razas reales. `re_raza2`/`re_raza3` empiezan con `Seleccionar` (value 0), igual que `re_raza`.
- El registro Cliente dice 23 razas y la helper `assertSameBreedsAs` espera una primera opción vacía.

### AGT-06 — Creación/envío como Representante

**TC-AGT-073: envío completo crea la tropa** (positive, data-integrity · Critical · missing_authorized_data; requiere aprobación humana)
- Precondición: un cliente del Representante cuya sociedad cargue en el formulario con ≥1 establecimiento real. Al 2026-11-30 no existe (TST-AGT-006). Hace falta además aprobación humana para crear una tropa de prueba.
- Pasos previstos:
  1. Recorrer clientes y sociedades hasta un establecimiento real; si no hay, skip.
  2. Elegirlo y verificar `#_provincia`/`#_partido` no vacíos.
  3. Completar el perfil `CALVES_PROFILE`.
  4. Registrar el intercept pasivo `crearLote` y hacer clic en `Ofrecer Tropa`.
- Esperado (procedencia: flujo **Cliente**, TC-INV-010/033; no observado como Representante): el botón pasa a "Creando...", la respuesta 200 trae el id de lote en texto plano y aparece `.titulo_tropa_cargada` con "Su tropa ha sido creada correctamente.".
- Sin `@smoke`.

**TC-AGT-074: trazabilidad de la tropa del Representante** (data-integrity · High · missing_authorized_data + blocked_by_open_question OQ-084)
- Con el lote de TC-AGT-073: verificar dónde la ve el Representante (OQ-084) y el legajo Admin con Sociedad, Representante, categoría, cantidad y establecimiento.
- Selectores Admin observados en el flujo Cliente/Admin (2026-10-13): `#fila_<id>`, `Ver Legajo`, `#agregarinvernada`.

## 8. Coverage ledger

| Item del contrato | Casos | Estado |
|---|---|---|
| AGT-05 obligatorios y mensajes | 052, 053, 054, 057, 070 | automatable |
| AGT-05 límites | 055, 060, 068 | automatable |
| AGT-05 formatos no validados | 056, 058 | blocked_by_open_question (OQ-044/085, OQ-086) |
| AGT-05 limpieza de mensajes | 061 | blocked_by_open_question (OQ-049) |
| AGT-05 dependencias por categoría, destete/capado, zona y servicio | 062, 064, 065, 066 | automatable |
| AGT-05 plazo Otro, plan sanitario, razas sin previa | 059, 067, 069 | blocked_by_open_question (OQ-087, OQ-050, OQ-083) |
| AGT-05 catálogos | 071 automatable; 063, 072 | blocked_by_open_question (OQ-088, OQ-089) |
| AGT-06 envío completo | 073 | missing_authorized_data |
| AGT-06 trazabilidad | 074 | missing_authorized_data + OQ-084 |
| Video, altas, cascada aislada | — | out_of_scope |

## 9. Evidence index

Carpeta `artifacts/exploration/ofrecimientos-invernada-representante/`. No versionar: 02 y 05 muestran el cliente y la sociedad elegidos.
- `ofrecimientos-invernada-representante-01-empty-submit.png`: envío vacío, 6 mensajes.
- `ofrecimientos-invernada-representante-02-only-establishment-missing.png`: Cantidad corregida a 50 y reenviada. Siguen Establecimiento y el mensaje viejo de Cantidad.
- `ofrecimientos-invernada-representante-03-dependencies.png`: Vacas preñadas con Inseminación + repaso.
- `ofrecimientos-invernada-representante-04-breeds-and-stale-messages.png`: 3 razas sin raza previa y mensajes que persisten.
- `ofrecimientos-invernada-representante-05-quantity-zero.png`: Cantidad `0` informada.
- Snapshots y consola MCP: `.playwright-mcp/page-2026-11-30T12-19-*.yml` y `.playwright-mcp/console-2026-11-30T12-19-32-259Z.log`. Pueden contener tokens: no copiar.

## 10. Riesgos

- Si aparecen establecimientos reales, un spec mal diseñado podría crear tropas. Nunca elegir establecimiento en los specs de validación y afirmar 0 POST `crearLote`.
- Dependencia de un único cliente con sociedades (OQ-073).
- Al cambiar de cliente, las sociedades del cliente anterior siguen listadas durante <250 ms. Hay que esperar por condición a que se recarguen (no aceptar la primera lectura) para no tomar una sociedad vieja.
- Los mensajes persisten (OQ-049): recargar el formulario entre variantes.

## 11. Hallazgos y preguntas abiertas

| # | Hallazgo | Clasificación | Referencia |
|---|---|---|---|
| B1 | Cantidad `0`/espacios se informa; `-5`, `abc`, `50,5` y `99999999999` no | needs_investigation | OQ-044, OQ-085 |
| B2 | Peso y opcionales sin validación de formato | observation | OQ-086 |
| B3 | Plazo `Otro` no muestra `in_plazo` | potential_defect / needs_investigation | OQ-087 |
| B4 | Categoría sin MEJ (16 vs 17) | needs_investigation | OQ-088, OQ-043 |
| B5 | 22 razas vs 23; los placeholders de raza 2/3 no son vacíos | needs_investigation | OQ-089 |
| B6 | Mensajes que persisten tras corregir y reenviar | needs_investigation | OQ-049 |
| B7 | Raza sin previa / duplicada | needs_investigation | OQ-083 |
| B8 | Sigue sin haber un cliente con sociedad y establecimiento | observation (datos) | OQ-073, TST-AGT-006 |

## Automation Handoff

**Target specs** (functional area `ofrecimientos-representante`; folder `cypress/e2e/ofrecimientos-invernada-representante/`; tags `@representante @agent @invernada @regression`):
- `representante-invernada-validaciones.cy.js`: TC-AGT-052, 053, 054, 055, 057, 060, 070.
- `representante-invernada-dependencias.cy.js`: TC-AGT-062, 064, 065, 066, 068, 071.
- **Do not create a submit spec.** TC-AGT-073/074 stay plan-only (`missing_authorized_data`; 074 also OQ-084): no spec file, no `it.skip`. A later approved iteration may add one tagged `@submit`, **never `@smoke`**.
- Not automated: 056, 058, 059, 061, 063, 067, 069, 072 (blocked_by_open_question); 073, 074 (missing_authorized_data).

**Observed selectors (2026-11-30, Representante); POM owner `cypress/pages/InvernadaOfferPage.js`**

Already in the POM (reuse):
- `clientSelect()` / `chooseClient()`: `#send-pasos-inv #idClienteRepresentante`, select2, force.
- `societySelect()`: `#sociedad_select`; `establishmentSelect()`: `#estab_soc`; `categorySelect()`: `#categoriasSelect`.
- Required messages: `societyRequiredMessage()` (`.required-re_sociedad_vendedora`), `establishmentRequiredMessage()` (`.required-re_establecimiento`), `categoryRequiredMessage()` (`.required-re_categoria`), `saleTermRequiredMessage()` (`.required-in_plazo_select`), `assertQuantityRequired()` (`.required-re_cantidad`), `assertVisibleRequiredMessage(label)`.
- `field(name)`, `visibleField(name)`, `radioLabel(id)`, `radioInput(id)`, `clickRadio(id)`.
- `breedButton()` / `clickAddBreed()` (`.btn_agregar_listado.agr_raza`).
- `assertFieldsVisible/Hidden`, `assertRadiosVisible/Hidden`, `assertRadioChecked`, `assertRadioTexts`, `assertSelectOptions`.
- `typeQuantity`, `typeAverageWeight`, `selectCategory`, `selectNthOption`, `submitOffer()` (`.btn_ofrecer.env`), `assertOfferFormStillShown()`.
- Other observed selectors: `.alert_input_faltante.required-re_raza`, `.required-re_peso` (never visible), `#_provincia`, `#_partido`, `#plazo_select`, `input[name=in_plazo]`, `textarea[name=re_aclaracion_cliente]`, `.titulo_tropa_cargada`, `[name=re_representante]`, `[name=re_generado_por]`. Ignore the hidden ones: `.required-cl_nombre|cl_apellido|cl_provincia|cl_partido`.
- Radio ids: `destetados`, `no_destetados`, `capados`, `no_capados`, `limpia`, `lucha`, `sucia`, `si_garrapata`, `no_garrapata`, `si_miomio`, `no_miomio`, `si_plan`, `no_plan`, `inseminacion`, `natural`, `mas_repaso`, `fijo`, `deteccion`, `parejo`, `desparejo`.
- Field names: `in_fecha_destete`, `in_fecha_capado`, `in_fecha_servicio`, `in_fecha_servicio2`, `in_inicio_repaso`, `in_fin_repaso`, `in_toro_raza_repaso`, `in_toro_origen_repaso`, `re_raza2`, `re_raza3`.

New POM methods (InvernadaOfferPage):
- `requiredMessageFor(name)`: `.alert_input_faltante.required-${name}`.
- `visibleRequiredLabels()`: texts of `.alert_input_faltante:visible` with `Debe completar el campo ` stripped.
- `assertOnlyRequiredLabels(labels)`.
- `visibleBreedSelects()`: `select[name=re_raza], select[name=re_raza2], select[name=re_raza3]` filtered `:visible`.
- `commentsField()`: `textarea[name=re_aclaracion_cliente]`.
- `saleTermSelect()`: `#plazo_select`.

**Helpers**
- Reuse: `agentCredentials()`, `visitAgentOfferForm('invernada', c)`, `findClientWithSocieties('invernada', ctx)`, `selectSociety('invernada', s)`, `assertEstablishmentSelectorShown('invernada')`, `realOptions` (`representante_helper.js`); `INVERNADA_OFFER_PATH` (`invernada_offer_helper.js`); `skipWhenCredentialsAreMissing` (`login_helper`).
- Add to `representante_helper.js`, mirroring the Faena versions:
  - `agentInvernadaTargetCache(credentials)`: discover once, cache only option values in module scope, skip `missing_authorized_data`.
  - `prepareAgentInvernadaForm(target, { credentials, society })`: fresh load, `chooseClient`, wait by condition until the cached society is listed (guards the <250 ms stale-list window), select it, `#estab_soc` visible, yield `assertEstablishmentSelectorShown('invernada')`.
  - `fillAgentInvernadaRequired({ omit })`: Cantidad `50`, Terneros, Hereford, Contado; never touches the establishment.
- Generalising `agentFaenaTargetCache` / `prepareAgentFaenaForm` to take `form` is acceptable if the Faena specs keep passing.
- Add to `invernada_offer_helper.js`: `observeNoInvernadaLotRequest()`, a passive `cy.intercept('POST', '**/MODULOS/invernada/modulo_crearLote/index.php*', spy)` with a counter, and `assertNoInvernadaLotRequest()`. Never stub, never read the body.

**Data**
- Env: `USER_AGENT` / `PASSWORD` (`TEST_AGENT_*` fallbacks); `TEST_ADMIN_*` only for 074.
- Reuse `CATEGORIES` (except MEJ for 062), `CATEGORY_FIELD_CASES`, `OPTION_CASES`, `SERVICE_TYPES`, `ZONES`, `CALVES_PROFILE` from `invernada_offer_data.js`, and `INVERNADA_REQUIRED_LABELS` from `representante_data.js`.
- Add to `representante_data.js`:
  - `INVERNADA_REQUIRED_LABELS.QUANTITY = 'Cantidad'`
  - `AGENT_INVERNADA_BASE = { quantity: '50', category: 'Terneros', breed: 'Hereford', saleTerm: 'Contado' }`
  - `INVERNADA_EMPTY_QUANTITIES = ['0', '   ']`
  - `INVERNADA_SALE_TERMS` (7 texts)
  - `INVERNADA_BODY_CONDITIONS` (7 texts)
  - `SUBMIT_TEXT = 'Ofrecer Tropa'`
  - reuse `LONG_COMMENT_LENGTH`
- No names or IDs; clients and societies discovered at runtime. No `cy.request`; intercept passive only; no uploads; never click `.agr_cliente`, `crear` options or choose an establishment in validation specs.

**Provenance of the AGT-06 oracle:** "Creando...", the plain-id `crearLote` response, `.titulo_tropa_cargada`, the `operaciones` link and the Admin legajo were observed only in the **Cliente** flow (2026-10). Not observed as Representante.

**Related specs:** `cypress/e2e/ofrecimientos-representante/representante-cascada-invernada.cy.js` (TC-AGT-020..027), `cypress/e2e/ofrecimientos-invernada/ofrecimientos-invernada-campos-categoria.cy.js`, `ofrecimientos-invernada-opciones.cy.js`, `ofrecimientos-invernada-datos-generales.cy.js`, `ofrecimientos-invernada-envio.cy.js`, `cypress/e2e/ofrecimientos-faena-representante/*` (pattern), `cypress/e2e/login/login-dcac.cy.js`.
