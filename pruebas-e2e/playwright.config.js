/**
 * Archivo   : playwright.config.js
 * Propósito : Configuración de Playwright Test para las pruebas de sistema (E2E)
 *             de Pasantix — GA9-220501096 (plan y casos de prueba).
 */
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
const { URL_BASE, VARIABLES } = require('./ambiente');

module.exports = defineConfig({
  testDir: './pruebas',
  fullyParallel: false,
  workers: 1,                       // Un solo navegador a la vez: los casos comparten la base de datos
  retries: 0,
  timeout: 30_000,
  globalSetup: require.resolve('./preparar-bd.js'),
  reporter: [['list'], ['html', { outputFolder: 'reporte-html', open: 'never' }], ['json', { outputFile: 'resultados.json' }]],
  use: {
    baseURL: URL_BASE,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    screenshot: 'on',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'escritorio-chromium', testIgnore: /movil|seguridad/, use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    { name: 'movil-pixel7', testMatch: /movil/, use: { ...devices['Pixel 7'] } },
    // La prueba de fuerza bruta va al final porque agota el límite de intentos de login.
    { name: 'seguridad-api', testMatch: /seguridad/, dependencies: ['escritorio-chromium', 'movil-pixel7'] }
  ],
  webServer: {
    command: `node ${path.join('..', 'backend', 'src', 'server.js')}`,
    url: `${URL_BASE}/api/salud`,
    env: VARIABLES,
    reuseExistingServer: false,
    timeout: 30_000
  }
});
