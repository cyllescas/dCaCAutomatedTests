# Sistema Agentic QA — deCampoACampo

## Propósito

Este repositorio contiene una capa de QA black-box para `https://stage.dcac.ar/`.
Claude Code coordina la exploración y Cypress ejecuta pruebas reproducibles. La
automatización existente en `cypress/` es parte del producto del repositorio y
debe extenderse, no reemplazarse.

## Reglas de trabajo

- Usar sólo comportamiento observable de la aplicación, requisitos y `knowledge/`.
- No asumir reglas que estén listadas como preguntas abiertas.
- Mantener los selectores dentro de Page Objects y la intención funcional dentro de specs.
- Priorizar login, roles/permisos, ofertas, cotizaciones, CI/CD y Viaje Inmediato.
- No acceder a código interno, APIs privadas ni base de datos del SUT como parte de pruebas UI.
- Si se usa la documentación SQL, ejecutar únicamente `SELECT` en un ambiente autorizado.
- No exponer ni hardcodear credenciales; usar variables de entorno o configuración local ignorada.
- Un fallo automatizado no es automáticamente un defecto de aplicación: analizar evidencia y ambiente.

## Flujo Agentic QA

`config/<feature>.yaml` → planner → plan Markdown revisable → aprobación humana →
generator → `cypress/e2e/<feature>/*.cy.js` → Cypress → healer/análisis si falla.

El planner debe generar planes en español e incluir un `Automation Handoff` en
inglés con selectores, POMs, helpers, specs relacionadas y datos requeridos.
La exploración es una compuerta obligatoria: no iniciar ni guardar el test plan
hasta que haya terminado y se hayan obtenido selectores observados para cada
caso automatizable; los casos sin selector deben quedar explícitamente como no
automatizables con su motivo. Si una carga o acción queda bloqueada más de 10
minutos (600000 ms), informar el error en consola, proponer una solución para
aprobación humana, cerrar el navegador y detener el flujo sin guardar el plan.
Cerrar también el navegador al finalizar correctamente la exploración.
No se automatiza un caso que no esté trazado a un plan aprobado.

## Datos y conocimiento

`knowledge/` es contexto funcional. Cargar sólo los archivos necesarios y
consultar `open-questions.md` antes de asumir comportamiento. Los procedimientos
de testing no son reglas de producción. No agregar secretos, resultados de BD ni
identificadores reales a fixtures compartidos.
Los hallazgos nuevos de exploración deben persistirse en `knowledge/` siguiendo
`knowledge/knowledge-capture.md`, con evidencia y trazabilidad. Si aún no están
confirmados, deben registrarse como preguntas abiertas o procedimientos de
testing, no como reglas de negocio.

## Evidencia

Guardar screenshots, videos y reportes locales bajo `artifacts/`. Los reportes
de fallos deben clasificarse inicialmente como `UNKNOWN` hasta analizarse.

## Orquestación

El flujo se dispara con `/qa-flow config/<feature>.yaml` (ver
`.claude/commands/qa-flow.md`). Subagentes en `.claude/agents/`
(`playwright_test_planner`, `playwright_test_generator`, `playwright_test_healer`)
y skills en `.claude/skills/`. El servidor MCP `playwright-test` está definido
en `.mcp.json`. Los contratos se validan con `npm run qa:validate`.

## Trabajar contra servicios de DCAC: reglas para el agente

Aplica a cualquier host de la empresa y a cualquier entorno.

### Regla general

La infraestructura tiene protecciones automáticas que pueden **cortar el acceso
de tu conexión** a los servicios de la empresa. Se restablece a mano desde
Infraestructura; no hay forma de resolverlo del lado del usuario.

Lo que las dispara no es hacer algo malicioso: es la **forma** del tráfico. Un
script de diagnóstico escrito con la mejor intención la tiene igual.

### Prohibido

**1. Descubrir hosts probándolos.** Nada de recorrer nombres para ver cuáles
responden:

```bash
# NO
for h in uno dos tres; do curl -o /dev/null https://$h.dcac.ar/; done
```

Que un nombre resuelva **no significa que haya un servicio detrás**. La lista de
hosts se pide; no se descubre.

**2. Probar nombres inventados** para ver qué contesta la infraestructura cuando
algo no existe.

**3. Reintentar un 404.** Un 404 no se arregla reintentando: la URL está mal o el
servicio no es ese. Al primero, parar. Revisar también que ningún cliente HTTP,
test, healthcheck o script tenga reintentos automáticos sobre respuestas 4xx.

**4. Herramientas de descubrimiento o escaneo**, de cualquier tipo (puertos,
rutas, endpoints, subdominios, fuzzers), contra cualquier host de la empresa.
Staging no es una excepción.

**5. Sondas propias repetitivas.** Si hay que verificar que algo está arriba: un
request, a un host conocido, y listo. Nada de loops.

### Qué hacer en su lugar

| Necesidad | Cómo se resuelve |
|---|---|
| Saber si existe un host o un servicio | Preguntar en `#devops-support` |
| Saber si un servicio está arriba | Un request a su host real y conocido |
| Un endpoint da 404 y debería andar | Parar y preguntar, con la URL exacta |
| Hablar con una API desde la terminal | Ver la sección siguiente |

### APIs detrás del login

Varios servicios internos están detrás de autenticación de Google. Desde el
navegador funcionan; desde `curl`, desde un script o desde código sin sesión
devuelven un **redirect al login**.

Ese redirect **no es un error del servicio ni un problema de permisos**, y no hay
que buscarle la vuelta probando rutas ni hosts alternativos: ahí es donde el
tráfico empieza a parecerse a un escaneo. Para acceso programático se pide el
mecanismo correspondiente en `#devops-support`, explicando qué se necesita hacer.

### Si el acceso deja de funcionar

1. **Parar.** No reintentar.
2. **No cambiar de red ni de conexión para seguir probando.**
3. Avisar en `#devops-support` (desde el celular si hace falta) con la hora
   aproximada y, sobre todo, **qué comando se estaba corriendo**. Con eso se
   resuelve rápido; sin eso, no.
