/**
 * Archivo   : app.js
 * Propósito : Configurar la aplicación Express e INTEGRAR todos los módulos:
 *             seguridad, autenticación, empresas, aprendices, ofertas,
 *             postulaciones, estadísticas y el frontend React compilado.
 * Versión   : 2.0.0 (GA8 - integración de módulos)
 */
const fs = require('fs');
const path = require('path');
const express = require('express');

const pool = require('./config/db');
const { encabezadosSeguros, corsConfigurado, limiteInicioSesion } = require('./middlewares/seguridad');
const autenticacionRutas = require('./routes/autenticacionRutas');
const empresaRutas = require('./routes/empresaRutas');
const aprendizRutas = require('./routes/aprendizRutas');
const ofertaRutas = require('./routes/ofertaRutas');
const postulacionRutas = require('./routes/postulacionRutas');
const estadisticaRutas = require('./routes/estadisticaRutas');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/manejoErrores');

const VERSION = '2.0.0';
const app = express();

// ---------- 1. Capa de seguridad ----------
app.disable('x-powered-by');
app.use(encabezadosSeguros);
app.use(corsConfigurado);
app.use(express.json({ limit: '100kb' }));

// ---------- 2. Rutas de verificación ----------
app.get('/api', (req, res) => {
  res.json({ exito: true, mensaje: 'API de Pasantix funcionando 🚀', version: VERSION });
});

/** Verifica que la API y la base de datos respondan (monitoreo del despliegue). */
app.get('/api/salud', async (req, res) => {
  let baseDatos = 'conectada';
  try {
    await pool.query('SELECT 1');
  } catch {
    baseDatos = 'sin conexión';
  }
  const disponible = baseDatos === 'conectada';
  res.status(disponible ? 200 : 503).json({
    exito: disponible,
    datos: { api: 'activa', baseDatos, version: VERSION, entorno: process.env.NODE_ENV || 'desarrollo', segundosActiva: Math.round(process.uptime()) }
  });
});

// ---------- 3. Módulos de negocio ----------
app.use('/api/auth/login', limiteInicioSesion);
app.use('/api/auth', autenticacionRutas);
app.use('/api/empresas', empresaRutas);
app.use('/api/aprendices', aprendizRutas);
app.use('/api/ofertas', ofertaRutas);
app.use('/api/postulaciones', postulacionRutas);
app.use('/api/estadisticas', estadisticaRutas);

// Cualquier otra ruta /api que no exista responde 404 en JSON.
app.use('/api', rutaNoEncontrada);

// ---------- 4. Integración con el frontend React compilado ----------
// Si existe frontend/dist (npm run build), la API también sirve la interfaz
// web, de modo que todo el sistema queda disponible en una sola URL.
const carpetaFrontend = process.env.RUTA_FRONTEND || path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(path.join(carpetaFrontend, 'index.html'))) {
  app.use(express.static(carpetaFrontend, { maxAge: '1h', index: false }));
  // React Router maneja las rutas del lado del cliente (/ofertas, /mi-panel, ...).
  app.get('*', (req, res) => res.sendFile(path.join(carpetaFrontend, 'index.html')));
}

app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
