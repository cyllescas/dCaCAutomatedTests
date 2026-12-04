// DVEF-PERM-01 — Acceso sin sesión o con otro rol (specs/digitalizacion-faena.md, MAP-DVEF-009).
// Observed 2026-12-04: without a session the React form redirects to /login; the agent user has no
// "Digitalizar Venta" entry. Admin access to the client form was not explored.
import { credentialsFor, loginWithSession, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import { assertFormRequiresSession, assertNoDigitalizationMenu } from '../../support/helpers/digitalizacion_faena_helper'

const agentCredentials = credentialsFor('TEST_AGENT_USERNAME', 'TEST_AGENT_PASSWORD')

describe('DVEF permisos @faena @digitalizacion @dvef @regression', () => {
  it('DVEF-PERM-01: sin sesión, el formulario redirige al login', () => {
    assertFormRequiresSession()
  })

  it('DVEF-PERM-01: el usuario agente no tiene Digitalizar Venta en el menú', function () {
    skipWhenCredentialsAreMissing(this, agentCredentials, 'agente')
    loginWithSession(agentCredentials.username, agentCredentials.password, 'agent')
    assertNoDigitalizationMenu()
  })
})
