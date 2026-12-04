// DVEF-02 — Paso 1: Nueva venta (specs/digitalizacion-faena.md). No sale is created here.
// Not automated (reasons from the approved plan):
// - DVEF-002-06 ("undefined" option in Razón Social): blocked_by_open_question, OQ-DVEF-i.
// DVEF-002-04 is a characterization of the observed limits, not a business rule (OQ-DVEF-j).
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  DVEF_TEXTS,
  assertButtonsVisible,
  assertCategoryOptionsInclude,
  assertFieldDisabled,
  assertLocationPlaceholder,
  assertOnStep1,
  assertRaceIsSingleChoice,
  assertRequiredMessageCount,
  assertTextVisible,
  assertTypedValues,
  fillStep1,
  goToStep2,
  openDigitalizacionForm,
  pressNext,
  selectSocietyWithEstablishment,
  startClientSession,
  typeIntoField,
} from '../../support/helpers/digitalizacion_faena_helper'
import {
  DVEF_CATEGORY_SAMPLES,
  DVEF_DESTINATIONS,
  DVEF_STEP1_BOUNDARIES,
  DVEF_STEP1_REQUIRED_COUNT,
} from '../../support/data/digitalizacion_faena_data'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')

describe('DVEF paso 1 - Nueva venta @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'cliente')
    startClientSession(credentials)
    openDigitalizacionForm()
  })

  it('DVEF-002-01: Siguiente sin datos muestra los 8 obligatorios y no avanza', () => {
    pressNext()
    assertRequiredMessageCount(DVEF_STEP1_REQUIRED_COUNT)
    assertOnStep1()
  })

  it('DVEF-002-02: Sociedad habilita Establecimiento y el establecimiento completa Provincia y Partido', () => {
    assertFieldDisabled('establishment', true)
    assertLocationPlaceholder('Provincia', true)
    assertLocationPlaceholder('Partido', true)
    selectSocietyWithEstablishment()
    assertFieldDisabled('establishment', false)
    assertLocationPlaceholder('Provincia', false)
    assertLocationPlaceholder('Partido', false)
  })

  it('DVEF-002-03: con De Campo, Días de encierre queda deshabilitado y se avanza sin él', () => {
    fillStep1({ termination: 'De Campo' })
    assertFieldDisabled('confinementDays', true)
    goToStep2()
  })

  it('DVEF-002-03: con Feedlot, Días de encierre es obligatorio y acepta 0', () => {
    fillStep1({ termination: 'Feedlot' })
    pressNext()
    assertTextVisible(DVEF_TEXTS.required)
    assertOnStep1()
    typeIntoField('confinementDays', '0')
    goToStep2()
  })

  it('DVEF-002-04: Cabezas y Peso conservan sólo dígitos, mínimo 1 y hasta 4 dígitos', () => {
    assertTypedValues('heads', DVEF_STEP1_BOUNDARIES)
    assertTypedValues('weight', DVEF_STEP1_BOUNDARIES)
  })

  it('DVEF-002-05: opciones de Categoría, Raza de selección única y botones de Destino', () => {
    assertCategoryOptionsInclude(DVEF_CATEGORY_SAMPLES)
    assertRaceIsSingleChoice()
    assertButtonsVisible(DVEF_DESTINATIONS)
  })
})
