// DVEF-09 — Digitalizar desde una tropa no concretada (specs/digitalizacion-faena.md, approved 2026-12-07).
// Runs with the transport user, who has No concretadas tropas (indicated by the user). No sale is created:
// the cases stop before "Finalizar". The tropa is the first card of the tab (no fixed id).
// Not automated (reasons from the approved plan):
// - DVEF-009-05 (finalize and fate of the original tropa): blocked_by_open_question, OQ-DVEF-r; creates a real
//   sale and uses up one of the few No concretadas tropas.
// DVEF-009-04 is a characterization (OQ-DVEF-q), not a business rule.
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  assertDigitalizeButtonOnEveryCard,
  assertEmptiedFieldsRequired,
  assertPrefilledFieldsEditable,
  assertStep1PrefilledFromCard,
  assertStep2FromNoConcretada,
  clearHeadsAndConfinement,
  completeMissingStep1,
  digitalizeFirstNoConcretada,
  openNoConcretadas,
  pressNext,
  rememberStep1Values,
  startClientSession,
} from '../../support/helpers/digitalizacion_faena_helper'
import { DVEF_NO_CONCRETADA_USER } from '../../support/data/digitalizacion_faena_data'

const credentials = credentialsFor(DVEF_NO_CONCRETADA_USER.usernameKey, DVEF_NO_CONCRETADA_USER.passwordKey)

describe('DVEF digitalizar desde No concretadas @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'transportes')
    startClientSession(credentials)
    openNoConcretadas()
  })

  it('DVEF-009-01: cada tarjeta de No concretadas tiene el botón Digitalizar Venta', () => {
    assertDigitalizeButtonOnEveryCard()
  })

  it('DVEF-009-02 / DVEF-009-04: Digitalizar Venta abre el Paso 1 precargado con los datos de la tropa y editable', () => {
    digitalizeFirstNoConcretada()
    assertStep1PrefilledFromCard()
    assertPrefilledFieldsEditable()
  })

  it('DVEF-009-03: completando lo que falta pasa al Paso 2 con el resumen de la tropa', () => {
    digitalizeFirstNoConcretada()
    completeMissingStep1()
    rememberStep1Values()
    pressNext()
    assertStep2FromNoConcretada()
  })

  it('DVEF-009-06: Cabezas y Días de encierre vacíos son obligatorios', () => {
    digitalizeFirstNoConcretada()
    clearHeadsAndConfinement()
    pressNext()
    assertEmptiedFieldsRequired()
  })
})
