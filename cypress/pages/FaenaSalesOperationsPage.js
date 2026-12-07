// Page Object of Mis Operaciones > Venta para faena (react-stage), used by DVEF-006 / DVEF-008-01 / DVEF-09.
// Selectors and texts come from the Automation Handoff of specs/digitalizacion-faena.md.
// Same cross-origin pattern as DigitalizacionFaenaPage: the mechanics run inside cy.origin through the
// self-contained `operationsActions` callback (no imports or outer references inside it).
import { REACT_ORIGIN } from './DigitalizacionFaenaPage'

const ROUTES = {
  vendido: '/operacion/faena/venta/vendido',
  'a-cargar': '/operacion/faena/venta/a-cargar',
  'no-concretado': '/operacion/faena/venta/no-concretado',
}

const TEXTS = {
  commercialChannel: 'Canal Comercial',
  digitalChannel: 'Digitalización de venta',
  operatingConsignee: 'Consignataria operadora',
  coordinatedByDcac: 'Coordinado por dCaC',
  commercialExpenses: 'Gastos Comerciales',
  showReport: 'Ver Informe Completo',
  hideReport: 'Ocultar Informe Completo',
  contactSupport: 'Contactar Atención al Cliente',
  // DVEF-09 (FL-DVEF-004): No concretadas cards
  closedOutside: '¿Cerraste esta venta por fuera de deCampoaCampo?',
  digitalizeSale: 'Digitalizar Venta',
}

function operationsActions({ action, payload, t }) {
  const TIMEOUT = 60000
  // The card is the closest ancestor of the "#<id>" text that also holds "Canal Comercial".
  const idPattern = (id) => new RegExp('#' + String(id) + '(?!\\d)')
  const card = (id) => cy.contains(idPattern(id), { timeout: TIMEOUT })
    .parents()
    .filter((i, el) => String(el.textContent).indexOf(t.commercialChannel) !== -1)
    .first()

  const textOf = (el) => String(el.innerText || el.textContent || '').trim()
  const isDigitalizeButton = (i, el) => textOf(el) === t.digitalizeSale
  // The legacy-style navbar also has a hidden "Digitalizar Venta" link: only <button> elements are used.
  const digitalizeButtons = () => cy.get('button', { timeout: TIMEOUT }).filter(isDigitalizeButton)
  const cardOf = ($el) => $el.parents().filter((i, el) => String(el.textContent).indexOf(t.commercialChannel) !== -1).first()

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
    // DVEF-009-01: number of "¿Cerraste esta venta…?" texts and of "Digitalizar Venta" buttons.
    digitalizeCounts: () => {
      cy.contains(t.closedOutside, { timeout: TIMEOUT }).should('be.visible')
      return cy.get('body').then(($body) => ({
        prompts: $body.find('*').filter((i, el) => el.children.length === 0 && textOf(el) === t.closedOutside).length,
        buttons: $body.find('button').filter(isDigitalizeButton).filter(':visible').length,
      }))
    },
    // DVEF-009-02: id and text (whitespace collapsed) of the card of the first "Digitalizar Venta" button.
    firstDigitalizableCard: () => digitalizeButtons().first().should('be.visible').then(($button) => {
      const $card = cardOf($button)
      // innerText keeps the line breaks between blocks (textContent glues "Feedlot" and "Consumo" together).
      const text = String($card[0].innerText || $card.text()).replace(/\s+/g, ' ').trim()
      const match = /#(\d+)/.exec(text)
      expect(match, 'tropa id in the No concretada card').to.not.eq(null)
      return { id: match[1], text: text }
    }),
    clickDigitalize: ({ id }) => card(id).find('button').filter(isDigitalizeButton).first().click(),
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
  assertOnState(state) { return this.react('assertPath', { path: this.routeFor(state) }) }
  digitalizeCounts() { return this.react('digitalizeCounts') }
  firstDigitalizableCard() { return this.react('firstDigitalizableCard') }
  clickDigitalize(id) { return this.react('clickDigitalize', { id: String(id) }) }
  cardText(id) { return this.react('cardText', { id: String(id) }) }
}

export default new FaenaSalesOperationsPage()
