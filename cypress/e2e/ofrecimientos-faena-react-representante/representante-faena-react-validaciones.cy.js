// specs/ofrecimientos-faena-react-representante.md — AGT-04 ítem 2, required fields, rules and controlled
// submission of Faena React as Representante (TC-AGT-084..088, 090, 093..097).
// Safety: no establishment is ever chosen, so the offer can never be complete. Before every submission with a
// complete tropa the establishment is checked to still show "Seleccionar", and every test asserts that no
// POST faena/ofrecimiento was sent (passive counter, never stubbed). Nothing is created.
// The React session is cached with cy.session; the client with sociedades is discovered once per spec run by
// position, and the cases that need it are skipped with missing_authorized_data when it does not exist.
import FaenaReactOfferPage from '../../pages/FaenaReactOfferPage'
import {
  REACT_ALL_LABELS,
  REACT_BREED_COUNT,
  REACT_BREEDS_TO_PICK,
  REACT_CATEGORY_COUNT,
  REACT_CATEGORY_MEJ,
  REACT_COMMENT_MAX,
  REACT_DATE_DAYS,
  REACT_FAENA_PATH,
  REACT_LABELS,
  REACT_LETTERS_TEXT,
  REACT_LONG_COMMENT_LENGTH,
  REACT_MAX_BREEDS,
  REACT_MESSAGES,
  REACT_NUMERIC_FIELDS,
  REACT_OMITTABLE_TROPA_FIELDS,
  REACT_REQUIRED_FIELDS,
  REACT_WEIGHT_CASES,
  REACT_WEIGHT_KEYS,
} from '../../support/data/representante_data'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  assertNoReactOfferPost,
  fillAgentReactTropa,
  formatReactDate,
  observeNoReactOfferPost,
  observeReactCascadeRequests,
  prepareAgentReactForm,
  reactClientsCache,
  reactErrorsFor,
  requireReactClientWithSocieties,
  submitAgentReactWithoutEstablishment,
  visitAgentFaenaReact,
} from '../../support/helpers/representante_helper'

const credentials = agentCredentials()
const reactClients = reactClientsCache(credentials)
const REQUIRED = REACT_MESSAGES.REQUIRED
const missingEstablishment = { key: 'establishment', message: REQUIRED }
const CASCADE_KEYS = ['customer', 'society', 'establishment']

// Fresh form with the discovered client and its first society (never an establishment).
function openFormWithSociety(testContext) {
  return reactClients.resolve().then((clients) => {
    const client = requireReactClientWithSocieties(clients, testContext)
    return prepareAgentReactForm(credentials, client)
  })
}

describe('Representante: validaciones del formulario de Faena React @representante @agent @faena-react @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoReactOfferPost()
    observeReactCascadeRequests()
  })

  afterEach(() => {
    assertNoReactOfferPost()
  })

  // OQ-097: on the empty submission the cascade (Cliente, Sociedad, Establecimiento) shows no visible message
  // (its message nodes stay with visibility: hidden); the other 13 required fields do show theirs.
  it('TC-AGT-084: el envío vacío informa los 13 obligatorios de la tropa, ningún mensaje visible en la cascada, y no envía el ofrecimiento', () => {
    visitAgentFaenaReact(credentials)

    FaenaReactOfferPage.submit()

    FaenaReactOfferPage.assertFieldErrors(
      reactErrorsFor(REACT_REQUIRED_FIELDS.filter(({ key }) => !CASCADE_KEYS.includes(key))),
      REACT_ALL_LABELS,
    )
    FaenaReactOfferPage.assertOnPath(REACT_FAENA_PATH)
    assertNoReactOfferPost()
  })

  // OQ-097: with the tropa complete only Cliente shows its message; the disabled Sociedad and Establecimiento
  // keep theirs hidden (visibility: hidden).
  it('TC-AGT-085: la tropa completa sin Cliente sólo informa Cliente, sin mensaje visible en Sociedad ni Establecimiento deshabilitados', () => {
    visitAgentFaenaReact(credentials)
    fillAgentReactTropa()

    submitAgentReactWithoutEstablishment()

    FaenaReactOfferPage.assertFieldErrors(reactErrorsFor([
      { key: 'customer', message: REQUIRED },
    ]), REACT_ALL_LABELS)
    FaenaReactOfferPage.assertOnPath(REACT_FAENA_PATH)
    assertNoReactOfferPost()
  })

  it('TC-AGT-086: completo salvo Establecimiento sólo informa Establecimiento y no envía el ofrecimiento', function () {
    openFormWithSociety(this)
    fillAgentReactTropa()

    submitAgentReactWithoutEstablishment()

    FaenaReactOfferPage.assertFieldErrors(reactErrorsFor([missingEstablishment]), REACT_ALL_LABELS)
    FaenaReactOfferPage.assertOnPath(REACT_FAENA_PATH)
    assertNoReactOfferPost()
  })

  REACT_OMITTABLE_TROPA_FIELDS.forEach((field) => {
    it(`TC-AGT-087: sin ${field.label} se informa ese campo y Establecimiento sin enviar el ofrecimiento`, function () {
      // With one weight missing, the range messages of the other two weights were not observed: they are left
      // out of the oracle.
      const otherWeightLabels = REACT_WEIGHT_KEYS.includes(field.key)
        ? REACT_WEIGHT_KEYS.filter((key) => key !== field.key).map((key) => REACT_LABELS[key])
        : []
      openFormWithSociety(this)
      fillAgentReactTropa({ omit: [field.key] })

      submitAgentReactWithoutEstablishment()

      FaenaReactOfferPage.assertFieldErrors(
        reactErrorsFor([field, missingEstablishment]),
        REACT_ALL_LABELS.filter((label) => !otherWeightLabels.includes(label)),
      )
      FaenaReactOfferPage.assertOnPath(REACT_FAENA_PATH)
      assertNoReactOfferPost()
    })
  })

  it('TC-AGT-088: los campos numéricos no aceptan letras y quedan obligatorios', () => {
    visitAgentFaenaReact(credentials)
    FaenaReactOfferPage.clickChoice('Feedlot')
    REACT_NUMERIC_FIELDS.forEach((key) => FaenaReactOfferPage.typeField(key, REACT_LETTERS_TEXT))

    FaenaReactOfferPage.submit()

    REACT_NUMERIC_FIELDS.forEach((key) => FaenaReactOfferPage.assertFieldValue(key, ''))
    const labels = REACT_NUMERIC_FIELDS.map((key) => REACT_LABELS[key])
    FaenaReactOfferPage.assertFieldErrors(reactErrorsFor(REACT_NUMERIC_FIELDS.map((key) => ({ key, message: REQUIRED }))), labels)
    assertNoReactOfferPost()
  })

  REACT_WEIGHT_CASES.forEach(({ id, weights, expected }) => {
    const title = REACT_WEIGHT_KEYS.map((key) => weights[key]).join('/')
    it(`TC-AGT-090: pesos ${title} (${id}) muestran los mensajes de rango observados`, () => {
      visitAgentFaenaReact(credentials)
      REACT_WEIGHT_KEYS.forEach((key) => FaenaReactOfferPage.typeField(key, weights[key]))

      FaenaReactOfferPage.submit()

      const messages = REACT_WEIGHT_KEYS.filter((key) => expected[key]).map((key) => ({ key, message: expected[key] }))
      FaenaReactOfferPage.assertFieldErrors(reactErrorsFor(messages), REACT_WEIGHT_KEYS.map((key) => REACT_LABELS[key]))
      assertNoReactOfferPost()
    })
  })

  it('TC-AGT-093: Razas admite hasta 3, sin duplicados, y quitarlas todas vuelve a exigirla', () => {
    const [first, ...others] = REACT_BREEDS_TO_PICK
    const breedLabel = [REACT_LABELS.breed]
    visitAgentFaenaReact(credentials)

    FaenaReactOfferPage.openBreedList()
    FaenaReactOfferPage.pickBreed(first)
    FaenaReactOfferPage.assertBreedListed(first, false)
    others.forEach((breed) => FaenaReactOfferPage.pickBreed(breed))
    FaenaReactOfferPage.assertBreedChipCount(REACT_MAX_BREEDS)
    FaenaReactOfferPage.assertBreedTriggerShown(false)

    FaenaReactOfferPage.removeFirstBreed()
    FaenaReactOfferPage.assertBreedChipCount(REACT_MAX_BREEDS - 1)
    FaenaReactOfferPage.assertBreedTriggerShown(true)

    FaenaReactOfferPage.closeBreedList()
    FaenaReactOfferPage.submit()
    FaenaReactOfferPage.assertFieldErrors({}, breedLabel)

    FaenaReactOfferPage.removeAllBreeds()
    FaenaReactOfferPage.assertBreedChipCount(0)
    FaenaReactOfferPage.assertFieldErrors(reactErrorsFor([{ key: 'breed', message: REACT_MESSAGES.BREED_REQUIRED }]), breedLabel)
    assertNoReactOfferPost()
  })

  it('TC-AGT-094: Disponibilidad de carga acepta hoy e ignora un día pasado y la cancelación de un día futuro', () => {
    const today = new Date()
    const todayText = formatReactDate(today)
    const todayDay = today.getDate()
    visitAgentFaenaReact(credentials)

    // The preloaded value (today + 2, OQ-092) is not asserted; it only tells which month the calendar opens on.
    FaenaReactOfferPage.fieldValue('loadDate').then((preloaded) => {
      FaenaReactOfferPage.openLoadDateModal()
      FaenaReactOfferPage.assertLoadDateModalControls()
      if (String(preloaded).slice(3) !== todayText.slice(3)) FaenaReactOfferPage.clickLoadDateButton('<')
      FaenaReactOfferPage.clickLoadDateDay(todayDay, { prefer: todayDay <= 15 ? 'first' : 'last' })
      FaenaReactOfferPage.clickLoadDateButton('Confirmar')
    })
    FaenaReactOfferPage.assertFieldValue('loadDate', todayText)

    FaenaReactOfferPage.ensureLoadDateModalOpen()
    FaenaReactOfferPage.clickLoadDateButton('<')
    FaenaReactOfferPage.clickLoadDateDay(REACT_DATE_DAYS.PAST, { force: true })
    FaenaReactOfferPage.clickLoadDateButton('Confirmar')
    FaenaReactOfferPage.assertFieldValue('loadDate', todayText)

    // Cancelar on a fresh form, so the step does not depend on the month the modal kept after the ignored past day:
    // the modal opens on the month of the preloaded value and `>` shows the next one, where every day is in the
    // future. The day is chosen without force (selectable) and different from the preloaded day.
    FaenaReactOfferPage.visitForm()
    FaenaReactOfferPage.fieldValue('loadDate').then((preloaded) => {
      const preloadedDay = Number(String(preloaded).slice(0, 2))
      const futureDay = preloadedDay === REACT_DATE_DAYS.FUTURE ? REACT_DATE_DAYS.FUTURE + 1 : REACT_DATE_DAYS.FUTURE
      FaenaReactOfferPage.openLoadDateModal()
      FaenaReactOfferPage.clickLoadDateButton('>')
      FaenaReactOfferPage.clickLoadDateDay(futureDay)
      FaenaReactOfferPage.clickLoadDateButton('Cancelar')
      FaenaReactOfferPage.assertFieldValue('loadDate', preloaded)
    })
  })

  it('TC-AGT-095: Aclaraciones se corta en 500 caracteres y el contador muestra 500/500', () => {
    visitAgentFaenaReact(credentials)

    FaenaReactOfferPage.typeComment('a'.repeat(REACT_LONG_COMMENT_LENGTH))

    FaenaReactOfferPage.assertFieldValueLength('comment', REACT_COMMENT_MAX)
    FaenaReactOfferPage.assertCommentCounter(`${REACT_COMMENT_MAX}/${REACT_COMMENT_MAX}`, REACT_COMMENT_MAX)
  })

  it('TC-AGT-096: corregir un campo limpia su mensaje sin reenviar y vaciarlo lo vuelve a mostrar', () => {
    const corrected = [REACT_LABELS.category, REACT_LABELS.quantity, REACT_LABELS.destination]
    visitAgentFaenaReact(credentials)
    FaenaReactOfferPage.submit()

    FaenaReactOfferPage.selectCategory('Vaca gorda')
    FaenaReactOfferPage.typeField('quantity', '50')
    FaenaReactOfferPage.clickChoice('Consumo')
    FaenaReactOfferPage.assertFieldErrors({}, corrected)

    FaenaReactOfferPage.clearField('quantity')
    FaenaReactOfferPage.assertFieldErrors(reactErrorsFor([{ key: 'quantity', message: REQUIRED }]), [REACT_LABELS.quantity])
    assertNoReactOfferPost()
  })

  it('TC-AGT-097: los catálogos muestran 29 categorías (con MEJ) y 22 razas', () => {
    visitAgentFaenaReact(credentials)

    FaenaReactOfferPage.assertCategoryOptions(REACT_CATEGORY_COUNT, REACT_CATEGORY_MEJ)
    // Choosing a category closes its list, which would otherwise cover the breed trigger.
    FaenaReactOfferPage.selectCategory('Vaca gorda')
    FaenaReactOfferPage.assertBreedOptionCount(REACT_BREED_COUNT)
  })
})
