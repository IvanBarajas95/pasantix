/**
 * Casos de prueba de COMPATIBILIDAD y USABILIDAD en un celular (emulación Pixel 7)
 * y de ACCESIBILIDAD con axe-core.
 */
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { iniciarSesion, evidencia } = require('./utilidades');

test('CP-022 La lista de ofertas se adapta a la pantalla de un celular sin desplazamiento horizontal', async ({ page }, info) => {
  await page.goto('/ofertas');
  await expect(page.locator('.tarjeta-oferta').first()).toBeVisible();
  const anchoContenido = await page.evaluate(() => document.documentElement.scrollWidth);
  const anchoPantalla = await page.evaluate(() => window.innerWidth);
  expect(anchoContenido).toBeLessThanOrEqual(anchoPantalla);
  await evidencia(page, info, 'CP-022');
});

test('CP-023 Las páginas públicas no tienen violaciones de accesibilidad graves (WCAG 2.1 AA)', async ({ page }, info) => {
  const resumen = [];
  for (const ruta of ['/', '/iniciar-sesion', '/registro', '/ofertas']) {
    await page.goto(ruta);
    await page.waitForLoadState('networkidle');
    const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const graves = resultado.violations.filter((v) => ['critical', 'serious'].includes(v.impact));
    resumen.push({ ruta, graves: graves.map((v) => `${v.id} (${v.nodes.length})`) });
  }
  await info.attach('axe-resumen', { body: JSON.stringify(resumen, null, 2), contentType: 'application/json' });
  console.log('AXE', JSON.stringify(resumen));
  await page.goto('/iniciar-sesion');
  await evidencia(page, info, 'CP-023');
  expect(resumen.flatMap((r) => r.graves)).toEqual([]);
});

test('CP-024 El aprendiz completa el flujo de postulación desde el celular', async ({ page }, info) => {
  await iniciarSesion(page, 'APRENDIZ');
  await expect(page).toHaveURL(/\/mi-panel$/);
  await page.goto('/ofertas');
  const tarjeta = page.locator('.tarjeta-oferta', { hasText: 'Aprendiz de Soporte TI' });
  await tarjeta.getByRole('button', { name: 'Aplicar ahora' }).click();
  await expect(page.getByText('Te postulaste a "Aprendiz de Soporte TI"')).toBeVisible();
  await evidencia(page, info, 'CP-024');
});
