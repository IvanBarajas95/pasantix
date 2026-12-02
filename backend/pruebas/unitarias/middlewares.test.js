/**
 * Pruebas unitarias de los middlewares de seguridad y de errores.
 * Se simulan los objetos req, res y next de Express.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env.test'), override: true, quiet: true });
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { verificarToken, permitirRoles } = require('../../src/middlewares/autenticacion');
const { manejarErrores } = require('../../src/middlewares/manejoErrores');
const ErrorApi = require('../../src/utils/ErrorApi');
const { calcularPorcentaje } = require('../../src/controllers/estadisticaControlador');

/** Crea una respuesta falsa que guarda el código y el cuerpo enviados. */
function crearRespuestaFalsa() {
  return {
    codigo: 200, cuerpo: null,
    status(codigo) { this.codigo = codigo; return this; },
    json(cuerpo) { this.cuerpo = cuerpo; return this; }
  };
}

describe('Middleware verificarToken', () => {
  it('rechaza la petición sin encabezado Authorization (401)', () => {
    let errorRecibido;
    verificarToken({ headers: {} }, {}, (error) => { errorRecibido = error; });
    assert.equal(errorRecibido.codigoHttp, 401);
  });

  it('rechaza un token alterado (401)', () => {
    let errorRecibido;
    verificarToken({ headers: { authorization: 'Bearer token.falso.123' } }, {}, (error) => { errorRecibido = error; });
    assert.equal(errorRecibido.codigoHttp, 401);
  });

  it('acepta un token válido y guarda el usuario en req.usuario', () => {
    const token = jwt.sign({ id_usuario: 3, rol: 'APRENDIZ' }, process.env.JWT_SECRETO);
    const req = { headers: { authorization: `Bearer ${token}` } };
    let errorRecibido = 'sin llamar';
    verificarToken(req, {}, (error) => { errorRecibido = error; });
    assert.equal(errorRecibido, undefined);
    assert.equal(req.usuario.rol, 'APRENDIZ');
  });
});

describe('Middleware permitirRoles', () => {
  it('deja pasar a un rol permitido', () => {
    let errorRecibido = 'sin llamar';
    permitirRoles('ADMIN', 'EMPRESA')({ usuario: { rol: 'EMPRESA' } }, {}, (error) => { errorRecibido = error; });
    assert.equal(errorRecibido, undefined);
  });

  it('bloquea a un rol no permitido (403)', () => {
    let errorRecibido;
    permitirRoles('ADMIN')({ usuario: { rol: 'APRENDIZ' } }, {}, (error) => { errorRecibido = error; });
    assert.equal(errorRecibido.codigoHttp, 403);
  });
});

describe('Middleware manejarErrores', () => {
  it('convierte un ErrorApi en JSON con su código y detalles', () => {
    const res = crearRespuestaFalsa();
    manejarErrores(new ErrorApi(400, 'Datos inválidos', ['campo x']), {}, res, () => {});
    assert.equal(res.codigo, 400);
    assert.deepEqual(res.cuerpo, { exito: false, mensaje: 'Datos inválidos', detalles: ['campo x'] });
  });

  it('responde 409 ante un registro duplicado de MySQL', () => {
    const res = crearRespuestaFalsa();
    manejarErrores({ code: 'ER_DUP_ENTRY' }, {}, res, () => {});
    assert.equal(res.codigo, 409);
  });
});

describe('Función calcularPorcentaje (módulo estadísticas)', () => {
  it('calcula el porcentaje redondeado y evita dividir por cero', () => {
    assert.equal(calcularPorcentaje(1, 3), 33);
    assert.equal(calcularPorcentaje(2, 2), 100);
    assert.equal(calcularPorcentaje(0, 0), 0);
  });
});
