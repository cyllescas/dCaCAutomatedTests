// Helpers for the Representante (USER_AGENT) suites (specs/ofrecimientos-representante-core.md).
// Selectors live in the Page Objects; this module only reads what they yield.
// Black box: no cy.request; the only cy.intercept is passive (it never stubs and never reads the body).
import FaenaOfferPage from '../../pages/FaenaOfferPage'
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import InvernadaOfferPage from '../../pages/InvernadaOfferPage'
import MainAgentPage from '../../pages/MainAgentPage'
import {
  AGENT_INVERNADA_BASE,
  AGENT_PATHS,
  AGENT_REACT_TROPA,
  CASCADE_TIMEOUTS,
  CLIENT_PLACEHOLDER,
  CLIENT_SOCIETIES_REQUEST,
  CREATE_OPTION_VALUE,
  DCP_LINK,
  FORM_LABELS,
  NON_REAL_OPTION_TEXTS,
  REACT_CASCADE_TIMEOUTS,
  REACT_HOME_PATH,
  REACT_LABELS,
  REACT_REQUESTS,
} from '../data/representante_data'
import { applyAuthGateCookie } from './auth_gate_helper'
import { FAENA_OFFER_PATH } from './faena_offer_helper'
import { INVERNADA_OFFER_PATH } from './invernada_offer_helper'
import { credentialsFor, login, loginWithSession, verifyLoginSuccessAsAgent } from './login_helper'

// TEST_AGENT_* fall back to USER_AGENT / PASSWORD in cypress.config.js.
export const agentCredentials = () => credentialsFor('TEST_AGENT_USERNAME', 'TEST_AGENT_PASSWORD')

// Each legacy form: its Page Object, path, establishment select and literal labels.
const FORMS = {
  faena: {
    page: FaenaOfferPage,
    path: FAENA_OFFER_PATH,
    establishmentSelect: (options) => FaenaOfferPage.establishmentMenu(options),
    labels: FORM_LABELS.faena,
  },
  invernada: {
    page: InvernadaOfferPage,
    path: INVERNADA_OFFER_PATH,
    establishmentSelect: (options) => InvernadaOfferPage.establishmentSelect(options),
    labels: FORM_LABELS.invernada,
  },
}

const PAGE_TIMEOUT = 60000

const collapse = (text) => String(text || '').replace(/\s+/g, ' ').trim()

// Client names are compared ignoring case, commas, extra spaces and word order (the form and the
// Clients list may render "Apellido, Nombre" differently).
export const normalizeName = (text) => collapse(String(text || '').replace(/,/g, ' ')).toLowerCase()
  .split(' ').filter(Boolean).sort().join(' ')

const sortedNames = (names) => names.map(normalizeName).filter(Boolean).sort()

export const optionList = ($select) => [...$select.find('option')]
  .map((option) => ({ value: option.value, text: collapse(option.textContent) }))

// Real choices only: no empty/"0" value, no "crear" action and no placeholder text.
const NON_REAL_TEXTS = NON_REAL_OPTION_TEXTS.map((text) => text.toLowerCase())
export const realOptions = ($select) => optionList($select).filter((option) =>
  option.value && option.value !== '0' && option.value !== CREATE_OPTION_VALUE && option.text
  && !NON_REAL_TEXTS.includes(option.text.toLowerCase()))

const clientOptions = ($select) => optionList($select).filter((option) => option.value !== CLIENT_PLACEHOLDER.value)

// ── Navigation ──

export function visitAgentHome(credentials) {
  loginWithSession(credentials.username, credentials.password, 'agent')
  verifyLoginSuccessAsAgent()
}

export function visitAgentClients(credentials) {
  loginWithSession(credentials.username, credentials.password, 'agent', { landingPath: AGENT_PATHS.CLIENTS })
  MainAgentPage.assertOnClientsPage()
}

// Lands directly on the legacy form (`faena` | `invernada`) with the client selector rendered.
export function visitAgentOfferForm(form, credentials) {
  loginWithSession(credentials.username, credentials.password, 'agent', { landingPath: FORMS[form].path })
  return FORMS[form].page.clientSelect({ timeout: PAGE_TIMEOUT }).should('be.visible')
}

// Opens /__dcac/misClientes and yields [{ name, societies, societyRowCount }] (see MainAgentPage).
export function clientsFromList() {
  cy.visit(AGENT_PATHS.CLIENTS)
  MainAgentPage.assertOnClientsPage()
  return MainAgentPage.clientRowsData()
}

// ── Client selector ──

// Yields the real client options [{ value, text }] of the form (the "Seleccionar" placeholder is left out).
export function clientOptionsOf(form) {
  return FORMS[form].page.clientSelect({ timeout: PAGE_TIMEOUT })
    .should(($select) => expect(clientOptions($select).length, 'client options').to.be.greaterThan(0))
    .then(($select) => clientOptions($select))
}

export function assertClientSelectorShown(form) {
  const { page } = FORMS[form]
  page.clientSelect().should('be.visible').and(($select) => {
    const [first] = optionList($select)
    expect(first?.text, 'first client option').to.eq(CLIENT_PLACEHOLDER.text)
    expect(first?.value, 'value of the first client option').to.eq(CLIENT_PLACEHOLDER.value)
  })
  return page.newClientButton().should('be.visible')
}

// Same clients, same count, in the form selector and in the Clients list.
export function assertClientOptionsMatchList(options, rows) {
  const fromForm = sortedNames(options.map((option) => option.text))
  const fromList = sortedNames(rows.map((row) => row.name))
  expect(fromForm.length, 'client options vs Clients rows').to.eq(fromList.length)
  expect(fromForm, 'client options vs Clients rows').to.deep.eq(fromList)
}

// Signals when the society request of the chosen client has answered; never reads or asserts the body.
function observeClientSocietyResponses() {
  const tracker = { lastResponseAt: 0 }
  cy.intercept(CLIENT_SOCIETIES_REQUEST, (req) => {
    req.on('after:response', () => {
      tracker.lastResponseAt = Date.now()
    })
  }).as('clientSocieties')
  return tracker
}

// Chooses a client and waits by condition until its societies render, the society request answered and
// the page had time to render, or 10 s passed. Yields the real societies [{ value, text }] (maybe empty).
function selectClientAndSettle(page, value, tracker) {
  let selectedAt = 0
  cy.then(() => {
    selectedAt = Date.now()
  })
  page.chooseClient(value)
  return page.societySelect({ timeout: CASCADE_TIMEOUTS.SOCIETIES_PER_CLIENT_MS + 5000 })
    .should(($select) => {
      const now = Date.now()
      const loaded = realOptions($select).length > 0
      const answered = tracker.lastResponseAt >= selectedAt
        && now - tracker.lastResponseAt >= CASCADE_TIMEOUTS.RENDER_AFTER_RESPONSE_MS
      const expired = now - selectedAt >= CASCADE_TIMEOUTS.SOCIETIES_PER_CLIENT_MS
      expect(loaded || answered || expired, 'society list settled after choosing the client').to.eq(true)
    })
    .then(($select) => realOptions($select))
}

// Walks the client options until one loads real societies (TST-AGT-001). Yields
// { value, text, societies, emptyClientValues, clients }. Skips the test when no client loads any
// (runtime data, OQ-073), instead of failing.
export function findClientWithSocieties(form, testContext) {
  const { page } = FORMS[form]
  const tracker = observeClientSocietyResponses()
  return clientOptionsOf(form).then((clients) => {
    const emptyClientValues = []
    const tryAt = (index) => {
      if (index >= clients.length) {
        Cypress.log({
          name: 'skip',
          message: `No client of the ${form} form loads sociedades in stage (missing runtime data, TST-AGT-001 / OQ-073)`,
        })
        testContext.skip()
        return undefined
      }
      const client = clients[index]
      return selectClientAndSettle(page, client.value, tracker).then((societies) => {
        if (societies.length) return { ...client, societies, emptyClientValues: [...emptyClientValues], clients }
        emptyClientValues.push(client.value)
        return tryAt(index + 1)
      })
    }
    return tryAt(0)
  })
}

// ── Society selector ──

// Before choosing a client: only the given non-real options (placeholder + "crear"), no real societies.
export function assertInitialSocietyOptions(form) {
  const { page, labels } = FORMS[form]
  const firstText = form === 'faena' ? labels.NO_SOCIETIES : labels.SOCIETY_PLACEHOLDER
  return page.societySelect({ timeout: PAGE_TIMEOUT }).should(($select) => {
    const options = optionList($select)
    expect(options.map((option) => option.text), 'society options without client').to.deep.eq([firstText, labels.NEW_SOCIETY])
    expect(options[1].value, `value of "${labels.NEW_SOCIETY}"`).to.eq(CREATE_OPTION_VALUE)
    expect(realOptions($select).length, 'real societies without client').to.eq(0)
  })
}

// After choosing the client: placeholder first, the client's societies, and "+ Nueva Sociedad" (crear).
export function assertSocietyOptionsForClient(form, client) {
  const { page, labels } = FORMS[form]
  return page.societySelect().should(($select) => {
    const options = optionList($select)
    expect(options[0]?.text, 'first society option').to.eq(labels.SOCIETY_PLACEHOLDER)
    expect(realOptions($select).map((option) => option.value), 'societies of the client')
      .to.deep.eq(client.societies.map((option) => option.value))
    const create = options.find((option) => option.value === CREATE_OPTION_VALUE)
    expect(create?.text, 'new society option').to.eq(labels.NEW_SOCIETY)
  })
}

// The societies of the form equal the non-empty society names of the same client in the Clients list.
// Empty names in the list are left out of the comparison (OQ-076).
export function assertSocietiesMatchClientsList(client, rows) {
  const row = rows.find((item) => normalizeName(item.name) === normalizeName(client.text))
  expect(row, 'Clients row of the client chosen in the form').to.exist
  const fromForm = sortedNames(client.societies.map((option) => option.text))
  const fromList = sortedNames(row.societies)
  expect(fromForm.length, 'societies in the form vs the Clients list').to.eq(fromList.length)
  expect(fromForm, 'societies in the form vs the Clients list').to.deep.eq(fromList)
}

export function selectSociety(form, society) {
  return FORMS[form].page.societySelect().select(society.value).should('have.value', society.value)
}

// Changes to another client: a client already seen without societies when there is one, otherwise the
// next client, otherwise back to "Seleccionar". Yields { value, knownEmpty }.
export function switchToAnotherClient(form, client) {
  const other = client.clients.find((option) => option.value !== client.value)
  const target = client.emptyClientValues[0] ?? other?.value ?? CLIENT_PLACEHOLDER.value
  const knownEmpty = client.emptyClientValues.length > 0
  const choice = target === CLIENT_PLACEHOLDER.value ? CLIENT_PLACEHOLDER.text : target
  return FORMS[form].page.chooseClient(choice).then(() => ({ value: target, knownEmpty }))
}

// None of the previous client's societies stays selected or listed.
export function assertSocietiesReset(form, previous) {
  const values = previous.societies.map((option) => option.value)
  const names = previous.societies.map((option) => normalizeName(option.text))
  return FORMS[form].page.societySelect({ timeout: CASCADE_TIMEOUTS.SOCIETIES_PER_CLIENT_MS }).should(($select) => {
    expect(values.includes($select.val()), 'selected value is a society of the previous client').to.eq(false)
    const listed = optionList($select)
      .filter((option) => values.includes(option.value) || names.includes(normalizeName(option.text))).length
    expect(listed, 'societies of the previous client still listed').to.eq(0)
  })
}

// Only the placeholder and "+ Nueva Sociedad" (crear) remain.
export function assertOnlySocietyPlaceholderAndCreate(form) {
  const { page, labels } = FORMS[form]
  return page.societySelect({ timeout: CASCADE_TIMEOUTS.SOCIETIES_PER_CLIENT_MS }).should(($select) => {
    const options = optionList($select)
    expect(options.map((option) => option.text), 'society options').to.deep.eq([labels.SOCIETY_PLACEHOLDER, labels.NEW_SOCIETY])
    expect(options[1].value, `value of "${labels.NEW_SOCIETY}"`).to.eq(CREATE_OPTION_VALUE)
  })
}

// ── Establishment selector ──

// Visible, "Seleccionar un establecimiento" first and "+ Nuevo establecimiento" (crear); real ones may be 0.
// Yields the real establishments.
export function assertEstablishmentSelectorShown(form) {
  const { labels } = FORMS[form]
  return FORMS[form].establishmentSelect({ timeout: CASCADE_TIMEOUTS.ESTABLISHMENTS_MS })
    .should('be.visible')
    .and(($select) => {
      const options = optionList($select)
      expect(options[0]?.text, 'first establishment option').to.eq(labels.ESTABLISHMENT_PLACEHOLDER)
      if (form === 'invernada') expect(options[0]?.value, 'value of the establishment placeholder').to.eq('')
      const create = options.find((option) => option.value === CREATE_OPTION_VALUE)
      expect(create?.text, 'new establishment option').to.eq(labels.NEW_ESTABLISHMENT)
    })
    .then(($select) => realOptions($select))
}

// ── deCampoPagos ──

// Parses the #btn_pagar href in memory and asserts origin, pathname and same-tab only. The href carries
// tokens (TST-AGT-002): it is never logged, aliased or printed in an assertion message.
export function assertDcpLink() {
  return MainAgentPage.dcpButton().should('be.visible').then(($link) => {
    const link = $link[0]
    let url
    try {
      url = new URL(link.getAttribute('href') || '', Cypress.config('baseUrl'))
    } catch (error) {
      throw new Error('The DCP link href is not a valid URL')
    }
    expect(url.origin, 'DCP link origin').to.eq(DCP_LINK.ORIGIN)
    expect(url.pathname, 'DCP link pathname').to.eq(DCP_LINK.PATHNAME)
    expect(link.getAttribute('target'), 'DCP link target').to.not.eq('_blank')
  })
}

// ── Faena legacy form as Representante (specs/ofrecimientos-faena-representante.md) ──

// Discover once, reload per variant. Returns a per-spec cache for the legacy `form` (`faena` | `invernada`):
// the first resolve(testContext) opens the form and runs findClientWithSocieties(form) a single time; later
// calls reuse the result. Only the option values of the client and of its first society are kept, in memory
// (module/closure state survives between `it` blocks; `this.*` aliases do not). When no client loads
// societies every caller is skipped with reason missing_authorized_data.
export function agentTargetCache(form, credentials) {
  const state = { resolved: false, target: null }
  const skipMissingData = (testContext) => {
    Cypress.log({ name: 'skip', message: 'missing_authorized_data: no client of the Representante loads sociedades (TST-AGT-001 / OQ-073)' })
    testContext.skip()
  }

  return {
    resolve(testContext) {
      if (state.resolved) {
        if (!state.target) skipMissingData(testContext)
        return cy.wrap(state.target, { log: false })
      }
      visitAgentOfferForm(form, credentials)
      const discoveryContext = {
        skip: () => {
          state.resolved = true
          skipMissingData(testContext)
        },
      }
      return findClientWithSocieties(form, discoveryContext).then((client) => {
        state.resolved = true
        state.target = { clientValue: client.value, societyValue: client.societies[0].value }
        return cy.wrap(state.target, { log: false })
      })
    },
  }
}

export const agentFaenaTargetCache = (credentials) => agentTargetCache('faena', credentials)
export const agentInvernadaTargetCache = (credentials) => agentTargetCache('invernada', credentials)

// Fresh form load (required between variants by OQ-049), then the cached client and, unless
// `society: false`, its cached society. Never rediscovers. The wait is by condition until the cached society
// is listed for the cached client (the list of a previous client can linger <250 ms). Yields the real
// establishments of the society (an empty list when the society is not chosen or has none). It never
// chooses an establishment.
export function prepareAgentForm(form, target, { credentials, society = true } = {}) {
  const { page } = FORMS[form]
  visitAgentOfferForm(form, credentials)
  page.chooseClient(target.clientValue)
  page.societySelect({ timeout: CASCADE_TIMEOUTS.SOCIETIES_PER_CLIENT_MS + 5000 }).should(($select) => {
    const listed = realOptions($select).some((option) => option.value === target.societyValue)
    expect(listed, 'cached society listed for the cached client').to.eq(true)
  })
  if (!society) return cy.wrap([], { log: false })
  selectSociety(form, { value: target.societyValue })
  // assertEstablishmentSelectorShown waits up to CASCADE_TIMEOUTS.ESTABLISHMENTS_MS for the list to be visible
  // (no earlier check with the default 4 s timeout: the establishments take ~2.5 s).
  return assertEstablishmentSelectorShown(form)
}

export const prepareAgentFaenaForm = (target, options) => prepareAgentForm('faena', target, options)
export const prepareAgentInvernadaForm = (target, options) => prepareAgentForm('invernada', target, options)

// fillOffer without its "first society / first establishment" steps: the Representante form already has the
// cached society chosen by prepareAgentFaenaForm, and the establishment is chosen (or not) by the spec.
export function fillAgentFaenaOffer(offer, { omit = [] } = {}) {
  return FaenaOfferPage.fillOffer(offer, { omit: ['society', 'establishment', ...omit] })
}

// TC-AGT-030 oracle: no establishment is ever chosen, so Establecimiento is always reported with the omitted
// field (when the society itself is omitted, Sociedad + Establecimiento).
export function expectedAgentRequiredLabels(omittedLabel) {
  return [omittedLabel, 'Establecimiento']
}

// Safety net before every submission of the Faena validation specs (same as Invernada and React): no real
// establishment is chosen, so the form can never be complete and no tropa can be created, even if the
// validation of the omitted field changes.
export function submitAgentFaenaWithoutEstablishment() {
  FORMS.faena.establishmentSelect().should(($select) => {
    const chosen = $select.val()
    const real = realOptions($select).some((option) => option.value === chosen)
    expect(real, 'no real establishment chosen before submitting').to.eq(false)
  })
  return FaenaOfferPage.submitOffer()
}

// ── Invernada legacy form as Representante (specs/ofrecimientos-invernada-representante.md) ──

// Completes the required fields of the tropa (AGENT_INVERNADA_BASE) but `omit` ('quantity' | 'category' |
// 'breed' | 'saleTerm'). Never touches Cliente, Sociedad or Establecimiento.
export function fillAgentInvernadaRequired({ omit = [] } = {}) {
  const base = AGENT_INVERNADA_BASE
  if (!omit.includes('category')) InvernadaOfferPage.selectCategory(base.category)
  if (!omit.includes('quantity')) InvernadaOfferPage.typeQuantity(base.quantity)
  if (!omit.includes('breed')) InvernadaOfferPage.visibleField('re_raza').select(base.breed)
  if (!omit.includes('saleTerm')) InvernadaOfferPage.saleTermSelect().select(base.saleTerm)
  return cy.wrap(null, { log: false })
}

// Safety net before every submission of the validation specs: no establishment is chosen, so the form can
// never be complete and no tropa can be created.
export function submitAgentInvernadaWithoutEstablishment() {
  InvernadaOfferPage.establishmentSelect().should(($select) => {
    const value = $select.val()
    expect(value === null || value === undefined || value === '' || value === '0', 'no establishment chosen before submitting').to.eq(true)
  })
  return InvernadaOfferPage.submitOffer()
}

// ── Faena React form as Representante (specs/ofrecimientos-faena-react-representante.md, TC-AGT-075..100) ──
// Entry (TST-AGT-008): legacy login -> click `DCP REACT` (same tab) -> react-stage. The DCP REACT href carries
// tokens (TST-AGT-002): it is only clicked, never read, logged, aliased or wrapped.

// Legacy login without any cached session (TC-AGT-076/077 and the setup of the React session).
export function loginAgentWithoutCache(credentials) {
  cy.visit(AGENT_PATHS.HOME)
  login(credentials.username, credentials.password)
  verifyLoginSuccessAsAgent()
}

// Clicks DCP REACT and checks only origin and pathname of the React landing (/inicio).
export function enterReactViaDcp() {
  MainAgentPage.openReactViaDcp()
  FaenaReactOfferPage.assertReactLocation(REACT_HOME_PATH)
  return FaenaReactOfferPage.assertReactHomeLoaded()
}

// React session of the Representante, cached with cy.session so the data-driven variants do not repeat the
// login + DCP REACT transfer. cy.session stores cookies and local/session storage of every origin the setup
// visited (stage and react-stage); `validate` opens the React form in its origin and fails (so the session is
// rebuilt once) when the app redirects to /login. The session id holds no token.
export function startAgentReactSession(credentials) {
  return cy.session(
    ['dcac-react-transfer', Cypress.config('baseUrl'), 'agent', credentials.username],
    () => {
      // cy.session starts with clean cookies: pass the gate of stage before opening the login.
      applyAuthGateCookie()
      loginAgentWithoutCache(credentials)
      enterReactViaDcp()
      // enterReactViaDcp() waits until /inicio rendered (leaving it earlier makes /cotizar/faena redirect to
      // /login); opening the form here makes sure the snapshot taken by cy.session holds a usable session.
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

// Cached React session + fresh load of /cotizar/faena.
export function visitAgentFaenaReact(credentials) {
  startAgentReactSession(credentials)
  return FaenaReactOfferPage.visitForm()
}

// ── Passive network observation (never stubbed, bodies never read) ──

const reactOfferPostCounter = { calls: 0 }

// Register at the start of every test; assertNoReactOfferPost() expects 0 calls.
export function observeNoReactOfferPost() {
  cy.then(() => {
    reactOfferPostCounter.calls = 0
  })
  cy.intercept('POST', REACT_REQUESTS.OFFER_POST, () => {
    reactOfferPostCounter.calls += 1
  })
}

export function assertNoReactOfferPost() {
  return cy.then(() => {
    expect(reactOfferPostCounter.calls, 'POST faena/ofrecimiento requests').to.eq(0)
  })
}

const reactSocietyResponses = { count: 0 }

// Passive aliases of the cascade requests; the society one also signals when it answered.
export function observeReactCascadeRequests() {
  cy.intercept('GET', REACT_REQUESTS.CLIENT_SOCIETIES, (req) => {
    req.on('after:response', () => {
      reactSocietyResponses.count += 1
    })
  }).as('reactClientSocieties')
  cy.intercept('GET', REACT_REQUESTS.SOCIETY_ESTABLISHMENTS).as('reactSocietyEstablishments')
}

// ── Cascade ──

// Chooses the client at `index` and waits by condition: the society request answered (or 10 s passed), then
// the list had time to render. `previousSocieties` (names listed for the previous client) are not counted as the
// new client's while the list still shows exactly them (the response arrives before React re-renders).
// Yields the society summary of FaenaReactOfferPage.optionsSummary.
export function chooseReactClientAndSettle(index, previousSocieties = null) {
  let before = 0
  let startedAt = 0
  cy.then(() => {
    before = reactSocietyResponses.count
    startedAt = Date.now()
  })
  FaenaReactOfferPage.chooseCustomerAt(index)
  cy.wrap(reactSocietyResponses, { log: false, timeout: REACT_CASCADE_TIMEOUTS.SOCIETIES_RESPONSE_MS + 5000 })
    .should((tracker) => {
      const answered = tracker.count > before
      const expired = Date.now() - startedAt >= REACT_CASCADE_TIMEOUTS.SOCIETIES_RESPONSE_MS
      expect(answered || expired, 'society request of the chosen client settled').to.eq(true)
    })
  return FaenaReactOfferPage.optionsSummary('society', {
    settleMs: REACT_CASCADE_TIMEOUTS.RENDER_AFTER_RESPONSE_MS,
    changedFrom: previousSocieties,
  })
}

// Discover once per spec: the first resolve() opens the React form and walks every client option, keeping
// only positions and society counts in memory ({ count, withSocieties: [{ index, societies }], withoutSocieties:
// [index] }). Later calls reuse the result. Requires observeReactCascadeRequests() in the test.
export function reactClientsCache(credentials) {
  const state = { resolved: false, data: null }
  return {
    resolve() {
      if (state.resolved) return cy.wrap(state.data, { log: false })
      visitAgentFaenaReact(credentials)
      return FaenaReactOfferPage.optionsSummary('customers').then(({ real }) => {
        const data = { count: real, withSocieties: [], withoutSocieties: [] }
        const walk = (index, previousSocieties) => {
          if (index >= real) {
            state.resolved = true
            state.data = data
            return cy.wrap(data, { log: false })
          }
          return chooseReactClientAndSettle(index, previousSocieties).then((summary) => {
            if (summary.real > 0) data.withSocieties.push({ index, societies: summary.real })
            else data.withoutSocieties.push(index)
            return walk(index + 1, summary.names)
          })
        }
        return walk(0, null)
      })
    },
  }
}

function skipMissingReactData(testContext, reason) {
  Cypress.log({ name: 'skip', message: `missing_authorized_data: ${reason} (TST-AGT-010 / OQ-073)` })
  testContext.skip()
}

// A client with at least `minSocieties` societies, or skip with missing_authorized_data.
export function requireReactClientWithSocieties(clients, testContext, minSocieties = 1) {
  const client = clients.withSocieties.find((item) => item.societies >= minSocieties)
  if (!client) skipMissingReactData(testContext, `no client of the Representante loads ${minSocieties}+ sociedades`)
  return client
}

export function requireReactClientWithoutSocieties(clients, testContext) {
  if (!clients.withoutSocieties.length) skipMissingReactData(testContext, 'every client of the Representante loads sociedades')
  return clients.withoutSocieties[0]
}

// Another client than `client`: one without societies when there is one, otherwise any other one.
export function requireAnotherReactClient(clients, client, testContext) {
  const other = clients.withoutSocieties[0] ?? clients.withSocieties.find((item) => item.index !== client.index)?.index
  if (other === undefined) skipMissingReactData(testContext, 'the Representante has a single client')
  return other
}

// Fresh form, the cached client (waiting until its societies are listed) and, unless `society: false`, its
// society at `societyIndex`. Never chooses an establishment. Yields the society summary taken before choosing.
export function prepareAgentReactForm(credentials, client, { society = true, societyIndex = 0 } = {}) {
  visitAgentFaenaReact(credentials)
  FaenaReactOfferPage.chooseCustomerAt(client.index)
  return FaenaReactOfferPage.optionsSummary('society', { minReal: 1 }).then((summary) => {
    if (society) {
      FaenaReactOfferPage.chooseSocietyAt(societyIndex)
      FaenaReactOfferPage.assertDisabled('establishment', false)
    }
    return cy.wrap(summary, { log: false })
  })
}

// ── Tropa ──

export function fillAgentReactTropa({ omit = [], overrides = {} } = {}) {
  return FaenaReactOfferPage.fillTropa({ ...AGENT_REACT_TROPA, ...overrides }, { omit })
}

// Safety net before every submission with a complete tropa: Establecimiento still shows "Seleccionar", so the
// offer can never be complete and nothing is created.
export function submitAgentReactWithoutEstablishment() {
  FaenaReactOfferPage.assertShowsPlaceholder('establishment')
  return FaenaReactOfferPage.submit()
}

// { [label]: message } for the given [{ key, message }] (keys of REACT_LABELS).
export function reactErrorsFor(fields) {
  return fields.reduce((errors, { key, message }) => ({ ...errors, [REACT_LABELS[key]]: message }), {})
}

// dd/mm/yyyy, as #dateCarga shows it.
export function formatReactDate(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}
