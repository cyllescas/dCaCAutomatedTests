// DVEF-01 — Ingreso, beneficios y condiciones (specs/digitalizacion-faena.md).
// Not automated (reasons from the approved plan):
// - DVEF-001-02 (standalone header button mentioned by the ticket): blocked_by_open_question, OQ-DVEF-a.
// - DVEF-001-03 (commission variation by society): blocked_by_open_question, OQ-DVEF-c.
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  DVEF_TEXTS,
  assertBenefitsScreen,
  assertTextVisible,
  continueBenefits,
  openFromOperaciones,
  openFromReactHeader,
  startClientSession,
} from '../../support/helpers/digitalizacion_faena_helper'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')

describe('DVEF ingreso, beneficios y condiciones @faena @digitalizacion @dvef @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'cliente')
    startClientSession(credentials)
  })

  it('DVEF-001-01: Operaciones > Digitalizar Venta > Faena abre la pantalla de beneficios en React', () => {
    openFromOperaciones({ click: true })
  })

  it('DVEF-001-02: el menú del header React lleva a Digitalizar Venta > Faena', () => {
    openFromOperaciones()
    openFromReactHeader()
  })

  it('DVEF-001-03: la pantalla de beneficios muestra los servicios y el costo, y Continuar abre el formulario', () => {
    openFromOperaciones()
    assertBenefitsScreen()
    continueBenefits()
    assertTextVisible(DVEF_TEXTS.formTitle)
  })
})
