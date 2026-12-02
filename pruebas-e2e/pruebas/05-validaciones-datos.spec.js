/**
 * Casos de prueba de VALIDACIÓN DE DATOS con valores reales de usuarios
 * colombianos. Los casos marcados con test.fail() documentan un DEFECTO
 * encontrado y abierto: la prueba describe el comportamiento CORRECTO y
 * Playwright la reporta como "falla esperada" hasta que el defecto se corrija.
 */
const { test, expect } = require('@playwright/test');
const { evidencia } = require('./utilidades');

async function llenarRegistroAprendiz(page, datos) {
  await page.goto('/registro');
  await page.getByLabel('Nombre', { exact: true }).fill(datos.nombres);
  await page.getByLabel('Apellido').fill(datos.apellidos);
  await page.getByLabel('Documento').fill(datos.documento);
  await page.getByLabel('Programa de formación').fill('Análisis y Desarrollo de Software');
  await page.getByLabel('Ciudad').fill(datos.ciudad);
  await page.getByLabel('Correo electrónico').fill(datos.correo);
  await page.getByLabel('Contraseña', { exact: true }).fill('Segura2026*');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
}

test.describe('Validación de datos del registro', () => {
  test('CP-030 Registro con la ciudad escrita con su nombre oficial "Bogotá D.C."', async ({ page }, info) => {
    test.fail(true, 'DEF-001: la validación de ciudad no admite puntos');
    info.annotations.push({ type: 'defecto', description: 'DEF-001' });
    await llenarRegistroAprendiz(page, { nombres: 'Sara', apellidos: 'Gil Ramírez', documento: '1099887766', ciudad: 'Bogotá D.C.', correo: 'sara.gil@soy.sena.edu.co' });
    await page.getByRole('alert').scrollIntoViewIfNeeded();
    await evidencia(page, info, 'CP-030');
    await expect(page.getByRole('alert')).not.toContainText('La ciudad solo admite letras', { timeout: 1000 });
  });

  test('CP-031 Registro de un aprendiz con apellido que lleva apóstrofo o guion ("D\'Alessandro")', async ({ page }, info) => {
    test.fail(true, 'DEF-002: la validación de nombres no admite apóstrofo ni guion');
    info.annotations.push({ type: 'defecto', description: 'DEF-002' });
    await llenarRegistroAprendiz(page, { nombres: 'Ana-María', apellidos: "D'Alessandro", documento: '1099887755', ciudad: 'Bogotá', correo: 'ana.dalessandro@soy.sena.edu.co' });
    await page.getByRole('alert').scrollIntoViewIfNeeded();
    await evidencia(page, info, 'CP-031');
    await expect(page.getByRole('alert')).not.toContainText('solo admite letras', { timeout: 1000 });
  });

  test('CP-033 Al enviar el registro con errores, el mensaje de error queda a la vista del usuario', async ({ page }, info) => {
    test.fail(true, 'DEF-003: el mensaje de error aparece arriba del formulario, fuera de la pantalla');
    info.annotations.push({ type: 'defecto', description: 'DEF-003' });
    await llenarRegistroAprendiz(page, { nombres: 'Luis', apellidos: 'Peña', documento: '12', ciudad: 'Bogotá', correo: 'luis.pena@soy.sena.edu.co' });
    await expect(page.getByRole('alert')).toContainText('El documento debe tener');
    await evidencia(page, info, 'CP-033', { mostrarMensaje: false }); // Se captura lo que ve el usuario
    await expect(page.getByRole('alert')).toBeInViewport({ timeout: 1000 });
  });

  test('CP-032 El documento con puntos de miles (1.012.345.678) es rechazado con un mensaje claro', async ({ page }, info) => {
    await llenarRegistroAprendiz(page, { nombres: 'Pedro', apellidos: 'Suárez', documento: '1.012.345', ciudad: 'Bogotá', correo: 'pedro.suarez@soy.sena.edu.co' });
    await expect(page.getByRole('alert')).toContainText('sin puntos');
    await evidencia(page, info, 'CP-032');
  });
});
