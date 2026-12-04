// Data for the Representante (USER_AGENT) role and the Cliente -> Sociedad -> Establecimiento cascade
// (specs/ofrecimientos-representante-core.md, TC-AGT-001..027). Literal texts observed on 2026-11-25;
// they are observations, not business rules. No real client, society or establishment names or IDs here:
// those are discovered at runtime.
import { BASE_OFFER, TERMINATIONS } from './faena_offer_data'
import { LOCATION_LABELS } from './invernada_offer_data'

export const AGENT_PATHS = {
  HOME: '/__dcac/',
  CLIENTS: '/__dcac/misClientes',
  CLIENT_PROFILE_PREFIX: '/__dcac/perfil/DatosPersonales/',
  CLIENT_SOCIETIES_PREFIX: '/__dcac/perfil/MisSociedades/',
}

export const AGENT_TEXTS = {
  HOME_TITLE: 'Inicio',
  CLIENTS_LINK: 'Clientes',
  CLIENTS_TITLE: 'Clientes',
  VIEW_PROFILE: 'Ver Perfil',
  BACK_TO_CLIENTS: 'Volver al listado de clientes',
}

// deCampoPagos access (#btn_pagar). Only origin and pathname are ever checked: the href carries
// tokens (TST-AGT-002) and must never be logged.
export const DCP_LINK = {
  ORIGIN: 'https://react-stage.dcac.ar',
  PATHNAME: '/inicio',
}

export const CREATE_OPTION_VALUE = 'crear'
export const CLIENT_PLACEHOLDER = { text: 'Seleccionar', value: '' }

// Option texts of each legacy offer form, as rendered for the Representante.
export const FORM_LABELS = {
  faena: {
    NO_SOCIETIES: 'No hay sociedades disponibles',
    SOCIETY_PLACEHOLDER: 'Seleccionar una sociedad',
    NEW_SOCIETY: '+ Nueva Sociedad',
    ESTABLISHMENT_PLACEHOLDER: 'Seleccionar un establecimiento',
    NEW_ESTABLISHMENT: '+ Nuevo establecimiento',
    ESTABLISHMENT_INITIAL: { text: 'Seleccione..', value: '0' },
  },
  invernada: {
    NEW_CLIENT: '+ Nuevo Cliente',
    SOCIETY_PLACEHOLDER: LOCATION_LABELS.SOCIETY_PLACEHOLDER,
    NEW_SOCIETY: '+ Nueva Sociedad',
    ESTABLISHMENT_PLACEHOLDER: LOCATION_LABELS.ESTABLISHMENT_PLACEHOLDER,
    NEW_ESTABLISHMENT: LOCATION_LABELS.NEW_ESTABLISHMENT,
  },
}

// Placeholder texts that never count as a real society/establishment.
export const NON_REAL_OPTION_TEXTS = [
  FORM_LABELS.faena.NO_SOCIETIES,
  FORM_LABELS.faena.SOCIETY_PLACEHOLDER,
  FORM_LABELS.faena.ESTABLISHMENT_PLACEHOLDER,
  FORM_LABELS.faena.ESTABLISHMENT_INITIAL.text,
  FORM_LABELS.invernada.SOCIETY_PLACEHOLDER,
  FORM_LABELS.invernada.ESTABLISHMENT_PLACEHOLDER,
]

// Required messages of the empty submission (VAL-AGT-001 / VAL-AGT-002). Faena labels come from
// faena_offer_data (MESSAGES.required); these are the Invernada ones that are checked by text.
export const INVERNADA_REQUIRED_LABELS = {
  SOCIETY: 'Sociedad',
  ESTABLISHMENT: 'Establecimiento',
  CATEGORY: 'Categoria',
  BREED: 'Raza',
  SALE_TERM: 'Plazo de venta',
  QUANTITY: 'Cantidad',
}

// Cascade waits (condition based). Societies loaded in <0.5 s and establishments in ~2.5 s during the
// exploration; the plan allows up to 10 s per client option before treating it as "no societies".
export const CASCADE_TIMEOUTS = {
  SOCIETIES_PER_CLIENT_MS: 10000,
  // Once the passive society request for the chosen client has answered, give the page this long to render
  // the options before treating the client as "no societies" (avoids waiting the full 10 s per client).
  RENDER_AFTER_RESPONSE_MS: 1500,
  ESTABLISHMENTS_MS: 15000,
}

// Passive alias only (never stubbed, never asserted): signals that the society list request answered.
export const CLIENT_SOCIETIES_REQUEST = '**/MODULOS/modulo_gruposociedades/index.php?clientesociendad=1*'

export const noMatchSearchTerm = () => `zzqa-${Date.now()}`

// ── Faena legacy form as Representante (specs/ofrecimientos-faena-representante.md, TC-AGT-029..049) ──
// Observed on 2026-11-27; observations, not business rules.

// Radio id -> visible label text (TC-AGT-048).
export const RADIO_LABELS = {
  simple: 'Simple',
  doble: 'Doble',
  a_campo: 'A campo',
  racionado: 'Racionado',
  feedlot: 'Feedlot',
  consumo: 'Consumo',
  hilton: 'Exportación Hilton',
  UE: 'Exportación UE',
  cuota: 'Cuota 481',
  apto_china_si: 'Si',
  apto_china_no: 'No',
  con_encierre: 'Con encierre',
  sin_encierre: 'Sin encierre',
  a_retirar: 'A retirar',
  puesto_planta: 'Puesto en planta',
}

export const CONFINEMENT_DAYS_LABEL = 'Días de Encierre (aprox)'
export const ADD_BREED_TEXT = '+ Agregar otra raza'
export const ZERO_WEIGHT = '0'
export const BLANK_WEIGHT = '   '
export const INVALID_DATE_TEXT = 'abc'
export const LONG_COMMENT_LENGTH = 5000

// Base values of TC-AGT-030 (Simple, Terneros, A campo, Consumo, Hereford, peso promedio 350; the load date
// is picked at +10 days by FaenaOfferPage.fillOffer).
export const AGENT_FAENA_BASE_OFFER = { ...BASE_OFFER, breeds: ['Hereford'] }

// TC-AGT-031: everything but the establishment (Feedlot with 45 days, apto China No, Vaca gorda / Hereford / 425).
export const AGENT_FAENA_COMPLETE_OFFER = {
  ...AGENT_FAENA_BASE_OFFER,
  category: 'Vaca gorda',
  termination: TERMINATIONS.FEEDLOT,
  daysOfConfinement: '45',
  aptoChina: 'apto_china_no',
  weights: { avg: '425' },
}

// ── Invernada legacy form as Representante (specs/ofrecimientos-invernada-representante.md, TC-AGT-052..071) ──
// Observed on 2026-11-30; observations, not business rules.

// What every validation case completes (never the establishment): Cantidad 50, Terneros, Hereford, Contado.
export const AGENT_INVERNADA_BASE = { quantity: '50', category: 'Terneros', breed: 'Hereford', saleTerm: 'Contado' }

// TC-AGT-055: quantities that are reported as missing.
export const INVERNADA_EMPTY_QUANTITIES = ['0', '   ']

// TC-AGT-071: #plazo_select and in_estado_corporal (by text), same as the Cliente.
export const INVERNADA_SALE_TERMS = ['Contado', '30 días', '30 y 60 días', '60 días', '30 / 60 y 90 días', '90 días', 'Otro']
export const INVERNADA_BODY_CONDITIONS = ['2', '2.5', '3', '3.5', '4', '4.5', '5']

export const SUBMIT_TEXT = 'Ofrecer Tropa'

// ── Faena React form as Representante (specs/ofrecimientos-faena-react-representante.md, TC-AGT-075..100) ──
// Observed on 2026-12-01 in react-stage; observations, not business rules. No real names or IDs: clients and
// societies are discovered at runtime by position.

// Same origin as the DCP link: the React app is reached only through `DCP REACT` (FL-AGT-009 / OQ-094).
export const REACT_ORIGIN = DCP_LINK.ORIGIN
export const REACT_HOME_PATH = DCP_LINK.PATHNAME
export const REACT_FAENA_PATH = '/cotizar/faena'
export const REACT_LOGIN_PATH = '/login'
export const REACT_FAENA_SALES_PATH = '/operacion/faena/venta'

// Legacy "Cotizar" chooser of the Representante (TC-AGT-075).
export const LEGACY_SELL_CHOOSER = {
  PATH: '/__dcac/venderHacienda',
  FAENA_LINK_TEXT: 'Cotizar lote para Faena',
  INVERNADA_LINK_TEXT: 'Cotizar lote para Invernada / Cría',
}

export const REACT_TEXTS = {
  DCP_REACT_LINK: 'DCP REACT',
  // Title of the React landing /inicio (observed in Cypress on 2026-12-01 while healing AGT-04).
  HOME_TITLE: 'Inicio',
  FORM_TITLE: 'Cotizar tropa para Faena',
  SUBMIT: 'Cotizar Tropa',
  PLACEHOLDER: 'Seleccionar',
  EMPTY_LOCATION: '-',
  // Create option listed first in #customers (observed in Cypress on 2026-12-01 while healing AGT-04; the
  // exploration had recorded "no create option").
  ADD_CLIENT: '+ Agregar nuevo cliente',
  ADD_SOCIETY: '+ Agregar nueva sociedad',
  ADD_ESTABLISHMENT: '+ Agregar nuevo establecimiento',
  BREED_TRIGGER: 'Seleccionar (3 como máximo)',
  // Label of the breed picker; its next sibling is the box that toggles the list.
  BREED_LABEL: 'Raza(s) de la tropa',
  DATE_MODAL_TITLE: 'Disponibilidad de carga',
  // The plan wrote the heading as "Operaciones - Venta para faena"; the page renders it as two leaf <p> nodes,
  // title "Operaciones" followed by subtitle "Venta para faena", with no "-" (observed 2026-12-01 while healing).
  FAENA_SALES_HEADING: ['Operaciones', 'Venta para faena'],
  NEW_SOCIETY_FORM: {
    labels: ['Razón social *', 'CUIT *'],
    buttons: ['Agregar Sociedad', 'Cancelar'],
  },
  NEW_ESTABLISHMENT_FORM: {
    labels: ['Provincia *', 'Partido *'],
    buttons: ['Agregar Establecimiento', 'Cancelar'],
  },
}

export const REACT_MESSAGES = {
  REQUIRED: 'Este campo es obligatorio',
  BREED_REQUIRED: 'Debe haber al menos una raza',
  LESS_THAN_AVERAGE: 'Debe ser menor que el peso promedio',
  LESS_THAN_MAX: 'Debe ser menor que el peso máximo',
  GREATER_THAN_MIN: 'Debe ser mayor que el peso mínimo',
  GREATER_THAN_AVERAGE: 'Debe ser mayor que el peso promedio',
}

// Field key -> visible label of the React form (field_inventory of the plan). The field error is read next to
// this label (FaenaReactOfferPage.assertFieldErrors).
export const REACT_LABELS = {
  customer: 'Cliente',
  society: 'Sociedad',
  establishment: 'Establecimiento',
  category: 'Categoría',
  quantity: 'Cantidad',
  breed: 'Raza(s) de la tropa',
  minWeight: 'Peso mínimo',
  averageWeight: 'Peso promedio',
  maxWeight: 'Peso máximo',
  termination: 'Terminación',
  days: 'Días de encierre',
  destination: 'Destino',
  china: 'Apto China',
  loadDate: 'Disponibilidad de carga',
  confinement: 'Encierre',
  desbaste: 'Desbaste',
  scale: 'Balanza',
  distance: 'Distancia',
  comment: 'Aclaraciones',
}

export const REACT_WEIGHT_KEYS = ['minWeight', 'averageWeight', 'maxWeight']

// The 16 fields reported by the empty submission (V1), with their message.
export const REACT_REQUIRED_FIELDS = [
  'customer', 'society', 'establishment', 'category', 'quantity', 'breed', 'minWeight', 'averageWeight',
  'maxWeight', 'termination', 'destination', 'china', 'confinement', 'desbaste', 'scale', 'distance',
].map((key) => ({
  key,
  label: REACT_LABELS[key],
  message: key === 'breed' ? REACT_MESSAGES.BREED_REQUIRED : REACT_MESSAGES.REQUIRED,
}))
export const REACT_REQUIRED_LABELS = REACT_REQUIRED_FIELDS.map(({ label }) => label)

// Fields that the empty submission must NOT report (V1).
export const REACT_OPTIONAL_LABELS = [REACT_LABELS.days, REACT_LABELS.loadDate, REACT_LABELS.comment]
export const REACT_ALL_LABELS = [...REACT_REQUIRED_LABELS, ...REACT_OPTIONAL_LABELS]

// Choice buttons (exact labels).
export const REACT_CHOICES = {
  terminations: ['De Campo', 'Racionada', 'Feedlot'],
  destinations: ['Consumo', 'Exportación Hilton', 'Exportación NO Hilton', 'Cuota 481'],
  china: ['No', 'Sí'],
  confinement: ['Sin Encierre', 'Con Encierre'],
  scales: ['Sociedad Rural', 'Establecimiento', 'Balanza Pública'],
}

// Tropa used by TC-AGT-085/086/087 (never the cascade).
export const AGENT_REACT_TROPA = {
  category: 'Vaca gorda',
  quantity: '50',
  breed: 'Aberdeen Angus Negro',
  minWeight: '350',
  averageWeight: '425',
  maxWeight: '500',
  termination: 'Feedlot',
  days: '45',
  destination: 'Consumo',
  china: 'No',
  confinement: 'Sin Encierre',
  desbaste: '0',
  scale: 'Balanza Pública',
  distance: '10',
}

// TC-AGT-087: each required field of the tropa, omitted one at a time.
export const REACT_OMITTABLE_TROPA_FIELDS = [
  'category', 'quantity', 'breed', 'minWeight', 'averageWeight', 'maxWeight', 'termination', 'destination',
  'china', 'confinement', 'desbaste', 'scale', 'distance',
].map((key) => REACT_REQUIRED_FIELDS.find((field) => field.key === key))

// TC-AGT-090 (V7..V11): expected message per weight field; null means "no message".
export const REACT_WEIGHT_CASES = [
  { id: 'V7', weights: { minWeight: '350', averageWeight: '425', maxWeight: '500' },
    expected: { minWeight: null, averageWeight: null, maxWeight: null } },
  { id: 'V8', weights: { minWeight: '350', averageWeight: '600', maxWeight: '500' },
    expected: { minWeight: null, averageWeight: REACT_MESSAGES.LESS_THAN_MAX, maxWeight: REACT_MESSAGES.GREATER_THAN_AVERAGE } },
  { id: 'V9', weights: { minWeight: '350', averageWeight: '350', maxWeight: '500' },
    expected: { minWeight: REACT_MESSAGES.LESS_THAN_AVERAGE, averageWeight: REACT_MESSAGES.GREATER_THAN_MIN, maxWeight: null } },
  { id: 'V10', weights: { minWeight: '350', averageWeight: '500', maxWeight: '500' },
    expected: { minWeight: null, averageWeight: REACT_MESSAGES.LESS_THAN_MAX, maxWeight: REACT_MESSAGES.GREATER_THAN_AVERAGE } },
  { id: 'V11', weights: { minWeight: '500', averageWeight: '425', maxWeight: '350' },
    expected: { minWeight: REACT_MESSAGES.LESS_THAN_AVERAGE, averageWeight: REACT_MESSAGES.GREATER_THAN_MIN, maxWeight: REACT_MESSAGES.GREATER_THAN_MIN } },
]

// TC-AGT-088: numeric fields that reject letters.
export const REACT_LETTERS_TEXT = 'abc'
export const REACT_NUMERIC_FIELDS = ['quantity', 'minWeight', 'desbaste', 'distance', 'days']

// TC-AGT-093
export const REACT_BREEDS_TO_PICK = ['Hereford', 'Brahman', 'Jersey']
export const REACT_MAX_BREEDS = 3

// TC-AGT-094: days used in the date modal (previous month 15 -> past; next month 20 -> cancelled).
export const REACT_DATE_DAYS = { PAST: 15, FUTURE: 20 }

// TC-AGT-095
export const REACT_COMMENT_MAX = 500
export const REACT_LONG_COMMENT_LENGTH = 600

// TC-AGT-097
export const REACT_CATEGORY_COUNT = 29
export const REACT_CATEGORY_MEJ = 'MEJ'
export const REACT_BREED_COUNT = 22

// Passive observation only (never stubbed, body never read).
export const REACT_REQUESTS = {
  OFFER_POST: '**/v1/MisOperaciones/faena/ofrecimiento',
  CLIENT_SOCIETIES: '**/v1/MisClientes/*/sociedades*',
  SOCIETY_ESTABLISHMENTS: '**/v1/MisSociedades/*/establecimientos*',
}

export const REACT_CASCADE_TIMEOUTS = {
  // The societies of a client loaded in <1 s in the exploration; wait up to this long for the request.
  SOCIETIES_RESPONSE_MS: 10000,
  // After the request answered, give the list this long to render before treating it as "no societies".
  RENDER_AFTER_RESPONSE_MS: 1500,
}
