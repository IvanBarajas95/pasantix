/**
 * Utilidades de las pruebas E2E: inicio de sesión y captura de evidencias.
 */
const path = require('path');
const CONTRASENA = 'Pasantix2026*';
const USUARIOS = { ADMIN: 'admin@pasantix.co', EMPRESA: 'talento@andinasti.co', APRENDIZ: 'laura.gomez@soy.sena.edu.co' };

/** Inicia sesión por la interfaz, como lo haría el usuario. */
async function iniciarSesion(page, rol) {
  await page.goto('/iniciar-sesion');
  await page.getByLabel('Correo electrónico').fill(USUARIOS[rol]);
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  // Espera a que la app redirija al panel del rol: así la sesión ya quedó guardada.
  await page.waitForURL((url) => !url.pathname.endsWith('/iniciar-sesion'));
}

/** Guarda la captura de pantalla de evidencia con el número del caso (CP-001.png). */
async function evidencia(page, testInfo, idCaso, opciones = {}) {
  // Si hay un mensaje en pantalla, se desplaza hasta él para que la captura lo muestre.
  const { mostrarMensaje = true, ...opcionesCaptura } = opciones;
  const mensaje = page.locator('.alerta').first();
  if (mostrarMensaje && await mensaje.count()) await mensaje.scrollIntoViewIfNeeded();
  const ruta = path.join(__dirname, '..', 'evidencias', `${idCaso}.png`);
  await page.screenshot({ path: ruta, fullPage: false, ...opcionesCaptura });
  await testInfo.attach(idCaso, { path: ruta, contentType: 'image/png' });
}

module.exports = { iniciarSesion, evidencia, USUARIOS, CONTRASENA };
