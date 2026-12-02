/**
 * Pruebas del MÓDULO DE AUTENTICACIÓN: registro, inicio de sesión y perfil.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, reiniciarBaseDatos, cerrarConexiones, obtenerToken } = require('../ayudante');

describe('Módulo de autenticación (/api/auth)', () => {
  before(reiniciarBaseDatos);
  after(cerrarConexiones);

  it('AUT-01 registra un aprendiz con datos válidos (201)', async () => {
    const res = await request(app).post('/api/auth/registro').send({
      rol: 'APRENDIZ', nombres: 'Mateo', apellidos: 'Ríos Cárdenas', documento: '1012345678',
      programa: 'Análisis y Desarrollo de Software', ciudad: 'Bogotá',
      correo: 'mateo.rios@soy.sena.edu.co', contrasena: 'Segura2026*'
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.datos.rol, 'APRENDIZ');
  });

  it('AUT-02 rechaza un correo ya registrado (409)', async () => {
    const res = await request(app).post('/api/auth/registro').send({
      rol: 'EMPRESA', razon_social: 'Empresa Repetida', nit: '901111111-1',
      correo: 'talento@andinasti.co', contrasena: 'Segura2026*'
    });
    assert.equal(res.status, 409);
  });

  it('AUT-03 rechaza datos de registro inválidos con la lista de errores (400)', async () => {
    const res = await request(app).post('/api/auth/registro').send({ rol: 'APRENDIZ', correo: 'malo', contrasena: '123' });
    assert.equal(res.status, 400);
    assert.ok(res.body.detalles.length >= 3);
  });

  it('AUT-04 inicia sesión y entrega un token JWT (200)', async () => {
    const res = await request(app).post('/api/auth/login').send({ correo: 'talento@andinasti.co', contrasena: 'Pasantix2026*' });
    assert.equal(res.status, 200);
    assert.match(res.body.datos.token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
    assert.equal(res.body.datos.usuario.rol, 'EMPRESA');
  });

  it('AUT-05 rechaza una contraseña incorrecta (401)', async () => {
    const res = await request(app).post('/api/auth/login').send({ correo: 'talento@andinasti.co', contrasena: 'Incorrecta1*' });
    assert.equal(res.status, 401);
  });

  it('AUT-06 devuelve el perfil del aprendiz autenticado (200)', async () => {
    const token = await obtenerToken('APRENDIZ');
    const res = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.perfil.nombres, 'Laura');
  });

  it('AUT-07 no entrega el perfil sin token (401)', async () => {
    const res = await request(app).get('/api/auth/perfil');
    assert.equal(res.status, 401);
  });
});
