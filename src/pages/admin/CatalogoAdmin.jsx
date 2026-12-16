import { Link } from 'react-router-dom';
import { useServicios } from '../../context/ServiciosContext';

function CatalogoAdmin() {
    const {
        servicios,
        eliminar,
        cargando,
        error,
    } = useServicios();

    async function eliminarServicio(id) {
        const confirmar = window.confirm(
            '¿Seguro que deseas eliminar este servicio?',
        );

        if (!confirmar) {
            return;
        }

        try {
            await eliminar(id);
        } catch (error) {
            console.error('Error al eliminar servicio:', error);
        }
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="h3">Catálogo de servicios</h1>

                <Link
                    to="/admin/catalogo/nuevo"
                    className="btn btn-primary"
                >
                    Nuevo servicio
                </Link>
            </div>

            {cargando && (
                <p>Cargando servicios desde la API...</p>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!cargando && !error && (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {servicios.map((servicio) => (
                                <tr key={servicio.id}>
                                    <td>{servicio.nombre}</td>
                                    <td>{servicio.categoria}</td>
                                    <td>${servicio.precio}</td>
                                    <td>
                                        <Link
                                            to={`/admin/catalogo/${servicio.id}/editar`}
                                            className="btn btn-sm btn-outline-primary me-2"
                                        >
                                            Editar
                                        </Link>

                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() =>
                                                eliminarServicio(
                                                    servicio.id,
                                                )
                                            }
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

export default CatalogoAdmin;