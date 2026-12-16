// Tarjetas con el progreso del paciente entre la primera y la última medición,
// y un gráfico simple del peso en cada sesión (SVG, sin librerías).
import { formatearDiferencia, formatearFecha, formatearNumero } from '../../utils/fichaClinica';

// Gráfico de línea del peso por sesión.
function GraficoPeso({ mediciones }) {
  if (mediciones.length < 2) return null;
  const ancho = 600;
  const alto = 160;
  const margen = 30;
  const pesos = mediciones.map((m) => m.peso_kg);
  const minimo = Math.min(...pesos) - 1;
  const maximo = Math.max(...pesos) + 1;
  const x = (i) => margen + (i * (ancho - 2 * margen)) / (mediciones.length - 1);
  const y = (peso) => alto - margen - ((peso - minimo) * (alto - 2 * margen)) / (maximo - minimo);
  // La primera fecha se alinea a la izquierda y la última a la derecha para que no se corten.
  const anclaFecha = (i) => (mediciones.length > 1 && i === 0 ? 'start' : i === mediciones.length - 1 && i > 0 ? 'end' : 'middle');
  const puntos = mediciones.map((m, i) => `${x(i)},${y(m.peso_kg)}`).join(' ');

  return (
    <figure className="mb-0">
      <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-100" role="img"
        aria-label={`Peso por sesión: de ${formatearNumero(pesos[0])} a ${formatearNumero(pesos[pesos.length - 1])} kg`}>
        <polyline points={puntos} fill="none" stroke="var(--bs-primary)" strokeWidth="3" />
        {mediciones.map((m, i) => (
          <g key={m.id}>
            <circle cx={x(i)} cy={y(m.peso_kg)} r="5" fill="var(--bs-primary)" />
            <text x={x(i)} y={y(m.peso_kg) - 10} textAnchor="middle" fontSize="13">
              {formatearNumero(m.peso_kg)} kg
            </text>
            <text x={x(i)} y={alto - 8} textAnchor={anclaFecha(i)} fontSize="12" fill="currentColor" opacity="0.7">
              {formatearFecha(m.fecha)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="small text-body-secondary">Peso en cada sesión</figcaption>
    </figure>
  );
}

function Tarjeta({ titulo, valor, detalle }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card shadow-sm h-100">
        <div className="card-body">
          <p className="small text-body-secondary mb-1">{titulo}</p>
          <p className="h4 mb-0">{valor}</p>
          {detalle && <p className="small text-body-secondary mb-0">{detalle}</p>}
        </div>
      </div>
    </div>
  );
}

export default function ResumenProgreso({ progreso, mediciones }) {
  if (!progreso) {
    return <p className="text-body-secondary">Todavía no hay mediciones registradas.</p>;
  }
  return (
    <>
      <div className="row g-3 mb-3">
        <Tarjeta titulo="Sesiones con medición" valor={progreso.sesiones} />
        <Tarjeta titulo="Peso actual" valor={`${formatearNumero(progreso.peso_actual)} kg`}
          detalle={`${formatearDiferencia(progreso.diferencia_peso, 'kg')} desde la primera sesión`} />
        <Tarjeta titulo="Cintura" valor={progreso.cintura_actual ? `${formatearNumero(progreso.cintura_actual)} cm` : '-'}
          detalle={progreso.diferencia_cintura !== null ? formatearDiferencia(progreso.diferencia_cintura, 'cm') : null} />
        <Tarjeta titulo="IMC actual" valor={formatearNumero(progreso.imc_actual)} detalle={progreso.clasificacion_imc} />
      </div>
      <GraficoPeso mediciones={mediciones} />
    </>
  );
}
