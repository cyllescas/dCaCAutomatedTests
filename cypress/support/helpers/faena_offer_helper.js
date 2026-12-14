import FaenaOfferPage from '../../pages/FaenaOfferPage'
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import MainAdminPage from '../../pages/MainAdminPage'
import MainClientPage from '../../pages/MainClientPage'
import OfferPage from '../../pages/OfferPage'
import { REACT_HOME_PATH } from '../data/representante_data'
import { applyAuthGateCookie } from './auth_gate_helper'
import { login, loginWithSession, verifyLoginSuccessAsAdmin, verifyLoginSuccessAsClient } from './login_helper'

// Role-agnostic path of the legacy Faena form (also used by the Representante).
export const FAENA_OFFER_PATH = '/__dcac/venderHacienda?solicitud_directo&rapido'

// Walks the menu (Cotizar > Faena) from an authenticated home, for any role.
export function openFaenaOfferForm() {
  MainClientPage.mainCotizarButton().click()
  OfferPage.offerFaenaButton().click()
  FaenaOfferPage.offerTitle().should('be.visible')
}

// React session of the Cliente (TST-FAE-004): opening react-stage directly redirects to /login, so the
// session is transferred as for the Representante: legacy login -> click DCP REACT (same tab) -> wait for /inicio.
// cy.session keeps the cookies and storage of both origins; `validate` opens the React form and rebuilds the
// session once when the app redirects to /login. The session id holds no token.
export function startClientReactSession(credentials) {
  return cy.session(
    ['dcac-react-transfer', Cypress.config('baseUrl'), 'client', credentials.username],
    () => {
      // cy.session starts with clean cookies: pass the gate of stage before opening the login.
      applyAuthGateCookie()
      cy.visit('/__dcac/')
      login(credentials.username, credentials.password)
      verifyLoginSuccessAsClient()
      MainClientPage.openReactViaDcp()
      FaenaReactOfferPage.assertReactLocation(REACT_HOME_PATH)
      // Leaving /inicio before it rendered makes /cotizar/faena redirect to /login.
      FaenaReactOfferPage.assertReactHomeLoaded()
      FaenaReactOfferPage.visitForm()
    },
    {
      cacheAcrossSpecs: true,
      validate() {
        FaenaReactOfferPage.assertSessionAccepted()
      },
    },
  )
}

const LOT_ENDPOINT = '**/MODULOS/directo/modulo_crearLote/index.php*'
const OFFER_LOT_ALIAS = 'faenaOfferLot'
// The Admin lives at the site root: /__dcac/ shows the client home even for the admin user.
const ADMIN_SESSION_PATHS = { landingPath: '/', validatePath: '/' }

// Restores the client session and walks Cotizar > Faena to the offer form.
export function visitFaenaOfferForm(credentials) {
  cy.visit('/__dcac/')
  loginWithSession(credentials.username, credentials.password)
  verifyLoginSuccessAsClient()
  MainClientPage.mainCotizarButton().click()
  OfferPage.offerFaenaButton().click()
  FaenaOfferPage.offerTitle().should('be.visible')
  FaenaOfferPage.societySelect().should('be.visible')
}

// Register BEFORE submitting. Tags only the final offer request (not the partial one of the video flow);
// the UI request is observed, never stubbed or replayed.
export function observeFaenaLotRequest() {
  cy.intercept('POST', LOT_ENDPOINT, (req) => {
    if (!req.url.includes('parcial=true')) req.alias = OFFER_LOT_ALIAS
  })
}

// Validation cases: counts every offer POST without stubbing it, replying to it or reading its body.
// Register at the start of the test (before submitting); assertNoLotRequest() expects 0 calls.
const lotRequestCounter = { calls: 0 }

export function observeNoLotRequest() {
  cy.then(() => {
    lotRequestCounter.calls = 0
  })
  cy.intercept('POST', LOT_ENDPOINT, () => {
    lotRequestCounter.calls += 1
  })
}

export function assertNoLotRequest() {
  return cy.then(() => {
    expect(lotRequestCounter.calls, 'crearLote POST requests').to.eq(0)
  })
}

// The response body of the offer request is the plain lot number; the value stays in memory only.
export function captureFaenaLot() {
  return cy.wait(`@${OFFER_LOT_ALIAS}`, { timeout: 60000 }).then(({ response }) => {
    expect(response?.statusCode).to.eq(200)
    const lot = String(response?.body).trim()
    expect(lot, 'lot number returned by the offer request').to.match(/^\d+$/)
    return lot
  })
}

export function captureSubmittedOffer() {
  FaenaOfferPage.selectedSocietyName().as('submittedSociety')
  FaenaOfferPage.selectedEstablishmentName().as('submittedEstablishment')
}

export function validateCreatedLotInAdmin(lotAlias, adminCredentials, expected) {
  cy.visit('/__dcac/?logout')
  cy.visit('/__dcac/')
  loginWithSession(adminCredentials.username, adminCredentials.password, 'admin', ADMIN_SESSION_PATHS)
  verifyLoginSuccessAsAdmin()
  cy.intercept(
    'GET',
    '**/MODULOS/listadosAdminNuevos/ajax/ofrecimientos_ajax.php**'
  ).as('loadFaenaOffers')
  MainAdminPage.faenaDropdownMenu().click()
  MainAdminPage.faenaOffersLink().click()
  cy.wait('@loadFaenaOffers', { timeout: 60000 })
    .its('response.statusCode').should('eq', 200)

  cy.get(`@${lotAlias}`).then((lot) => {
    MainAdminPage.searchFaenaOffer(lot)
    MainAdminPage.faenaOfferResult(lot)
    MainAdminPage.openFaenaLegajo(lot)
    const checks = expected || ['Vaca gorda', 'Aberdeen Angus Negro', '425', 'Feedlot', 'Consumo']
    MainAdminPage.faenaLegajoPanel().should('contain', `#${lot}`)
    checks.forEach((text) => MainAdminPage.faenaLegajoPanel().should('contain', text))
    cy.get('@submittedSociety').then((society) => {
      MainAdminPage.faenaLegajoPanel().should('contain', society)
    })
    cy.get('@submittedEstablishment').then((establishment) => {
      MainAdminPage.faenaLegajoPanel().should('contain', establishment)
    })
  })

  cy.visit('/__dcac/?logout')
}

function lotNumberFromResponse(body) {
  if (typeof body === 'string' && /^\d+$/.test(body.trim())) return body.trim()
  if (body && typeof body === 'object') {
    const candidate = body.lot ?? body.lote ?? body.lotNumber ?? body.numeroLote ?? body.id
    if (candidate !== undefined && /^\d+$/.test(String(candidate))) return String(candidate)
  }
  return null
}

export function validateCreatedReactLotInAdmin(lotAlias, adminCredentials, expected = {}) {
  cy.visit('/__dcac/?logout')
  cy.visit('/__dcac/')
  loginWithSession(adminCredentials.username, adminCredentials.password, 'admin', ADMIN_SESSION_PATHS)
  verifyLoginSuccessAsAdmin()
  cy.intercept('GET', '**/MODULOS/listadosAdminNuevos/ajax/ofrecimientos_ajax.php**').as('loadReactFaenaOffers')
  MainAdminPage.faenaDropdownMenu().click()
  MainAdminPage.faenaOffersLink().click()
  cy.wait('@loadReactFaenaOffers', { timeout: 60000 }).its('response.statusCode').should('eq', 200)

  cy.get(`@${lotAlias}`).then((lot) => {
    MainAdminPage.searchFaenaOffer(lot)
    MainAdminPage.faenaOfferResult(lot)
    MainAdminPage.openFaenaLegajo(lot)
    MainAdminPage.faenaLegajoPanel().should('contain', String(lot))
    Object.entries(expected).forEach(([field, value]) => {
      if (value !== undefined && value !== null) MainAdminPage.faenaLegajoPanel().should('contain', String(value))
    })
  })

  cy.visit('/__dcac/?logout')
}

export { lotNumberFromResponse }
