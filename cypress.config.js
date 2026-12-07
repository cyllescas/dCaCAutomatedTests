require('dotenv/config');
const fs = require('fs');
const path = require('path');
const { defineConfig } = require('cypress');
const { createFailureReports } = require('./cypress/reporters/test-report-generator');

function envValue(name, fallback) {
  const value = process.env[name] ?? fallback ?? '';
  return String(value).trim().replace(/^['"]\s*/, '').replace(/[\s'",]+$/, '');
}

module.exports = defineConfig({
  env: {
    TEST_BASE_URL: envValue('TEST_BASE_URL', 'https://stage.dcac.ar/'),
    TEST_USERNAME: envValue('TEST_USERNAME'),
    TEST_PASSWORD: envValue('TEST_PASSWORD', process.env.PASSWORD),
    TEST_ADMIN_USERNAME: envValue('TEST_ADMIN_USERNAME', process.env.USER_ADMIN),
    TEST_ADMIN_PASSWORD: envValue('TEST_ADMIN_PASSWORD', process.env.PASSWORD),
    TEST_CLIENT_USERNAME: envValue('TEST_CLIENT_USERNAME', process.env.USER_CLIENT),
    TEST_CLIENT_PASSWORD: envValue('TEST_CLIENT_PASSWORD', process.env.PASSWORD),
    TEST_AGENT_USERNAME: envValue('TEST_AGENT_USERNAME', process.env.USER_AGENT),
    TEST_AGENT_PASSWORD: envValue('TEST_AGENT_PASSWORD', process.env.PASSWORD),
    TEST_COMMERCIAL_PARTNER_USERNAME: envValue('TEST_COMMERCIAL_PARTNER_USERNAME', process.env.USER_COMMERCIAL_PARTNER),
    TEST_COMMERCIAL_PARTNER_PASSWORD: envValue('TEST_COMMERCIAL_PARTNER_PASSWORD', process.env.PASSWORD),
    user_client: envValue('USER_CLIENT'),
    user_transportes: envValue('USER_TRANSPORTES'),
    user_admin: envValue('USER_ADMIN'),
    user_admin_full: envValue('USAR_ADMIN_FULL', process.env.USER_ADMIN_FULL),
    user_agent: envValue('USER_AGENT'),
    user_commercial_partner: envValue('USER_COMMERCIAL_PARTNER'),
    password: envValue('PASSWORD'),
    user_client_invernada_only: envValue('USER_CLIENT_INVERNADA_ONLY'),
    password_user_client_invernada_only: envValue('PASSWORD_USER_CLIENT_INVERNADA_ONLY'),
    DVEF_BUYER_SEARCH: envValue('DVEF_BUYER_SEARCH'),
    DVEF_PLANT_SEARCH: envValue('DVEF_PLANT_SEARCH'),
    DVEF_SELLER_SOCIETY: envValue('DVEF_SELLER_SOCIETY')
  },
  e2e: {
    baseUrl: envValue('TEST_BASE_URL', 'https://stage.dcac.ar/'),
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    video: true,
    screenshotsFolder: 'artifacts/cypress/screenshots',
    videosFolder: 'artifacts/cypress/videos',
    downloadsFolder: 'artifacts/cypress/downloads',
    retries: process.env.CI ? 2 : 0,
    setupNodeEvents(on, config) {
      // Enables the grepTags filters (npm run test:smoke / test:regression / test:sanity) and spec pre-filtering.
      require('@cypress/grep/src/plugin')(config);
      on('after:spec', (spec, results) => {
        if (results && results.tests) createFailureReports(results, config.projectRoot);
      });
      // Lets specs assert that a local, non-versioned fixture (e.g. videos) exists.
      on('task', {
        // Step trace printed to the console of `cypress run`, to locate where a run stalls.
        trace(message) {
          console.log(`[trace ${new Date().toISOString()}] ${message}`)
          return null
        },
        fileExists(filePath) {
          return fs.existsSync(path.resolve(config.projectRoot, filePath));
        },
        // Temporary: while there is no QA user for the Google validation (auth.dcac.ar), reuses the gate cookie
        // from the manual login saved by `node scripts/save-auth-state.cjs` (artifacts/, ignored by Git).
        // Only the oauth2-proxy cookies of dcac.ar are returned; never the Google ones.
        authGateCookies() {
          const statePath = path.resolve(config.projectRoot, 'artifacts', 'auth-state.json');
          if (!fs.existsSync(statePath)) return [];
          const { cookies = [] } = JSON.parse(fs.readFileSync(statePath, 'utf8'));
          return cookies.filter((cookie) => /(^|\.)dcac\.ar$/.test(cookie.domain) && /^_oauth2_proxy/.test(cookie.name));
        },
      });
      return config;
    },
  },
});
