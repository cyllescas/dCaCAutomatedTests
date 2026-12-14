// Page Object of the Faena React form (https://react-stage.dcac.ar/cotizar/faena), shared by the Cliente
// suite (ofrecimientos-faena-react) and the Representante suite (ofrecimientos-faena-react-representante).
// Selectors observed on 2026-12-01 (specs/ofrecimientos-faena-react-representante.md, Automation Handoff).
// No styled-component hashes (`sc-*`): the breed picker is found by its visible text.
//
// The React app lives in another origin than baseUrl, so with Cypress 15 every command that touches it must
// run inside cy.origin(). Each action method below wraps its own cy.origin() call: specs call these methods
// from the primary origin and never nest them inside their own cy.origin(). cy.origin() serializes the
// callback, so every callback is self-contained: it only uses its `args` ({ S: selectors, T: texts,
// p: payload }), `cy`, `Cypress` and `expect`, and avoids syntax that transpiles to module helpers (spread,
// array destructuring, for...of, classes).
import {
  REACT_FAENA_PATH,
  REACT_LOGIN_PATH,
  REACT_ORIGIN,
  REACT_TEXTS,
} from '../support/data/representante_data'

const PAGE_TIMEOUT = 60000

const SELECTORS = {
  customers: '#customers',
  customersOption: '[name="customers"]',
  society: '#society',
  societyOption: '[name="society"]',
  establishment: '#establishment',
  establishmentOption: '[name="establishment"]',
  category: '#category',
  categoryOption: '[name="category"]',
  addOption: '.add',
  quantity: '#quantity',
  minWeight: '#minWeight',
  averageWeight: '#averageWeight',
  maxWeight: '#maxWeight',
  days: '#confinementDays',
  loadDate: '#dateCarga',
  desbaste: '#desbaste',
  distance: '#distancia',
  comment: '#comentario',
  breedOption: 'li',
  removeBreed: '[title="Remover"]',
  choiceButton: 'main button',
  fieldLabel: 'main p, main div',
  // Field labels render as <p> or <label> with the semantic class InputSelect-label (not a styled-component hash).
  inputLabel: '.InputSelect-label',
  newSocietyInputs: ['#name', '#cuit'],
  newEstablishmentInputs: ['#nombre'],
}

const TEXTS = Object.assign({}, REACT_TEXTS, {
  origin: REACT_ORIGIN,
  formPath: REACT_FAENA_PATH,
  loginPath: REACT_LOGIN_PATH,
  timeout: PAGE_TIMEOUT,
})

// Runs `callback` in the React origin with the selectors, texts and the given payload.
function inReact(payload, callback) {
  return cy.origin(REACT_ORIGIN, { args: { S: SELECTORS, T: TEXTS, p: payload || {} } }, callback)
}

class FaenaReactOfferPage {
  // Plain selectors for callers that run their own cy.origin() block (Cliente suite).
  selectors() {
    return {
      society: '#society',
      establishment: '#establishment',
      category: '#category',
      // The breed picker has no stable attribute: use selectBreed() / fillTropa(), which toggle it by its label.
      breedOption: 'li',
      removeBreed: '[title="Remover"]',
      quantity: '#quantity',
      minWeight: '#minWeight',
      averageWeight: '#averageWeight',
      maxWeight: '#maxWeight',
      confinementDays: '#confinementDays',
      dateCarga: '#dateCarga',
      desbaste: '#desbaste',
      distancia: '#distancia',
      comentario: '#comentario',
      videoInputs: 'input[type="file"]',
      submit: 'button',
    }
  }

  // ── Navigation and session ──

  visitPath(path) {
    return inReact({ path }, ({ p }) => {
      cy.on('uncaught:exception', () => false)
      cy.visit(p.path)
    })
  }

  visitForm() {
    return inReact({}, ({ T }) => {
      cy.on('uncaught:exception', () => false)
      cy.visit(T.formPath)
      cy.contains(T.FORM_TITLE, { timeout: T.timeout }).should('be.visible')
    })
  }

  // Origin and pathname only: the URL reached through DCP REACT may carry tokens (TST-AGT-002).
  assertReactLocation(path) {
    return inReact({ path }, ({ T, p }) => {
      cy.on('uncaught:exception', () => false)
      cy.location('origin', { timeout: T.timeout }).should('eq', T.origin)
      cy.location('pathname', { timeout: T.timeout }).should('eq', p.path)
    })
  }

  // The React landing (/inicio) rendered its "Inicio" title: the session transferred by DCP REACT is in place.
  assertReactHomeLoaded() {
    return inReact({}, ({ T }) => {
      cy.on('uncaught:exception', () => false)
      cy.contains(new RegExp('^\\s*' + T.HOME_TITLE + '\\s*$'), { timeout: T.timeout }).should('be.visible')
    })
  }

  assertOnPath(path) {
    return inReact({ path }, ({ T, p }) => {
      cy.location('pathname', { timeout: T.timeout }).should('eq', p.path)
    })
  }

  assertRedirectedToLogin() {
    return inReact({}, ({ T }) => {
      cy.location('pathname', { timeout: T.timeout }).should('eq', T.loginPath)
      cy.contains(T.FORM_TITLE).should('not.exist')
    })
  }

  // cy.session validation: the React session is valid when the form opens instead of the login page.
  assertSessionAccepted() {
    return inReact({}, ({ T }) => {
      cy.on('uncaught:exception', () => false)
      cy.visit(T.formPath)
      cy.get('body', { timeout: T.timeout }).should(($body) => {
        const onLogin = $body[0].ownerDocument.location.pathname === T.loginPath
        expect(onLogin || $body.text().indexOf(T.FORM_TITLE) !== -1, 'React form or login page rendered').to.eq(true)
      })
      cy.location('pathname').should('eq', T.formPath)
      cy.contains(T.FORM_TITLE).should('be.visible')
    })
  }

  // `text` is a string or an ordered list of parts rendered in separate leaf nodes (e.g. title + subtitle);
  // each part must be a visible leaf with that exact text, and the parts must appear in document order.
  assertHeading(text) {
    const parts = [].concat(text)
    return inReact({ parts }, ({ T, p }) => {
      cy.get('body', { timeout: T.timeout }).should(($body) => {
        const nodes = p.parts.map((part) => $body.find('*').filter((i, el) => el.children.length === 0
          && el.textContent.trim() === part && el.closest('a, nav, button') === null).filter(':visible')[0])
        p.parts.forEach((part, i) => expect(Boolean(nodes[i]), 'heading part "' + part + '" visible').to.eq(true))
        for (let i = 1; i < nodes.length; i += 1) {
          const follows = Boolean(nodes[i - 1].compareDocumentPosition(nodes[i]) & 4)
          expect(follows, '"' + p.parts[i] + '" after "' + p.parts[i - 1] + '"').to.eq(true)
        }
      })
    })
  }

  // ── State of the controls ──

  assertInitialState() {
    return inReact({}, ({ S, T }) => {
      cy.contains(T.FORM_TITLE, { timeout: T.timeout }).should('be.visible')
      cy.get(S.society).should('have.class', 'disabled')
      cy.get(S.establishment).should('have.class', 'disabled')
      cy.contains('button', T.SUBMIT).should('be.visible')
    })
  }

  // The rendered text of the control starts with "Seleccionar" (no option chosen).
  assertShowsPlaceholder(field, shows = true) {
    return inReact({ field, shows }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).should(($el) => {
        const firstLine = String($el[0].innerText || $el.text()).trim().split('\n')[0].trim()
        expect(firstLine === T.PLACEHOLDER, p.field + ' shows the placeholder').to.eq(p.shows)
      })
    })
  }

  // Disabled by attribute, aria-disabled or class `disabled` (the cascade dropdowns use the class).
  assertDisabled(field, disabled = true) {
    return inReact({ field, disabled }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).should(($el) => {
        const el = $el[0]
        const isDisabled = el.disabled === true || el.hasAttribute('disabled')
          || el.getAttribute('aria-disabled') === 'true' || $el.hasClass('disabled')
        expect(isDisabled, p.field + ' disabled').to.eq(p.disabled)
      })
    })
  }

  assertFieldPresent(field, present = true) {
    return inReact({ field, present }, ({ S, T, p }) => {
      cy.get('main', { timeout: T.timeout }).should(($main) => {
        expect($main.find(S[p.field]).length > 0, p.field + ' in the form').to.eq(p.present)
      })
    })
  }

  assertFieldValue(field, value) {
    return inReact({ field, value }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).should('have.value', p.value)
    })
  }

  assertFieldValueLength(field, length) {
    return inReact({ field, length }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).should(($el) => {
        expect(String($el.val()).length, p.field + ' length').to.eq(p.length)
      })
    })
  }

  fieldValue(field) {
    return inReact({ field }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).invoke('val')
    })
  }

  // "Provincia" and "Partido" show "-" while there is no establishment.
  assertLocationEmpty() {
    return inReact({}, ({ S, T }) => {
      ['Provincia', 'Partido'].forEach((label) => {
        cy.contains(S.fieldLabel, new RegExp('^\\s*' + label + '\\s*$'), { timeout: T.timeout }).should(($label) => {
          const hasEmptyValue = ($scope) => $scope.find('*').filter((i, el) => el.children.length === 0
            && el.textContent.trim() === T.EMPTY_LOCATION).length > 0
          const $parent = $label.parent()
          expect(hasEmptyValue($parent) || hasEmptyValue($parent.parent()), label + ' shows "' + T.EMPTY_LOCATION + '"').to.eq(true)
        })
      })
    })
  }

  // ── Dropdowns (customers | society | establishment | category) ──

  // Opens the dropdown (when closed) and yields { shown, real, firstIsAdd, firstText, names }. The options of
  // these custom dropdowns are rendered (hidden) inside the control even while it is closed, and the client list
  // starts with a hidden ".add" option, so "open" and "shown" are always read inside `control` and filtered by
  // visibility. `minReal` waits until that many real options are listed (e.g. until the async client list
  // arrived); otherwise the list is accepted once a real option shows or `settleMs` passed. Names stay in
  // memory: callers never log them.
  // The client list arrives asynchronously after the form renders (before it, the open list shows only its
  // ".add" option), so `customers` waits for at least one real client unless a larger `minReal` is given.
  // `changedFrom`: option names shown before the change (e.g. the societies of the previous client). While the list
  // still shows exactly those names it is treated as stale and the summary waits up to `settleMs` for it to change.
  optionsSummary(field, { settleMs = 0, minReal = 0, changedFrom = null } = {}) {
    const minimum = field === 'customers' ? Math.max(minReal, 1) : minReal
    return inReact({ field, settleMs, minReal: minimum, changedFrom }, ({ S, T, p }) => {
      const control = S[p.field]
      const option = S[p.field + 'Option']
      const listed = option + ', ' + S.addOption
      let startedAt = 0
      cy.get(control, { timeout: T.timeout }).should(($el) => {
        expect($el.hasClass('disabled'), p.field + ' enabled').to.eq(false)
      })
      // A client without societies lists only the ".add" option: count it as an open list too.
      cy.get(control).then(($control) => {
        if (!$control.find(listed).filter(':visible').length) cy.get(control).click()
      })
      cy.then(() => {
        startedAt = Date.now()
      })
      cy.get(control, { timeout: T.timeout }).should(($control) => {
        const $shown = $control.find(listed).filter(':visible')
        const real = $shown.not(S.addOption).length
        const names = $shown.not(S.addOption).map((i, el) => el.textContent.trim()).get().join('|')
        const stale = p.changedFrom !== null && real > 0 && names === p.changedFrom.join('|')
        const settled = Date.now() - startedAt >= p.settleMs
        expect($shown.length, p.field + ' options shown').to.be.greaterThan(0)
        if (p.minReal > 0) expect(real, 'real ' + p.field + ' options').to.be.at.least(p.minReal)
        else expect((real > 0 && !stale) || settled, p.field + ' options settled').to.eq(true)
      }).then(($control) => {
        const $shown = $control.find(listed).filter(':visible')
        const $first = $shown.first()
        return {
          shown: $shown.length,
          real: $shown.not(S.addOption).length,
          firstIsAdd: $first.is(S.addOption),
          firstText: $first.text().trim(),
          names: $shown.not(S.addOption).map((i, el) => el.textContent.trim()).get(),
        }
      })
    })
  }

  // Chooses the real option at `index` (the ".add" create option is never counted nor clicked).
  chooseOptionAt(field, index) {
    return inReact({ field, index }, ({ S, T, p }) => {
      const control = S[p.field]
      const option = S[p.field + 'Option']
      cy.get(control, { timeout: T.timeout }).should('be.visible')
      // Options are rendered hidden inside the closed control: open it unless they are visible.
      cy.get(control).then(($control) => {
        if (!$control.find(option).filter(':visible').length) cy.get(control).click()
      })
      cy.get(control + ' ' + option, { timeout: T.timeout }).filter(':visible').not(S.addOption)
        .should('have.length.greaterThan', p.index)
        .eq(p.index)
        .click()
    })
  }

  chooseCustomerAt(index) { return this.chooseOptionAt('customers', index) }
  chooseSocietyAt(index) { return this.chooseOptionAt('society', index) }

  // Kept for existing callers: first real society / establishment.
  selectFirstSociety() { return this.chooseOptionAt('society', 0) }

  selectFirstEstablishment() {
    this.assertDisabled('establishment', false)
    return this.chooseOptionAt('establishment', 0)
  }

  // `selector` is one of '#society' | '#establishment' | '#category'; `optionName` matches by text.
  selectFirstOption(selector, optionName) {
    const field = Object.keys(SELECTORS).find((key) => SELECTORS[key] === selector)
    if (!optionName) return this.chooseOptionAt(field, 0)
    return inReact({ field, optionName }, ({ S, T, p }) => {
      const option = S[p.field + 'Option']
      cy.get('body', { timeout: T.timeout }).then(($body) => {
        if (!$body.find(option + ':visible').length) cy.get(S[p.field]).click()
      })
      cy.contains(option, p.optionName).click()
    })
  }

  selectCategory(name = 'Vaca gorda') { return this.selectFirstOption(SELECTORS.category, name) }

  // Category catalogue: `count` options, one of them containing `includes`.
  assertCategoryOptions(count, includes) {
    return inReact({ count, includes }, ({ S, T, p }) => {
      cy.get(S.category, { timeout: T.timeout }).click()
      cy.get(S.categoryOption, { timeout: T.timeout }).should(($options) => {
        expect($options.length, 'category options').to.eq(p.count)
        const texts = $options.map((i, el) => el.textContent.trim()).get()
        expect(texts.some((text) => text.indexOf(p.includes) !== -1), 'category "' + p.includes + '" listed').to.eq(true)
      })
    })
  }

  // ── Inline create forms (open and cancel only; "Agregar ..." is never clicked) ──

  openCreateOption(field) {
    return inReact({ field }, ({ S, T, p }) => {
      const option = S[p.field + 'Option']
      const text = p.field === 'society' ? T.ADD_SOCIETY : T.ADD_ESTABLISHMENT
      cy.get(S[p.field], { timeout: T.timeout }).should('be.visible')
      // Options (and ".add") are rendered hidden inside the closed control: check and open inside it.
      cy.get(S[p.field]).then(($control) => {
        if (!$control.find(option + ', ' + S.addOption).filter(':visible').length) cy.get(S[p.field]).click()
      })
      cy.get(S[p.field]).contains(S.addOption, text, { timeout: T.timeout }).should('be.visible').click()
    })
  }

  openNewSociety() { return this.openCreateOption('society') }
  openNewEstablishment() { return this.openCreateOption('establishment') }

  // kind: 'society' | 'establishment'
  assertInlineForm(kind) {
    return inReact({ kind }, ({ S, T, p }) => {
      const inputs = p.kind === 'society' ? S.newSocietyInputs : S.newEstablishmentInputs
      const form = p.kind === 'society' ? T.NEW_SOCIETY_FORM : T.NEW_ESTABLISHMENT_FORM
      inputs.forEach((input) => cy.get(input, { timeout: T.timeout }).should('be.visible'))
      form.labels.forEach((label) => cy.contains(label).should('be.visible'))
      form.buttons.forEach((button) => {
        cy.contains('button', new RegExp('^\\s*' + button + '\\s*$')).should('be.visible')
      })
    })
  }

  assertInlineFormClosed(kind) {
    return inReact({ kind }, ({ S, T, p }) => {
      const inputs = p.kind === 'society' ? S.newSocietyInputs : S.newEstablishmentInputs
      cy.get('body', { timeout: T.timeout }).should(($body) => {
        expect($body.find(inputs[0]).length, 'inline ' + p.kind + ' form').to.eq(0)
      })
    })
  }

  cancelInlineForm() {
    return inReact({}, () => {
      cy.contains('button', /^\s*Cancelar\s*$/).click()
    })
  }

  // ── Tropa ──

  clickChoice(name) {
    return inReact({ name }, ({ S, T, p }) => {
      const escaped = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      cy.contains(S.choiceButton, new RegExp('^\\s*' + escaped + '\\s*$'), { timeout: T.timeout }).click()
    })
  }

  typeField(field, value) {
    return inReact({ field, value }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).clear().type(p.value, { delay: 0 })
    })
  }

  clearField(field) {
    return inReact({ field }, ({ S, T, p }) => {
      cy.get(S[p.field], { timeout: T.timeout }).clear()
    })
  }

  // Completes the tropa in observed order. `tropa` keys: category, quantity, breed, minWeight, averageWeight,
  // maxWeight, termination, days, destination, china, confinement, scale, desbaste, distance, comment.
  // Keys in `omit` (or missing) are left untouched. Never touches Cliente / Sociedad / Establecimiento.
  // #desbaste and #distancia are completed last (they reset when filled before other choices), and
  // #distancia is skipped with Balanza "Establecimiento", which removes it (OQ-091).
  // Días de encierre is skipped with "De Campo", which disables it.
  fillTropa(tropa, { omit = [] } = {}) {
    return inReact({ tropa, omit }, ({ S, T, p }) => {
      const has = (key) => p.omit.indexOf(key) === -1 && p.tropa[key] !== undefined && p.tropa[key] !== null
      const exact = (text) => new RegExp('^\\s*' + String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')
      const choose = (label) => cy.contains(S.choiceButton, exact(label), { timeout: T.timeout }).click()
      const typeInto = (selector, value) => cy.get(selector, { timeout: T.timeout }).clear().type(String(value), { delay: 0 })

      if (has('category')) {
        cy.get('body').then(($body) => {
          if (!$body.find(S.categoryOption + ':visible').length) cy.get(S.category).click()
        })
        cy.contains(S.categoryOption, p.tropa.category).click()
      }
      if (has('quantity')) typeInto(S.quantity, p.tropa.quantity)
      if (has('breed')) {
        // The picker box (sibling of the "Raza(s) de la tropa" label) toggles the list. It shows the text
        // "Seleccionar (3 como máximo)" only while no breed is chosen; afterwards it holds the chips.
        const breedBox = () => cy.contains(S.inputLabel, exact(T.BREED_LABEL), { timeout: T.timeout }).next()
        breedBox().click('right')
        cy.contains(S.breedOption, exact(p.tropa.breed), { timeout: T.timeout }).click()
        // The list stays open and intercepts clicks until the box is clicked again (Escape does not close it).
        cy.contains(S.inputLabel, exact(T.BREED_LABEL)).parent().then(($picker) => {
          if ($picker.find(S.breedOption).filter(':visible').length) breedBox().click('right')
        })
      }
      if (has('minWeight')) typeInto(S.minWeight, p.tropa.minWeight)
      if (has('averageWeight')) typeInto(S.averageWeight, p.tropa.averageWeight)
      if (has('maxWeight')) typeInto(S.maxWeight, p.tropa.maxWeight)
      if (has('termination')) choose(p.tropa.termination)
      const termination = has('termination') ? p.tropa.termination : null
      if (has('days') && termination !== 'De Campo') typeInto(S.days, p.tropa.days)
      if (has('destination')) choose(p.tropa.destination)
      if (has('china')) choose(p.tropa.china)
      if (has('confinement')) choose(p.tropa.confinement)
      if (has('scale')) choose(p.tropa.scale)
      const scale = has('scale') ? p.tropa.scale : null
      if (has('desbaste')) typeInto(S.desbaste, p.tropa.desbaste)
      if (has('distance') && scale !== 'Establecimiento') typeInto(S.distance, p.tropa.distance)
      if (has('comment')) typeInto(S.comment, p.tropa.comment)
    })
  }

  // Complete offer of the Cliente: first society, first establishment and the tropa. `scale` defaults to
  // "Establecimiento" (the historical behaviour); with it #distancia is not completed because the form removes
  // it (OQ-091). Pass `scale: 'Balanza Pública'` or `'Sociedad Rural'` to complete the distance too.
  fillOffer({ termination = 'Feedlot', destination = 'Consumo', freight = null, scale = 'Establecimiento' } = {}) {
    this.selectFirstSociety()
    this.selectFirstEstablishment()
    this.fillTropa({
      category: 'Vaca gorda',
      quantity: '50',
      breed: 'Aberdeen Angus Negro',
      minWeight: '350',
      averageWeight: '425',
      maxWeight: '500',
      termination,
      // Required with Feedlot (FL-AGT-011, TST-FAE-005); fillTropa skips it with "De Campo", which disables it.
      days: '45',
      destination,
      china: 'No',
      confinement: 'Sin Encierre',
      scale,
      desbaste: '0',
      distance: '10',
      comment: `QA React ${Date.now()}`,
    })
    if (freight) this.clickChoice(freight)
    return this
  }

  submit() {
    return inReact({}, ({ T }) => {
      cy.contains('button', T.SUBMIT, { timeout: T.timeout }).click()
    })
  }

  // ── Breeds ──
  // Observed DOM (2026-12-01, while healing AGT-04): the "Raza(s) de la tropa" label (.InputSelect-label) is
  // followed by the picker box. With no breed chosen the box shows "Seleccionar (3 como máximo)"; with 1-2 breeds
  // it holds only the chips (the text does not come back); with 3 breeds the option list (`ul` of `li`) is
  // removed, so no 4th breed can be picked. Clicking the box toggles the list.

  openBreedList() {
    return inReact({}, ({ S, T }) => {
      const exact = new RegExp('^\\s*' + T.BREED_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')
      cy.contains(S.inputLabel, exact, { timeout: T.timeout }).parent().then(($picker) => {
        if (!$picker.find(S.breedOption).filter(':visible').length) {
          cy.contains(S.inputLabel, exact).next().click('right')
        }
      })
      cy.contains(S.inputLabel, exact).parent().find(S.breedOption, { timeout: T.timeout }).filter(':visible')
        .should('have.length.greaterThan', 0)
    })
  }

  pickBreed(name) {
    return inReact({ name }, ({ S, T, p }) => {
      cy.contains(S.breedOption, new RegExp('^\\s*' + p.name + '\\s*$'), { timeout: T.timeout }).click()
    })
  }

  // Clicks the picker box again to close the list. Does nothing when no breed option is shown.
  closeBreedList() {
    return inReact({}, ({ S, T }) => {
      const exact = new RegExp('^\\s*' + T.BREED_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')
      cy.contains(S.inputLabel, exact, { timeout: T.timeout }).parent().then(($picker) => {
        if ($picker.find(S.breedOption).filter(':visible').length) cy.contains(S.inputLabel, exact).next().click('right')
      })
    })
  }

  selectBreed(name = 'Aberdeen Angus Negro') {
    this.openBreedList()
    this.pickBreed(name)
    return this.closeBreedList()
  }

  assertBreedListed(name, listed = true) {
    return inReact({ name, listed }, ({ S, T, p }) => {
      cy.get('main', { timeout: T.timeout }).should(($main) => {
        const options = $main.find(S.breedOption).filter((i, el) => el.textContent.trim() === p.name
          && Cypress.$(el).find(S.removeBreed).length === 0)
        expect(options.length > 0, 'breed "' + p.name + '" listed').to.eq(p.listed)
      })
    })
  }

  assertBreedChipCount(count) {
    return inReact({ count }, ({ S, T, p }) => {
      cy.get('main', { timeout: T.timeout }).should(($main) => {
        expect($main.find(S.removeBreed).length, 'chosen breeds').to.eq(p.count)
      })
    })
  }

  // "Trigger shown" = the picker still lets the user choose a breed: its box shows "Seleccionar (3 como máximo)"
  // or it offers breed options. With 3 breeds both are gone (no text, no `li` in the picker), which is the
  // observed form of "the trigger disappears and a 4th breed cannot be chosen".
  assertBreedTriggerShown(shown = true) {
    return inReact({ shown }, ({ S, T, p }) => {
      const exact = new RegExp('^\\s*' + T.BREED_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')
      cy.contains(S.inputLabel, exact, { timeout: T.timeout }).parent().should(($picker) => {
        const hasText = $picker.text().indexOf(T.BREED_TRIGGER) !== -1
        const options = $picker.find(S.breedOption).length
        expect(hasText || options > 0, 'breed picker offers a choice ("' + T.BREED_TRIGGER + '" or options)').to.eq(p.shown)
      })
    })
  }

  removeFirstBreed() {
    return inReact({}, ({ S, T }) => {
      cy.get(S.removeBreed, { timeout: T.timeout }).first().click()
    })
  }

  removeAllBreeds() {
    return inReact({}, ({ S, T }) => {
      function removeNext() {
        cy.get('main', { timeout: T.timeout }).then(($main) => {
          if (!$main.find(S.removeBreed).length) return
          cy.get(S.removeBreed).first().click()
          removeNext()
        })
      }
      removeNext()
    })
  }

  // Counts the `li` options that the open list adds to the form, then closes the list again.
  assertBreedOptionCount(count) {
    return inReact({ count }, ({ S, T, p }) => {
      let closedCount = 0
      cy.get('main', { timeout: T.timeout }).then(($main) => {
        closedCount = $main.find(S.breedOption).length
      })
      const exact = new RegExp('^\\s*' + T.BREED_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')
      cy.contains(S.inputLabel, exact).next().click('right')
      cy.get('main').should(($main) => {
        expect($main.find(S.breedOption).length - closedCount, 'breed options').to.eq(p.count)
      })
      cy.contains(S.inputLabel, exact).next().click('right')
    })
  }

  // ── Disponibilidad de carga (modal) ──

  openLoadDateModal() {
    return inReact({}, ({ S, T }) => {
      cy.get(S.loadDate, { timeout: T.timeout }).click()
      cy.contains('h2', T.DATE_MODAL_TITLE, { timeout: T.timeout }).should('be.visible')
    })
  }

  // Opens the modal only when it is not shown (it may stay open after an ignored choice).
  ensureLoadDateModalOpen() {
    return inReact({}, ({ S, T }) => {
      cy.get('body', { timeout: T.timeout }).then(($body) => {
        const open = $body.find('h2').filter((i, el) => el.textContent.trim() === T.DATE_MODAL_TITLE).filter(':visible').length
        if (!open) cy.get(S.loadDate).click()
      })
      cy.contains('h2', T.DATE_MODAL_TITLE, { timeout: T.timeout }).should('be.visible')
    })
  }

  assertLoadDateModalControls() {
    return inReact({}, ({ T }) => {
      ['<', '>', 'Cancelar', 'Confirmar'].forEach((label) => {
        const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        cy.contains('h2', T.DATE_MODAL_TITLE).parent()
          .contains('button', new RegExp('^\\s*' + escaped + '\\s*$'))
          .should('be.visible')
      })
    })
  }

  clickLoadDateButton(label) {
    return inReact({ label }, ({ T, p }) => {
      const escaped = p.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      cy.contains('h2', T.DATE_MODAL_TITLE, { timeout: T.timeout }).parent()
        .contains('button', new RegExp('^\\s*' + escaped + '\\s*$'))
        .click()
    })
  }

  // Days are leaf divs with the day number. Days of the adjacent months may also be drawn: `prefer: 'first'`
  // takes the first match (small days) and 'last' the last one (large days). `force` lets the test try a day
  // the calendar shows as not selectable.
  clickLoadDateDay(day, { prefer = 'first', force = false } = {}) {
    return inReact({ day: String(day), prefer, force }, ({ T, p }) => {
      cy.contains('h2', T.DATE_MODAL_TITLE, { timeout: T.timeout }).parent().find('div')
        .filter((i, el) => el.children.length === 0 && el.textContent.trim() === p.day)
        .should('have.length.greaterThan', 0)
        .then(($days) => (p.prefer === 'last' ? $days.last() : $days.first()))
        .click({ force: p.force })
    })
  }

  // ── Aclaraciones ──

  typeComment(text) {
    return inReact({ text }, ({ S, T, p }) => {
      cy.get(S.comment, { timeout: T.timeout }).clear().type(p.text, { delay: 0 })
    })
  }

  assertCommentCounter(text, max) {
    return inReact({ text, max }, ({ T, p }) => {
      const counter = new RegExp('^\\d+\\/' + p.max + '$')
      cy.get('main', { timeout: T.timeout }).should(($main) => {
        const $counter = $main.find('div').filter((i, el) => el.children.length === 0 && counter.test(el.textContent.trim()))
        expect($counter.first().text().trim(), 'comment counter').to.eq(p.text)
      })
    })
  }

  // ── Field errors ──

  // `expected` maps a field label to its message; every label in `labels` that is not in `expected` must show
  // no message. Observed DOM (2026-12-01, while healing AGT-04): the label is a <p> or a <label> with the class
  // InputSelect-label and the exact field text (no asterisk; units such as "Cabezas", "kg", "%", "km" or "Días"
  // are separate nodes inside the control). The message is a direct child div of the label's parent that reads
  // "Este campo es obligatorio" or "Debe ...". The message nodes are rendered (hidden) before any submission, so
  // only visible messages count. When no InputSelect-label matches, a leaf p/div outside a button with the exact
  // text is used. A missing label counts as "no message" unless a message is expected for it.
  assertFieldErrors(expected, labels) {
    return inReact({ expected, labels }, ({ S, T, p }) => {
      const message = /^(Este campo es obligatorio|Debe .+)$/
      cy.get('main', { timeout: T.timeout }).should(($main) => {
        const actual = {}
        const wanted = {}
        p.labels.forEach((label) => {
          wanted[label] = p.expected[label] || null
          const exactText = (i, el) => el.textContent.trim() === label && Cypress.$(el).closest('button').length === 0
          let $label = $main.find(S.inputLabel).filter(exactText).first()
          if (!$label.length) $label = $main.find('p, div').filter((i, el) => el.children.length === 0).filter(exactText).first()
          if (!$label.length) {
            actual[label] = wanted[label] ? '<label not found>' : null
            return
          }
          const errors = $label.parent().children('div')
            .filter((i, el) => message.test(el.textContent.trim()))
            .filter(':visible')
            .map((i, el) => el.textContent.trim())
            .get()
          actual[label] = errors.length ? errors.join(' | ') : null
        })
        expect(actual, 'field messages').to.deep.eq(wanted)
      })
    })
  }

  // ── Legacy getters (only usable when the command already runs in the React origin) ──

  society() { return cy.get('#society') }
  establishment() { return cy.get('#establishment') }
  category() { return cy.get('#category') }
  // The picker box next to the breed label (holds "Seleccionar (3 como máximo)" or the chips).
  breedTrigger() {
    return cy.contains('.InputSelect-label', new RegExp('^\\s*' + REACT_TEXTS.BREED_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')).next()
  }
  submitButton() { return cy.contains('button', REACT_TEXTS.SUBMIT) }
}

export default new FaenaReactOfferPage()
