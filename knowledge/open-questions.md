# Preguntas abiertas y ambigüedades

Estas preguntas deben resolverse con Producto, Desarrollo o una fuente funcional adicional. Los agentes no deben inventar respuestas.

## Abiertas

- `OQ-001`: ¿Cuál es el procedimiento completo para crear clientes?
- `OQ-002`: ¿Admin corresponde siempre al permiso 4 y CR siempre al 6? ¿Qué excepciones existen?
- `OQ-003`: ¿Qué permiso concreto habilita a un Admin para editar el CR de una sociedad?
- `OQ-004`: ¿Cuál es la diferencia oficial entre Asociado Comercial y Comercial Regional, si existe?
- `OQ-005`: la fuente dice que todas las sociedades pueden “ofertar” tropas de invernada, pero también exige una marca para comprar por CI. ¿Qué acciones permite cada condición?
- `OQ-006`: ¿`Matrícula` acepta cualquier texto y qué formato/rango valida `ONCCA`?
- `OQ-007`: ¿Cuál es el flujo y la configuración completos de notificaciones por sociedad?
- `OQ-008`: ¿CI y CID son nombres equivalentes o funcionalidades distintas?
- `OQ-009`: ¿Cuál es la fórmula exacta de `Tabla menos` y cómo interactúan `Tabla desde` y `Tope`?
- `OQ-010`: ¿Cuáles son los tres plazos mínimos válidos de una cotización de invernada y qué validaciones tienen sus porcentajes?
- `OQ-011`: la CI de invernada enumera Cuota 2 como obligatoria, pero permite 100 % en Cuota 1. ¿Puede omitirse Cuota 2 o debe cargarse con 0 %?
- `OQ-012`: ¿10 % es un límite de `Rendimiento esperado` de CI de invernada o sólo un valor habitual?
- `OQ-013`: ¿Qué unidad utiliza el rendimiento de faena mencionado como valor aproximado a 4?
- `OQ-014`: ¿`Distancia` es obligatoria y qué unidad/formato usa cuando el flete es `Puesto en planta`?
- `OQ-015`: ¿Cuál es el esquema completo y la validación de columnas del CSV de CI de faena?
- `OQ-016`: ¿Cómo se determina la duración de cada sociedad exclusiva o grupo en la secuencia de envíos?
- `OQ-017`: ¿Qué sucede si dos compradores aceptan una CI simultáneamente?
- `OQ-018`: ¿Qué transiciones componen los estados de Invernada y Faena y qué roles pueden ejecutarlas?
- `OQ-019`: ¿Por qué `A liquidar` y `Liquidadas` comparten estado visible para el cliente? ¿Qué datos o acciones los diferencian?
- `OQ-020`: ¿Cuál es la definición formal de TP2 y qué restricciones legales, funcionales y de validación tiene?
- `OQ-021`: ¿Qué comportamiento produce exactamente el estado o aviso `Comprobante en proceso`?
- `OQ-022`: ¿El workaround que elimina `disabled` es todavía necesario y válido en Stage?
- `OQ-023`: faltan reglas completas para MAG, dCP y Ventas Externas.
- `OQ-024`: ¿Los nombres de estado singulares/plurales y diferencias como `Publicadas`/`Publicados` son etiquetas exactas o errores de la fuente?
- `OQ-025`: ¿Qué campos exactos, formatos, encoding y validaciones requiere el CSV de Viaje Inmediato?
- `OQ-026`: ¿Qué significa funcionalmente que una tropa esté “a cargo de dcac” y cómo se configura?
- `OQ-027`: ¿Qué ocurre con un Viaje Inmediato ya aceptado si se modifican los datos del legajo? ¿Debe notificarse, reaceptarse o auditarse el cambio?
- `OQ-028`: ¿Qué define que varios viajes de faena puedan enviarse juntos, además de compartir fecha de carga, origen y destino?
- `OQ-029`: ¿Qué diferencia existe entre los estados de viaje `A realizar` y `Realizado`, y qué actor puede efectuar la transición?
- `OQ-030`: ¿React debe volver a mostrar o persistir Calidad, Cantidad en tropas mixtas, Estado corporal, Uniformidad, Descarte y Sanidad en ofrecimientos de invernada, o su ausencia es un cambio aprobado?
- `OQ-031`: ¿Cuál es la matriz oficial de categorías aplicable a Faena frente a Invernada? El archivo `Faena - Datos solicitados según categoría.xlsx` contiene categorías de invernada/cría y no permite atribuirlas por sí solo a Faena.
- `OQ-032`: ¿La decisión de permitir videos menores a 7 segundos aplica a React, legacy o ambos, y cuál es el umbral exacto? El DOCX menciona también una validación de aplicación y referencias a videos menores a 10/7 segundos.
- `OQ-033`: ¿Cuál es la unidad y regla de Edad en React para Vaquillonas con cría y MEJ, y se resolvió el problema general de que la edad no llega al legajo?
- `OQ-034`: ¿Zona debe moverse definitivamente a Información de la tropa y qué campos Garrapatas/Mio Mio deben desplegarse para Zona Lucha/Sucia?
- `OQ-035`: Cuando Balanza es “Balanza del Establecimiento”, ¿Distancia a la balanza debe ocultarse, quedar opcional o enviarse con un valor distinto de cero?
- `OQ-036`: ¿Las fechas de destete/capado y los campos no solicitados que llegan vacíos al legajo se eliminaron para todas las categorías React o sólo para los escenarios documentados?
- `OQ-037`: Para categorías preñadas con Servicio natural, ¿Origen de los toros está implementado en React y se persiste correctamente en el legajo?
- `OQ-038`: ¿Por qué Administrador y Asociado comercial ingresan a `/` (shell `Admin DCAC ->`) y Cliente y Agente a `/__dcac/`? ¿Qué ocurre al abrir la URL de otro rol? (`knowledge/login-dcac-exploration.md`; relacionada con `OQ-002` y `OQ-004`)
- `OQ-039`: ¿Es intencional la grafía `Direcion` en `Direcion de email no valida.`?
- `OQ-040`: ¿El ítem `Clientes` visible para el Agente y la ausencia de `DCP REACT` son comportamiento esperado o dependen de la configuración de la cuenta?
- `OQ-041`: ¿Qué alcance de datos corresponde al Asociado comercial? Se observaron contadores de Invernada/Faena muy altos frente a pocas sociedades visibles.
- `OQ-042`: ¿Cómo debe automatizarse el login en `https://cliente-stage.dcac.ar/`? `cy.visit('/__dcac/')` termina en `/__dcac/login` (landing pública) y el formulario queda dentro de `#modalLogin` (`display: none`), que se abre con el botón INGRESAR (selector sin observar); en `stage.dcac.ar` el formulario ya está visible. Sin cambios de automatización; consideración para un release futuro. Evidencia: `artifacts/cypress/screenshots/login/`.
- `OQ-043`: En invernada legacy, ¿`MEJ` debe mostrar sólo los campos comunes o campos propios? Reproducido a mano por el usuario (2026-10-08): no agrega campos; posible bug, pendiente con el líder. Relacionada con `TC-INV-003` y el Caso 46 de `config/ofrecimientos-invernada-cases.md`.
- `OQ-048`: ¿El alta de sociedad con CUIT inválido debe mostrar un mensaje? El modal queda abierto sin mensaje (caso 4). El usuario (2026-10-09): la validación es por API, la UI no lo muestra y lo reportará como defecto.
- `OQ-049`: ¿Es intencional que los mensajes `.alert_input_faltante` de un envío previo no se limpien al corregir los campos hasta recargar?
  - Nueva evidencia 2026-11-27 (Representante, Faena legacy, `VAL-AGT-007`): al reenviar, una corrida limpió los mensajes y otra conservó el de `Categoría` ya corregida. Sigue abierta. Evidencia: `knowledge/representante-exploration.md`.
  - Nueva evidencia 2026-11-30 (Representante, Invernada legacy, `VAL-AGT-012`): el mensaje corregido (Raza, Cantidad) persistió sin reenviar y también tras reenviar, 2 de 2 corridas.
- `OQ-050`: ¿Qué campos debe mostrar "¿Desea informar el plan sanitario?" = Sí? No se observó ningún campo nuevo (caso 68).
  - Nueva evidencia 2026-11-30 (Representante, Invernada legacy, `FL-AGT-005`): `si_plan` sigue sin agregar campos.
- `OQ-051`: ¿Cuál es la regla real de duración y formato del video legacy? 29 s y 9 s se aceptan; 4 s y un `.txt` se rechazan con "Aún no se han cargado archivos, compruebe que el formato sea el correcto." El 4 s falla por una excepción de AWS MediaConvert, no por una regla con mensaje propio. ¿Cuál es el mínimo real entre 4 y 9 s?
- `OQ-052`: ¿Es esperado que sin sociedad y establecimiento el POST parcial de video devuelva un error SQL con "Archivo cargado" y que `upload.php` exponga un stack trace con rutas internas?
- `OQ-053`: ¿En qué condición se dispara `#modal_siguiente` ("El video no ha terminado de cargarse")? No se disparó con la subida en curso.
- `OQ-054`: ¿Debería poder buscarse por id en Pendientes y Publicadas, como en Cerradas? ¿Por qué la búsqueda en Cerradas devuelve siempre `#11854`?
- `OQ-055`: ¿Los lotes parciales que crea "Adjuntar Filmación" y no se envían deben limpiarse?
- `OQ-056`: ¿El plazo de venta debería verse en el informe de la tropa? Hoy no se muestra.
- `OQ-062`: Para Pesada Carguío se cargó la opción `#sociedad` y el legajo muestra "Sociedad Rural". ¿Es el nombre esperado de la opción? Evidencia: legajo #35686. **Pendiente: el usuario lo confirma con su líder.**
- `OQ-067`: En `https://cliente-php8-upgrade.dcac.ar/` (2026-10-21) el alta de sociedad del formulario legacy no se completa: al aceptar `#aceptarSug`, la petición `GET /MODULOS/modulo_gruposociedades/index.php?saveSociedad=1&...` devolvió HTTP 500 y la sociedad nueva no quedó seleccionada (el select sigue en "+ Nueva Sociedad"). Falla `TC-INV-015`; en stage ese caso pasa. ¿Es un defecto del ambiente php8-upgrade o una diferencia esperada? Estado `UNKNOWN` hasta analizarlo con Desarrollo. Evidencia: `artifacts/cypress/screenshots/ofrecimientos-invernada-sociedad-establecimiento.cy.js/` (TC-INV-015 failed). Además, ese ambiente devolvió 502/503 intermitentes al abrir `/__dcac/`.
- `OQ-068`: En php8-upgrade el login abre en un popup (`#btn_login` → `#modalLogin`) y el campo de email pierde caracteres al tipear (p. ej. `dcac-73820@…` quedó `dca820@…`/`dac-73820@…`) por el foco del popup. La automatización espera la apertura del popup, tipea con delay y verifica el valor; ¿el comportamiento del campo es esperado? Relacionada con `OQ-042`.
- `OQ-072`: ¿`DCP REACT` debe verse para el Representante? Se observó visible el 2026-11-25, mientras que `MAP-LOGIN-002` (2026-10-02) lo registró ausente. Actualiza `OQ-040`. Evidencia: `knowledge/representante-exploration.md` (`MAP-AGT-001`).
- `OQ-073`: En los formularios legacy de Faena e Invernada del Representante, sólo 1 de 6 clientes carga sociedades (los otros 5 reciben `false`), aunque la página Clientes les lista sociedades. ¿El formulario filtra por las sociedades asociadas al representante, o es un defecto? Relacionada con `BR-USR-016`. (2026-11-25)
  - Nueva evidencia 2026-11-27 (tras la pisada de base, `TST-AGT-004`): sin cambios, 1 de 6 clientes carga sociedades (2) y ninguna tiene establecimientos. Las únicas filas de Clientes con un establecimiento con ubicación tienen sólo sociedades sin nombre y son de clientes cuyas sociedades no cargan en el formulario.
  - Nueva evidencia 2026-11-30 (`TST-AGT-006`): sin cambios, 1 de 6 clientes carga sociedades y ninguna tiene establecimientos.
  - Nueva evidencia 2026-12-01 (Faena React, `FL-AGT-010`): mismo resultado, 1 de 6 clientes carga sociedades (2) y ninguna tiene establecimientos.
- `OQ-074`: Al cambiar de cliente, ¿el selector de establecimiento debe reiniciarse u ocultarse? En Faena `#estab` conserva las opciones de la sociedad anterior; en Invernada `#estab_soc` queda visible y vacío. (2026-11-25)
  - Nueva evidencia 2026-11-27: sin cambios en Faena. Tras cambiar a un cliente sin sociedades, `#estab` sigue visible con las opciones previas (hoy sólo el placeholder y `crear`) y con las etiquetas `Provincia:`/`Partido:`.
  - Nueva evidencia 2026-12-01: en Faena React, cambiar de cliente reinicia Sociedad y deshabilita Establecimiento; la diferencia es propia del legacy.
- `OQ-075`: ¿El Cliente es obligatorio en el formulario del Representante, con su propio mensaje? Hoy el envío vacío no lo reporta. ¿Sociedad y `+ Nueva Sociedad` deben poder usarse antes de elegir un cliente? (2026-11-25)
  - Nueva evidencia 2026-11-30 (Invernada legacy, `VAL-AGT-009`): sin cliente y con el resto completo sólo se informan Sociedad y Establecimiento.
  - Nueva evidencia 2026-12-01: Faena React sí informa `Cliente` como obligatorio y Sociedad queda deshabilitada hasta elegir cliente.
- `OQ-076`: Algunas filas de `/__dcac/misClientes` muestran nombres de sociedad vacíos. ¿Es un problema de datos o de visualización? (2026-11-25)
  - Nueva evidencia 2026-11-26 (Cypress, TC-AGT-005): un cliente cuya fila sólo tenía sociedades sin nombre mostró `No posee sociedades vinculadas` en `Mis Sociedades`. El test ahora elige un cliente con al menos una sociedad con nombre. Sigue abierta; no se clasifica como defecto. Evidencia: `artifacts/cypress/screenshots/representante-navegacion.cy.js/`.
  - Nueva evidencia 2026-11-27: las filas cuya columna de establecimientos muestra una ubicación (no `S/Establecimiento`) tienen sólo sociedades sin nombre. Relacionada con `OQ-073`.
- `OQ-077`: ¿El ítem `Performance` (`/__dcac/misPublicaciones/Resultados_rep`) del menú Operaciones es exclusivo del Representante? (2026-11-25)
- `OQ-078`: ¿Es intencional que el pageview de Google Analytics en `/__dcac/misClientes` envíe el nombre visible del usuario como `uid`? Posible tema de privacidad. (2026-11-25)
- `OQ-079`: ¿Peso promedio (`ng_peso`) debe rechazar texto, negativos y coma decimal? Hoy `abc`, `-10` y `425,5` satisfacen el obligatorio, y `0` o sólo espacios no. Rol Representante, Faena legacy (2026-11-27, `VAL-AGT-004`).
- `OQ-080`: ¿Plazo de venta, Desbaste (%), Días de encierre y Peso mín./máx. deben validar formato o rango? Hoy `abc`, `150` %, `x1` y `-5` no generan mensaje (2026-11-27, `VAL-AGT-005`).
- `OQ-081`: ¿Disponibilidad de Carga debe aceptar fechas pasadas o tipeadas? `01/01/2020` tipeado se acepta sin mensaje y conserva los separadores, a diferencia del registro Cliente del 2026-11-17 (2026-11-27, `VAL-AGT-006`).
- `OQ-082`: al pasar de Racionado/Feedlot a A campo, el `ng_dias_encierre` oculto conserva su valor. ¿Se envía y se persiste en el legajo? (2026-11-27, `FL-AGT-003`)
- `OQ-083`: como Representante, `+ Agregar otra raza` agrega filas sin raza previa elegida (el Cliente no lo hacía el 2026-11-17) y permite razas duplicadas. ¿Es una diferencia de rol, un cambio reciente o un defecto? (2026-11-27, `FL-AGT-004`)
  - Nueva evidencia 2026-11-30 (`FL-AGT-006`): mismo comportamiento en Invernada legacy como Representante.
  - Nueva evidencia 2026-12-01: Faena React no permite duplicados y limita a 3 ocultando el disparador.
- `OQ-084`: ¿dónde ve el Representante una tropa que creó: en Pendientes de publicación del cliente, en sus propias Operaciones o sólo en Admin? ¿A dónde lleva el enlace de confirmación para el Representante? Necesaria para TC-AGT-050/051 (2026-11-27).
  - Nueva evidencia 2026-12-01: ver `OQ-096`.
- `OQ-085`: Invernada legacy como Representante informa Cantidad `0` (y sólo espacios) como vacía, pero el Cliente creó tropas con `0` y `-5` el 2026-10-09 (`OQ-044`). ¿Es una diferencia de rol o un cambio de la app? ¿También deben rechazarse `-5`, `abc`, `50,5` y valores enormes? (2026-11-30, `VAL-AGT-010`)
- `OQ-086`: ¿Peso promedio, Descarte y los campos de segmentación de Invernada deben validar formato o rango? Hoy `abc`, negativos y `x` se aceptan sin mensaje (2026-11-30, `VAL-AGT-011`).
- `OQ-087`: con Plazo de venta = `Otro`, ¿debe aparecer y ser obligatorio `in_plazo` ("Ingrese el plazo")? Hoy queda oculto y el envío no pide detalle (2026-11-30, `FL-AGT-007`).
- `OQ-088`: como Representante, la Categoría de Invernada legacy tiene 16 opciones sin `MEJ`; el Cliente tenía 17. ¿Se quitó MEJ para todos los roles o sólo para el Representante? Relacionada con `OQ-043` (2026-11-30, `MAP-AGT-004`).
- `OQ-089`: `re_raza` tiene 22 razas frente a las 23 del registro Cliente, y los placeholders de raza 2/3 son `Seleccionar` (value 0), no vacíos. ¿Es un cambio de catálogo o una diferencia de rol? (2026-11-30, `MAP-AGT-004`)
- `OQ-090`: Faena React (Representante) normaliza los numéricos: `0`→`1`, negativos→positivos, Cantidad `50,5`→`505`, máximo 4 dígitos, Desbaste `150`→`15` (pero admite `100` y `5,5`), Distancia `9.999`. ¿Es la regla esperada o debería informar un error? (2026-12-01, `VAL-AGT-015`)
- `OQ-091`: Balanza `Establecimiento` quita el campo Distancia; el 2026-09-03 (Cliente) se envió distancia 10 con esa balanza. ¿Cambio intencional? ¿Aplica a todos los roles? (2026-12-01, `FL-AGT-011`)
- `OQ-092`: `#dateCarga` viene precargada con hoy + 2 días y no puede vaciarse. ¿Es la regla de negocio? (2026-12-01, `VAL-AGT-017`)
- `OQ-093`: después del envío vacío, elegir Cliente no limpia su mensaje hasta que cambia otro campo. ¿Esperado? (2026-12-01, `VAL-AGT-018`)
- `OQ-094`: ¿Faena React está habilitado oficialmente para el Representante? No tiene entrada de menú (`Cotizar` va al legacy), la ruta directa sin transferencia redirige a `/login` y sólo se llega vía `DCP REACT`. (2026-12-01, `FL-AGT-009`)
- `OQ-095`: ¿Días de encierre es obligatorio con `Racionada`? Con Feedlot sí; sin terminación no se informa. (2026-12-01)
- `OQ-096`: `/operacion/faena/venta` como Representante muestra "No hay operaciones o no se ha seleccionado un estado." y no redirige a `pendiente-publicacion` como el Cliente. ¿Diferencia de rol esperada? Relacionada con `OQ-084`. (2026-12-01)
- `OQ-097`: en Faena React (Representante), los mensajes de la cascada sin selección previa no se ven: en el envío vacío Cliente, Sociedad y Establecimiento quedan con `visibility: hidden` (Sociedad y Establecimiento con texto `Este campo es obligatorio`); con la tropa completa sólo se ve Cliente. ¿Es intencional (campos deshabilitados no informan) o deberían verse los 16 mensajes? Los tests TC-AGT-084/085 reflejan lo observado. Revisar en la Iteración 5. Relacionada con `OQ-075` y `OQ-093`. (2026-12-01, `VAL-AGT-019`)

## Respondidas / superadas

| ID | Respuesta (fuente) |
|---|---|
| `OQ-044` | Sin validación de Cantidad `0`/negativa hoy (`0` y `-5` crearon #35415, #35416); casos 15 y 16 diferidos hasta que la app la implemente (usuario, 2026-10-09). |
| `OQ-045` | Sin validación Cabeza + Cuerpo + Cola contra la Cantidad (suma 42 con Cantidad 50 se acepta); caso 21 diferido (usuario, 2026-10-09). |
| `OQ-046` | Sin validación Machos + Hembras contra la Cantidad (20 + 20 con 50 se acepta); caso 67 diferido (usuario, 2026-10-09). |
| `OQ-047` | Superada por `OQ-051`: la observación del 08/10 no usó el flujo real del botón. |
| `OQ-057` | Una fecha no cargada se muestra `00/00/0000` (QA, 2026-10-13). |
| `OQ-058` | El legajo muestra valores por defecto en los campos no cargados (Edad 0, Peso 0, Destetados/Capados "No", Zona "Limpia", Trat. Nutricional "Sin datos", Dentición "No especificado", Tipo Rodeo "-", Pesada Carguío "No Especificado", fechas `00/00/0000`): es lo esperado (QA, 2026-10-13; #35685, #35687). |
| `OQ-059` | El peso no cargado se ve "0 Kg" en listado y legajo (QA, 2026-10-13). |
| `OQ-060` | "Fecha Revisación: 00/00/0000 a las 00:00" es el formato esperado en una tropa sin revisar (QA, 2026-10-13). |
| `OQ-061` | El legajo muestra todos los campos, estén cargados o no; es error que aparezca un campo ajeno a la categoría (p. ej. "Capados: Sí" en Terneras). El informe de Pendientes difiere del legajo (sin aclaración, Plazo, Descarte, Tipo de Rodeo, cría ni video; muestra "Cantidad crías machos/hembras" y Fecha/Raza de Servicio en Vacas con cría) (QA, 2026-10-13). |
| `OQ-063` | "Oculto" es lo esperado: el video genera 1 video + 6 imágenes, todos "Oculto"; luego el Admin clickea las imágenes para hacerlas visibles en la publicación (QA, 2026-10-13). |
| `OQ-064` | La diferencia de capitalización de la sociedad entre listado y legajo es aceptada (QA, 2026-10-13). |
| `OQ-065` | El buscador no cambia la URL: esperado. No es exclusivo de tropaId, pero igual se valida el ingreso al legajo desde ahí (QA, 2026-10-13). |
| `OQ-069` | Faena legacy: el peso promedio (`ng_peso`) es el único obligatorio de los tres campos de peso; el mínimo y el máximo solos no alcanzan (confirmado por el usuario 2026-11-17). |
| `OQ-070` | Faena legacy: el mensaje `Debe completar el campo Disponibilidad de Carga` sí es visible (confirmado por el usuario y por Cypress 2026-11-17; la fecha se elige en el datepicker). |
| `OQ-071` | Faena legacy: el video de 4 s es rechazado con `Aún no se han cargado archivos, compruebe que el formato sea el correcto.`; requiere sociedad elegida y primero crea un lote parcial (`#ng_id`). Planilla de pesada: queda un enlace `target=_blank`. |
| `OQ-066` | La búsqueda y casi toda la página son lentas; en Ofrecimientos se ven primero las más nuevas (no en todos los estados). Hay un solo buscador y ya está cubierto (QA, 2026-10-13). |
