// DVEF-01 — Ingreso, beneficios y condiciones (specs/digitalizacion-faena.md).
// The commission in the conditions text is read, not fixed: it is the one configured in Admin (OQ-DVEF-c).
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
