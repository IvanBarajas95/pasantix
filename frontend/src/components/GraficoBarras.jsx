/**
 * Archivo   : GraficoBarras.jsx
 * Propósito : Componente reutilizable (GA8) que dibuja barras horizontales
 *             simples con HTML y CSS, sin librerías externas.
 * Props     : datos = [{ etiqueta, valor, color }]
 */
export default function GraficoBarras({ datos = [] }) {
  const maximo = Math.max(1, ...datos.map((dato) => dato.valor));

  if (datos.length === 0) return <p className="vacio">Sin datos para mostrar.</p>;

  return (
    <ul className="grafico-barras">
      {datos.map((dato) => (
        <li key={dato.etiqueta}>
          <span className="grafico-etiqueta">{dato.etiqueta}</span>
          <span className="grafico-pista" role="img" aria-label={`${dato.etiqueta}: ${dato.valor}`}>
            <span className="grafico-relleno" style={{ width: `${(dato.valor / maximo) * 100}%`, background: dato.color }} />
          </span>
          <strong className="grafico-valor">{dato.valor}</strong>
        </li>
      ))}
    </ul>
  );
}
