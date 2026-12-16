// Historial de mediciones del paciente (de la más nueva a la más antigua).
import { formatearFecha, formatearNumero } from '../../utils/fichaClinica';

export default function TablaMediciones({ mediciones }) {
  if (!mediciones.length) return <p className="text-body-secondary mb-0">Sin mediciones todavía.</p>;
  return (
    <div className="table-responsive">
      <table className="table table-sm align-middle mb-0">
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col" className="text-end">Peso (kg)</th>
            <th scope="col" className="text-end">Talla (cm)</th>
            <th scope="col" className="text-end">Cintura (cm)</th>
            <th scope="col" className="text-end">IMC</th>
            <th scope="col" className="d-none d-md-table-cell">Notas</th>
          </tr>
        </thead>
        <tbody>
          {[...mediciones].reverse().map((m) => (
            <tr key={m.id}>
              <td className="text-nowrap">{formatearFecha(m.fecha)}</td>
              <td className="text-end">{formatearNumero(m.peso_kg)}</td>
              <td className="text-end">{formatearNumero(m.talla_cm)}</td>
              <td className="text-end">{formatearNumero(m.cintura_cm)}</td>
              <td className="text-end">{formatearNumero(m.imc)}</td>
              <td className="d-none d-md-table-cell small">{m.notas || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
