/**
 * Archivo   : estadisticaRutas.js
 * Propósito : Rutas del módulo de estadísticas (requiere ADMIN o EMPRESA).
 */
const { Router } = require('express');
const manejadorAsync = require('../utils/manejadorAsync');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const controlador = require('../controllers/estadisticaControlador');

const router = Router();

router.get('/', verificarToken, permitirRoles('ADMIN', 'EMPRESA'), manejadorAsync(controlador.obtenerResumen));

module.exports = router;
