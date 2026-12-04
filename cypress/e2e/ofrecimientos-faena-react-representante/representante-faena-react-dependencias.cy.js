// specs/ofrecimientos-faena-react-representante.md — AGT-04 ítem 2, conditional rules of the Faena React form
// as Representante (TC-AGT-091, 092). Whether Días de encierre is required with "Racionada" is not asserted
// (OQ-095). Balanza "Establecimiento" removes Distancia (OQ-091). The React session is cached with cy.session.
// No client is chosen, so the form can never be complete: every submission must not send the offer POST.
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import { REACT_LABELS, REACT_MESSAGES } from '../../support/data/representante_data'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  assertNoReactOfferPost,
  observeNoReactOfferPost,
  visitAgentFaenaReact,
} from '../../support/helpers/representante_helper'

const credentials = agentCredentials()

describe('Representante: dependencias del formulario de Faena React @representante @agent @faena-react @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoReactOfferPost()
    visitAgentFaenaReact(credentials)
  })

  afterEach(() => {
    assertNoReactOfferPost()
  })

  it('TC-AGT-091: Terminación habilita o deshabilita Días de encierre y Feedlot lo exige', () => {
    FaenaReactOfferPage.assertDisabled('days', false)
    FaenaReactOfferPage.typeField('days', '45')

    FaenaReactOfferPage.clickChoice('De Campo')
    FaenaReactOfferPage.assertDisabled('days', true)
    FaenaReactOfferPage.assertFieldValue('days', '')

    FaenaReactOfferPage.clickChoice('Racionada')
    FaenaReactOfferPage.assertDisabled('days', false)

    FaenaReactOfferPage.clickChoice('Feedlot')
    FaenaReactOfferPage.assertDisabled('days', false)
    FaenaReactOfferPage.clearField('days')
    FaenaReactOfferPage.submit()

    FaenaReactOfferPage.assertFieldErrors({ [REACT_LABELS.days]: REACT_MESSAGES.REQUIRED }, [REACT_LABELS.days])
    assertNoReactOfferPost()
  })

  it('TC-AGT-092: Balanza Establecimiento quita Distancia y las otras balanzas la muestran', () => {
    FaenaReactOfferPage.clickChoice('Balanza Pública')
    FaenaReactOfferPage.assertFieldPresent('distance', true)

    FaenaReactOfferPage.clickChoice('Establecimiento')
    FaenaReactOfferPage.assertFieldPresent('distance', false)

    FaenaReactOfferPage.clickChoice('Sociedad Rural')
    FaenaReactOfferPage.assertFieldPresent('distance', true)
  })
})
