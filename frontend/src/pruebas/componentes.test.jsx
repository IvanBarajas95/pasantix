/**
 * Pruebas unitarias de componentes reutilizables de la interfaz (Vitest + Testing Library).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import InsigniaEstado from '../components/InsigniaEstado';
import TarjetaOferta from '../components/TarjetaOferta';
import TarjetaMetrica from '../components/TarjetaMetrica';
import GraficoBarras from '../components/GraficoBarras';

afterEach(cleanup);

const OFERTA = {
  id_oferta: 1, empresa: 'Soluciones Andinas TI S.A.S.', estado: 'ABIERTA', titulo: 'Aprendiz de Desarrollo Web',
  descripcion: 'Apoyo en módulos web.', ciudad: 'Bogotá', modalidad: 'HIBRIDA', area: 'Desarrollo de software',
  cupos: 2, fecha_cierre: '2026-12-15'
};

describe('InsigniaEstado', () => {
  it('muestra el texto amigable y la clase de color del estado', () => {
    render(<InsigniaEstado estado="ACEPTADA" />);
    const insignia = screen.getByText('Aceptada');
    expect(insignia.className).toContain('insignia-aceptada');
  });
});

describe('TarjetaOferta', () => {
  it('muestra los datos de la oferta y la modalidad en español', () => {
    render(<TarjetaOferta oferta={OFERTA} />);
    expect(screen.getByText('Aprendiz de Desarrollo Web')).toBeTruthy();
    expect(screen.getByText('Híbrida')).toBeTruthy();
    expect(screen.getByText('2 cupos')).toBeTruthy();
  });

  it('llama a alPostularse con la oferta al pulsar "Aplicar ahora"', () => {
    const alPostularse = vi.fn();
    render(<TarjetaOferta oferta={OFERTA} alPostularse={alPostularse} />);
    fireEvent.click(screen.getByText('Aplicar ahora'));
    expect(alPostularse).toHaveBeenCalledWith(OFERTA);
  });

  it('no permite postularse dos veces (muestra "Ya te postulaste")', () => {
    render(<TarjetaOferta oferta={OFERTA} alPostularse={() => {}} yaPostulado />);
    expect(screen.queryByText('Aplicar ahora')).toBeNull();
    expect(screen.getByText(/Ya te postulaste/)).toBeTruthy();
  });
});

describe('TarjetaMetrica', () => {
  it('calcula el porcentaje de la barra respecto al total', () => {
    render(<TarjetaMetrica etiqueta="Ofertas activas" valor={5} total={6} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('83 % del total');
  });
});

describe('GraficoBarras (nuevo en GA8)', () => {
  it('dibuja una barra por dato con el ancho proporcional al mayor', () => {
    render(<GraficoBarras datos={[{ etiqueta: 'Pendientes', valor: 3 }, { etiqueta: 'Aceptadas', valor: 1 }]} />);
    const barras = screen.getAllByRole('img');
    expect(barras).toHaveLength(2);
    expect(barras[1].firstChild.style.width).toBe('33.33333333333333%');
  });

  it('muestra un mensaje cuando no hay datos', () => {
    render(<GraficoBarras datos={[]} />);
    expect(screen.getByText('Sin datos para mostrar.')).toBeTruthy();
  });
});
