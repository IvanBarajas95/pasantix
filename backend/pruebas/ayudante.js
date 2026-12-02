/**
 * Archivo   : ayudante.js
 * Propósito : Utilidades compartidas por las pruebas automáticas.
 *             - Carga el ambiente de PRUEBAS (.env.test) antes que todo.
 *             - Recrea la base de datos "pasantix_pruebas" con datos conocidos.
 *             - Inicia sesión con los usuarios de prueba y devuelve el token.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.test'), override: true, quiet: true });

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');
const inicializarBaseDatos = require('../src/utils/inicializarBD');

const CONTRASENA_PRUEBA = 'Pasantix2026*';
const USUARIOS = {
  ADMIN: 'admin@pasantix.co',
  EMPRESA: 'talento@andinasti.co',
  APRENDIZ: 'laura.gomez@soy.sena.edu.co'
};

/** Deja la base de datos de pruebas en su estado inicial. */
async function reiniciarBaseDatos() {
  await inicializarBaseDatos({ silencioso: true });
}

/** Inicia sesión con un rol de prueba y devuelve el token JWT. */
async function obtenerToken(rol) {
  const respuesta = await request(app)
    .post('/api/auth/login')
    .send({ correo: USUARIOS[rol], contrasena: CONTRASENA_PRUEBA });
  if (respuesta.status !== 200) throw new Error(`No se pudo iniciar sesión como ${rol}`);
  return respuesta.body.datos.token;
}

async function cerrarConexiones() {
  await pool.end();
}

module.exports = { app, request, reiniciarBaseDatos, obtenerToken, cerrarConexiones, USUARIOS, CONTRASENA_PRUEBA };
