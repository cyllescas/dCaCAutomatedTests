// specs/ofrecimientos-faena-react-representante.md — AGT-04 ítem 1, Cliente > Sociedad > Establecimiento in Faena
// React as Representante (TC-AGT-078..083, 098).
// Clients are discovered once per spec run by position (no names or IDs are stored); when the data needed by a
// case does not exist, the case is skipped with missing_authorized_data. The React session is cached with
// cy.session (login legacy -> DCP REACT). The inline create forms are only opened and cancelled; "Agregar ..."
// is never clicked and nothing is submitted.
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import { REACT_TEXTS } from '../../support/data/representante_data'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  assertNoReactOfferPost,
  chooseReactClientAndSettle,
  clientsFromList,
  observeNoReactOfferPost,
  observeReactCascadeRequests,
  prepareAgentReactForm,
  reactClientsCache,
  requireAnotherReactClient,
  requireReactClientWithoutSocieties,
  requireReactClientWithSocieties,
  startAgentReactSession,
  visitAgentFaenaReact,
} from '../../support/helpers/representante_helper'

const credentials = agentCredentials()
const reactClients = reactClientsCache(credentials)

describe('Representante: cascada Cliente > Sociedad > Establecimiento en Faena React @representante @agent @faena-react @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoReactOfferPost()
    observeReactCascadeRequests()
  })

  afterEach(() => {
    assertNoReactOfferPost()
  })

  it('TC-AGT-078: el selector Cliente lista los mismos clientes que la página Clientes más la opción de alta', () => {
    startAgentReactSession(credentials)
    clientsFromList().then((rows) => {
      FaenaReactOfferPage.visitForm()

      FaenaReactOfferPage.optionsSummary('customers').then((customers) => {
        expect(customers.real, 'clients in the React selector vs Clients rows').to.eq(rows.length)
        expect(customers.shown, 'options of the client selector (clients + create option)').to.eq(customers.real + 1)
        expect(customers.firstIsAdd, 'client create option listed first').to.eq(true)
        expect(customers.firstText, 'client create option text').to.eq(REACT_TEXTS.ADD_CLIENT)
      })
    })
  })

  it('TC-AGT-079: un cliente con sociedades habilita Sociedad con la opción de alta primero', function () {
    reactClients.resolve().then((clients) => {
      const client = requireReactClientWithSocieties(clients, this)
      prepareAgentReactForm(credentials, client, { society: false }).then((societies) => {
        expect(societies.firstIsAdd, 'first society option is the create option').to.eq(true)
        expect(societies.firstText, 'first society option').to.eq(REACT_TEXTS.ADD_SOCIETY)
        expect(societies.real, 'real societies').to.be.at.least(1)
      })
      FaenaReactOfferPage.assertDisabled('society', false)
      FaenaReactOfferPage.assertDisabled('establishment', true)
    })
  })

  it('TC-AGT-080: un cliente sin sociedades sólo ofrece el alta de sociedad', function () {
    reactClients.resolve().then((clients) => {
      const clientIndex = requireReactClientWithoutSocieties(clients, this)
      visitAgentFaenaReact(credentials)

      chooseReactClientAndSettle(clientIndex).then((societies) => {
        expect(societies.real, 'real societies').to.eq(0)
        expect(societies.firstIsAdd, 'only option is the create option').to.eq(true)
        expect(societies.firstText, 'only society option').to.eq(REACT_TEXTS.ADD_SOCIETY)
      })
      FaenaReactOfferPage.assertDisabled('society', false)
      FaenaReactOfferPage.assertDisabled('establishment', true)
    })
  })

  it('TC-AGT-081: elegir una sociedad habilita Establecimiento con la opción de alta', function () {
    reactClients.resolve().then((clients) => {
      const client = requireReactClientWithSocieties(clients, this)
      prepareAgentReactForm(credentials, client)

      FaenaReactOfferPage.assertDisabled('establishment', false)
      FaenaReactOfferPage.optionsSummary('establishment').then((establishments) => {
        expect(establishments.firstIsAdd, 'first establishment option is the create option').to.eq(true)
        expect(establishments.firstText, 'first establishment option').to.eq(REACT_TEXTS.ADD_ESTABLISHMENT)
      })
      FaenaReactOfferPage.assertLocationEmpty()
    })
  })

  it('TC-AGT-082: cambiar de cliente reinicia Sociedad y deshabilita Establecimiento', function () {
    reactClients.resolve().then((clients) => {
      const client = requireReactClientWithSocieties(clients, this)
      const otherIndex = requireAnotherReactClient(clients, client, this)
      prepareAgentReactForm(credentials, client).then((previous) => {
        FaenaReactOfferPage.assertDisabled('establishment', false)

        chooseReactClientAndSettle(otherIndex, previous.names)
        FaenaReactOfferPage.assertShowsPlaceholder('society')
        FaenaReactOfferPage.assertDisabled('establishment', true)
        FaenaReactOfferPage.optionsSummary('society').then((current) => {
          const stillListed = current.names.filter((name) => previous.names.includes(name)).length
          expect(stillListed, 'societies of the previous client still listed').to.eq(0)
        })
      })
    })
  })

  it('TC-AGT-083: cambiar de sociedad reinicia Establecimiento', function () {
    reactClients.resolve().then((clients) => {
      const client = requireReactClientWithSocieties(clients, this, 2)
      prepareAgentReactForm(credentials, client, { societyIndex: 0 })

      FaenaReactOfferPage.chooseSocietyAt(1)

      FaenaReactOfferPage.assertShowsPlaceholder('establishment')
      FaenaReactOfferPage.assertDisabled('establishment', false)
    })
  })

  it('TC-AGT-098: el alta inline de sociedad y de establecimiento se abre y se cancela sin crear datos', function () {
    reactClients.resolve().then((clients) => {
      const client = requireReactClientWithSocieties(clients, this)
      prepareAgentReactForm(credentials, client, { society: false })

      FaenaReactOfferPage.openNewSociety()
      FaenaReactOfferPage.assertInlineForm('society')
      FaenaReactOfferPage.cancelInlineForm()
      FaenaReactOfferPage.assertInlineFormClosed('society')

      FaenaReactOfferPage.chooseSocietyAt(0)
      FaenaReactOfferPage.openNewEstablishment()
      FaenaReactOfferPage.assertInlineForm('establishment')
      FaenaReactOfferPage.cancelInlineForm()
      FaenaReactOfferPage.assertInlineFormClosed('establishment')
      FaenaReactOfferPage.assertShowsPlaceholder('society', false)
    })
  })
})
