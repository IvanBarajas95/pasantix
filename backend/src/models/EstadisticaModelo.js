/**
 * Archivo   : EstadisticaModelo.js
 * Propósito : Consultas de resumen (conteos) para el módulo de estadísticas.
 *             Integra en una sola respuesta los datos de los módulos de
 *             empresas, aprendices, ofertas y postulaciones.
 * Autor     : Iván Antonio Ovalle Barajas - GA8 (integración de módulos)
 */
const pool = require('../config/db');

class EstadisticaModelo {
  /**
   * Devuelve los indicadores generales del sistema.
   * @param {number|null} idEmpresa  Si llega, los conteos se limitan a esa empresa.
   */
  static async obtenerResumen(idEmpresa = null) {
    const filtroOferta = idEmpresa ? 'WHERE o.id_empresa = ?' : '';
    const valores = idEmpresa ? [idEmpresa] : [];

    const [[ofertas]] = await pool.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(o.estado = 'ABIERTA'), 0) AS abiertas,
              COALESCE(SUM(o.estado = 'CERRADA'), 0) AS cerradas,
              COALESCE(SUM(o.cupos), 0) AS cupos
       FROM ofertas o ${filtroOferta}`, valores);

    const [[postulaciones]] = await pool.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(p.estado = 'PENDIENTE'), 0) AS pendientes,
              COALESCE(SUM(p.estado = 'ACEPTADA'), 0)  AS aceptadas,
              COALESCE(SUM(p.estado = 'RECHAZADA'), 0) AS rechazadas
       FROM postulaciones p
       INNER JOIN ofertas o ON o.id_oferta = p.id_oferta ${filtroOferta}`, valores);

    const [porModalidad] = await pool.query(
      `SELECT o.modalidad, COUNT(*) AS cantidad
       FROM ofertas o ${filtroOferta}
       GROUP BY o.modalidad ORDER BY cantidad DESC`, valores);

    const [porArea] = await pool.query(
      `SELECT o.area, COUNT(*) AS cantidad
       FROM ofertas o ${filtroOferta}
       GROUP BY o.area ORDER BY cantidad DESC, o.area LIMIT 5`, valores);

    const resumen = {
      ofertas: EstadisticaModelo.aNumeros(ofertas),
      postulaciones: EstadisticaModelo.aNumeros(postulaciones),
      porModalidad: porModalidad.map((fila) => ({ modalidad: fila.modalidad, cantidad: Number(fila.cantidad) })),
      porArea: porArea.map((fila) => ({ area: fila.area, cantidad: Number(fila.cantidad) }))
    };

    // Los totales de empresas y aprendices solo tienen sentido para el administrador.
    if (!idEmpresa) {
      const [[totales]] = await pool.query(
        `SELECT (SELECT COUNT(*) FROM empresas)   AS empresas,
                (SELECT COUNT(*) FROM aprendices) AS aprendices,
                (SELECT COUNT(*) FROM usuarios)   AS usuarios`);
      resumen.totales = EstadisticaModelo.aNumeros(totales);
    }
    return resumen;
  }

  /** MySQL devuelve SUM() como texto (DECIMAL); se convierte todo a número. */
  static aNumeros(fila) {
    return Object.fromEntries(Object.entries(fila).map(([clave, valor]) => [clave, Number(valor)]));
  }
}

module.exports = EstadisticaModelo;
