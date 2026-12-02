/**
 * Casos de prueba de SEGURIDAD de la API (se ejecutan al final del recorrido).
 */
const { test, expect } = require('@playwright/test');

test.describe('Seguridad de la API', () => {
  test('CP-025 La API informa su estado y el de la base de datos', async ({ request }, info) => {
    const respuesta = await request.get('/api/salud');
    expect(respuesta.status()).toBe(200);
    const cuerpo = await respuesta.json();
    expect(cuerpo.datos.baseDatos).toBe('conectada');
    await info.attach('respuesta', { body: JSON.stringify(cuerpo, null, 2), contentType: 'application/json' });
  });

  test('CP-026 La API envía encabezados HTTP de seguridad', async ({ request }, info) => {
    const respuesta = await request.get('/api');
    const h = respuesta.headers();
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-frame-options']).toBe('SAMEORIGIN');
    expect(h['content-security-policy']).toContain("default-src 'self'");
    expect(h['x-powered-by']).toBeUndefined();
    await info.attach('encabezados', { body: JSON.stringify(h, null, 2), contentType: 'application/json' });
  });

  test('CP-027 Un intento de inyección SQL en el inicio de sesión no da acceso', async ({ request }, info) => {
    const respuesta = await request.post('/api/auth/login', { data: { correo: "' OR '1'='1' -- ", contrasena: "' OR '1'='1" } });
    expect([400, 401]).toContain(respuesta.status());
    const cuerpo = await respuesta.json();
    expect(cuerpo.datos?.token).toBeUndefined();
    await info.attach('respuesta', { body: `${respuesta.status()} ${JSON.stringify(cuerpo)}`, contentType: 'text/plain' });
  });

  test('CP-028 Los datos personales de aprendices no se entregan sin token', async ({ request }, info) => {
    const sinToken = await request.get('/api/aprendices');
    expect(sinToken.status()).toBe(401);
    const tokenFalso = await request.get('/api/aprendices', { headers: { Authorization: 'Bearer token.falso.123' } });
    expect(tokenFalso.status()).toBe(401);
    await info.attach('respuesta', { body: `sin token: ${sinToken.status()} · token falso: ${tokenFalso.status()}`, contentType: 'text/plain' });
  });

  test('CP-029 El inicio de sesión se bloquea tras demasiados intentos fallidos (fuerza bruta)', async ({ request }, info) => {
    const codigos = [];
    for (let i = 0; i < 45; i++) {
      const r = await request.post('/api/auth/login', { data: { correo: 'laura.gomez@soy.sena.edu.co', contrasena: `Intento${i}*Malo` } });
      codigos.push(r.status());
      if (r.status() === 429) break;
    }
    expect(codigos).toContain(429);
    await info.attach('codigos', { body: `Intentos hasta el bloqueo: ${codigos.length} · últimos códigos: ${codigos.slice(-3).join(', ')}`, contentType: 'text/plain' });
  });
});
