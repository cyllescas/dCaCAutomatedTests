# Digitalización de venta de faena (DVEF) — pedido

Fuente: ticket del pedido (proyecto "Digitalización VEF", 91 tickets) y Figma
"Beneficios - Faena - Ventas". Transcripto el 2026-11-24. Es descripción del
pedido, no comportamiento confirmado: la exploración confirma o corrige cada
punto antes de automatizar, y lo no confirmado se registra en
`knowledge/open-questions.md`.

## Roles

- Cliente vendedor.
- Admin: legajo y confirmación al comprador.

## Entrada

`https://stage.dcac.ar` → header u `Operaciones` > "Digitalizar venta" > Faena
→ formulario de 2 pasos (React).

## Flujo esperado según el proyecto

1. Operaciones > "Digitalizar venta" (también en el header) > Faena.
2. Modal de beneficios.
3. Mensaje de condiciones (comisión 1%, variable por sociedad).
4. Formulario de 2 pasos.
5. Mensaje de éxito.
6. Mis Operaciones.

- El canal queda como "Directo / Consignataria / <consignataria>" (el ticket
  nombra una consignataria concreta; no se hardcodea en tests).
- Flete a cargo de dCaC → la tropa pasa a **Vendidas**.
- Flete propio → la tropa pasa a **A cargar**.

## Subtareas

| ID | Subtarea | Alcance |
|---|---|---|
| DVEF-01 | Ingreso y modal de beneficios | sprint |
| DVEF-02 | Paso 1 — Nueva venta | sprint |
| DVEF-03 | Paso 2 — Condiciones de venta | sprint |
| DVEF-04 | Buscador de matrícula compradora y frigorífico | sprint |
| DVEF-05 | Alta completa y mensaje de éxito | sprint |
| DVEF-06 | Mis Operaciones de tropas digitalizadas | sprint |
| DVEF-07 | Confirmación al comprador y cancelar venta | sprint |
| DVEF-08 | Comisión y legajo | stretch |
