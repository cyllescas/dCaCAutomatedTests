// specs/ofrecimientos-faena-representante.md — AGT-02, conditional rules and dependencies of the legacy Faena
// form operated by the Representante (TC-AGT-040, 041, 043, 047, 048, 049).
// Not automated: TC-AGT-042, 044, 046 (blocked_by_open_question OQ-082 / OQ-083).
// No client is chosen and no tropa is created: only TC-AGT-041 submits, with the form almost empty, and it
// asserts that no crearLote POST was sent.
import FaenaOfferPage from '../../pages/FaenaOfferPage'
import { FAENA_BREEDS, FAENA_CATEGORIES, REQUIRED_FIELDS, TERMINATIONS } from '../../support/data/faena_offer_data'
import { ADD_BREED_TEXT, CONFINEMENT_DAYS_LABEL, RADIO_LABELS } from '../../support/data/representante_data'
import { assertNoLotRequest, observeNoLotRequest } from '../../support/helpers/faena_offer_helper'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import { agentCredentials, visitAgentOfferForm } from '../../support/helpers/representante_helper'

const FORM = 'faena'
const credentials = agentCredentials()
const TERMINATION_IDS = Object.values(TERMINATIONS)
// Jaula, destino, apto China, pesada and flete: the termination radios change the form (TC-AGT-040).
const NON_TERMINATION_RADIOS = Object.keys(RADIO_LABELS).filter((id) => !TERMINATION_IDS.includes(id))

describe('Representante: reglas condicionales del formulario de Faena legacy @representante @agent @faena @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    visitAgentOfferForm(FORM, credentials)
  })

  it('TC-AGT-040: Días de encierre sólo se muestra con Racionado y Feedlot', () => {
    FaenaOfferPage.assertNoConfinementDays()

    FaenaOfferPage.chooseRadio(TERMINATIONS.FIELD)
    FaenaOfferPage.assertNoConfinementDays()
    FaenaOfferPage.assertNoVisibleText(CONFINEMENT_DAYS_LABEL)

    FaenaOfferPage.chooseRadio(TERMINATIONS.RATIONED)
    FaenaOfferPage.confinementDaysField().should('be.visible')
    FaenaOfferPage.assertVisibleText(CONFINEMENT_DAYS_LABEL)

    FaenaOfferPage.chooseRadio(TERMINATIONS.FEEDLOT)
    FaenaOfferPage.confinementDaysField().should('be.visible')
    FaenaOfferPage.assertVisibleText(CONFINEMENT_DAYS_LABEL)

    FaenaOfferPage.chooseRadio(TERMINATIONS.FIELD)
    FaenaOfferPage.assertNoConfinementDays()
    FaenaOfferPage.assertNoVisibleText(CONFINEMENT_DAYS_LABEL)
  })

  it('TC-AGT-041: Feedlot sin días de encierre no informa Días de encierre ni Terminación', () => {
    observeNoLotRequest()
    FaenaOfferPage.chooseRadio(TERMINATIONS.FEEDLOT)

    FaenaOfferPage.submitOffer()

    FaenaOfferPage.assertNoRequiredMessage('Terminación')
    FaenaOfferPage.assertNoRequiredMessage(CONFINEMENT_DAYS_LABEL)
    // The other 8 required fields are still reported: nothing about the confinement days is added.
    FaenaOfferPage.assertOnlyRequiredMessages(REQUIRED_FIELDS.map(({ label }) => label).filter((label) => label !== 'Terminación'))
    FaenaOfferPage.assertOfferFormStillShown()
    assertNoLotRequest()
  })

  it('TC-AGT-043: se admiten hasta 3 razas y un cuarto clic no agrega otra', () => {
    FaenaOfferPage.selectBreeds(['Hereford', 'Braford', 'Charolais'])

    FaenaOfferPage.visibleBreedSelects().should('have.length', 3)
    ;[0, 1, 2].forEach((index) => FaenaOfferPage.breedSelectAt(index).should('be.visible'))

    FaenaOfferPage.addBreedButton().click()

    FaenaOfferPage.visibleBreedSelects().should('have.length', 3)
    FaenaOfferPage.addBreedButton().should('be.visible').and('contain.text', ADD_BREED_TEXT)
  })

  it('TC-AGT-047: ninguna de las 29 categorías cambia los controles visibles', () => {
    FaenaOfferPage.visibleControlNames().then((initialControls) => {
      FAENA_CATEGORIES.forEach((category) => {
        FaenaOfferPage.categorySelect().select(category)
        FaenaOfferPage.selectedCategoryName().should('eq', category)
        FaenaOfferPage.visibleControlNames().should('have.members', initialControls)
      })
    })
  })

  it('TC-AGT-048: jaula, destino, apto China, pesada y flete no cambian los controles y muestran sus etiquetas', () => {
    Object.entries(RADIO_LABELS).forEach(([id, text]) => {
      FaenaOfferPage.radioLabelText(id).should('eq', text)
    })

    FaenaOfferPage.visibleControlNames().then((initialControls) => {
      NON_TERMINATION_RADIOS.forEach((id) => {
        FaenaOfferPage.chooseRadio(id)
        FaenaOfferPage.visibleControlNames().should('have.members', initialControls)
      })
    })
  })

  it('TC-AGT-049: los catálogos de categorías y razas son los mismos que ve el Cliente', () => {
    FaenaOfferPage.categoryOptionNames().should('deep.equal', FAENA_CATEGORIES)
    FaenaOfferPage.breedOptionNames().should('deep.equal', FAENA_BREEDS)
  })
})
