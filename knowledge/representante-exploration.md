# Hallazgos de exploración — Rol Representante (navegación y cascada de ofrecimientos)

- Fecha: 2026-11-25
- Ambiente: `https://stage.dcac.ar/`
- Rol: Representante (`USER_AGENT`, rol `agent` del auto-login MCP)
- Fuente: exploración UI black-box con Playwright MCP (feature `config/ofrecimientos-representante-core.yaml`).
- Plan asociado: `specs/ofrecimientos-representante-core.md` (aprobado por revisión humana el 2026-11-26; decía «pendiente de aprobación humana» al explorar). Los selectores completos viven en su `Automation Handoff`; aquí sólo se resumen.
- Estado: hallazgos observados, no confirmados con Producto. No son reglas de negocio.
- Evidencia: `artifacts/exploration/ofrecimientos-representante-core/` (no versionada; puede contener nombres reales).
- No se registran credenciales, tokens, nombres reales ni IDs.
- Comparación con Cliente: no se pudo cambiar de rol en la sesión. La comparación usa `MAP-LOGIN-001` y los inventarios previos de Faena e Invernada del Cliente.

## Equivalencias de vista

- `MAP-AGT-001`, header del Representante en `/__dcac/` (título `Inicio`), contenedor `.menu_logueado`:
  - `Operaciones` (`a.operaciones_menu`), con submenú Ventas, Compras, Ofertas, Resúmenes, Ventas directo y `Performance` (`a[href="/__dcac/misPublicaciones/Resultados_rep"]`; `OQ-077` cerrada el 2026-12-04: es exclusivo del Representante).
  - `Precios`, `Consultas` (`a.consultas_menu`), `Clientes` (`a[href="/__dcac/misClientes"]`), `Perfil` (`a.perfil_menu`), `Clima`.
  - `Comprar` (`#btn_comprar`) y `Cotizar` (`#btn_vender`).
  - Acceso a deCampoPagos `#btn_pagar` (logo `logo_dcp.svg`, sin texto, misma pestaña), con destino origen `https://react-stage.dcac.ar`, ruta `/inicio`.
  - Enlace `DCP REACT` visible al mismo destino. **Difiere de `MAP-LOGIN-002` (2026-10-02), que lo registró ausente**; se conserva esa entrada y se abre `OQ-072` (cerrada como confirmada el 2026-12-04).
  - Menú de usuario `#div_log_out`: `Ver perfil` (`a.a_perfil_pop`, `/__dcac/perfil`) y `Salir` (`/__dcac/logout`).
- `MAP-AGT-002`, página `/__dcac/misClientes`:
  - Título `.span_titulo_clientes` = `Clientes`; acciones `Crear Nuevo Cliente` y `Descargar Listado` (no ejecutadas).
  - Búsqueda `#buscar_string` (placeholder `Nombre, Apellido o Razón Social`) + `button.btn_buscar`. Filtra sin petición visible. Sin coincidencias deja 0 filas y no muestra mensaje; con el campo vacío vuelve el listado completo.
  - Listado `.listado_p > .fila_listado` con columnas ID, Nombre Cliente, Sociedades, Establecimientos, Ult. Conexión, Detalles. Cada fila tiene `.clientes`, `.sociedades` (tabla Nombre Sociedad | Tel), `.estableciemientos` (grafía literal de la clase; muestra `S/Establecimiento` o partido/provincia), `Actividad` y `Ver Perfil`.
  - Algunas filas muestran nombres de sociedad vacíos (`OQ-076`, unificada en `OQ-073`).
  - No hay control de impersonación.

## Flujos observados

- `FL-AGT-001`: Clientes → `Ver Perfil` (`/__dcac/perfil/DatosPersonales/<id>`, título `Mi perfil`) → `Mis Sociedades` (`/__dcac/perfil/MisSociedades/<id>`) → `Ver sociedad` o `Volver al listado de clientes`. La vista de usuarios de una sociedad lista perfiles Administrador/Regular/Operativo/Financiero y no muestra representantes. Coincide con los pasos 1–3 de `FL-SOC-003`.
- `FL-AGT-002`: en los formularios legacy de Faena (`/__dcac/venderHacienda?solicitud_directo&rapido`) e Invernada (`/__dcac/venderHacienda?solicitud_invernada&rapido`), el Representante tiene un selector `Cliente` (`#idClienteRepresentante`, `ng_usuario` / `re_usuario`) antes de Sociedad. Lista los mismos clientes que la página Clientes.
  - Elegir un cliente con sociedades carga `Seleccionar una sociedad` + sus sociedades + `+ Nueva Sociedad` en menos de 0,5 s.
  - Elegir una sociedad muestra el selector de establecimiento: `#estab` en Faena; `#estab_soc` en Invernada, en unos 2,5 s.
  - Al cambiar de cliente, la Sociedad se reinicia. El establecimiento no: en Faena conserva las opciones previas; en Invernada queda visible y vacío (`OQ-074`).
  - Antes de elegir cliente, Sociedad está habilitada y ofrece `+ Nueva Sociedad`. Faena muestra `No hay sociedades disponibles` e Invernada `Seleccionar una sociedad` (`OQ-075`).
  - Sólo 1 de 6 clientes cargó sociedades en ambos formularios. Los otros 5, aunque Clientes les lista sociedades, no cargaron ninguna (`OQ-073`).

## Validaciones observadas

- `VAL-AGT-001`: Faena como Representante, envío vacío. Mensajes `.alert_input_faltante` para Sociedad, Establecimiento, Tipo de Jaula, Categoría, Terminación, Destino, Raza, Peso y Disponibilidad de Carga. Sin mensaje para Cliente. No se envió POST.
- `VAL-AGT-002`: Invernada como Representante, envío vacío. Mensajes para Sociedad, Establecimiento, Cantidad, Categoria, Raza y Plazo de venta. Sin mensaje para Cliente. Además de los obligatorios conocidos del Cliente, exige Sociedad y Establecimiento.

## Ambiente y procedimientos de testing

- `TST-AGT-001`: los clientes de prueba se descubren en runtime, recorriendo `#idClienteRepresentante` hasta uno que cargue sociedades. Estado de los datos al 2026-11-25: ninguna sociedad con establecimientos reales. Pasada a la sección «Datos de stage del Representante».
- `TST-AGT-002`: los hrefs de `#btn_pagar` y `DCP REACT` llevan `token`, `refresh_token` y `callback_url`. No registrarlos en logs, reportes, fixtures ni conocimiento; validar sólo origen y ruta.
- `TST-AGT-003`: el rol del auto-login del MCP se elige con `artifacts/.mcp-login-role` (`agent` para Representante). Se relee en cada login, sin reiniciar el MCP.

## Datos de stage del Representante (consolidado al 2026-12-01)

Unifica el estado de datos registrado en `TST-AGT-001`, `TST-AGT-004`, `TST-AGT-006` y `TST-AGT-010`. Son condiciones del ambiente, no reglas de producción. Pregunta abierta asociada: `OQ-073` (unifica `OQ-076`).

| Fecha | Origen | Formulario | Clientes en el selector | Clientes que cargan sociedades | Sociedades con establecimientos reales |
| --- | --- | --- | --- | --- | --- |
| 2026-11-25 | `TST-AGT-001` | Faena e Invernada legacy | 6 | 1 | 0 |
| 2026-11-27 (tras la pisada de base) | `TST-AGT-004` | Faena legacy | 6 | 1 (2 sociedades); los otros 5 llegan al límite de 10 s con `No hay sociedades disponibles` | 0 |
| 2026-11-30 | `TST-AGT-006` | Invernada legacy | 6 | 1 (el 3.º en orden; 2 sociedades) | 0 (sólo el placeholder y `+ Nuevo Establecimiento`) |
| 2026-12-01 | `TST-AGT-010` | Faena React | 6 | 1 (2 sociedades, en menos de 1 s) | 0 |

- Consecuencia: los envíos completos quedan como `missing_authorized_data`: TC-AGT-050 (AGT-03, Faena legacy), TC-AGT-073 (AGT-06, Invernada legacy), TC-AGT-099 y TC-AGT-101 (Faena React).
- Para destrabarlo hace falta un cliente del Representante cuya sociedad cargue en el formulario con ≥1 establecimiento con provincia y partido, y aprobación humana para crear una tropa de prueba.
- Los specs descubren el cliente en runtime (`TST-AGT-001`) y nunca usan Establecimiento como única guarda (`TST-AGT-005`).

## Preguntas abiertas generadas

`OQ-072` a `OQ-078` en `open-questions.md`. Estado actual: ver «Índice de preguntas abiertas del Representante» al final.

## Registro acumulativo — 2026-11-27: formulario de Faena legacy (validaciones y dependencias)

- Ambiente `https://stage.dcac.ar/`, rol Representante (`USER_AGENT`, MCP `agent`), tras la pisada de base de stage.
- Fuente: exploración UI black-box con Playwright MCP (feature `config/ofrecimientos-faena-representante.yaml`).
- Plan asociado: `specs/ofrecimientos-faena-representante.md` (TC-AGT-029..051; aprobado por revisión humana el 2026-11-27).
- Evidencia: `artifacts/exploration/ofrecimientos-faena-representante/` (no versionada; las capturas 02 y 03 muestran nombres reales).
- No se creó ninguna tropa, sociedad ni establecimiento, no se subieron archivos y no hubo POST `crearLote`.
- Estado: observaciones, no reglas de negocio. Este registro extiende al del 2026-11-25 y no lo reemplaza.

### Validaciones observadas

- `VAL-AGT-003`: validación campo por campo en Faena legacy como Representante.
  - Al omitir un obligatorio se informa ese campo y también `Establecimiento`, porque ninguna sociedad tiene establecimientos.
  - Con todo completo salvo Establecimiento sólo aparece `Debe completar el campo Establecimiento`, sin POST.
  - El envío vacío informa los mismos 9 mensajes que `VAL-AGT-001` (sin cambios).
  - El DOM tiene además `.alert_input_faltante` ocultos del modal de nuevo cliente (`required-cl_nombre`, `required-cl_apellido`, `required-cl_provincia`, `required-cl_partido`), sólo para el Representante.
  - Evidencia: capturas `-01-empty-submit.png` y `-02-only-establishment-missing.png`.
- `VAL-AGT-004`: Peso.
  - Sólo mínimo, o mínimo + máximo, sigue informando `Peso` (coincide con `OQ-069`).
  - `ng_peso` = `0` o sólo espacios informa `Peso` (nuevo).
  - `abc`, `-10`, `425,5` y `99999999999` satisfacen el obligatorio sin mensaje (`OQ-079`).
  - Evidencia: `-03-format-boundary.png`.
- `VAL-AGT-005`: los opcionales no validan formato ni rango.
  - Sin mensaje: Plazo `abc`, Desbaste `150`, Días `abc`, Peso mín. `x1`, Peso máx. `-5`.
  - `ng_aclaracion` acepta 5000 caracteres (no tiene maxlength).
  - Ver `OQ-080`.
- `VAL-AGT-006`: Disponibilidad de Carga tipeada.
  - `abc` deja el campo vacío y se informa el obligatorio.
  - `01/01/2020` y `31/02/2020` conservan los separadores y no generan mensaje.
  - **Difiere** del registro Cliente del 2026-11-17 ("pierde los separadores al tipear"), que se conserva. Puede deberse a la herramienta (Playwright vs Cypress `type`). Ver `OQ-081` (cerrada el 2026-12-04 como comportamiento del datepicker y de la herramienta).
- `VAL-AGT-007`: la limpieza de mensajes es inconsistente (nueva evidencia para `OQ-049`).
  - Al corregir un campo sin reenviar, los mensajes no se van.
  - Al reenviar, en una corrida se limpiaron y en otra persistió el mensaje de `Categoría` ya corregida.

### Flujos y dependencias

- `FL-AGT-003`: las dependencias como Representante coinciden con el Cliente del 2026-11-17.
  - `ng_dias_encierre` (`#dias_encierre`, `Días de Encierre (aprox)`) está oculto con A campo, es visible con Racionado o Feedlot y no es obligatorio.
  - Las 29 categorías y los radios de jaula, destino, apto China, pesada y flete no cambian los controles visibles.
  - `ng_raza` tiene 24 razas.
  - Nuevo: el valor de días se conserva en el campo oculto al volver a A campo (`OQ-082`).
  - Evidencia: `-04-dependencies.png`.
- `FL-AGT-004`: razas como Representante.
  - `+ Agregar otra raza` (`.agr_raza`) agrega `ng_raza2` y `ng_raza3` sin raza previa elegida.
  - El máximo es 3: un cuarto clic no agrega nada y no muestra mensaje.
  - Elegir sólo `ng_raza2` sigue informando `Raza`.
  - Se permite la misma raza en dos filas.
  - **Difiere** del registro Cliente del 2026-11-17 ("sólo si la raza anterior está elegida"), que se conserva. Ver `OQ-083`.
  - Evidencia: `-05-add-breed-without-breed.png`.

### Equivalencias de vista

- `MAP-AGT-003`: Faena legacy, Representante frente a Cliente.
  - El Representante agrega `#idClienteRepresentante` (`ng_usuario`), `.agr_cliente` y los ocultos `ng_creado_rep` / `ng_generado_por` (contienen un ID interno; no registrarlo).
  - Tras elegir una sociedad, `#estab` muestra `Seleccionar un establecimiento` y `+ Nuevo establecimiento` (`crear`), más las etiquetas `Provincia:` y `Partido:`.
  - Coinciden con el Cliente: los 9 obligatorios, los catálogos, la regla de días y las 15 etiquetas de radios.
  - Difieren: `FL-AGT-004` y `VAL-AGT-006`.

### Ambiente y procedimientos de testing

- `TST-AGT-004`: estado de los datos al 2026-11-27, **sin cambios** respecto de `TST-AGT-001`; AGT-03 (envío completo) queda como `missing_authorized_data`. Pasada a la sección «Datos de stage del Representante».
- `TST-AGT-005`: técnica segura para specs de validación.
  - Mientras no haya establecimientos, todo envío queda bloqueado por `Establecimiento`.
  - Aun así, los specs de validación siempre dejan vacío otro obligatorio y verifican con un `cy.intercept` pasivo que no hubo POST `crearLote`. Nunca usar Establecimiento como única guarda.

### Preguntas abiertas

- Nuevas: `OQ-079` a `OQ-084`.
- Con nueva evidencia fechada: `OQ-049`, `OQ-073`, `OQ-074` y `OQ-076`.

### Ejecución Cypress — 2026-11-27

- Se ejecutaron `cypress/e2e/ofrecimientos-faena-representante/representante-faena-validaciones.cy.js` (17 tests) y `representante-faena-dependencias.cy.js` (6 tests) contra stage como Representante. Pasaron los 23 y ningún test registró un POST `crearLote`.
- `VAL-AGT-006`: con Cypress `type`, el texto `abc` en `#fecha_I` también deja el campo vacío y se informa Disponibilidad de Carga (TC-AGT-036). Así se confirma con las dos herramientas la parte de `VAL-AGT-006` que observó Playwright. La fecha pasada tipeada seguía abierta (`OQ-081`; cerrada el 2026-12-04 como comportamiento del datepicker y de la herramienta).
- Evidencia: reporte y videos locales de Cypress bajo `artifacts/`.

## Registro acumulativo — 2026-11-30: formulario de Invernada legacy (validaciones y dependencias)

- Ambiente `https://stage.dcac.ar/`, rol Representante (`USER_AGENT`, MCP `agent`).
- Fuente: exploración UI black-box con Playwright MCP (feature `config/ofrecimientos-invernada-representante.yaml`).
- Plan asociado: `specs/ofrecimientos-invernada-representante.md` (TC-AGT-052..074; aprobado por revisión humana el 2026-11-30).
- Evidencia: `artifacts/exploration/ofrecimientos-invernada-representante/` (no versionada; las capturas 02 y 05 muestran el cliente y la sociedad elegidos).
- No se creó ninguna tropa, sociedad, establecimiento ni cliente y no se subieron archivos. Toda petición `crearLote` quedó bloqueada durante la exploración (0 intentos, ver `TST-AGT-007`).
- Estado: observaciones, no reglas de negocio. Este registro extiende a los del 2026-11-25 y 2026-11-27 y no los reemplaza.

### Validaciones observadas

- `VAL-AGT-008`: el envío vacío de Invernada como Representante muestra los mismos 6 mensajes que `VAL-AGT-002` (sin cambios).
  - Los mensajes ocultos empiezan con el texto `Te olvidaste de completar este dato`; al mostrarse dicen `Debe completar el campo <Label>`.
  - Clases: `.alert_input_faltante.required-{re_sociedad_vendedora, re_establecimiento, re_cantidad, re_categoria, re_raza, in_plazo_select}`.
  - Existe `.required-re_peso`, pero nunca se muestra: Peso no es obligatorio (igual que el Cliente).
  - Evidencia: `-01-empty-submit.png`.
- `VAL-AGT-009`: validación campo por campo.
  - Cada omisión informa ese campo más `Establecimiento`.
  - Sin sociedad: Sociedad + Establecimiento.
  - Completo salvo el establecimiento: sólo Establecimiento.
  - Sin cliente y con el resto completo: Sociedad + Establecimiento, sin mensaje de Cliente (`OQ-075`).
- `VAL-AGT-010`: Cantidad (`re_cantidad`).
  - `0` y sólo espacios informan `Cantidad`.
  - `-5`, `abc`, `50,5` y `99999999999` se conservan sin mensaje.
  - **Difiere** del registro Cliente del 2026-10-09 (`OQ-044`: `0` y `-5` crearon tropas), que se conserva. Puede ser una diferencia de rol o un cambio de la app. Ver `OQ-085`. Evidencia: `-05-quantity-zero.png`.
- `VAL-AGT-011`: los opcionales no validan formato.
  - Sin mensaje: Peso `abc`/`-10`/`0`, Descarte `abc`, Cabeza peso `-1`, Cabeza cantidad `x`.
  - `re_aclaracion_cliente` acepta 5000 caracteres (no tiene maxlength).
  - Ver `OQ-086`.
- `VAL-AGT-012`: los mensajes corregidos persisten. Raza y Cantidad siguieron visibles tras corregir el campo, antes y después de reenviar (2 de 2 corridas). En Faena (`VAL-AGT-007`) fue inconsistente. Nueva evidencia para `OQ-049`: `-02-only-establishment-missing.png`, `-04-breeds-and-stale-messages.png`.

### Flujos y dependencias

- `FL-AGT-005`: las dependencias como Representante coinciden con la línea base del Cliente.
  - Las 16 categorías muestran exactamente los campos y radios de `CATEGORY_FIELD_CASES`.
  - Destetados → `in_fecha_destete`; Capados → `in_fecha_capado`.
  - Zona Lucha/Sucia muestra `si/no_garrapata` y `si/no_miomio`; Limpia los oculta.
  - `si_plan` no agrega campos (`OQ-050`).
  - Tipo de servicio (Vacas preñadas), sin opción marcada al inicio:
    - Inseminación → `in_fecha_servicio` + `fijo`/`deteccion`, con `#fijo` marcado.
    - Natural → `in_fecha_servicio2` y oculta fijo/detección.
    - Inseminación + repaso → `in_inicio_repaso`, `in_fin_repaso`, `in_toro_raza_repaso`, `in_toro_origen_repaso`.
  - Evidencia: `-03-dependencies.png`.
- `FL-AGT-006`: razas.
  - Sin raza elegida, `+ Agregar otra raza` (`.btn_agregar_listado.agr_raza`) pasa de 1 → 2 → 3 → 3 selects; el botón sigue visible.
  - Se permiten razas duplicadas.
  - Igual que Faena como Representante (`FL-AGT-004`, `OQ-083`).
  - Elegir sólo `re_raza2` sigue informando `Raza`.
  - Evidencia: `-04-breeds-and-stale-messages.png`.
- `FL-AGT-007`: con `Otro` en `#plazo_select` **no** aparece `input[name=in_plazo]` (placeholder `Ingrese el plazo`) y el envío no pide detalle. Ver `OQ-087`.
- `FL-AGT-008`: tiempos de la cascada.
  - Las sociedades cargan en ~0,5 s (sin cambios).
  - `#estab_soc` se ve en <0,5 s. **Difiere** de `FL-AGT-002` (~2,5 s), que se conserva.
  - Al cambiar de cliente, las sociedades del cliente anterior siguen listadas <250 ms antes de reiniciarse. La espera debe confirmar la lista nueva.

### Equivalencias de vista

- `MAP-AGT-004`: Invernada legacy, Representante frente a Cliente.
  - El Representante agrega `#idClienteRepresentante` (`re_usuario`), `.agr_cliente` (`+ Nuevo Cliente`) y los ocultos `re_representante` / `re_generado_por`. Estos vienen con valores internos precargados; no registrarlos.
  - El botón de envío es `div.btn_agregar_listado.btn_ofrecer.env`, con texto `Ofrecer Tropa`.
  - **Difiere**: `#categoriasSelect` tiene 16 opciones reales, **sin MEJ** (el Cliente tenía 17, con MEJ). Ver `OQ-088`.
  - **Difiere**: `re_raza` tiene **22** razas (el registro Cliente dice 23). `re_raza2`/`re_raza3` empiezan con `Seleccionar` (value 0), no con una opción vacía. Ver `OQ-089`.
  - Coinciden con el Cliente: Plazo de venta (7 opciones), Estado Corporal (2 a 5 de a 0,5; los value son ids) y las etiquetas de servicio.

### Ambiente y procedimientos de testing

- `TST-AGT-006`: estado de los datos al 2026-11-30, **sin cambios** respecto de `TST-AGT-004`; AGT-06 (envío completo) queda como `missing_authorized_data`. Pasada a la sección «Datos de stage del Representante».
- `TST-AGT-007`: técnica segura de exploración. En Playwright MCP, un `page.context().route('**/modulo_crearLote/**', abort)` con contador bloquea cualquier alta accidental (0 intentos el 2026-11-30).
  - Sólo aplica a la exploración. Los specs Cypress mantienen el intercept pasivo (`TST-AGT-005`).

### Preguntas abiertas

- Nuevas: `OQ-085` a `OQ-089`.
- Con nueva evidencia fechada: `OQ-049`, `OQ-050`, `OQ-073`, `OQ-075` y `OQ-083`.

### Ejecución Cypress — 2026-11-30

- Se ejecutaron `cypress/e2e/ofrecimientos-invernada-representante/representante-invernada-validaciones.cy.js` (12 tests) y `representante-invernada-dependencias.cy.js` (6 tests) contra stage como Representante. Pasaron los 18 y ningún test registró un POST `crearLote`.
- Regresión tras generalizar los helpers del Representante: Faena Representante (23) y la cascada de Invernada (6) siguen pasando.
- Evidencia: videos locales de Cypress bajo `artifacts/cypress/videos/`.

## Registro acumulativo — 2026-12-01: formulario de Faena React (AGT-04)

- Ambiente `https://stage.dcac.ar/` → `https://react-stage.dcac.ar/`, rol Representante (`USER_AGENT`, MCP `agent`).
- Fuente: exploración UI black-box con Playwright MCP (`config/ofrecimientos-faena-react-representante.yaml`).
- Plan: `specs/ofrecimientos-faena-react-representante.md` (TC-AGT-075..102; aprobado el 2026-12-01, con oráculos ajustados tras el healing).
- Evidencia: `artifacts/exploration/ofrecimientos-faena-react-representante/ofrecimientos-faena-react-representante-01..11-*.png` (no versionada; las 03, 04 y 09 muestran nombres).
- No se creó tropa, sociedad ni establecimiento: 0 peticiones no-GET a `api.dcac.ar`.
- Estado: observaciones, no reglas de negocio. Extiende los registros anteriores.

### Equivalencias de vista
- `MAP-AGT-005`: Faena React, Representante frente a Cliente (2026-09-03).
  - El Representante agrega `Cliente` (`#customers`, opciones `[name="customers"]`, sin alta — corregido, ver «Correcciones a la exploración» del 2026-12-01 tarde: sí existe `+ Agregar nuevo cliente`). Al cargar, `#society` y `#establishment` tienen la clase `disabled`.
  - Al elegir una sociedad aparecen las etiquetas `Provincia` y `Partido` (con `-`).
  - Coinciden con el Cliente: los ids de los campos y los formularios inline de alta.
  - Categoría: 29 opciones, **con MEJ** (difiere de Invernada legacy del Representante, `OQ-088`).
  - Razas: 22 en grupos (Cruza, Otros).
  - Texto del disparador de razas: `Seleccionar (3 como máximo)`; el registro del Cliente decía `Seleccionar (máx. 3)` (precisado: el texto sólo se ve con 0 razas, ver «Disparador de razas» del 2026-12-01 tarde).

### Flujos observados
- `FL-AGT-009`: acceso.
  - `Cotizar` (`#btn_vender`) del header legacy y el `Cotizar` del header React llevan a `/__dcac/venderHacienda` (sólo legacy).
  - `react-stage/cotizar/faena` sin transferencia de sesión redirige a `/login`.
  - Con `DCP REACT` (→ `/inicio`) y luego la ruta directa, el formulario abre.
  - En Operaciones (React), los encabezados `Faena` y `Nueva Operación` reflejan la ruta actual; no llevan al formulario (`OQ-094`).
- `FL-AGT-010`: cascada React.
  - 1 de 6 clientes carga sociedades (2), en menos de 1 s.
  - Un cliente sin sociedades deja `#society` habilitado sólo con `+ Agregar nueva sociedad`.
  - Al cambiar de cliente, Sociedad vuelve a `Seleccionar` y Establecimiento a `disabled`; al cambiar de sociedad, Establecimiento se reinicia. **Difiere de legacy** (`OQ-074`).
- `FL-AGT-011`: reglas condicionales.
  - `De Campo` deshabilita y vacía `#confinementDays` (legacy conservaba el valor, `OQ-082`).
  - Con Feedlot, Días de encierre es obligatorio.
  - Balanza `Establecimiento` quita `#distancia` del DOM (`OQ-091`, cerrada el 2026-12-04: cambio funcional vigente).
- `FL-AGT-012`: razas.
  - Máximo 3: el disparador desaparece (precisado: con 3 razas se elimina la lista `ul`/`li`, ver «Disparador de razas» del 2026-12-01 tarde).
  - La raza elegida sale de la lista, así que no hay duplicados (**difiere de legacy**, `OQ-083`).
  - Se quita con `[title="Remover"]`.
  - La lista queda abierta, intercepta clics y Escape no la cierra; se cierra con un nuevo clic en el disparador.

### Validaciones observadas
- `VAL-AGT-013`: envío vacío. 16 `Este campo es obligatorio` (incluido **Cliente**) más `Debe haber al menos una raza` (corregido, ver `VAL-AGT-019`: se ven 13, porque Cliente, Sociedad y Establecimiento quedan ocultos). Sin mensaje en Días, Disponibilidad ni Aclaraciones. Sin POST. Evidencia `-05`.
- `VAL-AGT-014`:
  - Tropa completa sin datos de sociedad: sólo Cliente, Sociedad y Establecimiento.
  - Con cliente y sociedad: sólo Establecimiento; la ruta no cambia y no hay POST. Evidencia `-09`.
- `VAL-AGT-015`: máscaras.
  - Las letras no se aceptan (campo vacío + obligatorio).
  - `0`→`1`, negativos→positivos, Cantidad `50,5`→`505`, máximo 4 dígitos.
  - Desbaste: admite `100` y coma decimal; `150`→`15`. Distancia `999999`→`9.999` (`OQ-090`).
- `VAL-AGT-016`: pesos con rango estricto mín < prom < máx. Mensajes `Debe ser menor que el peso promedio` / `máximo` y `Debe ser mayor que el peso mínimo` / `promedio`. Evidencia `-07`.
- `VAL-AGT-017`:
  - `#dateCarga` viene precargada con hoy + 2 (`OQ-092`, cerrada el 2026-12-04: comportamiento funcional vigente) y usa un modal con Cancelar/Confirmar.
  - Hoy se puede elegir; un día pasado no cambia el valor.
  - `#comentario` se corta en 500 y el contador muestra `500/500`. Evidencia `-08`.
- `VAL-AGT-018`: los mensajes se revalidan en vivo al cambiar un campo (difiere de legacy, `OQ-049`). Excepción: el de Cliente sigue hasta que cambia otro campo (`OQ-093`).

### Ambiente y procedimientos de testing
- `TST-AGT-008`: la automatización entra con login legacy → clic en `DCP REACT` (href con `token` / `refresh_token` / `callback_url`; no registrarlo, `TST-AGT-002`) → `cy.origin(react-stage)` → `/cotizar/faena`.
- `TST-AGT-009`: `.sc-hynwKY` (selector de razas de `FaenaReactOfferPage`) ya no existe. Además, `fillOffer` completa `#distancia` después de Balanza `Establecimiento`, que hoy lo quita. Hay que corregir el POM y volver a correr la suite del Cliente. Evitar los hashes `sc-*`.
  - Actualización 2026-12-04: el POM ya está corregido (a76a6aa). No usa hashes `sc-*`: ubica el selector de razas por la etiqueta `Raza(s) de la tropa`, y no completa `#distancia` con Balanza `Establecimiento` (`OQ-091`, cerrada). **Pendiente:** correr la suite del Cliente en un entorno de alta.
- `TST-AGT-010`:
  - Datos sin cambios respecto de `TST-AGT-006`; el envío completo (TC-AGT-099) queda como `missing_authorized_data`. Pasada a la sección «Datos de stage del Representante».
  - Consola: error CORS en `cliente-stage.dcac.ar/reload_session.php` desde react-stage; no bloquea.
  - Exploración segura: `context.route` aborta los no-GET a `modulo_crearLote`, `v1/MisOperaciones/**` y `**/ofrecimiento**`.

### Preguntas abiertas
- Nuevas: `OQ-090` a `OQ-096`.
- Con nueva evidencia fechada: `OQ-073`, `OQ-074`, `OQ-075`, `OQ-083`, `OQ-084`.

## Registro acumulativo — 2026-12-01 (tarde): ajustes observados en Cypress durante el healing de AGT-04

- Fuente: corridas Cypress de `cypress/e2e/ofrecimientos-faena-react-representante/` (logs `artifacts/reports/iter4-representante-react-healed.log` y `-final.log`; evidencia `artifacts/reports/evidence/heal-TC-AGT-084-*`).
- Estado: observaciones, no reglas de negocio. Corrigen parte de la exploración MCP de la mañana; las entradas anteriores se conservan tal cual.

### Correcciones a la exploración (`MAP-AGT-005`, `VAL-AGT-013/014`, `FL-AGT-012`)
- **`+ Agregar nuevo cliente`:** `#customers` sí ofrece una opción de alta (`.add`), listada primero. `MAP-AGT-005` decía "sin alta". TC-AGT-078 verifica 6 clientes reales + esa opción.
- **Mensajes ocultos en la cascada (`VAL-AGT-019`):** los nodos de mensaje de cada campo existen desde que carga el formulario, con `visibility: hidden`.
  - Envío vacío: Cliente (nodo vacío), Sociedad y Establecimiento (texto `Este campo es obligatorio`) quedan ocultos; se ven 13 mensajes, no 16.
  - Tropa completa sin cascada: sólo Cliente es visible; Sociedad y Establecimiento deshabilitados siguen ocultos.
  - Con sociedad elegida, el mensaje de Establecimiento sí es visible (TC-AGT-086).
  - La exploración contó texto oculto. Pregunta abierta: `OQ-097` (unificada en `OQ-093` el 2026-12-04).
- **Disparador de razas:** `Seleccionar (3 como máximo)` es texto visible dentro de la caja del picker (el hermano siguiente de la etiqueta `Raza(s) de la tropa`) y sólo aparece con 0 razas. Con 1 o 2 razas la caja muestra sólo chips; con 3 se elimina la lista `ul`/`li`; al quitar un chip vuelve la lista, no el texto.
- **Encabezado de `/operacion/faena/venta`:** dos `p` hoja, `Operaciones` y `Venta para faena`, sin guion (el registro de la mañana decía `Operaciones - Venta para faena`).

### Selectores observados
- Etiquetas: clase semántica `.InputSelect-label`, en `p` (dropdowns y botones) o `label` (Cantidad, pesos, Desbaste, Distancia, Días de encierre). Texto exacto, sin asterisco; la unidad (Cabezas/kg/%/km/Días) es un nodo aparte dentro del control.
- Las opciones de los dropdowns custom se renderizan dentro del control aun cerrado: buscar acotado al control y filtrar `:visible`. La lista de clientes llega async (antes sólo aparece el `.add`).
- `/inicio` (React): título `Inicio`.

### Procedimientos de testing
- `TST-AGT-011`: después del clic en `DCP REACT`, esperar el título `Inicio` antes de navegar. Si se sale de `/inicio` antes de que React tome la sesión (`reload_session.php`), `/cotizar/faena` redirige a `/login`. Complementa `TST-AGT-008`.
- `TST-AGT-012`: las capturas automáticas por fallo de Cypress usan el modo `runner` aunque `Cypress.Screenshot.defaults({ capture: 'viewport' })` esté configurado: incluyen el Command Log y la barra de URL del runner. Con una falla forzada justo después del clic en `DCP REACT` (Representante, 2026-12-14, spec temporal no versionado), la captura mostró el `token`, el `refresh_token` y el `callback_url` completos en la línea `(new url)` del Command Log y en la barra de URL; el Command Log mostró además un request de analytics con el nombre del usuario. El reporte Markdown de fallos no los incluyó. La captura se borró. Complementa `TST-AGT-002`: `capture: 'viewport'` no alcanza para las capturas de fallo. Protección aplicada el 2026-12-14 y verificada con la misma falla forzada: `screenshotOnRunFailure: false` más un `afterEach` en `cypress/support/e2e.js` que, ante un fallo, toma `cy.screenshot({ capture: 'viewport' })` (sólo la app, sin barra de URL ni Command Log; funciona aunque la app esté en `react-stage`), y `video: true` con borrado en `after:spec` y `after:run` de los videos de `cypress/e2e/ofrecimientos-faena-react*/` (incluido el `-compressed.mp4` que deja el post-procesamiento).
- Capturas: el Command Log de Cypress puede mostrar la URL de `DCP REACT` con `token`/`refresh_token` en las capturas de fallo. Mitigación aplicada: `Cypress.Screenshot.defaults({ capture: 'viewport' })` en `cypress/support/e2e.js`; se borraron las capturas acumuladas en `artifacts/cypress/screenshots/`.

## Índice de preguntas abiertas del Representante (al 2026-12-04)

Estado tras la revisión de la Iteración 5. El detalle está en `open-questions.md`; los apartados «Preguntas abiertas» de cada registro se conservan como historial.

| OQ | Tema | Estado |
| --- | --- | --- |
| `OQ-040` | `Clientes` y `DCP REACT` para el Agente | Cerrada: superada por `OQ-072` |
| `OQ-049` | Limpieza de mensajes en legacy (`VAL-AGT-007`, `VAL-AGT-012`) | Abierta: pendiente Producto/Dev |
| `OQ-050` | Plan sanitario = Sí no agrega campos (`FL-AGT-005`) | Abierta: pendiente Producto/Dev |
| `OQ-072` | `DCP REACT` para el Representante (`MAP-AGT-001`) | Cerrada: confirmada |
| `OQ-073` (+ `OQ-076`) | Clientes sin sociedades ni establecimientos cargables; sociedades sin nombre en Clientes | Abierta: bloqueante de datos de stage |
| `OQ-074` | Establecimiento al cambiar de cliente (legacy vs React) | Abierta: pendiente Producto/Dev |
| `OQ-075` | Cliente obligatorio y cascada antes de elegir cliente | Abierta: pendiente Producto/Dev |
| `OQ-077` | `Performance` / `Resultados_rep` | Cerrada: exclusivo del Representante |
| `OQ-078` | Google Analytics envía el nombre visible como `uid` | Abierta: pendiente Producto/Dev, hallazgo de privacidad |
| `OQ-079` | Formato de `ng_peso` (`VAL-AGT-004`) | Abierta: pendiente Producto/Dev |
| `OQ-080` | Formato de opcionales de Faena legacy (`VAL-AGT-005`) | Abierta: pendiente Producto/Dev |
| `OQ-081` | Fecha pasada tipeada (`VAL-AGT-006`) | Cerrada: datepicker/herramienta |
| `OQ-082` | Días de encierre oculto conserva valor (`FL-AGT-003`) | Abierta: pendiente Producto/Dev |
| `OQ-083` | Razas sin previa y duplicadas en legacy (`FL-AGT-004`, `FL-AGT-006`) | Abierta: pendiente Producto/Dev |
| `OQ-084` (+ `OQ-096`) | Dónde ve el Representante la tropa creada | Abierta: pendiente Producto (bloquea TC-AGT-050/051) |
| `OQ-085` | Cantidad `0` en Invernada (contradice `OQ-044`) | Abierta: pendiente Producto/Dev |
| `OQ-086` | Formato de opcionales de Invernada (`VAL-AGT-011`) | Abierta: pendiente Producto/Dev |
| `OQ-087` | Plazo `Otro` sin `in_plazo` (`FL-AGT-007`) | Abierta: pendiente Producto/Dev |
| `OQ-088` | Invernada sin MEJ para el Representante (`MAP-AGT-004`) | Abierta: pendiente Producto/Dev |
| `OQ-089` | Catálogo de razas de Invernada (`MAP-AGT-004`) | Abierta: pendiente Producto/Dev |
| `OQ-090` | Normalización numérica en React (`VAL-AGT-015`) | Abierta: pendiente Producto/Dev |
| `OQ-091` | Balanza `Establecimiento` quita `#distancia` (`FL-AGT-011`) | Cerrada: cambio vigente en React |
| `OQ-092` | `#dateCarga` = hoy + 2 (`VAL-AGT-017`) | Cerrada: comportamiento vigente en React |
| `OQ-093` (+ `OQ-097`) | Mensajes de la cascada en React (`VAL-AGT-018`, `VAL-AGT-019`) | Abierta: posible defecto UI menor |
| `OQ-094` | Faena React sin entrada de menú (`FL-AGT-009`) | Abierta: pendiente Producto/Dev |
| `OQ-095` | Días de encierre con `Racionada` | Abierta: pendiente Producto/Dev |
