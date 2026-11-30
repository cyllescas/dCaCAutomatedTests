// specs/ofrecimientos-faena-representante.md — AGT-02, required fields, formats and messages of the legacy
// Faena form operated by the Representante (TC-AGT-029, 030, 031, 032, 033, 036, 038, 045).
// Not automated: TC-AGT-034, 035, 037, 039 (blocked_by_open_question OQ-079 / OQ-080 / OQ-081 / OQ-049).
// No tropa is created: every case leaves a required field empty (031 leaves the establishment empty) and
// asserts that no crearLote POST was sent. The client with sociedades is discovered once per spec run and
// each case reloads the form (OQ-049); when none exists, those cases are skipped (missing_authorized_data).
// ".agr_cliente", "+ Nueva Sociedad", "+ Nuevo establecimiento" and the file uploads are never used.
import FaenaOfferPage from '../../pages/FaenaOfferPage'
import { REQUIRED_FIELDS } from '../../support/data/faena_offer_data'
import {
  AGENT_FAENA_BASE_OFFER,
  AGENT_FAENA_COMPLETE_OFFER,
  BLANK_WEIGHT,
  INVALID_DATE_TEXT,
  LONG_COMMENT_LENGTH,
  ZERO_WEIGHT,
} from '../../support/data/representante_data'
import { assertNoLotRequest, observeNoLotRequest } from '../../support/helpers/faena_offer_helper'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  agentCredentials,
  agentFaenaTargetCache,
  expectedAgentRequiredLabels,
  fillAgentFaenaOffer,
  prepareAgentFaenaForm,
  selectEstablishment,
  visitAgentOfferForm,
} from '../../support/helpers/representante_helper'

const FORM = 'faena'
const credentials = agentCredentials()
const faenaTarget = agentFaenaTargetCache(credentials)
const REQUIRED_LABELS = REQUIRED_FIELDS.map(({ label }) => label)
// Every required field but the establishment, which no case of this spec ever completes on its own.
const OMITTABLE_FIELDS = REQUIRED_FIELDS.filter(({ key }) => key !== 'establishment')

// Fresh form with the cached client and society; yields the real establishments of the society.
function openPreparedForm(testContext, options = {}) {
  return faenaTarget.resolve(testContext).then((target) => prepareAgentFaenaForm(target, { credentials, ...options }))
}

describe('Representante: validaciones del formulario de Faena legacy @representante @agent @faena @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    observeNoLotRequest()
  })

  it('TC-AGT-029: el envío vacío informa exactamente los 9 obligatorios y no crea la tropa', () => {
    visitAgentOfferForm(FORM, credentials)

    FaenaOfferPage.submitEmptyOffer()

    REQUIRED_LABELS.forEach((label) => FaenaOfferPage.assertRequiredMessage(label))
    FaenaOfferPage.assertOnlyRequiredMessages(REQUIRED_LABELS)
    FaenaOfferPage.assertVisibleRequiredMessageCount(REQUIRED_LABELS.length)
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })

  OMITTABLE_FIELDS.forEach(({ key, label }) => {
    it(`TC-AGT-030: sin ${label} se informa el campo (y Establecimiento si no hay uno real) sin crear la tropa`, function () {
      openPreparedForm(this, { society: key !== 'society' }).then((establishments) => {
        // A real establishment is chosen only when it exists; the omitted field still blocks the submission.
        if (key !== 'society' && establishments.length) selectEstablishment(FORM, establishments[0])
        fillAgentFaenaOffer(AGENT_FAENA_BASE_OFFER, { omit: [key] })

        FaenaOfferPage.submitOffer()

        FaenaOfferPage.assertRequiredMessage(label)
        FaenaOfferPage.assertOnlyRequiredMessages(expectedAgentRequiredLabels(key, label, establishments))
      })
      FaenaOfferPage.assertOfferFormStillShown()
      assertNoLotRequest()
    })
  })

  it('TC-AGT-031: completo salvo Establecimiento sólo informa Establecimiento y no envía la tropa', function () {
    openPreparedForm(this)
    fillAgentFaenaOffer(AGENT_FAENA_COMPLETE_OFFER)

    FaenaOfferPage.submitOffer()

    FaenaOfferPage.assertOnlyRequiredMessages(['Establecimiento'])
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })

  const WEIGHTS_WITHOUT_AVERAGE = [
    { title: 'sólo peso mínimo', weights: { min: '300' } },
    { title: 'peso mínimo y máximo', weights: { min: '300', max: '500' } },
  ]
  WEIGHTS_WITHOUT_AVERAGE.forEach(({ title, weights }) => {
    it(`TC-AGT-032: con ${title} y sin peso promedio se informa Peso`, function () {
      openPreparedForm(this)
      fillAgentFaenaOffer({ ...AGENT_FAENA_BASE_OFFER, weights })

      FaenaOfferPage.submitOffer()

      FaenaOfferPage.assertRequiredMessage('Peso')
      FaenaOfferPage.assertOfferFormStillShown()
      assertNoLotRequest()
    })
  })

  const EMPTY_LIKE_WEIGHTS = [
    { title: 'peso promedio 0', avg: ZERO_WEIGHT },
    { title: 'peso promedio con sólo espacios', avg: BLANK_WEIGHT },
  ]
  EMPTY_LIKE_WEIGHTS.forEach(({ title, avg }) => {
    it(`TC-AGT-033: con ${title} se informa Peso`, function () {
      openPreparedForm(this)
      fillAgentFaenaOffer({ ...AGENT_FAENA_BASE_OFFER, weights: { avg } })

      FaenaOfferPage.submitOffer()

      FaenaOfferPage.assertRequiredMessage('Peso')
      FaenaOfferPage.assertOfferFormStillShown()
      assertNoLotRequest()
    })
  })

  it('TC-AGT-036: una fecha tipeada no válida queda vacía y se informa Disponibilidad de Carga', function () {
    openPreparedForm(this)
    fillAgentFaenaOffer(AGENT_FAENA_BASE_OFFER, { omit: ['loadDate'] })
    FaenaOfferPage.typeLoadDate(INVALID_DATE_TEXT)

    FaenaOfferPage.loadDateField().should('have.value', '')
    FaenaOfferPage.submitOffer()

    FaenaOfferPage.assertRequiredMessage('Disponibilidad de Carga')
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })

  it('TC-AGT-038: aclaraciones de 5000 caracteres se conservan y no generan mensaje propio', () => {
    visitAgentOfferForm(FORM, credentials)
    FaenaOfferPage.typeComments('x'.repeat(LONG_COMMENT_LENGTH))

    FaenaOfferPage.commentsField().invoke('val').should('have.length', LONG_COMMENT_LENGTH)
    FaenaOfferPage.submitOffer()

    FaenaOfferPage.assertNoRequiredMessage('Aclaraciones')
    FaenaOfferPage.assertOnlyRequiredMessages(REQUIRED_LABELS)
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })

  it('TC-AGT-045: elegir sólo la segunda raza no satisface el obligatorio Raza', function () {
    openPreparedForm(this)
    fillAgentFaenaOffer(AGENT_FAENA_BASE_OFFER, { omit: ['breeds'] })
    FaenaOfferPage.addBreedButton().click()
    FaenaOfferPage.breedSelectAt(1).select('Braford')

    FaenaOfferPage.submitOffer()

    FaenaOfferPage.assertRequiredMessage('Raza')
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })
})
