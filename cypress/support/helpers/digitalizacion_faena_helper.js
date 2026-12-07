// Business flows of the faena sale digitalization (DVEF, specs/digitalizacion-faena.md).
// Specs call these helpers; selectors and UI mechanics live in DigitalizacionFaenaPage and
// FaenaSalesOperationsPage. Steps run sequentially (TST-DVEF-002) and the created sale id is only observed
// from the UI request (cy.intercept), never requested directly.
import DigitalizacionFaenaPage, { DIGITALIZACION_PATH } from '../../pages/DigitalizacionFaenaPage'
import FaenaSalesOperationsPage from '../../pages/FaenaSalesOperationsPage'
import AdminDigitalizedSalesPage from '../../pages/AdminDigitalizedSalesPage'
import { loginWithSession, verifyLoginSuccessAsAdmin } from './login_helper'
import { DVEF_CONFINEMENT_DAYS, DVEF_DESTINATIONS, DVEF_TERMINATIONS, DVEF_SALE, dvefDates, dvefMarker, dvefPastLoadDay, dvefSearchTerms, dvefSellerSociety } from '../data/digitalizacion_faena_data'

const TEXTS = DigitalizacionFaenaPage.texts()
const SEARCH_ENDPOINTS = {
  matricula: '**/v1/MisSociedades/sociedades/buscar*',
  establecimientoFaenador: '**/v1/MisSociedades/frigorificos/buscar*',
}
const CREATE_ENDPOINT = '**/v1/faena/digitalizada'
const CREATE_ALIAS = 'dvefCreate'
const SEARCH_ALIAS = 'dvefSearch'
// The Admin lives at the site root: /__dcac/ shows the client home even for the admin user.
const ADMIN_SESSION_PATHS = { landingPath: '/', validatePath: '/' }

export const DVEF_ROOTS = { buyer: 'matricula', plant: 'establecimientoFaenador' }
export const DVEF_TEXTS = TEXTS

// ---------- Session and guards ----------

export function startClientSession(credentials) {
  loginWithSession(credentials.username, credentials.password, 'client')
}

export function skipWhenSearchTermsMissing(testContext) {
  const terms = dvefSearchTerms()
  if (!terms.buyer || !terms.plant) {
    cy.log('Skipped: DVEF_BUYER_SEARCH / DVEF_PLANT_SEARCH are not configured in the local environment')
    testContext.skip()
  }
}

export function skipWhenSellerSocietyMissing(testContext) {
  if (!dvefSellerSociety()) {
    cy.log('Skipped: DVEF_SELLER_SOCIETY is not configured in the local environment')
    testContext.skip()
  }
}

// The datepicker month navigation was not observed: skip when today +2 / +3 leaves the current month.
export function skipWhenDatesCrossMonth(testContext) {
  if (!dvefDates().withinCurrentMonth) {
    cy.log('Skipped: the load/faena dates (today +2 / +3) fall in the next month; month navigation has no observed selector')
    testContext.skip()
  }
}

// ---------- Entry and benefits (DVEF-01) ----------

// Legacy Operaciones > Digitalizar Venta > Faena. With `click` the link is activated (DVEF-001-01);
// otherwise its token URL is opened inside the react-stage origin, which is the stable entry for the
// other cases.
export function openFromOperaciones({ click = false } = {}) {
  DigitalizacionFaenaPage.openOperacionesDigitalizarMenu()
  if (click) {
    DigitalizacionFaenaPage.clickFaenaSubmenuLink()
  } else {
    DigitalizacionFaenaPage.faenaTokenPath().then((path) => DigitalizacionFaenaPage.visit(path))
  }
  DigitalizacionFaenaPage.assertPath(DIGITALIZACION_PATH)
  assertBenefitsAndRememberCommission()
}

// The React desktop header (#menu) is hidden (display: none) at the default 1000px viewport, where only
// the hamburger is shown (run of 2026-12-04). Use a desktop viewport for the header entry.
// The "Vendidas" tab of Mis Operaciones is not shown at that width either.
const DESKTOP_VIEWPORT = [1440, 900]

export function useDesktopViewport() {
  cy.viewport(DESKTOP_VIEWPORT[0], DESKTOP_VIEWPORT[1])
}

// DVEF-001-02: from another React page (Mis Operaciones) through the header menu
// Operaciones > Digitalizar Venta > Faena, the only entry (OQ-DVEF-a answered).
export function openFromReactHeader() {
  useDesktopViewport()
  FaenaSalesOperationsPage.visitState('vendido')
  DigitalizacionFaenaPage.openHeaderFaena()
  DigitalizacionFaenaPage.assertPath(DIGITALIZACION_PATH)
  assertBenefitsAndRememberCommission()
}

// Checks the benefits screen and keeps the commission it shows as @dvefCommission (number, e.g. 5).
export function assertBenefitsAndRememberCommission() {
  DigitalizacionFaenaPage.assertBenefits().then((commission) => {
    cy.wrap(commission, { log: false }).as('dvefCommission')
  })
}

export function assertBenefitsScreen() {
  assertBenefitsAndRememberCommission()
}

// "5" for 5, "1.5" for 1.5: the way the legajo and the client card print the commission.
const commissionNumber = (commission) => escapeRegExp(String(Number(commission)))

export function continueBenefits() {
  DigitalizacionFaenaPage.continueBenefits()
  DigitalizacionFaenaPage.assertStep1()
}

export function openDigitalizacionForm() {
  openFromOperaciones()
  continueBenefits()
}

// ---------- Step 1 (DVEF-02) ----------

// Chooses the first society with an establishment (TST-DVEF-001) and fills the tropa data.
// Yields and aliases (@dvefStep1) { society, establishment, race }.
export function fillStep1(overrides = {}) {
  const values = Object.assign({}, DVEF_SALE, overrides)
  return DigitalizacionFaenaPage.fillStep1({
    societyName: dvefSellerSociety(),
    heads: values.heads,
    category: values.category,
    weight: values.weight,
    race: values.race,
    termination: values.termination,
    confinementDays: values.confinementDays,
    destination: values.destination,
    aptoChina: values.aptoChina,
  }).then((step1) => cy.wrap(step1).as('dvefStep1'))
}

export function pressNext() {
  DigitalizacionFaenaPage.pressNext()
}

export function pressPrevious() {
  DigitalizacionFaenaPage.pressPrevious()
}

export function goToStep2() {
  DigitalizacionFaenaPage.pressNext()
  DigitalizacionFaenaPage.assertStep2()
}

export function openStep2(overrides = {}) {
  openDigitalizacionForm()
  fillStep1(overrides)
  goToStep2()
}

export function assertOnStep1() {
  DigitalizacionFaenaPage.assertStep1()
}

export function assertOnStep2() {
  DigitalizacionFaenaPage.assertStep2()
}

export function assertRequiredMessageCount(expected) {
  DigitalizacionFaenaPage.countRequiredMessages().then((count) => {
    expect(count, `visible "${TEXTS.required}" messages`).to.eq(expected)
  })
}

export function requiredMessageCount() {
  return DigitalizacionFaenaPage.countRequiredMessages()
}

export function assertFieldDisabled(field, disabled = true) {
  DigitalizacionFaenaPage.assertDisabled(field, disabled)
}

export function selectSocietyWithEstablishment() {
  return DigitalizacionFaenaPage.selectSocietyWithEstablishment(dvefSellerSociety())
}

// Provincia / Partido show "-" until an establishment is chosen (MAP-DVEF-001).
export function assertLocationPlaceholder(label, isPlaceholder) {
  DigitalizacionFaenaPage.labelledValue(label).then((value) => {
    if (isPlaceholder) expect(value, `${label} value`).to.eq('-')
    else expect(value, `${label} value`).to.not.be.oneOf(['', '-'])
  })
}

export function chooseButton(label, index = 0) {
  DigitalizacionFaenaPage.press(label, index)
}

export function typeIntoField(field, value) {
  return DigitalizacionFaenaPage.typeInto(field, value)
}

// Types each input and checks the value the field keeps (characterization, OQ-DVEF-j).
export function assertTypedValues(field, cases) {
  cases.forEach(({ input, expected }) => {
    DigitalizacionFaenaPage.typeInto(field, input).then((value) => {
      expect(value, `${field} after typing "${input}"`).to.eq(expected)
    })
  })
}

export function assertFieldValue(field, expected) {
  DigitalizacionFaenaPage.fieldValue(field).then((value) => {
    expect(value, `${field} value`).to.eq(expected)
  })
}

export function assertFieldTextContains(field, expected) {
  DigitalizacionFaenaPage.fieldText(field).then((text) => {
    expect(text, `${field} text`).to.contain(expected)
  })
}

export function assertFieldTextExcludes(field, unexpected) {
  DigitalizacionFaenaPage.fieldText(field).then((text) => {
    expect(text, `${field} text`).to.not.contain(unexpected)
  })
}

export function optionTexts(field) {
  return DigitalizacionFaenaPage.optionTexts(field)
}

export function closeDropdown(field) {
  DigitalizacionFaenaPage.closeDropdown(field)
}

export function selectOption(field, label, index = 0) {
  return DigitalizacionFaenaPage.selectOption(field, label, index)
}

export function assertButtonsVisible(labels) {
  labels.forEach((label) => {
    DigitalizacionFaenaPage.buttonCount(label).then((count) => {
      expect(count, `visible "${label}" buttons`).to.be.greaterThan(0)
    })
  })
}

export function assertTextVisible(text) {
  DigitalizacionFaenaPage.assertTextVisible(text)
}

export function assertTextAbsent(text) {
  DigitalizacionFaenaPage.assertTextAbsent(text)
}

// ---------- Step 2 (DVEF-03) ----------

const SELECTED_BACKGROUND = 'rgb(195, 222, 236)'

export function assertButtonSelected(label, selected = true) {
  DigitalizacionFaenaPage.assertButtonSelected(label, SELECTED_BACKGROUND, selected)
}

export function assertFieldExists(field, exists = true) {
  DigitalizacionFaenaPage.fieldExists(field).then((found) => {
    expect(found, `${field} present`).to.eq(exists)
  })
}

export function pickDate(field, title, day) {
  return DigitalizacionFaenaPage.pickDate(field, title, day)
}

export function pickCageDates(cage = 0) {
  const { loadDay, faenaDay } = dvefDates()
  pickDate(`cage.${cage}.dateUpload`, TEXTS.loadDateTitle, loadDay)
  pickDate(`cage.${cage}.dateFaena`, TEXTS.faenaDateTitle, faenaDay)
}

// VAL-DVEF-007: with the load date on today +3, today +2 cannot be confirmed as faena date.
export function assertFaenaDateBeforeLoadIsRejected(cage = 0) {
  const { loadDay, faenaDay } = dvefDates()
  pickDate(`cage.${cage}.dateUpload`, TEXTS.loadDateTitle, faenaDay)
  DigitalizacionFaenaPage.tryDayAndCancel(`cage.${cage}.dateFaena`, TEXTS.faenaDateTitle, loadDay).then((confirmDisabled) => {
    expect(confirmDisabled, '"Confirmar" disabled for a faena date before the load date').to.eq(true)
  })
  assertFieldValue(`cage.${cage}.dateFaena`, '')
}

export function toggleEqualDates() {
  DigitalizacionFaenaPage.toggleEqualDates()
}

export function removeCageRow(label) {
  DigitalizacionFaenaPage.removeCageRow(label)
}

export function assertCageDatesCopied(fromCage, toCage) {
  ;['dateUpload', 'dateFaena'].forEach((field) => {
    DigitalizacionFaenaPage.fieldValue(`cage.${fromCage}.${field}`).then((source) => {
      assertFieldValue(`cage.${toCage}.${field}`, source)
    })
    assertFieldDisabled(`cage.${toCage}.${field}`, true)
  })
}

// ---------- Buyer and plant search (DVEF-04) ----------

function observeSearch(root) {
  cy.intercept('GET', SEARCH_ENDPOINTS[root]).as(SEARCH_ALIAS)
}

// Searches `term` in the dropdown `root` (matricula / establecimientoFaenador) and selects the first result.
// Yields the selected name (first line of the option).
export function searchAndSelect(root, term) {
  observeSearch(root)
  DigitalizacionFaenaPage.typeSearch(root, term)
  DigitalizacionFaenaPage.clickSearch(root)
  cy.wait(`@${SEARCH_ALIAS}`, { timeout: 60000 })
  return DigitalizacionFaenaPage.selectFirstResult(root)
}

export function searchWithoutResults(root, term) {
  observeSearch(root)
  DigitalizacionFaenaPage.typeSearch(root, term)
  DigitalizacionFaenaPage.clickSearch(root)
  cy.wait(`@${SEARCH_ALIAS}`, { timeout: 60000 })
  DigitalizacionFaenaPage.assertNoResults(root)
}

export function assertSearchNeedsThreeCharacters(root, term) {
  DigitalizacionFaenaPage.typeSearch(root, term)
  DigitalizacionFaenaPage.searchButtonDisabled(root).then((disabled) => {
    expect(disabled, `"${TEXTS.search}" disabled with "${term}"`).to.eq(true)
  })
  DigitalizacionFaenaPage.assertTextVisibleIn(root, TEXTS.minChars)
}

export function selectBuyerAndPlant() {
  const terms = dvefSearchTerms()
  return searchAndSelect(DVEF_ROOTS.buyer, terms.buyer).then((buyer) => {
    return searchAndSelect(DVEF_ROOTS.plant, terms.plant).then((plant) => ({ buyer, plant }))
  })
}

// Completes step 2 with runtime buyer/plant, "Faena", one cage with today +2 / +3, "Puesto en planta"
// and the trip coordination answer. Yields and aliases (@dvefStep2) { buyer, plant, clarifications }.
export function fillStep2({ coordinateTrip, pickUp = false, clarifications = dvefMarker() } = {}) {
  const { loadDay, faenaDay } = dvefDates()
  return selectBuyerAndPlant().then(({ buyer, plant }) => {
    DigitalizacionFaenaPage.fillConditions({
      price: DVEF_SALE.price,
      priceCategory: DVEF_SALE.priceCategory,
      weightFrom: DVEF_SALE.weightFrom,
      weightTo: DVEF_SALE.weightTo,
      saleTerm: DVEF_SALE.saleTerm,
      cageType: DVEF_SALE.cageType,
      loadDay,
      faenaDay,
      coordinateTrip: Boolean(coordinateTrip),
      pickUp: Boolean(pickUp),
      clarifications,
    })
    return cy.wrap({ buyer, plant, clarifications }).as('dvefStep2')
  })
}

// ---------- Creation, success and Mis Operaciones (DVEF-05 / DVEF-06) ----------

// Register before activating "Finalizar" (or at the start of a test that must not create anything).
export function observeSaleCreation() {
  cy.intercept('POST', CREATE_ENDPOINT).as(CREATE_ALIAS)
}

// Activates "Finalizar", reads the created id from the UI request (response.body.jaula_0.data.id) and
// checks the success message. The id is aliased as @dvefSaleId (memory only).
export function submitAndCaptureId() {
  DigitalizacionFaenaPage.pressFinish()
  cy.wait(`@${CREATE_ALIAS}`, { timeout: 60000 }).then(({ request, response }) => {
    // OQ-DVEF-m: prints (console only, never stored) the price-related part of the request the UI sends.
    const sent = (request && request.body) || {}
    const priceKeys = Object.keys(sent).filter((key) => /precio|price|segment|iva|condic/i.test(key))
    const priceData = priceKeys.reduce((acc, key) => Object.assign(acc, { [key]: sent[key] }), {})
    cy.task('trace', `DVEF create request keys: ${Object.keys(sent).join(', ')}`, { log: false, timeout: 15000 })
    cy.task('trace', `DVEF create request price data: ${JSON.stringify(priceData).slice(0, 1500)}`, { log: false, timeout: 15000 })
    // The response body is added to the message to analyze a rejected creation (no ids are stored).
    const body = JSON.stringify(response && response.body).slice(0, 600)
    expect(response && response.statusCode, `digitalized sale creation status (response: ${body})`).to.eq(200)
    const cage = response && response.body && response.body.jaula_0
    const id = cage && cage.data && cage.data.id
    expect(id, 'created sale id (jaula_0)').to.not.be.oneOf([undefined, null, ''])
    cy.wrap(String(id)).as('dvefSaleId')
  })
  DigitalizacionFaenaPage.assertSuccess()
}

export function assertNoSaleWasCreated() {
  cy.get(`@${CREATE_ALIAS}.all`).should('have.length', 0)
}

export function goToMisOperaciones() {
  DigitalizacionFaenaPage.finishSuccess()
}

function escapeRegExp(text) {
  return Cypress._.escapeRegExp(String(text))
}

const normalizeText = (text) => String(text).replace(/\s+/g, ' ').trim()

// DVEF-005: after "Finalizar" the client lands on the Mis Operaciones route of the state
// ('vendido' = flete dCaC, 'a-cargar' = flete propio). The client card is not checked: the sales are not
// listed in the client tabs since 2026-12-04 (OQ-DVEF-l).
export function assertRedirectedToState(state) {
  FaenaSalesOperationsPage.assertOnState(state)
}

// DVEF-006 (client): with the seller society fixed (DVEF_SELLER_SOCIETY), the tropa @dvefSaleId is shown in
// the client's Mis Operaciones tab of `state` with the data sent in steps 1 and 2 (OQ-DVEF-l answered).
export function assertTropaInClientMisOperaciones(state, { pickUp = false } = {}) {
  const texts = FaenaSalesOperationsPage.texts()
  cy.get('@dvefStep1').then((step1) => {
    cy.get('@dvefStep2').then((step2) => {
      cy.get('@dvefSaleId').then((id) => {
        const expected = [
          { label: 'sale id', pattern: `#${escapeRegExp(id)}(?!\\d)` },
          { label: 'society', pattern: escapeRegExp(step1.society) },
          { label: 'category', pattern: escapeRegExp(DVEF_SALE.category) },
          { label: 'weight', pattern: `${escapeRegExp(DVEF_SALE.weight)}\\s*Kg` },
          { label: 'termination', pattern: escapeRegExp(DVEF_SALE.termination) },
          { label: 'destination', pattern: escapeRegExp(DVEF_SALE.destination) },
          // DVEF-006-03 (OQ-DVEF-d answered): channel "Digitalización de venta"; the operating consignee is a
          // separate block with a name (not fixed: it depends on who intervenes).
          { label: 'channel', pattern: `${escapeRegExp(texts.commercialChannel)}\\s*${escapeRegExp(texts.digitalChannel)}` },
          { label: 'operating consignee', pattern: `${escapeRegExp(texts.operatingConsignee)}\\s*\\S` },
          { label: 'plant', pattern: escapeRegExp(step2.plant) },
          { label: 'transport', pattern: escapeRegExp(pickUp ? TEXTS.pickUp : TEXTS.plantDelivered) },
          { label: 'sale term', pattern: `${escapeRegExp(DVEF_SALE.saleTerm)}\\s*días` },
          { label: 'price', pattern: DVEF_SALE.pricePattern },
        ]
        if (state === 'vendido') expected.push({ label: 'coordination', pattern: escapeRegExp(texts.coordinatedByDcac) })
        cy.get('@dvefCommission').then((commission) => {
          // DVEF-008-01: "Gastos Comerciales <n> %" (seen in Vendidas only, MAP-DVEF-004) = banner commission.
          if (state === 'vendido') {
            expected.push({ label: 'commercial expenses', pattern: `${escapeRegExp(texts.commercialExpenses)}\\s*${commissionNumber(commission)}\\s*%` })
          }
          FaenaSalesOperationsPage.cardText(id).then((cardText) => {
            expected.forEach(({ label, pattern }) => {
              expect(cardText, `client card ${label}`).to.match(new RegExp(pattern, 'i'))
            })
          })
        })
      })
    })
  })
}

// Leaves the client session (React) and opens the Admin at the site root.
export function startAdminSession(adminCredentials) {
  cy.visit('/__dcac/?logout')
  cy.visit('/__dcac/')
  loginWithSession(adminCredentials.username, adminCredentials.password, 'admin', ADMIN_SESSION_PATHS)
  verifyLoginSuccessAsAdmin()
}

// DVEF-006-01 / DVEF-006-02: the tropa @dvefSaleId is listed in FAENA > Vendidas ('vendido') or
// Tropas a Cargar ('a-cargar') with the "DIGITALIZACIÓN" tag and the data sent in step 1.
export function assertTropaInAdminListing(state) {
  const texts = AdminDigitalizedSalesPage.texts()
  cy.get('@dvefStep1').then((step1) => {
    cy.get('@dvefSaleId').then((id) => {
      AdminDigitalizedSalesPage.visitListing(state)
      AdminDigitalizedSalesPage.digitalizationTag(id).should('be.visible')
        .invoke('text').then((tag) => expect(normalizeText(tag), 'digitalization tag').to.eq(texts.digitalizationTag))
      AdminDigitalizedSalesPage.row(id).invoke('text').then((rowText) => {
        const text = normalizeText(rowText)
        // The price is logged, not asserted: the listing shows "$0" until an admin edits the sale (OQ-DVEF-m, ticket t26099).
        cy.task('trace', `DVEF admin row: ${text.slice(0, 200)}`, { log: false, timeout: 15000 })
        const expected = [
          { label: 'sale id', pattern: `#${escapeRegExp(id)}(?!\\d)` },
          { label: 'society', pattern: escapeRegExp(step1.society) },
          { label: 'cage type', pattern: escapeRegExp(DVEF_SALE.cageType) },
          { label: 'category', pattern: escapeRegExp(DVEF_SALE.category) },
          { label: 'weight', pattern: `${escapeRegExp(DVEF_SALE.weight)}\\s*Kg` },
          { label: 'termination', pattern: escapeRegExp(DVEF_SALE.termination) },
          { label: 'destination', pattern: escapeRegExp(DVEF_SALE.destination) },
        ]
        expected.forEach(({ label, pattern }) => {
          expect(text, `admin row ${label}`).to.match(new RegExp(pattern, 'i'))
        })
      })
    })
  })
}

// DVEF-008-02 / DVEF-008-01 (flete dCaC): global search → "Faena" opens the legajo of @dvefSaleId in
// Vendidas with coordinated freight and the 1 % commission.
export function assertSoldLegajoInAdmin() {
  const texts = AdminDigitalizedSalesPage.texts()
  cy.get('@dvefSaleId').then((id) => {
    AdminDigitalizedSalesPage.searchFaena(id)
    AdminDigitalizedSalesPage.legajoPanel().should('be.visible')
    AdminDigitalizedSalesPage.legajoState().invoke('text')
      .then((state) => expect(normalizeText(state), 'legajo state').to.eq(texts.soldState))
    AdminDigitalizedSalesPage.legajoId().invoke('text')
      // Observed text: "Id negocio: #<id>".
      .then((shown) => expect(normalizeText(shown), 'legajo id').to.match(new RegExp(`#${escapeRegExp(id)}(?!\\d)`)))
    AdminDigitalizedSalesPage.legajoPanel().invoke('text').then((panelText) => {
      const text = normalizeText(panelText)
      expect(text, 'legajo coordinated freight').to.include(texts.coordinatedFreight)
      cy.get('@dvefCommission').then((commission) => {
        // DVEF-008-01: the seller's commission equals the one shown in the benefits banner (OQ-DVEF-c).
        expect(text, 'legajo commission').to.match(
          new RegExp(`${escapeRegExp(texts.commissionLabel)}\\s*${commissionNumber(commission)}(?![\\d.,])`))
      })
    })
  })
}

// ---------- Admin: Eliminar → Dar de baja / No Concretada (DVEF-007-03) ----------

// Records the native confirm/alert texts and accepts every confirm.
function recordAdminDialogs() {
  const dialogs = { confirms: [], alerts: [] }
  cy.on('window:confirm', (text) => { dialogs.confirms.push(text); return true })
  cy.on('window:alert', (text) => { dialogs.alerts.push(text) })
  return dialogs
}

// Checks that the tropa left `fromState` and is listed in `toState` with the digitalization tag.
function assertMovedInAdmin(id, fromState, toState, extraPattern) {
  const texts = AdminDigitalizedSalesPage.texts()
  AdminDigitalizedSalesPage.visitListing(fromState)
  // The listing is loaded by AJAX: wait for any row before checking that this one is gone.
  cy.get('[id^="fila_"]', { timeout: 60000 }).should('have.length.greaterThan', 0)
  cy.get(`#fila_${id}`).should('not.exist')
  AdminDigitalizedSalesPage.visitListing(toState)
  AdminDigitalizedSalesPage.digitalizationTag(id).should('be.visible')
    .invoke('text').then((tag) => expect(normalizeText(tag), 'digitalization tag').to.eq(texts.digitalizationTag))
  if (extraPattern) {
    AdminDigitalizedSalesPage.row(id).invoke('text')
      .then((rowText) => expect(normalizeText(rowText), `${toState} row`).to.match(new RegExp(extraPattern, 'i')))
  }
}

// DVEF-007-03: "Eliminar" → "Dar de baja" (motivo Prueba / Testing) moves the tropa to Dadas de baja.
export function dropSaleInAdmin(state) {
  const texts = AdminDigitalizedSalesPage.texts()
  cy.get('@dvefSaleId').then((id) => {
    const dialogs = recordAdminDialogs()
    AdminDigitalizedSalesPage.visitListing(state)
    AdminDigitalizedSalesPage.deleteButton(id).click()
    AdminDigitalizedSalesPage.dropSale(AdminDigitalizedSalesPage.dropReasons().testing)
    cy.wrap(dialogs, { timeout: 60000 }).should((d) => {
      expect(d.confirms, 'delete confirm').to.include(texts.deleteConfirm(id))
      expect(d.alerts, 'drop alert').to.include(texts.droppedAlert(id))
    })
    assertMovedInAdmin(id, state, 'dada-de-baja')
  })
}

// DVEF-007-03: "Eliminar" → "No Concretada" (motivo No la comercializó) moves the tropa to No concretadas.
export function markNoConcretadaInAdmin(state) {
  const texts = AdminDigitalizedSalesPage.texts()
  const reason = AdminDigitalizedSalesPage.noConcretadaReasons().notCommercialized
  cy.get('@dvefSaleId').then((id) => {
    const dialogs = recordAdminDialogs()
    AdminDigitalizedSalesPage.visitListing(state)
    AdminDigitalizedSalesPage.deleteButton(id).click()
    AdminDigitalizedSalesPage.markNoConcretada({ reasonValue: reason.value, cages: 1, clarifications: dvefMarker() })
    cy.wrap(dialogs, { timeout: 60000 }).should((d) => {
      expect(d.confirms, 'delete and no-concretada confirms').to.include.members([texts.deleteConfirm(id), texts.noConcretadaConfirm])
      expect(d.alerts, 'no-concretada alert').to.include(texts.noConcretadaAlert(id))
    })
    assertMovedInAdmin(id, state, 'no-concretada', escapeRegExp(reason.label))
  })
}

// ---------- Navigation (DVEF-NAV) ----------

export function reloadForm() {
  DigitalizacionFaenaPage.reload()
}

// DVEF-NAV-01: values of both steps survive "Anterior" / "Siguiente".
export function assertStep1Kept() {
  assertOnStep1()
  assertFieldValue('heads', DVEF_SALE.heads)
  assertFieldValue('weight', DVEF_SALE.weight)
  cy.get('@dvefStep1').then((step1) => {
    assertFieldTextContains('society', step1.society)
    assertFieldTextContains('establishment', step1.establishment)
    assertFieldTextContains('race', step1.race)
  })
}

export function assertStep2Kept() {
  assertOnStep2()
  assertFieldValue('saleTerm', DVEF_SALE.saleTerm)
  cy.get('@dvefStep2').then((step2) => {
    assertFieldValue('clarifications', step2.clarifications)
    assertFieldTextContains(DVEF_ROOTS.buyer, step2.buyer)
    assertFieldTextContains(DVEF_ROOTS.plant, step2.plant)
  })
}

// ---------- Case-level checks used by the step specs ----------

export function pressFinish() {
  DigitalizacionFaenaPage.pressFinish()
}

export function assertCategoryOptionsInclude(expected) {
  optionTexts('category').then((options) => {
    expect(options, 'category options').to.include.members(expected)
  })
  closeDropdown('category')
}

// DVEF-002-05: choosing a second race replaces the first one. Two runtime races are used whose names do
// not contain each other, so the text check is unambiguous.
export function assertRaceIsSingleChoice() {
  optionTexts('race').then((races) => {
    closeDropdown('race')
    const first = races[0]
    const second = races.find((race) => race !== first && !race.includes(first) && !first.includes(race))
    expect(second, 'a second race to choose').to.be.a('string')
    selectOption('race', first)
    assertFieldTextContains('race', first)
    selectOption('race', second)
    assertFieldTextContains('race', second)
    assertFieldTextExcludes('race', first)
  })
}

// DVEF-003-04: "Otra Fecha" adds one required field (#anotherDate) compared with "Faena".
export function assertOtherDateIsRequired() {
  chooseButton(TEXTS.fromFaena)
  pressFinish()
  requiredMessageCount().then((withFaena) => {
    chooseButton(TEXTS.fromOtherDate)
    assertFieldExists('anotherDate', true)
    pressFinish()
    requiredMessageCount().then((withOtherDate) => {
      expect(withOtherDate, 'required messages with "Otra Fecha" and no date').to.eq(withFaena + 1)
    })
  })
}

// DVEF-003-05: the clarifications stop at the limit and the counter shows "<limit>/<limit>".
export function assertClarificationsLimit(limit, extra = 20) {
  typeIntoField('clarifications', 'x'.repeat(limit + extra)).then((value) => {
    expect(value, 'clarifications length').to.have.length(limit)
  })
  assertTextVisible(`${limit}/${limit}`)
}

// DVEF-004-03: the plant search is enabled only after a buyer is chosen.
export function assertPlantSearchEnabledAfterBuyer() {
  assertFieldDisabled(DVEF_ROOTS.plant, true)
  return searchAndSelect(DVEF_ROOTS.buyer, dvefSearchTerms().buyer).then((buyer) => {
    assertFieldDisabled(DVEF_ROOTS.plant, false)
    return cy.wrap(buyer)
  })
}

export function selectBuyer() {
  return searchAndSelect(DVEF_ROOTS.buyer, dvefSearchTerms().buyer)
}

// ---------- Permissions (DVEF-PERM-01) ----------

// Without a session, the React form URL redirects to /login and the form is not shown (MAP-DVEF-009).
export function assertFormRequiresSession() {
  DigitalizacionFaenaPage.visit(DIGITALIZACION_PATH)
  DigitalizacionFaenaPage.assertPath('/login')
  DigitalizacionFaenaPage.fieldExists('heads').then((exists) => {
    expect(exists, 'step 1 form without session').to.eq(false)
  })
}

// The agent user has no "Digitalizar Venta" entry in the legacy menu (MAP-DVEF-009).
export function assertNoDigitalizationMenu() {
  DigitalizacionFaenaPage.assertNoDigitalizationMenu()
}

// ---------- New buyer matrícula validations (DVEF-004-04) ----------
// Never submits a valid CUIT: an 11-digit CUIT is accepted and creates the matrícula (OQ-DVEF-o).

export function assertNewBuyerFormValidations() {
  DigitalizacionFaenaPage.openNewBuyerForm()
  DigitalizacionFaenaPage.submitNewBuyer()
  DigitalizacionFaenaPage.assertNewBuyerRequired()
  DigitalizacionFaenaPage.typeNewBuyer({ name: dvefMarker(), cuit: '123' })
  DigitalizacionFaenaPage.submitNewBuyer()
  DigitalizacionFaenaPage.assertTextVisible(TEXTS.cuitLength)
  DigitalizacionFaenaPage.cancelNewBuyer()
}

// ---------- Past load date (DVEF-003-08, OQ-DVEF-h) ----------

export function skipWhenYesterdayIsInPreviousMonth(testContext) {
  if (!dvefPastLoadDay().withinCurrentMonth) {
    cy.log('Skipped: yesterday falls in the previous month; month navigation has no observed selector')
    testContext.skip()
  }
}

// A load date before today can be chosen and confirmed.
export function assertPastLoadDateAccepted(cage = 0) {
  pickDate(`cage.${cage}.dateUpload`, TEXTS.loadDateTitle, dvefPastLoadDay().day).then((value) => {
    expect(value, 'past load date kept in the field').to.not.be.oneOf([undefined, null, ''])
  })
}

// ---------- Digitalizar desde No concretadas (DVEF-09, FL-DVEF-004) ----------

// Opens the client's Mis Operaciones > Venta para faena > No concretadas through the React token entry.
export function openNoConcretadas() {
  openFromOperaciones()
  FaenaSalesOperationsPage.visitState('no-concretado')
  FaenaSalesOperationsPage.assertOnState('no-concretado')
}

// DVEF-009-01: every card with "¿Cerraste esta venta por fuera de deCampoaCampo?" has its button.
export function assertDigitalizeButtonOnEveryCard() {
  FaenaSalesOperationsPage.digitalizeCounts().then(({ prompts, buttons }) => {
    expect(prompts, 'No concretadas cards').to.be.greaterThan(0)
    expect(buttons, '"Digitalizar Venta" buttons').to.eq(prompts)
  })
}

// DVEF-009-02: keeps the first card as @dvefNoConcretada and opens its digitalization up to step 1.
export function digitalizeFirstNoConcretada() {
  FaenaSalesOperationsPage.firstDigitalizableCard().then((card) => {
    cy.wrap(card, { log: false }).as('dvefNoConcretada')
    FaenaSalesOperationsPage.clickDigitalize(card.id)
  })
  DigitalizacionFaenaPage.assertPath(DIGITALIZACION_PATH)
  assertBenefitsAndRememberCommission()
  continueBenefits()
}

const escapeForCard = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// The establishment dropdown also renders its "+ Agregar nuevo establecimiento" entry (.add) inside itself.
const shownValue = (value) => String(value).split('+ Agregar')[0].trim()

function expectInCard(cardText, label, rawValue) {
  const value = shownValue(rawValue)
  expect(String(value).trim(), `${label} prefilled`).to.not.be.oneOf(['', '-', TEXTS.placeholderSelect])
  expect(cardText, `card shows the prefilled ${label}`).to.match(new RegExp(escapeForCard(String(value).trim()), 'i'))
}

// DVEF-009-02: step 1 shows the data of the card. The weight is compared as "<n> Kg"; termination and
// destination: the option named in the card is the selected one.
export function assertStep1PrefilledFromCard() {
  cy.get('@dvefNoConcretada').then(({ text }) => {
    ;['society', 'establishment', 'category', 'race'].forEach((field) => {
      DigitalizacionFaenaPage.fieldText(field).then((value) => expectInCard(text, field, value))
    })
    DigitalizacionFaenaPage.fieldValue('weight').then((weight) => {
      expect(weight, 'weight prefilled').to.match(/^\d/)
      expect(text, 'card shows the prefilled weight').to.match(new RegExp(`${escapeForCard(weight)}\\s*Kg`, 'i'))
    })
    ;['Provincia', 'Partido'].forEach((label) => {
      DigitalizacionFaenaPage.labelledValue(label).then((value) => expectInCard(text, label, value))
    })
    const { termination, destination } = cardChoices(text)
    assertButtonSelected(termination)
    assertButtonSelected(destination)
  })
}

// Termination and destination named in the card text (exact option names).
function cardChoices(text) {
  const named = (options) => options.filter((option) => new RegExp(`(^|\\s)${escapeForCard(option)}(\\s|$)`).test(text))
  const terminations = named(DVEF_TERMINATIONS)
  const destinations = named(DVEF_DESTINATIONS)
  expect(terminations, 'termination named in the card').to.have.length(1)
  expect(destinations, 'destination named in the card').to.have.length(1)
  return { termination: terminations[0], destination: destinations[0] }
}

// DVEF-009-04 (characterization, OQ-DVEF-q): the prefilled fields are not disabled.
export function assertPrefilledFieldsEditable() {
  ;['society', 'establishment', 'category', 'race', 'weight'].forEach((field) => assertFieldDisabled(field, false))
}

// DVEF-009-03: fills only what the tropa left empty (indicated by the user on 2026-12-07).
export function completeMissingStep1() {
  DigitalizacionFaenaPage.fieldValue('heads').then((heads) => {
    if (!String(heads).trim()) typeIntoField('heads', DVEF_SALE.heads)
  })
  DigitalizacionFaenaPage.fieldDisabled('confinementDays').then((disabled) => {
    if (disabled) return
    DigitalizacionFaenaPage.fieldValue('confinementDays').then((days) => {
      if (!String(days).trim()) typeIntoField('confinementDays', DVEF_CONFINEMENT_DAYS)
    })
  })
}

// DVEF-009-03: keeps the step 1 values (@dvefPrefill) to compare them with the step 2 summary.
export function rememberStep1Values() {
  const values = {}
  ;['society', 'category', 'race'].forEach((field) => {
    DigitalizacionFaenaPage.fieldText(field).then((value) => { values[field] = value })
  })
  ;['heads', 'weight'].forEach((field) => {
    DigitalizacionFaenaPage.fieldValue(field).then((value) => { values[field] = value })
  })
  cy.wrap(values, { log: false }).as('dvefPrefill')
}

// DVEF-009-03: step 2 summary repeats the tropa; buyer and conditions start empty with the usual defaults.
export function assertStep2FromNoConcretada() {
  assertOnStep2()
  cy.get('@dvefPrefill').then((values) => {
    ;['society', 'category', 'race'].forEach((field) => assertTextVisible(values[field]))
    assertTextVisible(`${values.weight} Kg`)
  })
  cy.get('@dvefNoConcretada').then(({ text }) => {
    const { termination, destination } = cardChoices(text)
    assertTextVisible(termination)
    assertTextVisible(destination)
  })
  DigitalizacionFaenaPage.fieldValue('price').then((price) => expect(price, 'price').to.eq(''))
  DigitalizacionFaenaPage.fieldValue('saleTerm').then((term) => expect(term, 'sale term').to.eq(''))
  ;['+ IVA', 'Kilo Carne', TEXTS.plantDelivered].forEach((label) => assertButtonSelected(label))
}

// DVEF-009-06: empties Cabezas and, when enabled (terminación ≠ De Campo), Días de encierre.
export function clearHeadsAndConfinement() {
  typeIntoField('heads', '')
  DigitalizacionFaenaPage.fieldDisabled('confinementDays').then((disabled) => {
    if (!disabled) typeIntoField('confinementDays', '')
    cy.wrap(disabled ? 1 : 2, { log: false }).as('dvefExpectedRequired')
  })
}

// DVEF-009-06: one "Este campo es obligatorio" per emptied field and the form stays on step 1.
export function assertEmptiedFieldsRequired() {
  cy.get('@dvefExpectedRequired').then((expected) => assertRequiredMessageCount(expected))
  assertOnStep1()
}
