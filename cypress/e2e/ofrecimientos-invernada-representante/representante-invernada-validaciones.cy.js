// specs/ofrecimientos-invernada-representante.md — AGT-05, required fields, formats and messages of the legacy
// Invernada form operated by the Representante (TC-AGT-052, 053, 054, 055, 057, 060, 070).
// Not automated: TC-AGT-056, 058, 059, 061 (blocked_by_open_question OQ-044/OQ-085, OQ-086, OQ-087, OQ-049);
// TC-AGT-073, 074 (missing_authorized_data) stay plan-only.
// No tropa is created: no case ever chooses an establishment, every submission is guarded by
// submitAgentInvernadaWithoutEstablishment() and asserts that no crearLote POST was sent (passive spy).
// The client with sociedades is discovered once per spec run and each case reloads the form (OQ-049); when
// none exists, those cases are skipped (missing_authorized_data).
// ".agr_cliente", "+ Nueva Sociedad", "+ Nuevo Establecimiento" and the video upload are never used.
import InvernadaOfferPage from '../../pages/InvernadaOfferPage'
import {
  AGENT_INVERNADA_BASE,
  INVERNADA_EMPTY_QUANTITIES,
  INVERNADA_REQUIRED_LABELS as LABELS,
  LONG_COMMENT_LENGTH,
  SUBMIT_TEXT,
} from '../../support/data/representante_data'
import { assertNoInvernadaLotRequest, observeNoInvernadaLotRequest } from '../../support/helpers/invernada_offer_helper'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  agentInvernadaTargetCache,
  assertOnlySocietyPlaceholderAndCreate,
  fillAgentInvernadaRequired,
  prepareAgentInvernadaForm,
  submitAgentInvernadaWithoutEstablishment,
  visitAgentOfferForm,
} from '../../support/helpers/representante_helper'

const FORM = 'invernada'
const credentials = agentCredentials()
const invernadaTarget = agentInvernadaTargetCache(credentials)

// Messages of the empty submission (VAL-AGT-002): the 5 required fields of the tropa form plus Establecimiento.
const EMPTY_SUBMISSION_LABELS = [LABELS.SOCIETY, LABELS.ESTABLISHMENT, LABELS.QUANTITY, LABELS.CATEGORY, LABELS.BREED, LABELS.SALE_TERM]
const FILLED_TROPA_LABELS = [LABELS.QUANTITY, LABELS.CATEGORY, LABELS.BREED, LABELS.SALE_TERM]

// TC-AGT-053: each required field omitted on its own (key of fillAgentInvernadaRequired or 'society').
const OMITTABLE_FIELDS = [
  { key: 'society', label: LABELS.SOCIETY },
  { key: 'quantity', label: LABELS.QUANTITY },
  { key: 'category', label: LABELS.CATEGORY },
  { key: 'breed', label: LABELS.BREED },
  { key: 'saleTerm', label: LABELS.SALE_TERM },
]

// Fresh form with the cached client and (unless `society: false`) its cached society; never an establishment.
function openPreparedForm(testContext, options = {}) {
  return invernadaTarget.resolve(testContext).then((target) => prepareAgentInvernadaForm(target, { credentials, ...options }))
}

describe('Representante: validaciones del formulario de Invernada legacy @representante @agent @invernada @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoInvernadaLotRequest()
  })

  it('TC-AGT-052: completo salvo Establecimiento sólo informa Establecimiento y no envía la tropa', function () {
    openPreparedForm(this)
    fillAgentInvernadaRequired()
    InvernadaOfferPage.submitButton().should('contain.text', SUBMIT_TEXT)

    submitAgentInvernadaWithoutEstablishment()

    InvernadaOfferPage.establishmentRequiredMessage().should('be.visible')
    InvernadaOfferPage.assertOnlyRequiredLabels([LABELS.ESTABLISHMENT])
    InvernadaOfferPage.assertOfferFormStillShown()
    assertNoInvernadaLotRequest()
  })

  OMITTABLE_FIELDS.forEach(({ key, label }) => {
    it(`TC-AGT-053: sin ${label} se informa ${label} y Establecimiento sin enviar la tropa`, function () {
      openPreparedForm(this, { society: key !== 'society' })
      fillAgentInvernadaRequired({ omit: [key] })

      submitAgentInvernadaWithoutEstablishment()

      InvernadaOfferPage.assertVisibleRequiredMessage(label)
      InvernadaOfferPage.assertOnlyRequiredLabels([label, LABELS.ESTABLISHMENT])
      InvernadaOfferPage.assertOfferFormStillShown()
      assertNoInvernadaLotRequest()
    })
  })

  it('TC-AGT-054: sin Cliente y con el resto completo se informan Sociedad y Establecimiento', () => {
    visitAgentOfferForm(FORM, credentials)
    fillAgentInvernadaRequired()

    submitAgentInvernadaWithoutEstablishment()

    InvernadaOfferPage.societyRequiredMessage().should('be.visible')
    InvernadaOfferPage.establishmentRequiredMessage().should('be.visible')
    // Nothing is asserted about a Cliente message (OQ-075): only that the completed fields are not reported.
    InvernadaOfferPage.visibleRequiredLabels().then((labels) => {
      expect(labels, 'reported required fields').to.include.members([LABELS.SOCIETY, LABELS.ESTABLISHMENT])
      FILLED_TROPA_LABELS.forEach((label) => expect(labels, 'reported required fields').to.not.include(label))
    })
    assertOnlySocietyPlaceholderAndCreate(FORM)
    InvernadaOfferPage.assertOfferFormStillShown()
    assertNoInvernadaLotRequest()
  })

  INVERNADA_EMPTY_QUANTITIES.forEach((quantity) => {
    it(`TC-AGT-055: Cantidad "${quantity}" se informa como Cantidad junto con Establecimiento`, function () {
      openPreparedForm(this)
      fillAgentInvernadaRequired({ omit: ['quantity'] })
      InvernadaOfferPage.typeQuantity(quantity)

      submitAgentInvernadaWithoutEstablishment()

      InvernadaOfferPage.assertQuantityRequired()
      InvernadaOfferPage.assertOnlyRequiredLabels([LABELS.QUANTITY, LABELS.ESTABLISHMENT])
      InvernadaOfferPage.assertOfferFormStillShown()
      assertNoInvernadaLotRequest()
    })
  })

  it('TC-AGT-057: Peso promedio vacío no es obligatorio', function () {
    openPreparedForm(this)
    fillAgentInvernadaRequired()
    InvernadaOfferPage.visibleField('re_peso').should('have.value', '')

    submitAgentInvernadaWithoutEstablishment()

    InvernadaOfferPage.establishmentRequiredMessage().should('be.visible')
    InvernadaOfferPage.assertOnlyRequiredLabels([LABELS.ESTABLISHMENT])
    InvernadaOfferPage.requiredMessageFor('re_peso').should('not.be.visible')
    InvernadaOfferPage.assertOfferFormStillShown()
    assertNoInvernadaLotRequest()
  })

  it('TC-AGT-060: aclaraciones de 5000 caracteres se conservan y no generan mensaje propio', () => {
    visitAgentOfferForm(FORM, credentials)
    InvernadaOfferPage.typeComments('x'.repeat(LONG_COMMENT_LENGTH))

    InvernadaOfferPage.commentsField().invoke('val').should('have.length', LONG_COMMENT_LENGTH)
    submitAgentInvernadaWithoutEstablishment()

    InvernadaOfferPage.assertOnlyRequiredLabels(EMPTY_SUBMISSION_LABELS)
    InvernadaOfferPage.commentsField().invoke('val').should('have.length', LONG_COMMENT_LENGTH)
    InvernadaOfferPage.assertOfferFormStillShown()
    assertNoInvernadaLotRequest()
  })

  it('TC-AGT-070: elegir sólo la segunda raza no satisface el obligatorio Raza', function () {
    openPreparedForm(this)
    fillAgentInvernadaRequired({ omit: ['breed'] })
    InvernadaOfferPage.clickAddBreed()
    InvernadaOfferPage.visibleField('re_raza2').select(AGENT_INVERNADA_BASE.breed)

    submitAgentInvernadaWithoutEstablishment()

    InvernadaOfferPage.assertVisibleRequiredMessage(LABELS.BREED)
    InvernadaOfferPage.assertOnlyRequiredLabels([LABELS.BREED, LABELS.ESTABLISHMENT])
    InvernadaOfferPage.assertOfferFormStillShown()
    assertNoInvernadaLotRequest()
  })
})
