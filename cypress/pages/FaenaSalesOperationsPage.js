// Page Object of Mis Operaciones > Venta para faena (react-stage), used by DVEF-006 / DVEF-008-01.
// Selectors and texts come from the Automation Handoff of specs/digitalizacion-faena.md.
// Same cross-origin pattern as DigitalizacionFaenaPage: the mechanics run inside cy.origin through the
// self-contained `operationsActions` callback (no imports or outer references inside it).
import { REACT_ORIGIN } from './DigitalizacionFaenaPage'

const ROUTES = {
  vendido: '/operacion/faena/venta/vendido',
  'a-cargar': '/operacion/faena/venta/a-cargar',
}

const TEXTS = {
  commercialChannel: 'Canal Comercial',
  digitalChannel: 'Digitalización de venta',
  coordinatedByDcac: 'Coordinado por dCaC',
  commercialExpenses: 'Gastos Comerciales',
  showReport: 'Ver Informe Completo',
  hideReport: 'Ocultar Informe Completo',
  contactSupport: 'Contactar Atención al Cliente',
}

function operationsActions({ action, payload, t }) {
  const TIMEOUT = 60000
  // The card is the closest ancestor of the "#<id>" text that also holds "Canal Comercial".
  const idPattern = (id) => new RegExp('#' + String(id) + '(?!\\d)')
  const card = (id) => cy.contains(idPattern(id), { timeout: TIMEOUT })
    .parents()
    .filter((i, el) => String(el.textContent).indexOf(t.commercialChannel) !== -1)
    .first()

  const actions = {
    visit: ({ path }) => cy.visit(path),
    assertPath: ({ path }) => cy.location('pathname', { timeout: TIMEOUT }).should('eq', path),    // Opens "Ver Informe Completo" when the card offers it and yields the card text (whitespace collapsed).
    cardText: ({ id }) => {
      card(id).should('be.visible').then(($card) => {
        const $toggle = $card.find('*').filter((i, el) => el.children.length === 0
          && String(el.textContent).trim() === t.showReport)
        if ($toggle.length) cy.wrap($toggle.first()).click()
      })
      return card(id).invoke('text').then((text) => String(text).replace(/\s+/g, ' ').trim())
    },
  }

  if (!actions[action]) throw new Error('Unknown Mis Operaciones action: ' + action)
  return actions[action](payload || {})
}

class FaenaSalesOperationsPage {
  routes() { return ROUTES }
  texts() { return TEXTS }
  routeFor(state) {
    const route = ROUTES[state]
    if (!route) throw new Error(`Unknown faena sale state: ${state}`)
    return route
  }

  react(action, payload = {}) {
    return cy.origin(REACT_ORIGIN, { args: { action, payload, t: TEXTS } }, operationsActions)
  }

  visitState(state) { return this.react('visit', { path: this.routeFor(state) }) }
  assertOnState(state) { return this.react('assertPath', { path: this.routeFor(state) }) }  cardText(id) { return this.react('cardText', { id: String(id) }) }
}

export default new FaenaSalesOperationsPage()
