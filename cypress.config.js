require('dotenv/config');
const fs = require('fs');
const path = require('path');
const { defineConfig } = require('cypress');
const { createFailureReports } = require('./cypress/reporters/test-report-generator');

// Specs that click DCP REACT (Cliente and Representante suites of Faena React).
const TOKEN_EXPOSING_SPECS = /(^|\/)cypress\/e2e\/ofrecimientos-faena-react[^/]*\//;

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
    password_user_client_invernada_only: envValue('PASSWORD_USER_CLIENT_INVERNADA_ONLY')
  },
  e2e: {
    baseUrl: envValue('TEST_BASE_URL', 'https://stage.dcac.ar/'),
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    video: true,
    // Replaced by a viewport-only screenshot in cypress/support/e2e.js: the automatic one shows the Command Log and
    // the URL bar of the runner, which can hold the DCP REACT tokens (TST-AGT-012).
    screenshotOnRunFailure: false,
    screenshotsFolder: 'artifacts/cypress/screenshots',
    videosFolder: 'artifacts/cypress/videos',
    downloadsFolder: 'artifacts/cypress/downloads',
    retries: process.env.CI ? 2 : 0,
    setupNodeEvents(on, config) {
      // Enables the grepTags filters (npm run test:smoke / test:regression / test:sanity) and spec pre-filtering.
      require('@cypress/grep/src/plugin')(config);
      on('after:spec', (spec, results) => {
        // The video records the whole runner (Command Log and URL bar): drop it for the specs that go through
        // DCP REACT, whose landing URL carries tokens (TST-AGT-002, TST-AGT-012). Done before the failure report so
        // the report does not point to a deleted file.
        if (results && results.video && TOKEN_EXPOSING_SPECS.test(spec.relative)) {
          fs.rmSync(results.video, { force: true });
          results.video = null;
        }
        if (results && results.tests) createFailureReports(results, config.projectRoot);
      });
      // Video post-processing can still write a "<spec>-compressed.mp4" after after:spec: sweep every leftover video
      // of those specs once the run ended.
      on('after:run', (results) => {
        const runs = (results && results.runs) || [];
        const folder = path.resolve(config.projectRoot, config.videosFolder);
        if (!fs.existsSync(folder)) return;
        runs.filter((run) => TOKEN_EXPOSING_SPECS.test(run.spec.relative)).forEach((run) => {
          const prefix = path.basename(run.spec.relative);
          // Recursive: depending on the run, Cypress nests the videos in a folder named after the spec's folder.
          fs.readdirSync(folder, { recursive: true })
            .filter((file) => path.basename(file).startsWith(prefix) && file.endsWith('.mp4'))
            .forEach((file) => fs.rmSync(path.join(folder, file), { force: true }));
        });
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
