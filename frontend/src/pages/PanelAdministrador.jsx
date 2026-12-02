/**
 * Archivo   : PanelAdministrador.jsx
 * Propósito : Panel del ADMINISTRADOR (GA8). Integra en una sola vista los
 *             módulos de estadísticas, empresas, aprendices y postulaciones.
 *             Consume: GET /api/estadisticas, /api/empresas, /api/aprendices,
 *             /api/postulaciones y /api/salud.
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAutenticacion } from '../context/AutenticacionContexto';
import TarjetaMetrica from '../components/TarjetaMetrica';
import GraficoBarras from '../components/GraficoBarras';
import InsigniaEstado from '../components/InsigniaEstado';
import Alerta from '../components/Alerta';
import Cargando from '../components/Cargando';

const MODALIDADES = { PRESENCIAL: 'Presencial', REMOTA: 'Remota', HIBRIDA: 'Híbrida' };

export default function PanelAdministrador() {
  const { token } = useAutenticacion();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      const [estadisticas, empresas, aprendices, postulaciones, salud] = await Promise.all([
        api.obtenerEstadisticas(token),
        api.listarEmpresas(),
        api.listarAprendices(token),
        api.listarPostulaciones(token),
        api.verificarSalud()
      ]);
      setDatos({
        resumen: estadisticas.datos,
        empresas: empresas.datos,
        aprendices: aprendices.datos,
        postulaciones: postulaciones.datos.slice(0, 6),
        salud: salud.datos
      });
    } catch (errorApi) {
      setError(errorApi.message);
    }
  }, [token]);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  if (error) return <section className="contenedor"><Alerta tipo="error" mensaje={error} /></section>;
  if (!datos) return <section className="contenedor"><Cargando /></section>;

  const { resumen, empresas, aprendices, postulaciones, salud } = datos;

  return (
    <section className="contenedor">
      <div className="cabecera-panel">
        <div>
          <h1>Panel del <span className="acento">Administrador</span></h1>
          <p>Vista integrada de todos los módulos de Pasantix.</p>
        </div>
        <span className={`insignia ${salud.baseDatos === 'conectada' ? 'insignia-aceptada' : 'insignia-rechazada'}`}>
          API v{salud.version} · BD {salud.baseDatos}
        </span>
      </div>

      <div className="metricas">
        <TarjetaMetrica etiqueta="Empresas registradas" valor={resumen.totales.empresas} icono="edificio" />
        <TarjetaMetrica etiqueta="Aprendices registrados" valor={resumen.totales.aprendices} icono="birrete" color="var(--azul)" />
        <TarjetaMetrica etiqueta="Ofertas abiertas" valor={resumen.ofertas.abiertas} total={resumen.ofertas.total} icono="maletin" color="var(--oro)" />
        <TarjetaMetrica etiqueta="Tasa de aceptación" valor={`${resumen.tasaAceptacion} %`} icono="usuario" color="var(--verde)" />
      </div>

      <div className="columnas-empresa">
        <article className="panel">
          <h2>Postulaciones por estado</h2>
          <GraficoBarras datos={[
            { etiqueta: 'Pendientes', valor: resumen.postulaciones.pendientes, color: 'var(--ambar)' },
            { etiqueta: 'Aceptadas', valor: resumen.postulaciones.aceptadas, color: 'var(--verde)' },
            { etiqueta: 'Rechazadas', valor: resumen.postulaciones.rechazadas, color: 'var(--rojo)' }
          ]} />
        </article>
        <article className="panel">
          <h2>Ofertas por modalidad</h2>
          <GraficoBarras datos={resumen.porModalidad.map((fila) => ({
            etiqueta: MODALIDADES[fila.modalidad] || fila.modalidad, valor: fila.cantidad, color: 'var(--cian)'
          }))} />
        </article>
      </div>

      <div className="columnas-empresa">
        <article className="panel tabla-desplazable">
          <h2>Empresas ({empresas.length})</h2>
          <table>
            <thead><tr><th>Razón social</th><th>NIT</th><th>Sector</th></tr></thead>
            <tbody>
              {empresas.map((empresa) => (
                <tr key={empresa.id_empresa}><td>{empresa.razon_social}</td><td>{empresa.nit}</td><td>{empresa.sector || '—'}</td></tr>
              ))}
            </tbody>
          </table>
        </article>
        <article className="panel tabla-desplazable">
          <h2>Aprendices ({aprendices.length})</h2>
          <table>
            <thead><tr><th>Nombre</th><th>Programa</th><th>Ciudad</th></tr></thead>
            <tbody>
              {aprendices.map((aprendiz) => (
                <tr key={aprendiz.id_aprendiz}><td>{aprendiz.nombres} {aprendiz.apellidos}</td><td>{aprendiz.programa}</td><td>{aprendiz.ciudad}</td></tr>
              ))}
            </tbody>
          </table>
        </article>
      </div>

      <article className="panel tabla-desplazable">
        <h2>Últimas postulaciones</h2>
        <table>
          <thead><tr><th>Aprendiz</th><th>Oferta</th><th>Empresa</th><th>Estado</th></tr></thead>
          <tbody>
            {postulaciones.map((postulacion) => (
              <tr key={postulacion.id_postulacion}>
                <td>{postulacion.aprendiz}</td><td>{postulacion.oferta}</td><td>{postulacion.empresa}</td>
                <td><InsigniaEstado estado={postulacion.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </section>
  );
}
