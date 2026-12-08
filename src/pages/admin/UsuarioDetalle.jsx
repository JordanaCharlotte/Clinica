// Página /admin/usuarios/:id: datos del usuario y su historial de citas (desde el backend).
import { Fragment, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { nombreRol, obtenerCitasDeUsuario, obtenerUsuarioPorId } from '../../services/authService';
import { formatearCLP } from '../../services/reporteService';

export default function UsuarioDetalle() {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Trae el usuario (GET /api/usuarios/:id) y su historial (GET /api/usuarios/:id/citas) al mismo tiempo.
  useEffect(() => {
    Promise.all([obtenerUsuarioPorId(id), obtenerCitasDeUsuario(id)]).then(([encontrado, historial]) => {
      setUsuario(encontrado);
      setCitas(historial);
      setCargando(false);
    });
  }, [id]);

  if (cargando) return <p className="text-center py-5">Cargando usuario...</p>;

  if (!usuario) {
    return (
      <div className="text-center py-5">
        <h1 className="h4">Usuario no encontrado</h1>
        <Link to="/admin/usuarios" className="btn btn-primary mt-2">
          Volver a usuarios
        </Link>
      </div>
    );
  }

  const filas = [
    ['RUN', usuario.run],
    ['Correo', usuario.correo],
    ['Celular', usuario.telefono || 'No registrado'],
    ['Rol', nombreRol(usuario.rol)],
    ['Estado', usuario.activo === false ? 'Cuenta desactivada' : 'Cuenta activa'],
  ];
  if (usuario.rol === 'nutricionista') filas.push(['Profesional', usuario.nutricionista_id ?? 'Sin vincular']);

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/admin/usuarios">Usuarios</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {usuario.nombre}
          </li>
        </ol>
      </nav>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
        <h1 className="h3 mb-0">
          {usuario.nombre} {usuario.apellidos}
        </h1>
        <Link to={`/admin/usuarios/${usuario.id}/editar`} className="btn btn-outline-primary">
          Editar
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h5">Datos</h2>
              <dl className="row mb-0">
                {filas.map(([etiqueta, valor]) => (
                  <Fragment key={etiqueta}>
                    <dt className="col-5 text-body-secondary">{etiqueta}</dt>
                    <dd className="col-7 text-break">{valor}</dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h5">Historial de solicitudes ({citas.length})</h2>
              {citas.length === 0 ? (
                <p className="text-body-secondary mb-0">Todavía no tiene solicitudes de cita.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead>
                      <tr>
                        <th scope="col">N°</th>
                        <th scope="col">Fecha</th>
                        <th scope="col" className="d-none d-md-table-cell">Servicio</th>
                        <th scope="col" className="d-none d-md-table-cell">Nutricionista</th>
                        <th scope="col">Estado</th>
                        <th scope="col" className="text-end">Total</th>
                        <th scope="col" className="text-end">
                          <span className="visually-hidden">Comprobante</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {citas.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td className="text-nowrap">
                            {c.fecha} {c.hora}
                          </td>
                          <td className="d-none d-md-table-cell">{c.servicio}</td>
                          <td className="d-none d-md-table-cell">{c.nutricionista}</td>
                          <td>
                            <span className="badge text-bg-light text-capitalize">{c.estado}</span>
                          </td>
                          <td className="text-end">{formatearCLP(c.precio)}</td>
                          <td className="text-end">
                            <Link to={`/admin/comprobante/${c.id}`} className="btn btn-outline-primary btn-sm">
                              Comprobante
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
