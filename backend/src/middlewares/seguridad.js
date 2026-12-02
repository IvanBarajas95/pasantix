/**
 * Archivo   : seguridad.js
 * Propósito : Mecanismos de seguridad transversales de la API (GA8):
 *             - Encabezados HTTP seguros con Helmet.
 *             - CORS limitado a los orígenes configurados.
 *             - Límite de intentos de inicio de sesión (fuerza bruta).
 */
const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

/** Lista de orígenes permitidos, separados por coma en CORS_ORIGENES. */
function obtenerOrigenes() {
  return (process.env.CORS_ORIGENES || 'http://localhost:5173,http://localhost:3000')
    .split(',').map((origen) => origen.trim()).filter(Boolean);
}

const encabezadosSeguros = helmet({
  // El frontend compilado se sirve desde el mismo servidor; se permite su CSS e imágenes.
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      connectSrc: ["'self'"],
      // Se desactiva para poder abrir la app por HTTP desde otro equipo de la red local.
      upgradeInsecureRequests: null
    }
  }
});

const corsConfigurado = cors({
  origin(origen, responder) {
    // Peticiones sin origen: Postman, la app móvil Android o el mismo servidor.
    if (!origen || obtenerOrigenes().includes(origen)) return responder(null, true);
    return responder(null, false);
  }
});

/** Máximo de intentos de login por IP en una ventana de 15 minutos. */
const limiteInicioSesion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_MAX_INTENTOS) || 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { exito: false, mensaje: 'Demasiados intentos de inicio de sesión. Intente de nuevo en 15 minutos.' }
});

module.exports = { encabezadosSeguros, corsConfigurado, limiteInicioSesion, obtenerOrigenes };
