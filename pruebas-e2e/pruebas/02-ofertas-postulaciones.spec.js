/**
 * Casos de prueba de los módulos de OFERTAS y POSTULACIONES (aprendiz y empresa).
 */
const { test, expect } = require('@playwright/test');
const { iniciarSesion, evidencia } = require('./utilidades');

test.describe('Módulos de ofertas y postulaciones', () => {
  test('CP-009 La búsqueda por texto muestra solo las ofertas que coinciden', async ({ page }, info) => {
    await page.goto('/ofertas');
    await page.getByLabel(/Buscar/).fill('web');
    await expect(page.locator('.tarjeta-oferta')).toHaveCount(1, { timeout: 5000 });
    await expect(page.locator('.tarjeta-oferta').first()).toContainText('Aprendiz de Desarrollo Web');
    await evidencia(page, info, 'CP-009');
  });

  test('CP-010 El filtro de modalidad "Remota" muestra solo ofertas remotas', async ({ page }, info) => {
    await page.goto('/ofertas');
    await page.getByLabel('Modalidad').selectOption({ label: 'Remota' });
    const tarjetas = page.locator('.tarjeta-oferta');
    await expect(tarjetas.first()).toBeVisible();
    for (const tarjeta of await tarjetas.all()) await expect(tarjeta).toContainText('Remota');
    await evidencia(page, info, 'CP-010');
  });

  test('CP-011 Aplicar a una oferta sin sesión lleva al inicio de sesión', async ({ page }, info) => {
    await page.goto('/ofertas');
    await page.getByRole('button', { name: 'Aplicar ahora' }).first().click();
    await expect(page).toHaveURL(/\/iniciar-sesion$/);
    await evidencia(page, info, 'CP-011');
  });

  test('CP-012 El aprendiz se postula a una oferta abierta', async ({ page }, info) => {
    await iniciarSesion(page, 'APRENDIZ');
    await page.goto('/ofertas');
    const tarjeta = page.locator('.tarjeta-oferta', { hasText: 'Aprendiz de Pruebas de Software' });
    await tarjeta.getByRole('button', { name: 'Aplicar ahora' }).click();
    await expect(page.getByText('Te postulaste a "Aprendiz de Pruebas de Software"')).toBeVisible();
    await expect(tarjeta).toContainText(/Ya te postulaste/);
    await evidencia(page, info, 'CP-012');
  });

  test('CP-013 El aprendiz ve sus postulaciones y retira una pendiente', async ({ page }, info) => {
    await iniciarSesion(page, 'APRENDIZ');
    await page.goto('/mis-postulaciones');
    const filas = page.locator('tbody tr');
    await expect(filas.first()).toBeVisible();   // Espera a que la API responda
    const antes = await filas.count();
    expect(antes).toBeGreaterThan(0);
    page.once('dialog', (dialogo) => dialogo.accept());
    await page.getByRole('button', { name: 'Retirar' }).first().click();
    await expect(filas).toHaveCount(antes - 1);
    await evidencia(page, info, 'CP-013');
  });

  test('CP-014 La empresa publica una oferta válida', async ({ page }, info) => {
    await iniciarSesion(page, 'EMPRESA');
    await expect(page).toHaveURL(/\/panel-empresa$/);
    await page.getByRole('button', { name: /Publicar oferta|Nueva oferta/ }).first().click();
    await page.locator('#of-titulo').fill('Aprendiz de Automatización de Pruebas');
    await page.locator('#of-descripcion').fill('Apoyo en pruebas automatizadas con Playwright y Postman.');
    await page.locator('#of-area').fill('Calidad de software');
    await page.locator('#of-modalidad').selectOption('REMOTA');
    await page.locator('#of-cupos').fill('2');
    await page.locator('#of-pub').fill('2026-12-02');
    await page.locator('#of-cierre').fill('2027-01-31');
    await page.getByRole('button', { name: 'Guardar oferta' }).click();
    await expect(page.locator('.tarjeta-oferta', { hasText: 'Aprendiz de Automatización de Pruebas' })).toBeVisible();
    await evidencia(page, info, 'CP-014');
  });

  test('CP-015 La oferta con fecha de cierre anterior a la de publicación es rechazada', async ({ page }, info) => {
    await iniciarSesion(page, 'EMPRESA');
    await page.getByRole('button', { name: /Publicar oferta|Nueva oferta/ }).first().click();
    await page.locator('#of-titulo').fill('Oferta con fechas invertidas');
    await page.locator('#of-descripcion').fill('Prueba de validación de fechas del formulario.');
    await page.locator('#of-area').fill('Calidad de software');
    await page.locator('#of-cupos').fill('1');
    await page.locator('#of-pub').fill('2026-12-15');
    await page.locator('#of-cierre').fill('2026-12-01');
    await page.getByRole('button', { name: 'Guardar oferta' }).click();
    await expect(page.getByRole('alert')).toContainText(/cierre/i);
    await evidencia(page, info, 'CP-015');
  });

  test('CP-016 La empresa acepta a un candidato', async ({ page }, info) => {
    await iniciarSesion(page, 'EMPRESA');
    const boton = page.getByRole('button', { name: 'Aceptar' }).first();
    await expect(boton).toBeVisible();
    const fila = page.locator('tr', { has: boton });
    const aprendiz = (await fila.locator('td').first().innerText()).trim();
    await boton.click();
    await expect(page.locator('tr', { hasText: aprendiz }).first()).toContainText('Aceptada');
    await evidencia(page, info, 'CP-016');
  });

  test('CP-017 El panel del administrador muestra los indicadores integrados', async ({ page }, info) => {
    await iniciarSesion(page, 'ADMIN');
    await expect(page).toHaveURL(/\/panel-admin$/);
    await expect(page.getByText('Empresas registradas')).toBeVisible();
    await expect(page.getByText(/BD conectada/)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Empresas \(\d+\)/ })).toBeVisible();
    await evidencia(page, info, 'CP-017', { fullPage: true, mostrarMensaje: false });
  });
});
