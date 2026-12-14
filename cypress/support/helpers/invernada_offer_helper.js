import OfferPage from '../../pages/OfferPage'
import MainClientPage from '../../pages/MainClientPage'
import InvernadaOfferPage from '../../pages/InvernadaOfferPage'
import { loginWithSession } from './login_helper'

export const INVERNADA_OFFER_PATH = '/__dcac/venderHacienda?solicitud_invernada&rapido'

// Walks the menu (Cotizar > Invernada/Cría). Use it only for the case that
// validates the navigation; every other case should use visitInvernadaOfferForm.
export function openInvernadaOfferForm() {
  MainClientPage.mainCotizarButton().click()
  OfferPage.offerInvernadaButton().click()
  cy.url().should('include', 'solicitud_invernada')
  cy.contains('Publicar una tropa de Invernada').should('be.visible')
}

// Restores the authenticated session and lands directly on the offer form.
export function visitInvernadaOfferForm(credentials) {
  loginWithSession(credentials.username, credentials.password, 'client', { landingPath: INVERNADA_OFFER_PATH })
  InvernadaOfferPage.societySelect().should('be.visible')
}

export function selectExistingInvernadaLocation() {
  InvernadaOfferPage.selectFirstAvailableSociety()
  InvernadaOfferPage.selectFirstAvailableEstablishment()
}

// ── Representante validations (specs/ofrecimientos-invernada-representante.md) ──
// Passive spy on the lot creation request: never stubbed, the body is never read. Register it at the start of
// the test (before submitting); assertNoInvernadaLotRequest() expects 0 calls.
export const INVERNADA_LOT_ENDPOINT = '**/MODULOS/invernada/modulo_crearLote/index.php*'
const invernadaLotRequestCounter = { calls: 0 }

export function observeNoInvernadaLotRequest() {
  cy.then(() => {
    invernadaLotRequestCounter.calls = 0
  })
  cy.intercept('POST', INVERNADA_LOT_ENDPOINT, () => {
    invernadaLotRequestCounter.calls += 1
  })
}

export function assertNoInvernadaLotRequest() {
  return cy.then(() => {
    expect(invernadaLotRequestCounter.calls, 'Invernada crearLote POST requests').to.eq(0)
  })
}
