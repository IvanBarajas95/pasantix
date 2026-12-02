/**
 * Pruebas del MÓDULO DE OFERTAS (consulta pública, gestión por empresas).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

const OFERTA_NUEVA = {
  titulo: 'Aprendiz de Desarrollo Móvil', descripcion: 'Apoyo en el desarrollo de la app Android de Pasantix.',
  area: 'Desarrollo de software', modalidad: 'REMOTA', cupos: 2,
  fecha_publicacion: '2026-11-11', fecha_cierre: '2026-12-20', estado: 'ABIERTA'
};

describe('Módulo de ofertas (/api/ofertas)', () => {
  let tokenEmpresa;
  let idOferta;
  before(async () => { await reiniciarBaseDatos(); tokenEmpresa = await obtenerToken('EMPRESA'); });
  after(cerrarConexiones);

  it('OFE-01 lista solo las ofertas abiertas con el filtro estado=ABIERTA (200)', async () => {
    const res = await request(app).get('/api/ofertas?estado=ABIERTA');
    assert.equal(res.status, 200);
    assert.ok(res.body.datos.every((oferta) => oferta.estado === 'ABIERTA'));
    assert.equal(res.body.datos.length, 5);
  });

  it('OFE-02 busca ofertas por texto (buscar=web)', async () => {
    const res = await request(app).get('/api/ofertas?buscar=web');
    assert.equal(res.status, 200);
    assert.equal(res.body.datos[0].titulo, 'Aprendiz de Desarrollo Web');
  });

  it('OFE-03 la empresa publica una oferta (201)', async () => {
    const res = await request(app).post('/api/ofertas').set('Authorization', `Bearer ${tokenEmpresa}`).send(OFERTA_NUEVA);
    assert.equal(res.status, 201);
    idOferta = res.body.datos.id_oferta;
  });

  it('OFE-04 rechaza una fecha de cierre anterior a la de publicación (400)', async () => {
    const res = await request(app).post('/api/ofertas').set('Authorization', `Bearer ${tokenEmpresa}`)
      .send({ ...OFERTA_NUEVA, fecha_cierre: '2026-10-01' });
    assert.equal(res.status, 400);
  });

  it('OFE-05 un aprendiz no puede publicar ofertas (403)', async () => {
    const token = await obtenerToken('APRENDIZ');
    const res = await request(app).post('/api/ofertas').set('Authorization', `Bearer ${token}`).send(OFERTA_NUEVA);
    assert.equal(res.status, 403);
  });

  it('OFE-06 la empresa actualiza y elimina su oferta (200)', async () => {
    const actualizar = await request(app).put(`/api/ofertas/${idOferta}`).set('Authorization', `Bearer ${tokenEmpresa}`)
      .send({ ...OFERTA_NUEVA, cupos: 4 });
    assert.equal(actualizar.status, 200);
    const consulta = await request(app).get(`/api/ofertas/${idOferta}`);
    assert.equal(consulta.body.datos.cupos, 4);
    const eliminar = await request(app).delete(`/api/ofertas/${idOferta}`).set('Authorization', `Bearer ${tokenEmpresa}`);
    assert.equal(eliminar.status, 200);
  });
});
