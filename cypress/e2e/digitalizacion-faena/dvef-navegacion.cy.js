// DVEF-NAV — Navegación entre pasos y abandono sin persistir (specs/digitalizacion-faena.md).
// No sale is created here: "Finalizar" is never activated.
// Not automated (reasons from the approved plan):
// - DVEF-PERM-01 (acceso sin sesión o con otro rol): missing_observed_selector, not explored.
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  assertBenefitsScreen,
  assertFieldValue,
  assertNoSaleWasCreated,
  assertStep1Kept,
  assertStep2Kept,
  continueBenefits,
  fillStep2,
  goToStep2,
  observeSaleCreation,
  openDigitalizacionForm,
  openStep2,
  pressPrevious,
  reloadForm,
  selectSocietyWithEstablishment,
  skipWhenDatesCrossMonth,
  skipWhenSearchTermsMissing,
  startClientSession,
  typeIntoField,
} from '../../support/helpers/digitalizacion_faena_helper'
import { DVEF_SALE } from '../../support/data/digitalizacion_faena_data'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')

describe('DVEF navegación entre pasos @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'cliente')
    startClientSession(credentials)
    observeSaleCreation()
  })

  it('DVEF-NAV-01: Anterior y Siguiente conservan los datos de ambos pasos', function () {
    skipWhenSearchTermsMissing(this)
    skipWhenDatesCrossMonth(this)
    openStep2()
    fillStep2({ coordinateTrip: false })
    pressPrevious()
    assertStep1Kept()
    goToStep2()
    assertStep2Kept()
    assertNoSaleWasCreated()
  })

  it('DVEF-NAV-02: recargar descarta el Paso 1 sin crear una venta', () => {
    openDigitalizacionForm()
    selectSocietyWithEstablishment()
    typeIntoField('heads', DVEF_SALE.heads)
    typeIntoField('weight', DVEF_SALE.weight)
    reloadForm()
    assertBenefitsScreen()
    continueBenefits()
    assertFieldValue('heads', '')
    assertFieldValue('weight', '')
    assertNoSaleWasCreated()
  })
})
