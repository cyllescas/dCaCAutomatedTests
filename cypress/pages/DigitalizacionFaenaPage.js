// Page Object of the "Digitalización de venta de faena" flow (DVEF, specs/digitalizacion-faena.md).
// Selectors come only from the Automation Handoff of the approved plan (observed on 2026-11-24).
//
// Cross-origin: the legacy menu lives on stage.dcac.ar and the form on react-stage.dcac.ar. With
// Cypress 15 (injectDocumentDomain=false) every command against the React app must run inside
// cy.origin(). Code inside cy.origin cannot use imported modules (Cypress.require needs the
// experimentalOriginDependencies flag, not enabled in cypress.config.js), so the React mechanics live in
// the self-contained `reactActions` callback below and receive the selector/text maps through `args`.
// Keep `reactActions` free of outer references and of syntax that Babel turns into helpers
// (object/array spread, array destructuring, for...of, classes, typeof).

export const REACT_ORIGIN = Cypress.env('DVEF_REACT_ORIGIN') || 'https://react-stage.dcac.ar'
export const DIGITALIZACION_PATH = '/digitalizar/faena'

const LEGACY_SELECTORS = {
  operacionesMenu: 'a.operaciones_menu',
  digitalizarVentaMenu: '#digitalizacion_faena_menu',
  faenaSubmenuLink: '#submenu_digitalizacion_faena a',
}

const REACT_SELECTORS = {
  // Header and screens
  headerMenu: '#menu',
  headerFaenaLink: 'a[href="/digitalizar/faena"]',
  formTitle: 'h1',
  // Step 1
  society: '#society',
  establishment: '#establishment',
  category: '#category',
  race: '#race',
  addOption: '.add',
  heads: '#heads',
  weight: '#weight',
  confinementDays: '#confinementDays',
  // Step 2
  matricula: '#matricula',
  establecimientoFaenador: '#establecimientoFaenador',
  searchInput: 'input[placeholder="Escriba el CUIT o la Razón Social..."]',
  price: '[id="tableCondition.0.price"]',
  priceCategory: '[id="tableCondition.0.category"]',
  classification: '[id="tableCondition.0.classification"]',
  fat: '[id="tableCondition.0.fat"]',
  from: '[id="tableCondition.0.from"]',
  to: '[id="tableCondition.0.to"]',
  saleTerm: '#saleTerm',
  anotherDate: '#anotherDate',
  equalDates: '#equalDatesCheckbox',
  clarifications: '#clarifications',
  // New buyer matrícula (DVEF-004-04, MAP-DVEF-010)
  newBuyerName: '#razon_social',
  newBuyerCuit: '#cuit',
  // Cage fields are built as [id="tableCage.<n>.<field>"] (typeCage, dateUpload, dateFaena).
  cagePrefix: 'tableCage',
}

const REACT_TEXTS = {
  benefitsHeadline: 'Ya tenés las condiciones de tu venta acordada con el comprador',
  benefitsBlocks: ['deCampoLogística', 'deCampoPagos', 'deCampoDigital'],
  // The percentage is the commission configured in Admin (OQ-DVEF-c): it is read, not fixed. The banner
  // first shows "0%" while it loads and then the real value (observed 2026-12-07).
  conditionsPrefix: 'Digitalizar la operación tiene un costo total del ',
  conditionsSuffix: '% en todo concepto sobre el importe de venta.',
  continue: 'Continuar',
  formTitle: 'Digitalización de Venta',
  required: 'Este campo es obligatorio',
  next: 'Siguiente',
  previous: 'Anterior',
  finish: 'Finalizar',
  search: 'Buscar',
  minChars: 'Escribí al menos 3 caracteres para buscar.',
  noResults: 'Sin resultados.',
  placeholderSelect: 'Seleccionar',
  addRow: '+ Agregar fila',
  fromFaena: 'Faena',
  fromOtherDate: 'Otra Fecha',
  plantDelivered: 'Puesto en planta',
  pickUp: 'A retirar',
  yes: 'Sí',
  no: 'No',
  estimatedCost: 'El costo aproximado de',
  coordinateQuestion: '¿Querés que deCampoaCampo coordine el viaje?',
  priceRowSummary: 'Fila 1: El precio es obligatorio, Seleccionar una categoría es obligatorio.',
  cageRowSummary: 'Jaula 1: Seleccionar tipo de jaula, Elegir una fecha de carga, Elegir una fecha de faena.',
  confirm: 'Confirmar',
  cancel: 'Cancelar',
  loadDateTitle: 'Fecha de carga',
  faenaDateTitle: 'Fecha de faena',
  success: 'Datos guardados correctamente',
  successDetail: 'ya podés ver la tropa en Mis Operaciones',
  menuOperaciones: 'Operaciones',
  menuDigitalizar: 'Digitalizar Venta',
  menuFaena: 'Faena',
  newBuyer: '+ Crear Nueva matrícula',
  addNewBuyer: 'Agregar Matrícula Compradora',
  cuitLength: 'El CUIT debe tener 11 dígitos.',
}

// Runs inside cy.origin(REACT_ORIGIN). Self-contained on purpose (see the header comment).
function reactActions({ action, payload, s, t }) {
  const TIMEOUT = 60000
  const escapeRe = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const exact = (text) => new RegExp('^\\s*' + escapeRe(text) + '\\s*$')
  const textOf = (el) => String(el.innerText || el.textContent || '').trim()
  const firstLine = ($el) => textOf($el[0]).split('\n')[0].trim()
  const isDisabled = ($el) => $el.hasClass('disabled') || $el.is(':disabled') || $el.attr('aria-disabled') === 'true'
  const sel = (key) => {
    if (s[key]) return s[key]
    const cage = /^cage\.(\d+)\.(\w+)$/.exec(key)
    if (cage) return '[id="' + s.cagePrefix + '.' + cage[1] + '.' + cage[2] + '"]'
    throw new Error('Unknown DVEF field key: ' + key)
  }
  const idOf = (selector) => (selector.charAt(0) === '#' ? selector.slice(1) : selector.replace(/^\[id="(.*)"\]$/, '$1'))
  const optionSel = (selector) => '[name="' + idOf(selector) + '"]'
  const isRealOption = (el) => {
    const text = textOf(el)
    return text !== '' && text !== 'undefined' && text.charAt(0) !== '+'
  }
  // No ':visible' filter: Cypress did not report the open society list as visible (2026-11-27); the options
  // are only clicked right after opening the dropdown, and click() waits for actionability anyway.
  const options = (selector) => cy.get(optionSel(selector), { timeout: TIMEOUT })
    .not(s.addOption).filter((i, el) => isRealOption(el))
  const buttons = (label) => cy.get('button', { timeout: TIMEOUT })
    .filter(':visible').filter((i, el) => exact(label).test(textOf(el)))
  const press = (label, index) => buttons(label).eq(index || 0).click()
  const leavesWithText = ($scope, text) => $scope.find('*')
    .filter((i, el) => el.children.length === 0 && String(el.textContent).trim() === text)
  const assertEnabled = (selector) => cy.get(selector, { timeout: TIMEOUT })
    .should(($el) => expect(isDisabled($el), selector + ' enabled').to.eq(false))

  const selectOption = (selector, label, index) => {
    assertEnabled(selector).click()
    let candidates = options(selector)
    if (label) candidates = candidates.filter((i, el) => exact(label).test(textOf(el)))
    return candidates.eq(index || 0).then(($opt) => {
      const chosen = firstLine($opt)
      return cy.wrap($opt).click().then(() => chosen)
    })
  }

  // TST-DVEF-001: several societies of the client account have no establishment; use the first that has one.
  // With `societyName` (DVEF_SELLER_SOCIETY) only that society is used: the client sees in Mis Operaciones
  // the tropas of the society it operates with (OQ-DVEF-l).
  const selectSocietyWithEstablishment = (societyName) => {
    const tryAt = (index) => {
      assertEnabled(s.society).click()
      return options(s.society).then(($all) => {
        const $societies = societyName ? $all.filter((i, el) => exact(societyName).test(firstLine(Cypress.$(el)))) : $all
        if (societyName) expect($societies.length, 'seller society "' + societyName + '" in Razón Social').to.be.greaterThan(0)
        expect(index, 'a society with at least one establishment (TST-DVEF-001)').to.be.lessThan($societies.length)
        const society = firstLine($societies.eq(index))
        cy.wrap($societies.eq(index)).click()
        assertEnabled(s.establishment).click()
        // The establishment list always has the ".add" entry; wait for it before counting real ones.
        cy.get(optionSel(s.establishment), { timeout: TIMEOUT }).should('have.length.at.least', 1)
        return cy.get(optionSel(s.establishment)).then(($all) => {
          const real = $all.not(s.addOption).filter((i, el) => isRealOption(el))
          if (!real.length) return tryAt(index + 1)
          const establishment = firstLine(real.first())
          return cy.wrap(real.first()).click().then(() => ({ society: society, establishment: establishment }))
        })
      })
    }
    return tryAt(0)
  }

  const openSearch = (root) => assertEnabled(sel(root)).then(($root) => {
    if (!$root.find(s.searchInput).filter(':visible').length) cy.wrap($root).click()
  })

  // `force` is only used to click a day the picker shows as not selectable (VAL-DVEF-007).
  // Observed 2026-11-27: the datepicker is a modal with the title, the month grid and "Cancelar"/"Confirmar".
  const datepicker = (title) => buttons(t.confirm).first().parents()
    .filter((i, el) => String(el.textContent).indexOf(title) !== -1).first()
  const pickDay = (fieldKey, title, day, force) => {
    cy.get(sel(fieldKey), { timeout: TIMEOUT }).click()
    return datepicker(title).then(($portal) => {
      // Days of the adjacent months can repeat a number: high numbers lead the grid, low ones trail it.
      const $days = leavesWithText($portal, String(day))
      expect($days.length, 'day ' + day + ' in the datepicker').to.be.greaterThan(0)
      return cy.wrap(Number(day) > 15 ? $days.last() : $days.first()).click({ force: Boolean(force) })
    })
  }

  const actions = {
    visit: ({ path }) => cy.visit(path),
    reload: () => cy.reload(),
    assertPath: ({ path }) => cy.location('pathname', { timeout: TIMEOUT }).should('eq', path),

    // Benefits screen and header entry
    // The block names also exist as hidden links of the side menu, so require a VISIBLE element with the text.
    // Yields the commission shown in the conditions text, as a number (e.g. 5 for "5.00%").
    assertBenefits: () => {
      cy.contains(t.benefitsHeadline, { timeout: TIMEOUT }).should('be.visible')
      cy.get('body', { timeout: TIMEOUT }).should(($body) => {
        t.benefitsBlocks.forEach((text) => {
          const visible = leavesWithText($body, text).filter(':visible')
          expect(visible.length, 'visible "' + text + '"').to.be.greaterThan(0)
        })
      })
      // A non-zero percentage: "0%" is the value shown while the commission loads.
      const conditions = new RegExp(escapeRe(t.conditionsPrefix) + '(\\d+(?:\\.\\d+)?)' + escapeRe(t.conditionsSuffix))
      return cy.contains(conditions, { timeout: TIMEOUT })
        .should(($el) => expect(Number(conditions.exec(textOf($el[0]))[1]), 'loaded commission').to.be.greaterThan(0))
        .should('be.visible')
        .then(($el) => Number(conditions.exec(textOf($el[0]))[1]))
    },
    continueBenefits: () => {
      cy.contains('div', exact(t.continue), { timeout: TIMEOUT }).click()
      return cy.contains(s.formTitle, t.formTitle, { timeout: TIMEOUT }).should('be.visible')
    },
    openHeaderFaena: () => {
      cy.get(s.headerMenu, { timeout: TIMEOUT }).click()
      // The submenu opens on CSS hover, which Cypress cannot emulate; click the observed link directly.
      return cy.get(s.headerFaenaLink, { timeout: TIMEOUT })
        .filter((i, el) => exact(t.menuFaena).test(String(el.textContent)))
        .first()
        .then(($link) => cy.wrap($link).click({ force: !$link.is(':visible') }))
    },

    // Generic field access
    assertStep1: () => cy.get(s.heads, { timeout: TIMEOUT }).should('be.visible'),
    assertStep2: () => cy.get(s.matricula, { timeout: TIMEOUT }).should('be.visible'),
    press: ({ label, index }) => press(label, index),
    pressNext: () => press(t.next),
    pressPrevious: () => press(t.previous),
    pressFinish: () => press(t.finish),
    typeInto: ({ field, value }) => {
      cy.get(sel(field), { timeout: TIMEOUT }).clear()
      if (value !== '') cy.get(sel(field)).type(value)
      return cy.get(sel(field)).invoke('val')
    },
    fieldValue: ({ field }) => cy.get(sel(field), { timeout: TIMEOUT }).invoke('val'),
    // Text shown by the field, without the option list the dropdown renders inside itself.
    fieldText: ({ field }) => cy.get(sel(field), { timeout: TIMEOUT }).then(($el) => {
      const $copy = $el.clone()
      $copy.find(optionSel(sel(field))).remove()
      return String($copy.text()).trim()
    }),
    fieldDisabled: ({ field }) => cy.get(sel(field), { timeout: TIMEOUT }).then(($el) => isDisabled($el)),
    // Retrying version: some fields are enabled after an async update (e.g. Grasa after Tipificación).
    assertDisabled: ({ field, disabled }) => cy.get(sel(field), { timeout: TIMEOUT })
      .should(($el) => expect(isDisabled($el), field + ' disabled').to.eq(disabled)),
    fieldExists: ({ field }) => cy.get('body').then(($body) => $body.find(sel(field)).length > 0),
    selectOption: ({ field, label, index }) => selectOption(sel(field), label, index),
    optionTexts: ({ field }) => {
      assertEnabled(sel(field)).click()
      return options(sel(field)).then(($opts) => Cypress._.map($opts.toArray(), (el) => firstLine(Cypress.$(el))))
    },
    closeDropdown: ({ field }) => cy.get(sel(field)).click(),
    // Retries: the style changes with a CSS transition. Looks at the button, its children and its parent.
    assertButtonSelected: ({ label, color, selected }) => buttons(label).first().should(($b) => {
      const colors = [$b.css('background-color'), $b.parent().css('background-color')]
      $b.children().each((i, el) => { colors.push(Cypress.$(el).css('background-color')) })
      if (selected) expect(colors, '"' + label + '" backgrounds').to.include(color)
      else expect($b.css('background-color'), '"' + label + '" background').to.not.eq(color)
    }),
    buttonCount: ({ label }) => cy.get('body').then(($body) => $body.find('button:visible')
      .filter((i, el) => exact(label).test(textOf(el))).length),
    assertTextVisible: ({ text }) => cy.contains(text, { timeout: TIMEOUT }).should('be.visible'),
    assertTextAbsent: ({ text }) => cy.contains(text).should('not.exist'),
    countRequired: () => {
      cy.contains(t.required, { timeout: TIMEOUT }).should('be.visible')
      return cy.get('body').then(($body) => leavesWithText($body, t.required).filter(':visible').length)
    },
    // Value shown next to a label (Provincia / Partido), without the label itself.
    labelledValue: ({ label }) => cy.contains(exact(label), { timeout: TIMEOUT }).parent().invoke('text')
      .then((text) => String(text).replace(label, '').trim()),

    // Step 1
    selectSocietyWithEstablishment: (p) => selectSocietyWithEstablishment(p.societyName),
    fillStep1: (p) => selectSocietyWithEstablishment(p.societyName).then((seller) => {
      cy.get(s.heads).clear().type(p.heads)
      selectOption(s.category, p.category)
      cy.get(s.weight).clear().type(p.weight)
      return selectOption(s.race, p.race).then((race) => {
        press(p.termination)
        if (p.confinementDays) cy.get(s.confinementDays).clear().type(p.confinementDays)
        press(p.destination)
        press(p.aptoChina)
        return cy.wrap({ society: seller.society, establishment: seller.establishment, race: race })
      })
    }),

    // Step 2: buyer / plant search
    typeSearch: ({ root, term }) => {
      openSearch(root)
      return cy.get(sel(root)).find(s.searchInput).clear().type(term)
    },
    clickSearch: ({ root }) => cy.get(sel(root)).contains('button', exact(t.search)).click(),
    searchButtonDisabled: ({ root }) => cy.get(sel(root)).contains('button', exact(t.search))
      .then(($b) => isDisabled($b)),
    // The hint exists in both search dropdowns: check it inside the one being used.
    assertTextVisibleIn: ({ root, text }) => cy.get(sel(root), { timeout: TIMEOUT }).contains(text).should('be.visible'),
    assertNoResults: ({ root }) => cy.get(sel(root), { timeout: TIMEOUT }).should('contain', t.noResults),
    selectFirstResult: ({ root }) => options(sel(root)).first().then(($opt) => {
      const chosen = firstLine($opt)
      cy.wrap($opt).click()
      return cy.get(sel(root)).should('not.contain', t.placeholderSelect).then(() => chosen)
    }),

    // Step 2: remaining conditions (after buyer and plant were selected)
    fillConditions: (p) => {
      cy.get(s.price).clear().type(p.price)
      selectOption(s.priceCategory, p.priceCategory)
      if (p.weightFrom) cy.get(s.from).clear().type(p.weightFrom)
      if (p.weightTo) cy.get(s.to).clear().type(p.weightTo)
      cy.get(s.saleTerm).clear().type(p.saleTerm)
      press(t.fromFaena)
      selectOption(sel('cage.0.typeCage'), p.cageType)
      pickDay('cage.0.dateUpload', t.loadDateTitle, p.loadDay)
      press(t.confirm)
      buttons(t.confirm).should('have.length', 0)
      pickDay('cage.0.dateFaena', t.faenaDateTitle, p.faenaDay)
      press(t.confirm)
      buttons(t.confirm).should('have.length', 0)
      // "A retirar" hides the cost and the trip coordination question (MAP-DVEF-002).
      if (p.pickUp) {
        press(t.pickUp)
      } else {
        press(t.plantDelivered)
        cy.contains(t.coordinateQuestion, { timeout: TIMEOUT }).should('be.visible')
        press(p.coordinateTrip ? t.yes : t.no)
      }
      if (p.clarifications) cy.get(s.clarifications).clear().type(p.clarifications)
      return cy.get(s.saleTerm).invoke('val')
    },

    // Datepicker
    pickDate: ({ field, title, day }) => {
      pickDay(field, title, day)
      press(t.confirm)
      buttons(t.confirm).should('have.length', 0)
      return cy.get(sel(field)).should('not.have.value', '').invoke('val')
    },
    // VAL-DVEF-007: a day before the load date cannot be confirmed; the picker is closed with "Cancelar".
    tryDayAndCancel: ({ field, title, day }) => {
      pickDay(field, title, day, true)
      return datepicker(title).then(($portal) => {
        const $confirm = $portal.find('button').filter((i, el) => exact(t.confirm).test(textOf(el)))
        const disabled = isDisabled($confirm.first())
        cy.wrap($portal).contains('button', exact(t.cancel)).click()
        return cy.wrap(disabled)
      })
    },

    // Cages
    toggleEqualDates: () => cy.get(s.equalDates, { timeout: TIMEOUT }).check(),
    removeCageRow: ({ label }) => cy.contains('tr', label, { timeout: TIMEOUT }).find('td').last().find('svg').click(),

    // New buyer matrícula (DVEF-004-04)
    openNewBuyer: () => {
      openSearch('matricula')
      cy.get(s.matricula).contains(t.newBuyer).click()
      return cy.get(s.newBuyerName, { timeout: TIMEOUT }).should('be.visible')
    },
    submitNewBuyer: () => press(t.addNewBuyer),
    typeNewBuyer: ({ name, cuit }) => {
      cy.get(s.newBuyerName).clear().type(name)
      return cy.get(s.newBuyerCuit).clear().type(cuit)
    },
    // Both inline fields show the required message (the rest of step 2 shows it too).
    assertNewBuyerRequired: () => [s.newBuyerName, s.newBuyerCuit].forEach((selector) => {
      cy.get(selector).parents().filter((i, el) => leavesWithText(Cypress.$(el), t.required).length > 0).first()
        .should('contain', t.required)
    }),
    cancelNewBuyer: () => {
      cy.get(s.newBuyerName).parents().filter((i, el) => Cypress.$(el).find('button').filter((j, b) => exact(t.cancel).test(textOf(b))).length > 0)
        .first().find('button').filter((j, b) => exact(t.cancel).test(textOf(b))).first().click()
      return cy.get(s.newBuyerName).should('not.exist')
    },

    // Success screen
    assertSuccess: () => {
      cy.contains(t.success, { timeout: TIMEOUT }).should('be.visible')
      return cy.contains(t.successDetail).should('be.visible')
    },
    finishSuccess: () => cy.contains('p', exact(t.finish), { timeout: TIMEOUT }).click(),
  }

  if (!actions[action]) throw new Error('Unknown DVEF React action: ' + action)
  // cy.origin yields undefined for falsy values ('' / false): wrap the result, and never yield DOM elements.
  return cy.wrap(null, { log: false })
    .then(() => actions[action](payload || {}))
    .then((value) => {
      // Keep only structured-clone-safe data: primitives, arrays and plain objects (not window/DOM/jQuery).
      const kind = Object.prototype.toString.call(value)
      const primitive = kind === '[object String]' || kind === '[object Number]' || kind === '[object Boolean]'
      const plainObject = kind === '[object Object]' && !value.jquery && Object.getPrototypeOf(value) === Object.prototype
      const keep = primitive || kind === '[object Array]' || plainObject
      return { value: keep ? value : null }
    })
}

class DigitalizacionFaenaPage {
  selectors() { return REACT_SELECTORS }
  texts() { return REACT_TEXTS }

  // Runs one React action in the react-stage origin and yields its (serializable) result.
  react(action, payload = {}) {
    return cy.origin(REACT_ORIGIN, { args: { action, payload, s: REACT_SELECTORS, t: REACT_TEXTS } }, reactActions)
      .then((result) => (result ? result.value : null))
  }

  // Legacy entry (stage.dcac.ar, primary origin)
  operacionesMenu() { return cy.get(LEGACY_SELECTORS.operacionesMenu, { timeout: 60000 }) }
  digitalizarVentaMenu() { return cy.get(LEGACY_SELECTORS.digitalizarVentaMenu, { timeout: 60000 }) }
  faenaSubmenuLink() { return cy.get(LEGACY_SELECTORS.faenaSubmenuLink, { timeout: 60000 }) }

  openOperacionesDigitalizarMenu() {
    this.operacionesMenu().first().click()
    // jQuery hover menu: trigger the hover events on "Digitalizar Venta".
    this.digitalizarVentaMenu().trigger('mouseover').trigger('mouseenter')
    return this.faenaSubmenuLink()
      .should('contain.text', REACT_TEXTS.menuFaena)
      .and('have.attr', 'href')
      .and('include', `${new URL(REACT_ORIGIN).host}${DIGITALIZACION_PATH}?token=`)
  }

  // Yields "/digitalizar/faena?token=..." from the legacy submenu link.
  faenaTokenPath() {
    return this.faenaSubmenuLink().invoke('attr', 'href').then((href) => {
      const url = new URL(href, REACT_ORIGIN)
      return `${url.pathname}${url.search}`
    })
  }

  // DVEF-001-01: activates the legacy link. The target attribute is removed so the navigation stays in
  // the Cypress tab (the link could open a new tab).
  clickFaenaSubmenuLink() {
    return this.faenaSubmenuLink().first().invoke('removeAttr', 'target')
      .then(($link) => cy.wrap($link).click({ force: !$link.is(':visible') }))
  }

  // Benefits, step 1, step 2, datepicker and success (react-stage origin)
  visit(path) { return this.react('visit', { path }) }
  reload() { return this.react('reload') }
  assertPath(path) { return this.react('assertPath', { path }) }
  assertBenefits() { return this.react('assertBenefits') }
  continueBenefits() { return this.react('continueBenefits') }
  openHeaderFaena() { return this.react('openHeaderFaena') }
  assertStep1() { return this.react('assertStep1') }
  assertStep2() { return this.react('assertStep2') }
  press(label, index = 0) { return this.react('press', { label, index }) }
  pressNext() { return this.react('pressNext') }
  pressPrevious() { return this.react('pressPrevious') }
  pressFinish() { return this.react('pressFinish') }
  typeInto(field, value) { return this.react('typeInto', { field, value: String(value) }) }
  fieldValue(field) { return this.react('fieldValue', { field }) }
  fieldText(field) { return this.react('fieldText', { field }) }
  fieldDisabled(field) { return this.react('fieldDisabled', { field }) }
  assertDisabled(field, disabled = true) { return this.react('assertDisabled', { field, disabled }) }
  fieldExists(field) { return this.react('fieldExists', { field }) }
  selectOption(field, label, index = 0) { return this.react('selectOption', { field, label, index }) }
  optionTexts(field) { return this.react('optionTexts', { field }) }
  closeDropdown(field) { return this.react('closeDropdown', { field }) }
  assertButtonSelected(label, color, selected = true) { return this.react('assertButtonSelected', { label, color, selected }) }
  buttonCount(label) { return this.react('buttonCount', { label }) }
  assertTextVisible(text) { return this.react('assertTextVisible', { text }) }
  assertTextAbsent(text) { return this.react('assertTextAbsent', { text }) }
  countRequiredMessages() { return this.react('countRequired') }
  labelledValue(label) { return this.react('labelledValue', { label }) }
  selectSocietyWithEstablishment(societyName) { return this.react('selectSocietyWithEstablishment', { societyName }) }
  fillStep1(values) { return this.react('fillStep1', values) }
  typeSearch(root, term) { return this.react('typeSearch', { root, term }) }
  clickSearch(root) { return this.react('clickSearch', { root }) }
  searchButtonDisabled(root) { return this.react('searchButtonDisabled', { root }) }
  assertTextVisibleIn(root, text) { return this.react('assertTextVisibleIn', { root, text }) }
  assertNoResults(root) { return this.react('assertNoResults', { root }) }
  selectFirstResult(root) { return this.react('selectFirstResult', { root }) }
  fillConditions(values) { return this.react('fillConditions', values) }
  pickDate(field, title, day) { return this.react('pickDate', { field, title, day: String(day) }) }
  tryDayAndCancel(field, title, day) { return this.react('tryDayAndCancel', { field, title, day: String(day) }) }
  toggleEqualDates() { return this.react('toggleEqualDates') }
  removeCageRow(label) { return this.react('removeCageRow', { label }) }
  assertSuccess() { return this.react('assertSuccess') }
  openNewBuyerForm() { return this.react('openNewBuyer') }
  submitNewBuyer() { return this.react('submitNewBuyer') }
  typeNewBuyer(values) { return this.react('typeNewBuyer', values) }
  assertNewBuyerRequired() { return this.react('assertNewBuyerRequired') }
  cancelNewBuyer() { return this.react('cancelNewBuyer') }

  // Legacy menu of a user without access (agent): no "Digitalizar Venta" entry.
  assertNoDigitalizationMenu() {
    cy.get('body', { timeout: 60000 }).should('be.visible')
    return cy.get(LEGACY_SELECTORS.digitalizarVentaMenu).should('not.exist')
  }
  finishSuccess() { return this.react('finishSuccess') }
}

export default new DigitalizacionFaenaPage()
