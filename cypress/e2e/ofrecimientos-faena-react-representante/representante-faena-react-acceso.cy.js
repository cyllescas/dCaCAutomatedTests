// specs/ofrecimientos-faena-react-representante.md — AGT-04 ítem 1, access of the Representante to Faena React
// (TC-AGT-075, 076, 077, 100). The cascade cases (078..083, 098) live in representante-faena-react-cascada.cy.js.
// The React app is reached only through DCP REACT (FL-AGT-009, open question OQ-094). Its href carries tokens
// (TST-AGT-002): it is clicked, never read, logged, aliased or wrapped; only origin and pathname are checked.
// TC-AGT-076 and TC-AGT-077 log in without any cached session. Nothing is submitted or created.
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import MainAgentPage from '../../pages/MainAgentPage'
import MainClientPage from '../../pages/MainClientPage'
import {
  REACT_FAENA_PATH,
  REACT_FAENA_SALES_PATH,
  REACT_TEXTS,
} from '../../support/data/representante_data'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  assertNoReactOfferPost,
  enterReactViaDcp,
  loginAgentWithoutCache,
  observeNoReactOfferPost,
  startAgentReactSession,
  visitAgentHome,
} from '../../support/helpers/representante_helper'

const credentials = agentCredentials()

describe('Representante: acceso a Faena React @representante @agent @faena-react @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoReactOfferPost()
  })

  afterEach(() => {
    assertNoReactOfferPost()
  })

  it('TC-AGT-075: Cotizar del Representante sólo ofrece los formularios legacy', () => {
    visitAgentHome(credentials)

    MainClientPage.mainCotizarButton().click()

    MainAgentPage.assertLegacySellChooser()
  })

  it('TC-AGT-076: la ruta React directa sin transferencia de sesión redirige a login', () => {
    loginAgentWithoutCache(credentials)

    FaenaReactOfferPage.visitPath(REACT_FAENA_PATH)

    FaenaReactOfferPage.assertRedirectedToLogin()
  })

  it('TC-AGT-077: DCP REACT lleva a React y el formulario de Faena abre en su estado inicial', () => {
    loginAgentWithoutCache(credentials)

    enterReactViaDcp()
    FaenaReactOfferPage.visitForm()

    FaenaReactOfferPage.assertInitialState()
    ;['customers', 'society', 'establishment'].forEach((field) => FaenaReactOfferPage.assertShowsPlaceholder(field))
    FaenaReactOfferPage.assertLocationEmpty()
  })

  it('TC-AGT-100: Operaciones > Faena > Ventas muestra su encabezado sin cambiar de ruta', () => {
    startAgentReactSession(credentials)

    FaenaReactOfferPage.visitPath(REACT_FAENA_SALES_PATH)

    FaenaReactOfferPage.assertHeading(REACT_TEXTS.FAENA_SALES_HEADING)
    FaenaReactOfferPage.assertOnPath(REACT_FAENA_SALES_PATH)
  })
})
