/**
 * Pruebas del MÓDULO DE APRENDICES (datos personales protegidos).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

describe('Módulo de aprendices (/api/aprendices)', () => {
  let tokenAdmin;
  before(async () => { await reiniciarBaseDatos(); tokenAdmin = await obtenerToken('ADMIN'); });
  after(cerrarConexiones);

  it('APR-01 la lista de aprendices exige token (401)', async () => {
    const res = await request(app).get('/api/aprendices');
    assert.equal(res.status, 401);
  });

  it('APR-02 una EMPRESA puede consultar los aprendices (200)', async () => {
    const token = await obtenerToken('EMPRESA');
    const res = await request(app).get('/api/aprendices').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.length, 4);
  });

  it('APR-03 un APRENDIZ no puede listar a los demás aprendices (403)', async () => {
    const token = await obtenerToken('APRENDIZ');
    const res = await request(app).get('/api/aprendices').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 403);
  });

  it('APR-04 el ADMIN crea un aprendiz válido (201) y rechaza uno inválido (400)', async () => {
    const valido = await request(app).post('/api/aprendices').set('Authorization', `Bearer ${tokenAdmin}`).send({
      nombres: 'Sara', apellidos: 'Méndez López', documento: '1023456789', correo: 'sara.mendez@soy.sena.edu.co',
      telefono: '3015556677', programa: 'Análisis y Desarrollo de Software', ficha: '3336169', ciudad: 'Bogotá'
    });
    assert.equal(valido.status, 201);
    const invalido = await request(app).post('/api/aprendices').set('Authorization', `Bearer ${tokenAdmin}`).send({ nombres: 'S4ra' });
    assert.equal(invalido.status, 400);
  });
});
