// DVEF-04 — Buscadores de matrícula compradora y frigorífico (specs/digitalizacion-faena.md).
// The plant search is enabled only after a buyer is chosen, so its cases need DVEF_BUYER_SEARCH /
// DVEF_PLANT_SEARCH (local environment) and are skipped without them.
// DVEF-004-04 only checks the validations of "+ Crear Nueva matrícula": a valid 11-digit CUIT creates the
// matrícula (OQ-DVEF-o), so it is never submitted. "+ Crear Nuevo establecimiento": out_of_scope, not explored.
import { credentialsFor, skipWhenCredentialsAreMissing } from '../../support/helpers/login_helper'
import {
  DVEF_ROOTS,
  assertFieldTextExcludes,
  assertNewBuyerFormValidations,
  assertPlantSearchEnabledAfterBuyer,
  assertSearchNeedsThreeCharacters,
  openStep2,
  searchAndSelect,
  searchWithoutResults,
  selectBuyer,
  skipWhenSearchTermsMissing,
  startClientSession,
} from '../../support/helpers/digitalizacion_faena_helper'
import { DVEF_SHORT_SEARCH_TERMS, dvefSearchTerms, noMatchSearchTerm } from '../../support/data/digitalizacion_faena_data'

const credentials = credentialsFor('TEST_CLIENT_USERNAME', 'TEST_CLIENT_PASSWORD')

describe('DVEF buscadores de matrícula y frigorífico @faena @digitalizacion @dvef @regression', () => {
  // Guards run before any cy.origin command: skipping after the React page is open hangs Cypress.
  beforeEach(function () {
    skipWhenCredentialsAreMissing(this, credentials, 'cliente')
  })

  describe('matrícula compradora', () => {
    beforeEach(() => {
      startClientSession(credentials)
      openStep2()
    })

    it('DVEF-004-01: matrícula compradora pide al menos 3 caracteres', () => {
      DVEF_SHORT_SEARCH_TERMS.forEach((term) => assertSearchNeedsThreeCharacters(DVEF_ROOTS.buyer, term))
    })

    it('DVEF-004-02: matrícula compradora sin coincidencias muestra Sin resultados', () => {
      searchWithoutResults(DVEF_ROOTS.buyer, noMatchSearchTerm())
    })

    it('DVEF-004-04: Crear Nueva matrícula pide Razón Social y CUIT de 11 dígitos', () => {
      assertNewBuyerFormValidations()
    })
  })

  describe('con un término de búsqueda de matrícula y frigorífico configurado', () => {
    beforeEach(function () {
      skipWhenSearchTermsMissing(this)
      startClientSession(credentials)
      openStep2()
    })

    it('DVEF-004-01: frigorífico pide al menos 3 caracteres', () => {
      selectBuyer()
      DVEF_SHORT_SEARCH_TERMS.forEach((term) => assertSearchNeedsThreeCharacters(DVEF_ROOTS.plant, term))
    })

    it('DVEF-004-02: frigorífico sin coincidencias muestra Sin resultados', () => {
      selectBuyer()
      searchWithoutResults(DVEF_ROOTS.plant, noMatchSearchTerm())
    })

    it('DVEF-004-03: búsqueda válida selecciona matrícula y luego frigorífico', () => {
      assertPlantSearchEnabledAfterBuyer()
      searchAndSelect(DVEF_ROOTS.plant, dvefSearchTerms().plant)
      assertFieldTextExcludes(DVEF_ROOTS.buyer, 'Seleccionar')
      assertFieldTextExcludes(DVEF_ROOTS.plant, 'Seleccionar')
    })
  })
})
