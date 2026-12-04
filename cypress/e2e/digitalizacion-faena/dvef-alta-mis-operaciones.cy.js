// DVEF-05 / DVEF-06 / DVEF-008 — Alta completa, mensaje de éxito y verificación en Admin
// (specs/digitalizacion-faena.md). Each test creates a REAL digitalized sale in stage (authorized,
// TST-DVEF-003): it uses a unique "QA DVEF <timestamp>" clarification and is NOT retired, so it stays visible
// in the client's Mis Operaciones (indicated by the user on 2026-12-04).
// - DVEF-007-03 (Eliminar → Dar de baja / No Concretada): probado a mano el 2026-12-04; el usuario pidió no
//   ejecutarlo en cada corrida. Helpers disponibles: dropSaleInAdmin / markNoConcretadaInAdmin.
// The sale is verified in the Admin views (listing with the "DIGITALIZACIÓN" tag and legajo), as indicated
// by the user on 2026-12-04, and in the client's Mis Operaciones when DVEF_SELLER_SOCIETY fixes the seller
// society (the client sees the tropas of the society it operates with, OQ-DVEF-l).
// Not automated (reasons from the approved plan):
// - DVEF-006-03 (canal "Directo / Consignataria / …"): blocked_by_open_question, OQ-DVEF-d.
// - DVEF-007-01 (confirmación al comprador por admin): missing_observed_selector, OQ-DVEF-g.
// - DVEF-007-02 (cancelar venta desde el cliente): blocked_by_open_question, OQ-DVEF-f.
// - DVEF-007-03 desde Tropas Cargadas: missing_authorized_data (las ventas del test no llegan a Cargadas;
//   probado a mano el 2026-12-04 con #122715 y #120856).
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  assertRedirectedToState,
  assertSoldLegajoInAdmin,
  assertTropaInClientMisOperaciones,
  assertTropaInAdminListing,
  fillStep2,
  goToMisOperaciones,
  observeSaleCreation,
  openStep2,
  skipWhenDatesCrossMonth,
  skipWhenSearchTermsMissing,
  skipWhenSellerSocietyMissing,
  startAdminSession,
  startClientSession,
  submitAndCaptureId,
} from '../../support/helpers/digitalizacion_faena_helper'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')
const adminCredentials = credentialsFor('TEST_ADMIN_USERNAME', 'TEST_ADMIN_PASSWORD')

function prepareSale(testContext) {
  skipWhenCredentialsAreMissing(testContext, credentials, 'cliente')
  skipWhenCredentialsAreMissing(testContext, adminCredentials, 'admin')
  skipWhenSearchTermsMissing(testContext)
  skipWhenSellerSocietyMissing(testContext)
  skipWhenDatesCrossMonth(testContext)
  startClientSession(credentials)
  observeSaleCreation()
}

describe('DVEF alta con flete a cargo de dCaC @faena @digitalizacion @dvef @regression @smoke', () => {
  beforeEach(function () {
    prepareSale(this)
  })

  it('DVEF-005-01 / DVEF-006-01 / DVEF-008-01 / DVEF-008-02: alta con flete dCaC muestra éxito, se ve en Vendidas del cliente y de Admin con el cartel de digitalización y su legajo tiene comisión 1', () => {
    openStep2()
    fillStep2({ coordinateTrip: true })
    submitAndCaptureId()
    goToMisOperaciones()
    assertRedirectedToState('vendido')
    assertTropaInClientMisOperaciones('vendido')
    startAdminSession(adminCredentials)
    assertTropaInAdminListing('vendido')
    assertSoldLegajoInAdmin()
  })
})

describe('DVEF alta con flete propio @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    prepareSale(this)
  })

  it('DVEF-005-02 / DVEF-006-02: alta con flete propio muestra éxito y se ve en A cargar del cliente y en Tropas a Cargar de Admin con el cartel de digitalización', () => {
    openStep2()
    fillStep2({ coordinateTrip: false })
    submitAndCaptureId()
    goToMisOperaciones()
    assertRedirectedToState('a-cargar')
    assertTropaInClientMisOperaciones('a-cargar')
    startAdminSession(adminCredentials)
    assertTropaInAdminListing('a-cargar')
  })
})

describe('DVEF alta con A retirar @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    prepareSale(this)
  })

  // OQ-DVEF-e answered by observation (2026-12-04, #123055): "A retirar" lands in A cargar.
  it('DVEF-005-03: alta con A retirar muestra éxito y se ve en A cargar del cliente y en Tropas a Cargar de Admin', () => {
    openStep2()
    fillStep2({ pickUp: true })
    submitAndCaptureId()
    goToMisOperaciones()
    assertRedirectedToState('a-cargar')
    assertTropaInClientMisOperaciones('a-cargar', { pickUp: true })
    startAdminSession(adminCredentials)
    assertTropaInAdminListing('a-cargar')
  })
})
