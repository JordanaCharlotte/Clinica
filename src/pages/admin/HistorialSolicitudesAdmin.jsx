import { useEffect, useState } from 'react'
import { Alert, Table } from 'react-bootstrap'
import { obtenerCitas } from '../../services/citaService'

function HistorialSolicitudesAdmin() {
    const [citas, setCitas] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarCitas() {
            try {
                setCargando(true)
                setError('')

                const datos = await obtenerCitas()

                if (Array.isArray(datos)) {
                    setCitas(datos)
                } else if (datos && Array.isArray(datos.citas)) {
                    setCitas(datos.citas)
                } else {
                    setCitas([])
                }
            } catch (error) {
                console.error(error)
                setError('No se pudo cargar el historial de solicitudes.')
            } finally {
                setCargando(false)
            }
        }

        cargarCitas()
    }, [])

    return (
        <>
            <h1 className="h3 mb-4">
                Historial de solicitudes
            </h1>

            {cargando ? (
                <p>Cargando historial...</p>
            ) : error ? (
                <Alert variant="danger">{error}</Alert>
            ) : citas.length === 0 ? (
                <p>No hay solicitudes registradas.</p>
            ) : (
                <Table striped bordered responsive>
                    <thead>
                        <tr>
                            <th>Número</th>
                            <th>Paciente</th>
                            <th>Correo</th>
                            <th>Servicio</th>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody>
                        {citas.map((cita) => (
                            <tr key={cita.id}>
                                <td>{cita.id}</td>
                                <td>
                                    {cita.nombre ||
                                        cita.usuario ||
                                        'Paciente no informado'}
                                </td>
                                <td>
                                    {cita.correo ||
                                        cita.usuario_correo ||
                                        'Correo no informado'}
                                </td>
                                <td>
                                    {cita.servicio ||
                                        cita.servicioNombre ||
                                        'Servicio no informado'}
                                </td>
                                <td>{cita.fecha}</td>
                                <td>{cita.hora}</td>
                                <td>{cita.estado}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </>
    )
}

export default HistorialSolicitudesAdmin