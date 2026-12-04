// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'
import registerCypressGrep from '@cypress/grep/src/support'
import { applyAuthGateCookie } from './helpers/auth_gate_helper'

// Filters tests by tag (--env grepTags=@smoke); required by the npm test:* scripts.
registerCypressGrep()

// Capture only the app viewport: the Command Log can show navigated URLs, e.g. the DCP REACT handoff with tokens.
Cypress.Screenshot.defaults({ capture: 'viewport' })

// Temporary: pass the Google validation of stage with the cookie of the manual login (see auth_gate_helper.js).
beforeEach(() => {
  applyAuthGateCookie()
})


Cypress.on('uncaught:exception', (err) => {
  return false
})
