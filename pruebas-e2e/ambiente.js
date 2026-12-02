/**
 * Archivo   : ambiente.js
 * Propósito : Variables del AMBIENTE DE PRUEBAS E2E. La API se levanta en el
 *             puerto 3001 contra la base "pasantix_pruebas", separada de la de
 *             desarrollo, y sirve el frontend compilado (frontend/dist).
 */
const PUERTO = 3001;
module.exports = {
  URL_BASE: `http://localhost:${PUERTO}`,
  VARIABLES: {
    NODE_ENV: 'pruebas',
    PUERTO: String(PUERTO),
    DB_HOST: process.env.DB_HOST || '127.0.0.1',
    DB_PUERTO: process.env.DB_PUERTO || '3306',
    DB_USUARIO: process.env.DB_USUARIO || 'root',
    DB_CONTRASENA: process.env.DB_CONTRASENA || '',
    DB_NOMBRE: 'pasantix_pruebas',
    JWT_SECRETO: 'clave_solo_para_pruebas_e2e',
    JWT_EXPIRA: '1h',
    CORS_ORIGENES: `http://localhost:${PUERTO}`,
    LOGIN_MAX_INTENTOS: '40'
  }
};
