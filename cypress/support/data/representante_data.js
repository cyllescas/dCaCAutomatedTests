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
