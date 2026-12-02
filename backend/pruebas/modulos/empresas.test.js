/**
 * Pruebas del MÓDULO DE EMPRESAS (CRUD protegido para ADMIN).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

describe('Módulo de empresas (/api/empresas)', () => {
  let tokenAdmin;
  let idCreada;
  before(async () => { await reiniciarBaseDatos(); tokenAdmin = await obtenerToken('ADMIN'); });
  after(cerrarConexiones);

  it('EMP-01 lista las empresas sin token (200)', async () => {
    const res = await request(app).get('/api/empresas');
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.length, 3);
  });

  it('EMP-02 el ADMIN crea una empresa (201)', async () => {
    const res = await request(app).post('/api/empresas').set('Authorization', `Bearer ${tokenAdmin}`).send({
      nit: '902222333-4', razon_social: 'Innovación Digital S.A.S.', sector: 'Tecnología',
      correo: 'talento@innovacion.co', telefono: '6015550404', ciudad: 'Bogotá'
    });
    assert.equal(res.status, 201);
    idCreada = res.body.datos.id_empresa;
    assert.ok(idCreada > 0);
  });

  it('EMP-03 una EMPRESA no puede crear empresas (403)', async () => {
    const tokenEmpresa = await obtenerToken('EMPRESA');
    const res = await request(app).post('/api/empresas').set('Authorization', `Bearer ${tokenEmpresa}`).send({});
    assert.equal(res.status, 403);
  });

  it('EMP-04 el ADMIN actualiza y luego elimina la empresa creada (200)', async () => {
    const actualizar = await request(app).put(`/api/empresas/${idCreada}`).set('Authorization', `Bearer ${tokenAdmin}`).send({
      nit: '902222333-4', razon_social: 'Innovación Digital Colombia S.A.S.', sector: 'Tecnología',
      correo: 'talento@innovacion.co', telefono: '6015550404', ciudad: 'Medellín'
    });
    assert.equal(actualizar.status, 200);
    const eliminar = await request(app).delete(`/api/empresas/${idCreada}`).set('Authorization', `Bearer ${tokenAdmin}`);
    assert.equal(eliminar.status, 200);
  });

  it('EMP-05 responde 404 cuando la empresa no existe', async () => {
    const res = await request(app).get('/api/empresas/9999');
    assert.equal(res.status, 404);
  });
});
