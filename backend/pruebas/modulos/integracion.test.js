/**
 * PRUEBA DE INTEGRACIÓN: recorre el flujo completo del negocio pasando por
 * todos los módulos (autenticación -> ofertas -> postulaciones -> estadísticas)
 * y verifica los componentes transversales (salud, seguridad, errores).
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones } = require('../ayudante');

async function registrarYEntrar(datos) {
  const registro = await request(app).post('/api/auth/registro').send(datos);
  assert.equal(registro.status, 201, 'el registro debe responder 201');
  const login = await request(app).post('/api/auth/login').send({ correo: datos.correo, contrasena: datos.contrasena });
  assert.equal(login.status, 200, 'el login debe responder 200');
  return login.body.datos.token;
}

describe('Integración de módulos: flujo completo de una pasantía', () => {
  before(reiniciarBaseDatos);
  after(cerrarConexiones);

  it('INT-01 la API y la base de datos están activas (/api/salud)', async () => {
    const res = await request(app).get('/api/salud');
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.baseDatos, 'conectada');
  });

  it('INT-02 la API envía encabezados de seguridad (Helmet) y oculta X-Powered-By', async () => {
    const res = await request(app).get('/api');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  it('INT-03 una ruta /api inexistente responde 404 en JSON', async () => {
    const res = await request(app).get('/api/no-existe');
    assert.equal(res.status, 404);
    assert.equal(res.body.exito, false);
  });

  it('INT-04 empresa nueva publica, aprendiz nuevo se postula, empresa acepta y las estadísticas cambian', async () => {
    const tokenEmpresa = await registrarYEntrar({
      rol: 'EMPRESA', razon_social: 'Panadería Digital S.A.S.', nit: '903333444-5', ciudad: 'Bogotá',
      correo: 'talento@panaderiadigital.co', contrasena: 'Segura2026*'
    });
    const tokenAprendiz = await registrarYEntrar({
      rol: 'APRENDIZ', nombres: 'Daniela', apellidos: 'Suárez Peña', documento: '1034567890',
      programa: 'Análisis y Desarrollo de Software', ciudad: 'Bogotá',
      correo: 'daniela.suarez@soy.sena.edu.co', contrasena: 'Segura2026*'
    });

    const oferta = await request(app).post('/api/ofertas').set('Authorization', `Bearer ${tokenEmpresa}`).send({
      titulo: 'Aprendiz de Sistemas', descripcion: 'Soporte al sistema de pedidos en línea de la panadería.',
      area: 'Desarrollo de software', modalidad: 'HIBRIDA', cupos: 1,
      fecha_publicacion: '2026-11-11', fecha_cierre: '2026-12-31', estado: 'ABIERTA'
    });
    assert.equal(oferta.status, 201);

    const postulacion = await request(app).post('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`)
      .send({ id_oferta: oferta.body.datos.id_oferta, comentario: 'Agoté mi contrato en Panadería y ahora estudio Sistemas.' });
    assert.equal(postulacion.status, 201);

    const cambio = await request(app).patch(`/api/postulaciones/${postulacion.body.datos.id_postulacion}/estado`)
      .set('Authorization', `Bearer ${tokenEmpresa}`).send({ estado: 'ACEPTADA' });
    assert.equal(cambio.status, 200);

    const estadisticas = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${tokenEmpresa}`);
    assert.deepEqual(estadisticas.body.datos.postulaciones, { total: 1, pendientes: 0, aceptadas: 1, rechazadas: 0 });
    assert.equal(estadisticas.body.datos.tasaAceptacion, 100);

    const misPostulaciones = await request(app).get('/api/postulaciones').set('Authorization', `Bearer ${tokenAprendiz}`);
    assert.equal(misPostulaciones.body.datos[0].estado, 'ACEPTADA');
    assert.equal(misPostulaciones.body.datos[0].empresa, 'Panadería Digital S.A.S.');
  });
});
