/**
 * Pruebas unitarias de la lógica del cliente: hook useFormulario,
 * servicio api.js (con fetch simulado) y rutas por rol.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormulario } from '../hooks/useFormulario';
import { api, peticion } from '../services/api';
import { rutaPanelPorRol } from '../utils/rutasPorRol';
import { obtenerIniciales } from '../components/Encabezado';

afterEach(() => vi.restoreAllMocks());

describe('Hook useFormulario', () => {
  it('actualiza el campo según el atributo name y permite reiniciar', () => {
    const { result } = renderHook(() => useFormulario({ correo: '', contrasena: '' }));
    act(() => result.current.manejarCambio({ target: { name: 'correo', value: 'laura@soy.sena.edu.co' } }));
    expect(result.current.valores.correo).toBe('laura@soy.sena.edu.co');
    act(() => result.current.reiniciar());
    expect(result.current.valores.correo).toBe('');
  });
});

describe('Servicio api.js', () => {
  it('envía el token en el encabezado Authorization', async () => {
    const simulado = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, json: async () => ({ exito: true }) });
    await api.obtenerEstadisticas('mi-token');
    const [url, opciones] = simulado.mock.calls[0];
    expect(url).toMatch(/\/estadisticas$/);
    expect(opciones.headers.Authorization).toBe('Bearer mi-token');
  });

  it('lanza un error con el mensaje y los detalles que envía la API', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false, status: 400, json: async () => ({ mensaje: 'Datos de registro inválidos.', detalles: ['correo'] })
    });
    await expect(peticion('/auth/registro', { metodo: 'POST', cuerpo: {} }))
      .rejects.toMatchObject({ message: 'Datos de registro inválidos.', estado: 400, detalles: ['correo'] });
  });

  it('avisa cuando el backend está apagado', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api.listarEmpresas()).rejects.toThrow('No hay conexión con la API');
  });

  it('arma los filtros de ofertas sin incluir los vacíos', async () => {
    const simulado = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, json: async () => ({ datos: [] }) });
    await api.listarOfertas({ estado: 'ABIERTA', modalidad: '', buscar: 'web' });
    expect(simulado.mock.calls[0][0]).toMatch(/\/ofertas\?estado=ABIERTA&buscar=web$/);
  });
});

describe('Utilidades de navegación', () => {
  it('envía a cada rol a su panel', () => {
    expect(rutaPanelPorRol('APRENDIZ')).toBe('/mi-panel');
    expect(rutaPanelPorRol('EMPRESA')).toBe('/panel-empresa');
    expect(rutaPanelPorRol('ADMIN')).toBe('/panel-admin');
    expect(rutaPanelPorRol(undefined)).toBe('/');
  });

  it('obtiene las iniciales del nombre para el avatar', () => {
    expect(obtenerIniciales('Laura Gómez')).toBe('LG');
  });
});
