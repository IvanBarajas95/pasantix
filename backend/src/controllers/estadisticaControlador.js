/**
 * Archivo   : estadisticaControlador.js
 * Propósito : Módulo de estadísticas (GA8). Calcula la tasa de aceptación
 *             y entrega los indicadores según el rol del usuario.
 */
const EstadisticaModelo = require('../models/EstadisticaModelo');

/** Porcentaje entero (0-100). Devuelve 0 si el total es 0. */
function calcularPorcentaje(parte, total) {
  if (!total) return 0;
  return Math.round((parte / total) * 100);
}

/**
 * GET /api/estadisticas
 * ADMIN   -> indicadores de todo el sistema.
 * EMPRESA -> indicadores solo de sus ofertas.
 */
async function obtenerResumen(req, res) {
  const idEmpresa = req.usuario.rol === 'EMPRESA' ? req.usuario.id_perfil : null;
  const resumen = await EstadisticaModelo.obtenerResumen(idEmpresa);

  const { total, aceptadas } = resumen.postulaciones;
  resumen.tasaAceptacion = calcularPorcentaje(aceptadas, total);
  resumen.alcance = idEmpresa ? 'EMPRESA' : 'SISTEMA';

  res.json({ exito: true, datos: resumen });
}

module.exports = { obtenerResumen, calcularPorcentaje };
