# Hallazgos de exploración — Digitalización de venta de faena (DVEF)

Exploración del 2026-11-24 en stage (`https://stage.dcac.ar/` → `https://react-stage.dcac.ar/`), rol
client (USER_CLIENT), UI black-box con Playwright MCP, para `config/digitalizacion-faena.yaml`.
Son **observaciones provisionales**, no reglas de negocio: se usan como expectativa automatizada
sólo tras revisión humana (`knowledge/knowledge-capture.md`). Las preguntas abiertas de este
feature se registran al final de este archivo (`OQ-DVEF-*`), no en `open-questions.md`.

Datos creados en stage durante la exploración (autorizado): 2 ventas digitalizadas con una sociedad
QA — una con flete dCaC (quedó en Vendidas) y otra con flete propio (quedó en A cargar). No se
canceló ninguna. Los identificadores no se registran aquí.

## Flujos

- `FL-DVEF-001` — Ingreso.
  1. Legacy: `Operaciones` (`a.operaciones_menu`) > "Digitalizar Venta" (`#digitalizacion_faena_menu`) >
     "Faena" (`#submenu_digitalizacion_faena a`) → `react-stage.dcac.ar/digitalizar/faena?token=…`
     (la sesión se transfiere por token).
  2. React: el header (`#menu`) lleva al mismo destino por Operaciones > Digitalizar Venta > Faena,
     Operaciones > MAG > "Nueva Operación" y el título de grupo "Faena".
  3. Pantalla de beneficios (no es modal, sin `role=dialog`): "Ya tenés las condiciones de tu venta
     acordada con el comprador" / "Vas a digitalizarla para que la liquide deCampoaCampo y acceder al
     servicio de post-venta"; bloques deCampoLogística, deCampoPagos y deCampoDigital; texto de
     condiciones con 1.00 %. Reaparece en cada ingreso o recarga.
  4. "Continuar" → Paso 1.
  - Evidencia: `artifacts/dvef-01-beneficios.png`.
- `FL-DVEF-002` — Alta en 2 pasos.
  1. Paso 1 "Digitalización de Venta" (Sociedad vendedora + Datos de la tropa) → "Siguiente".
  2. Paso 2 con resumen de la tropa (Datos del comprador, Condiciones pactadas, Datos de logística,
     Aclaraciones) → "Finalizar".
  3. Éxito: "Datos guardados correctamente" / "En instantes nos comunicaremos con vos para seguir con
     la venta. Mientras tanto, ya podés ver la tropa en Mis Operaciones".
  4. "Finalizar" → Mis Operaciones > Venta para faena. La URL queda en `/digitalizar/faena` durante
     todo el formulario.
  - Evidencia: `artifacts/dvef-05-exito-flete-dcac.png`.
- `FL-DVEF-003` — Destino según flete.
  - Puesto en planta + coordine = Sí → `/operacion/faena/venta/vendido` (Vendidas).
  - Puesto en planta + coordine = No → `/operacion/faena/venta/a-cargar` (A cargar).
  - Evidencia: `artifacts/dvef-06-vendidas-card.png`, `artifacts/dvef-06-a-cargar-card.png`.

## Validaciones

- `VAL-DVEF-001` — Paso 1 vacío: "Este campo es obligatorio" en Razón Social, Cabezas, Categoría,
  Peso, Raza, Terminación, Destino y ¿Es apto China?. Establecimiento sin mensaje (deshabilitado hasta
  elegir sociedad); Días de encierre sin mensaje con terminación vacía.
- `VAL-DVEF-002` — Días de encierre: deshabilitado con "De Campo"; habilitado y obligatorio con
  "Racionada"/"Feedlot"; acepta 0; máximo 5 dígitos.
- `VAL-DVEF-003` — Cabezas (`#heads`) y Peso (`#weight`): sólo dígitos ("abc" → vacío, "-5" → "5");
  0 inicial → 1; máximo 4 dígitos con separador de miles ("9.999").
- `VAL-DVEF-004` — Paso 2 vacío: "Este campo es obligatorio" en Matrícula compradora, Plazo de Venta,
  "A partir de la fecha de" y "¿Querés que deCampoaCampo coordine el viaje?"; resúmenes "Fila 1: El
  precio es obligatorio, Seleccionar una categoría es obligatorio." y "Jaula 1: Seleccionar tipo de
  jaula, Elegir una fecha de carga, Elegir una fecha de faena." (también bajo cada celda).
  Evidencia: `artifacts/dvef-03-paso2-validaciones.png`.
- `VAL-DVEF-005` — Formatos del Paso 2: precio entero (coma/punto descartados: "1500,50" →
  "150.050"; 0 → 1); Desde/Hasta aceptan 0; Plazo de Venta (`#saleTerm`, `min=1 max=100`) máximo 2
  dígitos, 0 → 1; Aclaraciones tope 500 caracteres con contador "N/500".
- `VAL-DVEF-006` — Buscadores de matrícula y frigorífico: "Buscar" deshabilitado con menos de 3
  caracteres (recorta espacios); ayuda "Escribí al menos 3 caracteres para buscar."; sin coincidencias
  "Sin resultados.".
- `VAL-DVEF-007` — Datepicker de Fecha de faena: días anteriores a la Fecha de carga deshabilitados y
  "Confirmar" deshabilitado.

## Dependencias y vistas

- `MAP-DVEF-001` — Paso 1: Sociedad habilita Establecimiento; Establecimiento completa Provincia y
  Partido.
- `MAP-DVEF-002` — Paso 2: Matrícula habilita Establecimiento faenador; Tipificación habilita Grasa;
  "Otra Fecha" muestra `#anotherDate` (obligatorio); "Puesto en planta" muestra el costo estimado ("El
  costo aproximado de 1 jaula simple para los N km entre los establecimientos es de $ …") y la pregunta
  de coordinación; "A retirar" oculta ambos; el checkbox de fechas iguales copia las de la Jaula 1 y
  deshabilita las demás.
- `MAP-DVEF-003` — Preseleccionados en Paso 2: "+ IVA", "Kilo Carne", "Puesto en planta" (fondo
  `rgb(195, 222, 236)`).
- `MAP-DVEF-004` — Tarjeta en Mis Operaciones: "Canal Comercial: Digitalización de venta",
  "Consignataria operadora"; en Vendidas, "Coordinado por dCaC" con transporte asignado, Flete, Plazo y
  "Gastos Comerciales 1 %" (no visto en A cargar). Acciones: "Contactar Atención al Cliente",
  "Ver/Ocultar Informe Completo", "Ver Condiciones de Pesada"; no hay acción de cancelar.

## Ambiente y datos de prueba

- `TST-DVEF-001` — Varias sociedades de la cuenta client no tienen establecimientos (sólo "+ Agregar
  nuevo establecimiento", `.add`): elegir en runtime una sociedad con ≥1 establecimiento. El buscador de
  sociedad no ofrece "+ Agregar nueva sociedad".
- `TST-DVEF-002` — Operar en secuencia (dropdowns styled-components); opciones `[name="<id>"]`;
  datepicker como portal en `body > div` con "Cancelar"/"Confirmar".
- `TST-DVEF-003` — Cada alta persiste una venta real con flete coordinado y transporte asignado:
  acordar frecuencia y limpieza con el líder.
- Llamadas observadas (evidencia de UI, no contrato): `GET api.dcac.ar/v1/MisSociedades/sociedades/buscar`,
  `GET …/MisSociedades/frigorificos/buscar`, `POST /v1/faena/digitalizada/flete/costoEstimado`,
  `POST /v1/faena/digitalizada` → 200 con una entrada `jaula_N` por jaula ("Venta digitalizada creada").

## Preguntas abiertas (OQ-DVEF)

> Estado al 2026-12-07: las preguntas abiertas f, g, j, o, p, q y r quedan para verificar con producto
> (indicado por el usuario). Ninguna bloquea la suite actual.

- `OQ-DVEF-a` — **Respondida (2026-12-07).** El ticket menciona ingreso por "header" además de
  Operaciones; en legacy no hay botón independiente. Según el usuario no hay botón aparte y el único
  acceso es Operaciones > Digitalizar Venta > Faena. Observado el 2026-12-07 en el header React: sólo
  ese link apunta a `/digitalizar/faena`; MAG > "Nueva Operación" y el título "Faena" llevan a
  `/operacion/faena/venta/vendido` (el 2026-11-24 apuntaban a `/digitalizar/faena`).
- `OQ-DVEF-b` — **Respondida (2026-12-07).** El ticket habla de "modal" de beneficios; la UI es una
  pantalla en línea que reaparece en cada ingreso. Según el usuario, los beneficios son esa página, no un
  modal: es lo esperado.
- `OQ-DVEF-c` — Texto observado: "Digitalizar la operación tiene un costo total del 1.00% en todo
  concepto sobre el importe de venta." / "Los atrasos en el pago por parte del comprador generarán un
  ajuste comercial correspondiente." / "Al continuar, aceptás los términos y condiciones de este
  producto específico." ¿Cómo varía por sociedad? No verificable con una sola cuenta.
  (2026-12-07, indicado por el usuario) La comisión es fija por sociedad y se cambia **desde Admin**, no
  desde el formulario; el cartel de beneficios dice 1%. El usuario cambió una sociedad para que tenga 5%.
  Pendiente: crear digitalizaciones con distintas sociedades y ver dónde se refleja el valor (cartel,
  tarjeta "Gastos Comerciales", legajo "Comisión").
  Sociedad con 5% según el usuario: "Herzog, Dach and Prohaska". Observado el 2026-12-07 ~16:00 (cliente
  USER_CLIENT, después del cambio en Admin): el cartel de beneficios dice **"…un costo total del 0% en todo
  concepto…"** (a las ~14:00 decía 1.00%, `dvef-ingreso.cy.js` pasó). El cartel aparece antes de elegir
  sociedad. No se creó ninguna venta. Evidencia: `artifacts/dvef-11-beneficios-comision-cliente.png`.
  Mismo día, con otro usuario cliente indicado por el usuario (cuenta de prueba de mailnesia; no se guarda
  aquí): su menú legacy **no** tiene "Digitalizar Venta" (`#digitalizacion_faena_menu` ausente), pero entrando
  a React `/digitalizar/faena` (vía el link con token "DCP REACT") el cartel dice **"…un costo total del
  5.00%…"**, y su Razón Social incluye "Herzog, Dach and Prohaska" (10 sociedades). El cartel se muestra
  antes de elegir sociedad, así que el % depende de la cuenta, no de la sociedad elegida (a confirmar).
  Evidencia: `artifacts/dvef-11-beneficios-5-porciento.png`.
  **Corrección (2026-12-07 ~16:07):** el cartel arranca en "0%" y unos segundos después muestra el valor real
  (muestreo cada 1 s con USER_CLIENT: `- - - - - 0% 5.00% 5.00% …`). El "0%" anterior fue una lectura
  temprana. Hoy USER_CLIENT también ve **5.00%** (a las ~14:00 veía 1.00%): el cambio hecho en Admin afecta
  el cartel antes de elegir sociedad. Los tests que esperan 1.00% (DVEF-001-03) y "Comisión: 1" (DVEF-008-01)
  van a fallar mientras siga en 5%.
  Con la cuenta de mailnesia, "Finalizar" respondió **401 "No tiene permisos para acceder a esta ruta"**
  (`POST /v1/faena/digitalizada`): no se creó la venta. Su token es de otro perfil (sin `cliente_id`).
  **Venta #123259 (2026-12-07, USER_CLIENT, sociedad de `DVEF_SELLER_SOCIETY`, flete dCaC, autorizada):**
  cartel "5.00%" → tarjeta del cliente "Gastos Comerciales 5 %" → legajo Admin "Comisión: 5" (en la sección
  del vendedor; el legajo también muestra "Comisión: 0" en la del comprador). La comisión de la venta
  sigue a la configurada para la cuenta.
  (2026-12-07) El usuario decidió no seguir investigando si la comisión va por usuario o por sociedad ("lo
  dejemos así"). Queda abierto: por qué el cartel (previo a elegir sociedad) muestra el mismo % que se cobra.
- `OQ-DVEF-d` — **Respondida (2026-12-07, criterio del usuario).** Canal observado "Digitalización de
  venta", no "Directo / Consignataria / …" como dice el ticket. Según el usuario es correcto que el canal
  diga "Digitalización de venta"; "Consignataria operadora" es un dato aparte que indica quién interviene
  en la compra/venta y su nombre (bloque propio en la tarjeta, `artifacts/dvef-06-vendidas-card.png`).
- `OQ-DVEF-e` — **Respondida (2026-12-04 por observación; 2026-12-07 por el usuario).** ¿"Flete propio" =
  "Puesto en planta" + coordinar No? ¿A qué estado va "A retirar"? Según el usuario, el flete es por fuera:
  con coordinar = Sí lo organiza dCaC; con No, se hace cargo el vendedor. "A retirar" (#123055) quedó en
  A cargar del cliente y en Admin FAENA > Tropas a Cargar (ver DVEF-005-03 del plan).
- `OQ-DVEF-f` — ¿Dónde y quién cancela una venta digitalizada? No hay acción del lado cliente. (2026-12-07)
  El usuario la consultó y espera respuesta.
- `OQ-DVEF-g` — El ticket pide confirmación del comprador por admin, pero con flete dCaC la tropa pasó
  directo a Vendidas. ¿Cuándo ocurre la confirmación?
- `OQ-DVEF-h` — **Respondida (2026-12-04, confirmada 2026-12-07).** En el datepicker de Fecha de carga los
  días pasados se ven habilitados. Según el usuario, se permite una fecha de carga pasada.
- `OQ-DVEF-i` — **Resuelta (2026-12-07).** El 2026-12-07 la lista de Razón Social del cliente no tuvo
  "undefined" ni duplicados; el usuario lo da por solucionado (si reaparece, se reporta). Original: Razón Social incluye una opción con texto literal "undefined" y nombres duplicados.
  ¿Defecto de datos o de UI?
- `OQ-DVEF-j` — ¿Son esperados los topes de 4 dígitos en Cabezas y Peso, y de 2 en Plazo (con
  `max=100`)? ¿El precio debería aceptar decimales? (2026-12-07) El usuario cree que el precio, al ser
  por kilo, podría aceptar decimales, pero lo está consultando: sigue abierta y los límites se mantienen
  como caracterización.
- `OQ-DVEF-k` — "Este campo es obligatorio" en Razón Social persistió al elegir la sociedad la primera
  vez y se limpió al volver a elegirla. Relacionada con `OQ-049`. **Reproducido el 2026-12-07** (cliente,
  "Siguiente" con Paso 1 vacío → elegir "Cole, Zemlak and Adams": el aviso sigue; elegirla de nuevo: se
  va). Reportado por el usuario como defecto el 2026-12-07: ticket **T26123**. Evidencia:
  `artifacts/dvef-10-aviso-razon-social-persiste.png`.
- `OQ-DVEF-l` — **Respondida (2026-12-04).** No es defecto: el cliente ve en Mis Operaciones las tropas de la
  sociedad con la que opera (indicado por el usuario). Las ventas de prueba anteriores se hicieron con otra
  sociedad de la cuenta y por eso no aparecían. La #123037, hecha con otra sociedad, sí aparece en la pestaña
  "Vendidas" (que sólo se muestra cuando tiene tropas) con canal "Digitalización de venta", "Coordinado por
  dCaC", transporte, frigorífico, fechas, "$ 1.500 /Kilo Carne + IVA", plazo y flete. El test elige la
  primera sociedad con establecimiento, que puede variar: hay que fijar la sociedad para verificar el cliente.

## Exploración del 2026-12-04 (admin y re-verificación cliente)

Ventas creadas por Cypress ese día (autorizado): #122797 y #122841 (Puesto en planta + coordine Sí),
#122798 y #122842 (coordine No). Evidencia: `artifacts/dvef-08-legajo-admin-122797.png`.

- `MAP-DVEF-005` — Cliente (USER_CLIENT, React `/operacion/faena/venta/*`): ninguna de las 4 ventas
  aparece en ninguna pestaña; no existe pestaña "Vendidas" (la ruta `/vendido` carga sin pestaña
  activa y vacía). Contradice `FL-DVEF-003` del 2026-11-24 → `OQ-DVEF-l`. El usuario indicó que la
  verificación de la venta se hace en la vista de admin.
- `MAP-DVEF-006` — Admin, listados de FAENA (legacy): coordine Sí → "Vendidas"
  (`?vendidas_directo&secc=f&tit=2`); coordine No → "Tropas a Cargar"
  (`?tropas_a_cargar&secc=f&tit=3`). Cada tropa es `div#fila_<id>` y la venta digitalizada muestra
  `span.tag_digitalizacion` con el texto "DIGITALIZACIÓN". La fila muestra sociedad, "J. Simple",
  "Vaca Gorda", "425 Kg", "De Campo", "Consumo".
- `MAP-DVEF-007` — Admin, buscador global (`#busca_i` + Enter + opción `#busca label.btn.btn-primary`
  "Faena") abre directamente el legajo en `#agregardirecto`: `h4` "Lote en: Vendidas",
  `span.a_id_negocio` "#<id>", datos de la tropa, "Flete coordinado" y "Comisión: 1".
  "Volver al listado [x]" (`a.a_new_volver`) deja un listado vacío.
- `TST-DVEF-004` — La fila de Condiciones pactadas debe tener Desde/Hasta (kg) con un rango que
  contenga el peso del Paso 1 para quedar completa (indicado por el usuario el 2026-12-04). El test
  los completa desde ese día.
- `OQ-DVEF-m` — Posible defecto (sin confirmar). Las ventas digitalizadas muestran "Precio: $0 Final"
  en los listados de admin (FAENA > Vendidas / Tropas a Cargar), incluso con la fila completa (#122860,
  creada con Desde/Hasta 325–525). Según el usuario, al abrir "Editar" en admin y guardar sin modificar
  nada, el precio aparece. El alta digitalizada no dejaría el precio que usa el listado. ¿Defecto?
  Sin Desde/Hasta (#122924) el listado muestra lo mismo. El usuario lo reporta como defecto el
  2026-12-04: ticket t26099 (https://proyectos.dcac.ar/soporte/experiencia-vendedora/t26099). Evidencia del request de la UI (#122925, observado con
  `cy.intercept`): `segmentacion[0]` = `precio: 1500, desde: 325, hasta: 525, categoria_id: 6`,
  `tipo_precio_id: 2`, `tipo_iva_id: 1`: el frontend envía el precio; el $0 se origina después del
  envío. No se sabe a qué valor de IVA corresponde `tipo_iva_id: 1`.

- `MAP-DVEF-008` — (2026-12-04, admin) Baja de una venta digitalizada desde FAENA > Vendidas:
  1. "Eliminar" de la fila (`#fila_<id> span.eliminar-listado`) → `confirm` nativo "¿Desea eliminar la
     tropa #<id> de los listados de Faena?".
  2. Arriba del listado aparece un panel con la descripción de la tropa y dos botones (`.botones`):
     "Dar de baja" (`button.btn-primary`) y "No Concretada" (`button.btn_noconcretada`).
  3. Dar de baja (`.dar_de_baja`): `select[name="motivo_baja_id"]` (1 Prueba / Testing, 2 Mal Cargado,
     3 Duplicado, 4 Otro) + submit "Dar de baja" → `alert` "La tropa #<id> se ha pasado a "Dadas de
     Baja"." → la fila sale de Vendidas y aparece en FAENA > Dadas de baja (`?dadas_de_baja&secc=f&tit=11`)
     con el cartel "DIGITALIZACIÓN". Probado con #122841 (motivo Prueba / Testing).
  4. No Concretada (`.no_concretada`): `select[name="motivo"]` (1 Vendió por otro lado, 2 No la
     comercializó, 3 La cerró y se borró, 4 No contestó, 5 La dio de baja solo),
     `select[name="jaula_cantidad"]`, `textarea[name="aclaraciones"]` + "Aceptar" → `confirm` "¿Está seguro
     de pasar la tropa a No Concretedas?" → `alert` "La tropa #<id> se ha pasado a "No Concretadas"." →
     aparece en FAENA > No concretadas (`?no_concretadas&secc=f&tit=12`) con el cartel y el motivo. Probado
     con #122858 (motivo No la comercializó). El formulario tiene más campos (precio, comprador,
     frigorífico) que no se usaron.
  - Según el usuario (2026-12-04), "Eliminar" también está en FAENA > Tropas a Cargar y Tropas Cargadas.
    Observado en Cargadas (`?tropas_cargadas&secc=f&tit=4`, 37 filas, todas con "Eliminar"): mismo panel,
    mismos motivos y mismos diálogos. Con autorización del usuario se usaron dos digitalizadas existentes:
    #122715 → Dar de baja (Prueba / Testing) y #120856 → No Concretada (No la comercializó); ambas
    salieron de Cargadas (37 → 35). Las ventas de prueba del test no llegan a Cargadas.
  - #122931: se aceptó el `confirm` pero el panel quedó fuera de la vista y no se eligió opción: sigue en
    Vendidas. Evidencia: `artifacts/dvef-07-fila-admin-122931.png`, `artifacts/dvef-07-eliminar-opciones.png`.

- `MAP-DVEF-009` — (2026-12-04) Permisos: sin sesión, `react-stage.dcac.ar/digitalizar/faena` redirige a
  `/login` sin mostrar el formulario. Con el usuario agente (USER_AGENT) el menú legacy no tiene
  "Digitalizar Venta" (`#digitalizacion_faena_menu` ausente) ni enlaces a React. No se probó admin.
- `MAP-DVEF-010` — (2026-12-04) "+ Crear Nueva matrícula" (Paso 2, dentro de `#matricula`) abre en línea
  `#razon_social`, `#cuit`, "Agregar Matrícula Compradora" y "Cancelar". Vacío: "Este campo es
  obligatorio" en ambos. CUIT "123": "El CUIT debe tener 11 dígitos.". El CUIT se formatea
  `NN-NNNNNNNN-N`.
- `OQ-DVEF-o` — Con CUIT `20-12345678-0` (dígito verificador inválido; el correcto es 6) la matrícula se
  creó y quedó seleccionada: no se valida el dígito verificador. ¿Es esperado? Efecto colateral: quedó
  creada en stage la matrícula compradora externa "QA DVEF validacion" con ese CUIT ficticio (la venta no
  se finalizó). Pendiente decidir si hay que borrarla.

## Pendiente de explorar

- Rol admin: confirmación al comprador, legajo de la venta digitalizada y eventual cancelación
  (DVEF-07, DVEF-08).
- Alta con "A retirar"; "+ Crear Nueva matrícula" / "+ Crear Nuevo establecimiento"; acceso sin sesión
  o con otros roles.

## Exploración del 2026-12-07 — Digitalizar desde No concretadas (cliente)

Usuario: USER_TRANSPORTES (indicado por el usuario: tiene tropas no concretadas). Playwright MCP, sin
finalizar ninguna venta (no se creó nada).

- `FL-DVEF-004` — Digitalizar desde una tropa no concretada.
  1. React `/operacion/faena/venta/no-concretado` (Mis Operaciones > Venta para faena > pestaña "No
     concretadas", `a[href="/operacion/faena/venta/no-concretado"]`). Había 5 tropas (#86943, #77260,
     #75004, #12960, #11525).
  2. Cada tarjeta muestra "¿Cerraste esta venta por fuera de deCampoaCampo?" y un `button` "Digitalizar
     Venta" (sin id; clases styled-components). Ubicarlo por texto dentro de la tarjeta del `#<id>`.
  3. Click → `/digitalizar/faena` (sin id de tropa en la URL) → pantalla de beneficios (igual que
     FL-DVEF-001) → "Continuar".
  4. Paso 1 precargado con los datos de la tropa (#86943: tarjeta "Novillitos | 370 Kg | Brangus Negro |
     Feedlot | Consumo", sociedad "Herzog, Dach and Prohaska", establecimiento "Huel, Moen and Nicolas",
     Tartagal, Salta):
     - `#society` = sociedad, `#establishment` = establecimiento, Provincia/Partido completados,
       `#category` = Novillitos, `#weight` = 370, `#race` = Brangus Negro; Terminación "Feedlot",
       Destino "Consumo" y ¿Es apto China? "Sí" marcados (fondo `rgb(195, 222, 236)`).
     - `#confinementDays` = 90 (precargado; la tarjeta dice "Encierre: Sin encierre"). Corregido el
       2026-12-07: en la primera lectura se informó vacío por error (se había sobrescrito al completarlo).
     - **Vacío:** `#heads` (Cabezas; la tarjeta muestra "J. Doble", no cantidad).
     - Todos los campos precargados quedan **editables** (ninguno deshabilitado).
  5. Con Cabezas y Días de encierre vacíos (este último borrado a mano), "Siguiente" no avanza y muestra
     "Este campo es obligatorio" bajo `#heads` y bajo `#confinementDays` (2026-12-07). Evidencia:
     `artifacts/dvef-09-obligatorios-no-concretada.png`.
  6. Paso 2 (tras completar Cabezas = 10 y Días de encierre = 0): resumen con los datos del Paso 1; **nada
     precargado** (matrícula, establecimiento faenador, precio, plazo, tipo de jaula y fechas vacíos;
     "+ IVA", "Kilo Carne" y "Puesto en planta" preseleccionados como en el alta normal). No se finalizó.
  - Evidencia: `artifacts/dvef-09-no-concretadas-cliente.png`, `artifacts/dvef-09-precarga-paso1-86943.png`,
    `artifacts/dvef-09-paso2-desde-no-concretada-86943.png`.

- `OQ-DVEF-p` — ¿Cabezas debería precargarse desde la tropa? (Vacío aunque la tropa existe; la tarjeta no
  muestra cantidad. Días de encierre sí se precarga.) (2026-12-07) Según el usuario, puede que la tropa no tenga ese dato
  cargado; lo revisa con producto. No bloqueante: el test completa Cabezas si viene vacío (DVEF-009-03). (2026-12-07) Indicación del usuario: si no vienen, el test
  los completa. Sigue abierto si deberían precargarse.
- `OQ-DVEF-q` — ¿Los datos precargados deben poder editarse? (Hoy son editables.)
- `OQ-DVEF-s` — **Defecto confirmado por el usuario (2026-12-07), ticket T26121.** Desde No concretadas,
  la tropa #86943 dice "Encierre: Sin encierre" en la tarjeta, pero el formulario precarga Días de encierre
  = 90. Debe traer lo que tiene la tropa. Evidencia: `artifacts/dvef-09-precarga-paso1-86943.png`.
- `OQ-DVEF-r` — Al finalizar, ¿qué pasa con la tropa no concretada original: sale de No concretadas, pasa a
  Vendidas/A cargar con el mismo `#id` o se crea una tropa nueva? (No verificado: requiere finalizar y crea
  datos reales.)
