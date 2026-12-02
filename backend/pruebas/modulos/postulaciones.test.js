/**
 * Pruebas del MÓDULO DE POSTULACIONES (aprendiz se postula, empresa decide).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

describe('Módulo de postulaciones (/api/postulaciones)', () => {
  let tokenAprendiz;
  let tokenEmpresa;
  let idPostulacion;
  before(async () => {
    await reiniciarBaseDatos();
    tokenAprendiz = await obtenerToken('APRENDIZ');
    tokenEmpresa = await obtenerToken('EMPRESA');
  });
  after(cerrarConexiones);

  it('POS-01 el aprendiz ve solo sus postulaciones (200)', async () => {
    const res = await request(app).get('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
  });

  it('POS-02 el aprendiz se postula a una oferta abierta (201)', async () => {
    const res = await request(app).post('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`)
      .send({ id_oferta: 2, comentario: 'Tengo bases de pruebas con Postman.' });
    assert.equal(res.status, 201);
    idPostulacion = res.body.datos.id_postulacion;
  });

  it('POS-03 no permite postularse dos veces a la misma oferta (409)', async () => {
    const res = await request(app).post('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`).send({ id_oferta: 2 });
    assert.equal(res.status, 409);
  });

  it('POS-04 no permite postularse a una oferta cerrada (400)', async () => {
    const res = await request(app).post('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`).send({ id_oferta: 4 });
    assert.equal(res.status, 400);
  });

  it('POS-05 la empresa dueña de la oferta acepta la postulación (200)', async () => {
    const res = await request(app).patch(`/api/postulaciones/${idPostulacion}/estado`)
      .set('Authorization', `Bearer ${tokenEmpresa}`).send({ estado: 'ACEPTADA' });
    assert.equal(res.status, 200);
  });

  it('POS-06 rechaza un estado que no existe (400)', async () => {
    const res = await request(app).patch(`/api/postulaciones/${idPostulacion}/estado`)
      .set('Authorization', `Bearer ${tokenEmpresa}`).send({ estado: 'APROBADA' });
    assert.equal(res.status, 400);
  });

  it('POS-07 el aprendiz retira su postulación (200)', async () => {
    const res = await request(app).delete(`/api/postulaciones/${idPostulacion}`).set('Authorization', `Bearer ${tokenAprendiz}`);
    assert.equal(res.status, 200);
  });
});
