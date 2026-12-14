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

// Capture only the app viewport: the Command Log and the URL bar of the runner can show navigated URLs, e.g. the
// DCP REACT landing with tokens (TST-AGT-002, TST-AGT-012).
Cypress.Screenshot.defaults({ capture: 'viewport' })

// The automatic failure screenshot always uses the "runner" mode (it ignores the default above), so it is disabled
// in cypress.config.js (screenshotOnRunFailure: false) and replaced by this viewport-only one.
afterEach(function () {
  if (this.currentTest.state !== 'failed') return
  cy.screenshot(`${this.currentTest.titlePath().join(' -- ')} (failed)`, { capture: 'viewport', log: false })
})

// Temporary: pass the Google validation of stage with the cookie of the manual login (see auth_gate_helper.js).
beforeEach(() => {
  applyAuthGateCookie()
})


Cypress.on('uncaught:exception', (err) => {
  return false
})
