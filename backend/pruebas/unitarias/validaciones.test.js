/**
 * Pruebas unitarias del componente "validaciones" (utils/validaciones.js).
 * No necesitan base de datos: prueban funciones puras.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const v = require('../../src/utils/validaciones');

describe('Componente validaciones', () => {
  it('acepta correos válidos y rechaza los mal escritos', () => {
    assert.equal(v.esCorreoValido('laura.gomez@soy.sena.edu.co'), true);
    assert.equal(v.esCorreoValido('laura@correo'), false);
    assert.equal(v.esCorreoValido('sin-arroba.com'), false);
  });

  it('exige contraseñas seguras (8+, mayúscula, número y especial)', () => {
    assert.equal(v.esContrasenaSegura('Pasantix2026*'), true);
    assert.equal(v.esContrasenaSegura('pasantix2026*'), false); // sin mayúscula
    assert.equal(v.esContrasenaSegura('Pasantix*'), false);     // sin número
    assert.equal(v.esContrasenaSegura('Pas1*'), false);          // muy corta
  });

  it('valida el NIT con el formato 900123456-1', () => {
    assert.equal(v.esNitValido('900123456-1'), true);
    assert.equal(v.esNitValido('900123456'), false);
  });

  it('valida nombres solo con letras, tildes y ñ', () => {
    assert.equal(v.esNombreValido('Iván Ñúñez'), true);
    assert.equal(v.esNombreValido('Juan123'), false);
    assert.equal(v.esNombreValido('A'), false);
  });

  it('valida fechas reales en formato AAAA-MM-DD', () => {
    assert.equal(v.esFechaValida('2026-12-15'), true);
    assert.equal(v.esFechaValida('2026-02-30'), false);
    assert.equal(v.esFechaValida('15/12/2026'), false);
  });

  it('valida documentos de 6 a 10 dígitos y enteros en rango', () => {
    assert.equal(v.esDocumentoValido('1012345678'), true);
    assert.equal(v.esDocumentoValido('12AB'), false);
    assert.equal(v.esEnteroEnRango('3', 1, 50), true);
    assert.equal(v.esEnteroEnRango(51, 1, 50), false);
  });

  it('acepta teléfono vacío (opcional) o de 7 a 10 dígitos', () => {
    assert.equal(v.esTelefonoValido(''), true);
    assert.equal(v.esTelefonoValido('3001112233'), true);
    assert.equal(v.esTelefonoValido('300-111'), false);
  });
});
