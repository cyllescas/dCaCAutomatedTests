// specs/ofrecimientos-invernada-representante.md — AGT-05, conditional rules, dependencies and catalogs of the
// legacy Invernada form operated by the Representante (TC-AGT-062, 064, 065, 066, 068, 071).
// Not automated: TC-AGT-063, 067, 069, 072 (blocked_by_open_question OQ-088, OQ-050, OQ-083, OQ-089);
// TC-AGT-073, 074 (missing_authorized_data) stay plan-only.
// Read-only: no client, society or establishment is chosen and nothing is submitted.
import InvernadaOfferPage from '../../pages/InvernadaOfferPage'
import {
  CATEGORIES,
  CATEGORY_FIELD_CASES,
  COMMON_FIELDS,
  OPTION_CASES,
  SERVICE_TYPES,
  ZONES,
} from '../../support/data/invernada_offer_data'
import {
  ADD_BREED_TEXT,
  INVERNADA_BODY_CONDITIONS,
  INVERNADA_SALE_TERMS,
} from '../../support/data/representante_data'
import { skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import { agentCredentials, visitAgentOfferForm } from '../../support/helpers/representante_helper'

const FORM = 'invernada'
const credentials = agentCredentials()

// MEJ is not offered to the Representante (OQ-088, TC-AGT-063): its case is left out.
const AGENT_CATEGORY_CASES = CATEGORY_FIELD_CASES.filter(({ category }) => category !== CATEGORIES.MEJ)
const CASTRATION_RADIOS = ['capados', 'no_capados']
const CATEGORIES_WITH_CASTRATION = [CATEGORIES.CALVES, CATEGORIES.CALVES_AND_HEIFER_CALVES]
const SANITARY_ZONE_RADIOS = ['si_garrapata', 'no_garrapata', 'si_miomio', 'no_miomio']
const SERVICE_RADIOS = ['inseminacion', 'natural', 'mas_repaso']
const INSEMINATION_TYPE_RADIOS = ['fijo', 'deteccion']
const REPASO_FIELDS = ['in_inicio_repaso', 'in_fin_repaso', 'in_toro_raza_repaso', 'in_toro_origen_repaso']
const CATALOG_SELECTS = ['in_calidad', 'in_tratamiento_nutricional', 'in_denticion', 'in_tipo_rodeo']
const CATALOG_CASES = OPTION_CASES.filter(({ select }) => CATALOG_SELECTS.includes(select))

describe('Representante: reglas condicionales del formulario de Invernada legacy @representante @agent @invernada @regression', () => {
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'representante')
    visitAgentOfferForm(FORM, credentials)
  })

  it('TC-AGT-062: cada una de las 16 categorías muestra los mismos campos y radios que ve el Cliente', () => {
    AGENT_CATEGORY_CASES.forEach(({ category, fields, radios, absentFields = [], absentRadios = [] }) => {
      InvernadaOfferPage.resetCategory()
      InvernadaOfferPage.selectCategory(category)

      InvernadaOfferPage.assertFieldsVisible([...COMMON_FIELDS.fields, ...fields], category)
      InvernadaOfferPage.assertRadiosVisible([...COMMON_FIELDS.radios, ...radios], category)
      InvernadaOfferPage.assertFieldsHidden(absentFields, `${category} sin campo`)
      InvernadaOfferPage.assertRadiosHidden(absentRadios, `${category} sin opción`)
      // Capados / No capados only with Terneros and Terneros y Terneras.
      if (CATEGORIES_WITH_CASTRATION.includes(category)) InvernadaOfferPage.assertRadiosVisible(CASTRATION_RADIOS, category)
      else InvernadaOfferPage.assertRadiosHidden(CASTRATION_RADIOS, `${category} sin capados`)
    })
  })

  it('TC-AGT-064: Destetados Sí muestra la fecha de destete y Capados Sí la fecha de capados', () => {
    InvernadaOfferPage.selectCategory(CATEGORIES.CALVES)

    InvernadaOfferPage.clickRadio('destetados')
    InvernadaOfferPage.assertFieldsVisible(['in_fecha_destete'], 'Destetados Sí')

    InvernadaOfferPage.clickRadio('capados')
    InvernadaOfferPage.assertFieldsVisible(['in_fecha_capado'], 'Capados Sí')
  })

  it('TC-AGT-065: Lucha y Sucia muestran Garrapata y Mio-Mio y Limpia los oculta', () => {
    InvernadaOfferPage.selectCategory(CATEGORIES.CALVES)

    InvernadaOfferPage.clickRadio('lucha')
    InvernadaOfferPage.assertRadiosVisible(SANITARY_ZONE_RADIOS, `Zona ${ZONES.LUCHA}`)

    InvernadaOfferPage.clickRadio('sucia')
    InvernadaOfferPage.assertRadiosVisible(SANITARY_ZONE_RADIOS, `Zona ${ZONES.SUCIA}`)

    InvernadaOfferPage.clickRadio('limpia')
    InvernadaOfferPage.assertRadiosHidden(SANITARY_ZONE_RADIOS, `Zona ${ZONES.LIMPIA}`)
  })

  it('TC-AGT-066: el tipo de servicio de Vacas preñadas muestra sus campos', () => {
    InvernadaOfferPage.selectCategory(CATEGORIES.PREGNANT_COWS)
    SERVICE_RADIOS.forEach((id) => InvernadaOfferPage.radioInput(id).should('not.be.checked'))
    InvernadaOfferPage.assertRadioTexts({
      inseminacion: SERVICE_TYPES.INSEMINATION,
      natural: SERVICE_TYPES.NATURAL,
      mas_repaso: SERVICE_TYPES.INSEMINATION_PLUS_REPASO,
    })

    InvernadaOfferPage.clickRadio('inseminacion')
    InvernadaOfferPage.assertFieldsVisible(['in_fecha_servicio'], SERVICE_TYPES.INSEMINATION)
    InvernadaOfferPage.assertRadiosVisible(INSEMINATION_TYPE_RADIOS, SERVICE_TYPES.INSEMINATION)
    InvernadaOfferPage.assertRadioChecked('fijo')
    InvernadaOfferPage.assertRadioTexts({ fijo: 'A tiempo fijo', deteccion: 'Con detección' })

    InvernadaOfferPage.clickRadio('natural')
    InvernadaOfferPage.assertFieldsVisible(['in_fecha_servicio2'], SERVICE_TYPES.NATURAL)
    InvernadaOfferPage.assertRadiosHidden(INSEMINATION_TYPE_RADIOS, SERVICE_TYPES.NATURAL)

    InvernadaOfferPage.clickRadio('mas_repaso')
    InvernadaOfferPage.assertFieldsVisible(REPASO_FIELDS, SERVICE_TYPES.INSEMINATION_PLUS_REPASO)
    InvernadaOfferPage.assertRadiosVisible(INSEMINATION_TYPE_RADIOS, SERVICE_TYPES.INSEMINATION_PLUS_REPASO)
    InvernadaOfferPage.assertFieldsHidden(['in_fecha_servicio2'], SERVICE_TYPES.INSEMINATION_PLUS_REPASO)
  })

  it('TC-AGT-068: se admiten hasta 3 razas y un cuarto clic no agrega otra', () => {
    InvernadaOfferPage.visibleField('re_raza').select('Hereford')
    InvernadaOfferPage.clickAddBreed()
    InvernadaOfferPage.visibleField('re_raza2').select('Braford')
    InvernadaOfferPage.clickAddBreed()
    InvernadaOfferPage.visibleField('re_raza3').select('Charolais')

    InvernadaOfferPage.visibleBreedSelects().should('have.length', 3)

    InvernadaOfferPage.clickAddBreed()

    InvernadaOfferPage.visibleBreedSelects().should('have.length', 3)
    InvernadaOfferPage.breedButton().should('be.visible').and('contain.text', ADD_BREED_TEXT)
  })

  it('TC-AGT-071: los catálogos de plazo, estado corporal, calidad, tratamiento, dentición, rodeo y uniformidad son los del Cliente', () => {
    InvernadaOfferPage.saleTermSelect().should('be.visible')
    InvernadaOfferPage.assertSelectOptions('in_plazo_select', INVERNADA_SALE_TERMS)

    CATALOG_CASES.forEach(({ category, select, options }) => {
      InvernadaOfferPage.resetCategory()
      InvernadaOfferPage.selectCategory(category)
      InvernadaOfferPage.assertSelectOptions(select, options)
      InvernadaOfferPage.assertSelectOptions('in_estado_corporal', INVERNADA_BODY_CONDITIONS)
      InvernadaOfferPage.assertRadioTexts({ parejo: 'Parejo', desparejo: 'Desparejo' })
    })
  })
})
