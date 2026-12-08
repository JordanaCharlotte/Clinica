// Página principal del panel admin: tarjetas con totales y últimas solicitudes.
// Todos los números vienen del backend (GET /api/reportes/resumen), calculados con la base de datos real.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alerta from '../../components/atoms/Alerta';
import { useAuth } from '../../context/AuthContext';
import { formatearCLP, obtenerResumen } from '../../services/reporteService';

// Tarjeta con un número grande y un enlace opcional.
function Tarjeta({ titulo, valor, detalle, enlace }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="card tarjeta-metrica h-100">
        <div className="card-body">
          <p className="text-body-secondary small mb-1">{titulo}</p>
          <p className="h2 mb-1">{valor}</p>
          {detalle && <p className="small text-body-secondary mb-2">{detalle}</p>}
          {enlace && (
            <Link to={enlace.to} className="small">
              {enlace.texto}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    obtenerResumen().then((resultado) => {
      if (resultado.ok) setResumen(resultado.datos);
      else setError(resultado.error);
    });
  }, []);

  return (
    <>
      <h1 className="h3">Dashboard</h1>
      <p className="text-body-secondary">Hola, {usuario?.nombre}. Este es el resumen de la clínica.</p>

      {error && <Alerta tipo="danger">{error}</Alerta>}
      {!resumen && !error && <p className="text-body-secondary">Cargando resumen...</p>}

      {resumen && (
        <>
          <div className="row g-3 mb-4">
            <Tarjeta titulo="Usuarios" valor={resumen.total_usuarios}
              detalle={`${resumen.total_pacientes} pacientes · ${resumen.total_cuentas_nutricionista} nutricionistas · ${resumen.total_admins} admin`}
              enlace={{ to: '/admin/usuarios', texto: 'Gestionar usuarios' }} />
            <Tarjeta titulo="Servicios" valor={resumen.total_servicios}
              detalle={`${resumen.servicios_criticos} con pocos cupos · ${resumen.total_nutricionistas} profesionales`}
              enlace={{ to: '/admin/criticos', texto: 'Ver ítems críticos' }} />
            <Tarjeta titulo="Solicitudes de cita" valor={resumen.total_citas}
              detalle={`${resumen.citas_pendientes} por confirmar · ${resumen.citas_proximas} próximas`}
              enlace={{ to: '/admin/citas', texto: 'Gestionar citas' }} />
            <Tarjeta titulo="Ingresos estimados" valor={formatearCLP(resumen.ingresos)}
              detalle="Sin canceladas ni inasistencias" enlace={{ to: '/admin/reportes', texto: 'Ver reportes' }} />
          </div>

          {resumen.mensajes_sin_leer > 0 && (
            <Alerta tipo="info">
              Tienes {resumen.mensajes_sin_leer} mensajes de contacto sin leer.{' '}
              <Link to="/admin/mensajes" className="alert-link">
                Revisar mensajes
              </Link>
            </Alerta>
          )}

          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5">Últimas solicitudes</h2>
              {resumen.ultimas_citas.length === 0 ? (
                <p className="text-body-secondary mb-0">Todavía no hay solicitudes de cita.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead>
                      <tr>
                        <th scope="col">N°</th>
                        <th scope="col">Paciente</th>
                        <th scope="col" className="d-none d-md-table-cell">Servicio</th>
                        <th scope="col" className="d-none d-md-table-cell">Nutricionista</th>
                        <th scope="col">Estado</th>
                        <th scope="col" className="text-end">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumen.ultimas_citas.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td>{c.paciente}</td>
                          <td className="d-none d-md-table-cell">{c.servicio}</td>
                          <td className="d-none d-md-table-cell">{c.nutricionista}</td>
                          <td>
                            <span className="badge text-bg-light text-capitalize">{c.estado}</span>
                          </td>
                          <td className="text-end">{formatearCLP(c.precio)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
