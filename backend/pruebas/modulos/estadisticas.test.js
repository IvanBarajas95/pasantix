/**
 * Pruebas del MÓDULO DE ESTADÍSTICAS (nuevo en GA8).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

describe('Módulo de estadísticas (/api/estadisticas)', () => {
  before(reiniciarBaseDatos);
  after(cerrarConexiones);

  it('EST-01 el ADMIN recibe los indicadores de todo el sistema (200)', async () => {
    const token = await obtenerToken('ADMIN');
    const res = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    const { datos } = res.body;
    assert.equal(datos.alcance, 'SISTEMA');
    assert.deepEqual(datos.totales, { empresas: 3, aprendices: 4, usuarios: 3 });
    assert.deepEqual(datos.ofertas, { total: 6, abiertas: 5, cerradas: 1, cupos: 10 });
    assert.equal(datos.postulaciones.total, 5);
    assert.equal(datos.tasaAceptacion, 20);
  });

  it('EST-02 la EMPRESA recibe solo los indicadores de sus ofertas (200)', async () => {
    const token = await obtenerToken('EMPRESA');
    const res = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.alcance, 'EMPRESA');
    assert.equal(res.body.datos.ofertas.total, 2);
    assert.equal(res.body.datos.totales, undefined);
  });

  it('EST-03 un APRENDIZ no tiene acceso a las estadísticas (403)', async () => {
    const token = await obtenerToken('APRENDIZ');
    const res = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 403);
  });
});
