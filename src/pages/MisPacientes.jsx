// Página /pacientes (rol nutricionista): sus pacientes, es decir, quienes tienen citas con su profesional.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alerta from '../components/atoms/Alerta';
import { obtenerMisPacientes } from '../services/fichaService';
import { formatearFecha } from '../utils/fichaClinica';

export default function MisPacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    obtenerMisPacientes().then((resultado) => {
      setPacientes(resultado.pacientes);
      setError(resultado.ok ? null : resultado.error);
      setCargando(false);
    });
  }, []);

  const texto = busqueda.trim().toLowerCase();
  const filtrados = pacientes.filter((p) => !texto || `${p.nombre} ${p.apellidos} ${p.correo}`.toLowerCase().includes(texto));

  return (
    <section className="container py-4">
      <h1 className="h3">Mis pacientes</h1>
      <p className="text-body-secondary">
        Pacientes con citas contigo. Solo tú y cada paciente pueden ver su ficha clínica.
      </p>

      {error && <Alerta tipo="danger">{error}</Alerta>}
      {cargando && <p className="text-body-secondary">Cargando pacientes...</p>}

      {!cargando && !error && (
        <>
          <label htmlFor="buscar-paciente" className="visually-hidden">Buscar paciente</label>
          <input id="buscar-paciente" type="search" className="form-control mb-3" placeholder="Buscar por nombre o correo"
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          {filtrados.length === 0 ? (
            <p className="text-body-secondary">No hay pacientes para mostrar.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th scope="col">Paciente</th>
                    <th scope="col" className="d-none d-md-table-cell">Correo</th>
                    <th scope="col">Próxima cita</th>
                    <th scope="col" className="d-none d-sm-table-cell">Última medición</th>
                    <th scope="col"><span className="visually-hidden">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => (
                    <tr key={p.id}>
                      <td>{p.nombre} {p.apellidos}</td>
                      <td className="d-none d-md-table-cell">{p.correo}</td>
                      <td>{p.proxima_cita ? formatearFecha(p.proxima_cita) : 'Sin cita próxima'}</td>
                      <td className="d-none d-sm-table-cell">{formatearFecha(p.ultima_medicion)}</td>
                      <td className="text-end">
                        <Link to={`/pacientes/${p.id}`} className="btn btn-outline-primary btn-sm">
                          Ver ficha
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
