/**
 * Archivo   : inicializarBD.js
 * Propósito : Ejecutar el script database/pasantix.sql para crear la base
 *             de datos con sus tablas y datos de prueba.
 * Uso       : npm run db:init
 *             (GA8) Si DB_NOMBRE es distinto de "pasantix" (por ejemplo, en
 *             el ambiente de pruebas), se crea esa base con el mismo script.
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ quiet: true });

async function inicializarBaseDatos({ silencioso = false } = {}) {
  const rutaScript = path.join(__dirname, '..', '..', '..', 'database', 'pasantix.sql');
  const nombreBD = process.env.DB_NOMBRE || 'pasantix';
  if (!/^[a-z0-9_]+$/i.test(nombreBD)) throw new Error('DB_NOMBRE solo admite letras, números y guion bajo.');
  const scriptSql = fs.readFileSync(rutaScript, 'utf8')
    .replace(/DROP DATABASE IF EXISTS pasantix;/, `DROP DATABASE IF EXISTS ${nombreBD};`)
    .replace(/CREATE DATABASE pasantix /, `CREATE DATABASE ${nombreBD} `)
    .replace(/USE pasantix;/, `USE ${nombreBD};`);

  // Se conecta SIN base de datos porque el script la crea.
  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PUERTO) || 3306,
    user: process.env.DB_USUARIO || 'root',
    password: process.env.DB_CONTRASENA || '',
    multipleStatements: true
  });

  await conexion.query(scriptSql);
  await conexion.end();
  if (!silencioso) console.log(`✅ Base de datos "${nombreBD}" creada con datos de prueba.`);
}

// Se ejecuta solo si se llama directamente (npm run db:init); las pruebas lo importan.
if (require.main === module) {
  inicializarBaseDatos().catch((error) => {
    console.error('❌ No se pudo crear la base de datos:', error.message);
    console.error('   Revisa que MySQL (XAMPP) esté encendido y los datos del archivo .env');
    process.exit(1);
  });
}

module.exports = inicializarBaseDatos;
