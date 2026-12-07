// Page Object of the Admin views of a digitalized faena sale (DVEF-006 / DVEF-008, specs/digitalizacion-faena.md).
// Selectors observed on 2026-12-04 (knowledge/digitalizacion-faena-exploration.md, MAP-DVEF-006 / MAP-DVEF-007).
// The Admin lives on the primary origin (stage.dcac.ar), so no cy.origin is needed here.
import AdminSearchPage from './AdminSearchPage'

const TIMEOUT = 60000

// FAENA menu listings (observed hrefs of the Admin FAENA dropdown).
const LISTINGS = {
  vendido: '/?vendidas_directo&secc=f&tit=2',
  'a-cargar': '/?tropas_a_cargar&secc=f&tit=3',
  'dada-de-baja': '/?dadas_de_baja&secc=f&tit=11',
  'no-concretada': '/?no_concretadas&secc=f&tit=12',
}

const FAENA_OPTION = /^\s*faena\s*$/i

const TEXTS = {
  digitalizationTag: 'DIGITALIZACIÓN',
  soldState: 'Lote en: Vendidas',
  coordinatedFreight: 'Flete coordinado',
  // Followed by the commission shown in the client's benefits banner (OQ-DVEF-c, not fixed).
  commissionLabel: 'Comisión:',
  deleteConfirm: (id) => `¿Desea eliminar la tropa #${id} de los listados de Faena?`,
  noConcretadaConfirm: '¿Está seguro de pasar la tropa a No Concretedas?',
  droppedAlert: (id) => `La tropa #${id} se ha pasado a "Dadas de Baja".`,
  noConcretadaAlert: (id) => `La tropa #${id} se ha pasado a "No Concretadas".`,
}

// Option values observed on 2026-12-04 (MAP-DVEF-008).
const DROP_REASONS = { testing: '1' }
const NO_CONCRETADA_REASONS = { notCommercialized: { value: '2', label: 'No la comercializó' } }

class AdminDigitalizedSalesPage {
  texts() { return TEXTS }
  dropReasons() { return DROP_REASONS }
  noConcretadaReasons() { return NO_CONCRETADA_REASONS }

  listingPath(state) {
    const path = LISTINGS[state]
    if (!path) throw new Error(`Unknown admin faena listing: ${state}`)
    return path
  }

  // ── Listings (FAENA > Vendidas / Tropas a Cargar) ──

  visitListing(state) {
    return cy.visit(this.listingPath(state))
  }

  // Each tropa is `div#fila_<id>.listado_body.fila`; the listing is loaded by AJAX.
  row(id) {
    return cy.get(`#fila_${id}`, { timeout: TIMEOUT })
  }

  digitalizationTag(id) {
    return this.row(id).find('.tag_digitalizacion')
  }

  // ── Eliminar → Dar de baja / No Concretada (DVEF-007-03) ──
  // The native confirm/alert dialogs are handled by the caller (cy.on); Cypress accepts confirms by default.

  deleteButton(id) {
    return this.row(id).find('span.eliminar-listado')
  }

  // The options panel opens above the listing after "Eliminar" is confirmed.
  dropButton() {
    return cy.get('.botones button.btn-primary', { timeout: TIMEOUT })
      .filter(':visible').filter((index, element) => /^\s*Dar de baja\s*$/.test(element.textContent))
  }

  noConcretadaButton() {
    return cy.get('.botones button.btn_noconcretada', { timeout: TIMEOUT }).filter(':visible')
  }

  dropForm() {
    return cy.get('.dar_de_baja', { timeout: TIMEOUT }).filter(':visible')
  }

  noConcretadaForm() {
    return cy.get('.no_concretada', { timeout: TIMEOUT }).filter(':visible')
  }

  dropSale(reasonValue) {
    this.dropButton().first().click()
    this.dropForm().find('select[name="motivo_baja_id"]').select(reasonValue)
    return this.dropForm().find('button[type="submit"]').click()
  }

  markNoConcretada({ reasonValue, cages, clarifications }) {
    this.noConcretadaButton().first().click()
    this.noConcretadaForm().find('select[name="motivo"]').select(reasonValue)
    this.noConcretadaForm().find('select[name="jaula_cantidad"]').select(String(cages))
    this.noConcretadaForm().find('textarea[name="aclaraciones"]').clear().type(clarifications)
    return this.noConcretadaForm().find('button[type="submit"]').click()
  }

  // ── Global search → Faena → legajo ──

  faenaSearchOption() {
    return cy.get('#busca label.btn', { timeout: TIMEOUT }).filter((index, element) => FAENA_OPTION.test(element.textContent))
  }

  searchFaena(id) {
    AdminSearchPage.searchInput().clear().type(`${id}{enter}`)
    return this.faenaSearchOption().should('be.visible').first().click()
  }

  legajoPanel() {
    return cy.get('#agregardirecto', { timeout: TIMEOUT })
  }

  legajoState() {
    return cy.contains('h4', /Lote en:/, { timeout: TIMEOUT })
  }

  legajoId() {
    return this.legajoPanel().find('.a_id_negocio')
  }
}

export default new AdminDigitalizedSalesPage()
