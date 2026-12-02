/**
 * Casos de prueba del módulo de AUTENTICACIÓN (inicio de sesión, registro, sesión).
 * Cada prueba lleva el número de caso del formato GA9-220501096-AA2-EV01.
 */
const { test, expect } = require('@playwright/test');
const { iniciarSesion, evidencia } = require('./utilidades');

test.describe('Módulo de autenticación', () => {
  test('CP-001 La página de bienvenida carga con el logo y los accesos principales', async ({ page }, info) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Pasantix/);
    await expect(page.getByRole('img', { name: /Pasantix/ }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Regístrate' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Iniciar sesión' }).first()).toBeVisible();
    await evidencia(page, info, 'CP-001');
  });

  test('CP-002 Inicio de sesión exitoso del aprendiz lo lleva a su panel', async ({ page }, info) => {
    await iniciarSesion(page, 'APRENDIZ');
    await expect(page).toHaveURL(/\/mi-panel$/);
    await expect(page.getByRole('heading', { name: 'Tu futuro comienza aquí' })).toBeVisible();
    await evidencia(page, info, 'CP-002');
  });

  test('CP-003 Contraseña incorrecta muestra un error y no permite el ingreso', async ({ page }, info) => {
    await page.goto('/iniciar-sesion');
    await page.getByLabel('Correo electrónico').fill('laura.gomez@soy.sena.edu.co');
    await page.getByLabel('Contraseña', { exact: true }).fill('Incorrecta2026*');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByRole('alert')).toContainText(/incorrect/i);
    await expect(page).toHaveURL(/\/iniciar-sesion$/);
    await evidencia(page, info, 'CP-003');
  });

  test('CP-004 Campos vacíos en el inicio de sesión son validados antes de enviar', async ({ page }, info) => {
    await page.goto('/iniciar-sesion');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/iniciar-sesion$/);
    await evidencia(page, info, 'CP-004');
  });

  test('CP-005 Registro de aprendiz con datos válidos crea la cuenta', async ({ page }, info) => {
    await page.goto('/registro');
    await page.getByRole('button', { name: 'Soy Pasante' }).click();
    await page.getByLabel('Nombre', { exact: true }).fill('Valentina');
    await page.getByLabel('Apellido').fill('Rojas Pérez');
    await page.getByLabel('Documento').fill('1045678901');
    await page.getByLabel('Programa de formación').fill('Análisis y Desarrollo de Software');
    await page.getByLabel('Ciudad').fill('Bogotá');
    await page.getByLabel('Correo electrónico').fill('valentina.rojas@soy.sena.edu.co');
    await page.getByLabel('Contraseña', { exact: true }).fill('Segura2026*');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.locator('.alerta-exito, [role=status]').first()).toBeVisible();
    await evidencia(page, info, 'CP-005');
    await expect(page).toHaveURL(/\/iniciar-sesion$/, { timeout: 5000 });
  });

  test('CP-006 Registro con contraseña débil muestra los requisitos incumplidos', async ({ page }, info) => {
    await page.goto('/registro');
    await page.getByLabel('Nombre', { exact: true }).fill('Camilo');
    await page.getByLabel('Apellido').fill('Torres');
    await page.getByLabel('Documento').fill('1056789012');
    await page.getByLabel('Programa de formación').fill('Análisis y Desarrollo de Software');
    await page.getByLabel('Ciudad').fill('Bogotá');
    await page.getByLabel('Correo electrónico').fill('camilo.torres@soy.sena.edu.co');
    await page.getByLabel('Contraseña', { exact: true }).fill('clave123');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.getByRole('alert')).toContainText('La contraseña no cumple los requisitos');
    await expect(page).toHaveURL(/\/registro$/);
    await evidencia(page, info, 'CP-006');
  });

  test('CP-007 Registro con un correo ya existente es rechazado', async ({ page }, info) => {
    await page.goto('/registro');
    await page.getByLabel('Nombre', { exact: true }).fill('Laura');
    await page.getByLabel('Apellido').fill('Gómez');
    await page.getByLabel('Documento').fill('1067890123');
    await page.getByLabel('Programa de formación').fill('Análisis y Desarrollo de Software');
    await page.getByLabel('Ciudad').fill('Bogotá');
    await page.getByLabel('Correo electrónico').fill('laura.gomez@soy.sena.edu.co');
    await page.getByLabel('Contraseña', { exact: true }).fill('Segura2026*');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.getByRole('alert')).toContainText(/ya está registrado|ya existe/i);
    await evidencia(page, info, 'CP-007');
  });

  test('CP-008 Registro de empresa con NIT mal escrito es rechazado', async ({ page }, info) => {
    await page.goto('/registro');
    await page.getByRole('button', { name: 'Soy Empresa' }).click();
    await page.getByLabel('Razón social').fill('Tecnología Kennedy S.A.S.');
    await page.getByLabel('NIT').fill('90012345');
    await page.getByLabel('Ciudad').fill('Bogotá');
    await page.getByLabel('Correo electrónico').fill('rrhh@tecnologiakennedy.co');
    await page.getByLabel('Contraseña', { exact: true }).fill('Segura2026*');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.getByRole('alert')).toContainText('El NIT debe tener el formato 900123456-1');
    await evidencia(page, info, 'CP-008');
  });

  test('CP-018 Una ruta privada sin sesión redirige al inicio de sesión', async ({ page }, info) => {
    await page.goto('/mi-panel');
    await expect(page).toHaveURL(/\/iniciar-sesion$/);
    await evidencia(page, info, 'CP-018');
  });

  test('CP-019 Un aprendiz no puede entrar al panel del administrador', async ({ page }, info) => {
    await iniciarSesion(page, 'APRENDIZ');
    await expect(page).toHaveURL(/\/mi-panel$/);
    await page.goto('/panel-admin');
    await expect(page).not.toHaveURL(/\/panel-admin$/);
    await expect(page.getByText('Panel del Administrador')).toHaveCount(0);
    await evidencia(page, info, 'CP-019');
  });

  test('CP-020 Cerrar sesión elimina el acceso a las rutas privadas', async ({ page }, info) => {
    await iniciarSesion(page, 'APRENDIZ');
    await expect(page).toHaveURL(/\/mi-panel$/);
    await page.getByRole('button', { name: /Salir|Cerrar sesión/ }).click();
    await page.goto('/mi-panel');
    await expect(page).toHaveURL(/\/iniciar-sesion$/);
    await evidencia(page, info, 'CP-020');
  });

  test('CP-021 Una dirección inexistente muestra la página "no encontrada"', async ({ page }, info) => {
    await page.goto('/esta-pagina-no-existe');
    await expect(page.getByText(/no encontrada|no existe/i).first()).toBeVisible();
    await evidencia(page, info, 'CP-021');
  });
});
