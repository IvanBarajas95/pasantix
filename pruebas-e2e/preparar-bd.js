/**
 * Archivo   : preparar-bd.js
 * Propósito : Configuración global de Playwright: antes de ejecutar las pruebas
 *             recrea la base "pasantix_pruebas" con los datos de database/pasantix.sql.
 */
const { execFileSync } = require('child_process');
const path = require('path');
const { VARIABLES } = require('./ambiente');

module.exports = async () => {
  execFileSync('node', [path.join(__dirname, '..', 'backend', 'src', 'utils', 'inicializarBD.js')], {
    env: { ...process.env, ...VARIABLES }, stdio: 'inherit'
  });
};
