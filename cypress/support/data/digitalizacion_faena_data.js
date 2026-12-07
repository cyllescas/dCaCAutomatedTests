// Data for the faena sale digitalization (DVEF, specs/digitalizacion-faena.md).
// Values observed on 2026-11-24 (knowledge/digitalizacion-faena-exploration.md); they are observations, not
// business rules. No CUIT, matrícula, company name or tropa id is stored here: society, establishment, buyer,
// plant and race are chosen at runtime.

export const DVEF_TERMINATIONS = ['De Campo', 'Racionada', 'Feedlot']
export const DVEF_DESTINATIONS = ['Consumo', 'Exportación Hilton', 'Exportación NO Hilton', 'Cuota 481']
// DVEF-002-05: categories observed among the options (not the full list).
export const DVEF_CATEGORY_SAMPLES = ['Vaca gorda', 'Novillos']

// VAL-DVEF-001: required fields of step 1 (8 messages).
export const DVEF_STEP1_REQUIRED_COUNT = 8

const DVEF_WEIGHT = 425
// Desde/Hasta of the price row must contain the step 1 weight (indicated by the user on 2026-12-04).
const DVEF_WEIGHT_MARGIN = 100

// DVEF-09: value typed in "Días de encierre" when the prefilled tropa leaves it empty (any accepted value).
export const DVEF_CONFINEMENT_DAYS = '10'
// DVEF-09: the No concretadas cases run with the transport user (indicated by the user on 2026-12-07).
export const DVEF_NO_CONCRETADA_USER = { usernameKey: 'user_transportes', passwordKey: 'password' }

export const DVEF_SALE = {
  heads: '10',
  category: 'Vaca gorda',
  weight: String(DVEF_WEIGHT),
  termination: 'De Campo',
  destination: 'Consumo',
  aptoChina: 'No',
  price: '1500',
  // Price-row options observed 2026-11-27 start with "S/c" (sin categoría / sin tipificación): with "S/c" the
  // API rejects the sale (segmentacion.0.categoria_id required) and Grasa stays disabled, so pick real values.
  priceCategory: 'Vaca',
  classification: 'A',
  // Kg range of the price row. Without Desde/Hasta the row is incomplete and the price is not saved
  // (admin listing showed "Precio: $0", confirmed by the user on 2026-12-04). It always contains `weight`.
  weightFrom: String(DVEF_WEIGHT - DVEF_WEIGHT_MARGIN),
  weightTo: String(DVEF_WEIGHT + DVEF_WEIGHT_MARGIN),
  // Expected rendering of the price on the card (thousands separator, as the inputs show it).
  pricePattern: '1\\.?500',
  saleTerm: '30',
  cageType: 'J. Simple',
}

// Characterization of the input limits (VAL-DVEF-003 / VAL-DVEF-005; pending OQ-DVEF-j).
export const DVEF_STEP1_BOUNDARIES = [
  { input: 'abc', expected: '' },
  { input: '-5', expected: '5' },
  { input: '0', expected: '1' },
  { input: '99999999', expected: '9.999' },
]
export const DVEF_PRICE_BOUNDARIES = [
  { input: '1500,50', expected: '150.050' },
  { input: '0', expected: '1' },
]
export const DVEF_SALE_TERM_BOUNDARIES = [
  { input: '99999', expected: '99' },
  { input: '0', expected: '1' },
]
export const DVEF_CLARIFICATIONS_LIMIT = 500

// DVEF-004-01: shorter than 3 characters once trimmed.
export const DVEF_SHORT_SEARCH_TERMS = ['Qa', 'Qa ']

export function dvefMarker() {
  return `QA DVEF ${Date.now()}`
}

// DVEF-004-02: a term with no possible match, generated at runtime.
export function noMatchSearchTerm() {
  return `zzqx${Date.now().toString(36)}`
}

// Buyer (matrícula) and plant search terms from the local environment (never committed).
export function dvefSearchTerms() {
  return {
    buyer: Cypress.env('DVEF_BUYER_SEARCH'),
    plant: Cypress.env('DVEF_PLANT_SEARCH'),
  }
}

// Seller society the client operates with (local environment). Optional: without it the first society
// with an establishment is used, and the sale may not be visible in the client's Mis Operaciones (OQ-DVEF-l).
export function dvefSellerSociety() {
  return Cypress.env('DVEF_SELLER_SOCIETY') || ''
}

function addDays(base, days) {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  date.setDate(date.getDate() + days)
  return date
}

// Load date today +2 and faena date today +3. The datepicker month navigation was not observed, so the
// dates are usable only while both fall in the current month (`withinCurrentMonth`).
export function dvefDates(today = new Date()) {
  const load = addDays(today, 2)
  const faena = addDays(today, 3)
  return {
    loadDay: load.getDate(),
    faenaDay: faena.getDate(),
    withinCurrentMonth: load.getMonth() === today.getMonth() && faena.getMonth() === today.getMonth(),
  }
}

// OQ-DVEF-h (answered 2026-12-04): the load date may be before today. Yesterday, only while it is in the
// current month (month navigation has no observed selector).
export function dvefPastLoadDay(today = new Date()) {
  const yesterday = addDays(today, -1)
  return { day: yesterday.getDate(), withinCurrentMonth: yesterday.getMonth() === today.getMonth() }
}
