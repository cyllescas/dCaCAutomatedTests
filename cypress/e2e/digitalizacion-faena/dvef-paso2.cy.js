// DVEF-03 — Paso 2: Condiciones de venta (specs/digitalizacion-faena.md). No sale is created here.
// Not automated (reasons from the approved plan):
// DVEF-003-05 is a characterization of the observed limits, not a business rule (OQ-DVEF-j).
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  DVEF_TEXTS,
  assertButtonSelected,
  assertCageDatesCopied,
  assertClarificationsLimit,
  assertFaenaDateBeforeLoadIsRejected,
  assertFieldDisabled,
  assertFieldExists,
  assertOnStep2,
  assertOtherDateIsRequired,
  assertPastLoadDateAccepted,
  assertTextAbsent,
  assertTextVisible,
  assertTypedValues,
  chooseButton,
  openStep2,
  pickCageDates,
  pressFinish,
  removeCageRow,
  selectBuyerAndPlant,
  selectOption,
  skipWhenDatesCrossMonth,
  skipWhenSearchTermsMissing,
  skipWhenYesterdayIsInPreviousMonth,
  startClientSession,
  toggleEqualDates,
} from '../../support/helpers/digitalizacion_faena_helper'
import {
  DVEF_CLARIFICATIONS_LIMIT,
  DVEF_PRICE_BOUNDARIES,
  DVEF_SALE,
  DVEF_SALE_TERM_BOUNDARIES,
} from '../../support/data/digitalizacion_faena_data'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')

describe('DVEF paso 2 - Condiciones de venta @faena @digitalizacion @dvef @regression', () => {
  // Guards run before any cy.origin command: skipping after the React page is open hangs Cypress.
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'cliente')
  })

  describe('sin datos del buscador', () => {
    beforeEach(() => {
      startClientSession(credentials)
      openStep2()
    })

    it('DVEF-003-01: Finalizar sin datos muestra los obligatorios y los resúmenes de fila y jaula', () => {
      pressFinish()
      assertTextVisible(DVEF_TEXTS.required)
      assertTextVisible(DVEF_TEXTS.priceRowSummary)
      assertTextVisible(DVEF_TEXTS.cageRowSummary)
      assertOnStep2()
    })

    it('DVEF-003-02: + IVA, Kilo Carne y Puesto en planta vienen preseleccionados', () => {
      assertButtonSelected('+ IVA')
      assertButtonSelected('Kilo Carne')
      assertButtonSelected(DVEF_TEXTS.plantDelivered)
      assertButtonSelected('Final', false)
      assertButtonSelected('Kilo Vivo', false)
      assertButtonSelected(DVEF_TEXTS.pickUp, false)
    })

    it('DVEF-003-04: Otra Fecha muestra un campo obligatorio y Tipificación habilita Grasa', () => {
      chooseButton(DVEF_TEXTS.fromOtherDate)
      assertFieldExists('anotherDate', true)
      chooseButton(DVEF_TEXTS.fromFaena)
      assertFieldExists('anotherDate', false)
      assertOtherDateIsRequired()
      assertFieldDisabled('fat', true)
      selectOption('classification', DVEF_SALE.classification)
      assertFieldDisabled('fat', false)
    })

    it('DVEF-003-05: límites de Precio, Plazo de Venta y Aclaraciones', () => {
      assertTypedValues('price', DVEF_PRICE_BOUNDARIES)
      assertTypedValues('saleTerm', DVEF_SALE_TERM_BOUNDARIES)
      assertClarificationsLimit(DVEF_CLARIFICATIONS_LIMIT)
    })
  })

  describe('con fechas de carga y faena en el mes actual', () => {
    beforeEach(function () {
      skipWhenDatesCrossMonth(this)
      startClientSession(credentials)
      openStep2()
    })

    it('DVEF-003-06: agregar una jaula, copiar fechas iguales y quitarla', () => {
      chooseButton(DVEF_TEXTS.addRow, 1)
      assertTextVisible('Jaula 2')
      assertFieldExists('cage.1.typeCage', true)
      pickCageDates(0)
      toggleEqualDates()
      assertCageDatesCopied(0, 1)
      removeCageRow('Jaula 2')
      assertFieldExists('cage.1.typeCage', false)
      assertTextAbsent('Jaula 2')
    })

    it('DVEF-003-07: la fecha de faena no acepta un día anterior a la fecha de carga', () => {
      assertFaenaDateBeforeLoadIsRejected(0)
    })
  })

  describe('con fecha de carga anterior a hoy', () => {
    beforeEach(function () {
      skipWhenYesterdayIsInPreviousMonth(this)
      startClientSession(credentials)
      openStep2()
    })

    // OQ-DVEF-h answered by the user on 2026-12-04: the load date may be before today.
    it('DVEF-003-08: la fecha de carga acepta un día anterior a hoy', () => {
      assertPastLoadDateAccepted(0)
    })
  })

  describe('con matrícula y frigorífico del buscador', () => {
    beforeEach(function () {
      skipWhenSearchTermsMissing(this)
      startClientSession(credentials)
      openStep2()
    })

    it('DVEF-003-03: Puesto en planta muestra costo y coordinación; A retirar los oculta', () => {
      selectBuyerAndPlant()
      selectOption('cage.0.typeCage', DVEF_SALE.cageType)
      chooseButton(DVEF_TEXTS.plantDelivered)
      assertTextVisible(DVEF_TEXTS.estimatedCost)
      assertTextVisible(DVEF_TEXTS.coordinateQuestion)
      chooseButton(DVEF_TEXTS.pickUp)
      assertTextAbsent(DVEF_TEXTS.estimatedCost)
      assertTextAbsent(DVEF_TEXTS.coordinateQuestion)
    })
  })
})
