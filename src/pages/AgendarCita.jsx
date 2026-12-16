import { useEffect, useState } from 'react'
import { Alert, Button, Table } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { obtenerCitas, cambiarEstadoCita, reprogramarCita, } from '../../services/citaService'
import EtiquetaEstadoCita from '../../components/atoms/EtiquetaEstadoCita'

function AdminCitas() {
    const navigate = useNavigate()
    const [citas, setCitas] = useState([])
    const [fechaNueva, setFechaNueva] = useState('')
    const [horaNueva, setHoraNueva] = useState('')
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mensaje, setMensaje] = useState('')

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
            setError('No se pudieron cargar las citas.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarCitas()
    }, [])

    async function cambiarEstado(id, estado) {
        try {
            setError('')
            setMensaje('')

            await cambiarEstadoCita(id, estado)

            setMensaje('El estado de la cita fue actualizado.')
            await cargarCitas()
        } catch (error) {
            console.error(error)
            setError(
                error.response?.data?.error ||
                    'No se pudo cambiar el estado de la cita.',
            )
        }
    }

    async function cambiarFechaHora(id) {
        if (!fechaNueva || !horaNueva) {
            setError('Debes seleccionar una fecha y una hora.')
            return
        }

        try {
            setError('')
            setMensaje('')

            await reprogramarCita(id, fechaNueva, horaNueva)

            setMensaje('La cita fue reprogramada correctamente.')
            setFechaNueva('')
            setHoraNueva('')
            await cargarCitas()
        } catch (error) {
            console.error(error)
            setError(
                error.response?.data?.error ||
                    'No se pudo reprogramar la cita.',
            )
        }
    }

    return (
        <>
            <h1 className="h3 mb-4">Solicitudes de citas</h1>

            {mensaje && <Alert variant="success">{mensaje}</Alert>}

            {error && <Alert variant="danger">{error}</Alert>}

            {cargando ? (
                <p>Cargando citas...</p>
            ) : citas.length === 0 ? (
                <p>No hay solicitudes registradas.</p>
            ) : (
                <Table striped bordered responsive>
                    <thead>
                        <tr>
                            <th>Número</th>
                            <th>Paciente</th>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Estado</th>
                            <th>Acciones</th>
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
                                <td>{cita.fecha}</td>
                                <td>{cita.hora}</td>
                                <td>
                                    <EtiquetaEstadoCita
                                        estado={cita.estado}
                                    />
                                </td>
                                <td>
                                    <Button
                                        size="sm"
                                        className="me-2"
                                        onClick={() =>
                                            cambiarEstado(
                                                cita.id,
                                                'confirmada',
                                            )
                                        }
                                    >
                                        Confirmar
                                    </Button>

                                    <Button
                                        size="sm"
                                        variant="warning"
                                        className="me-2"
                                        onClick={() =>
                                            navigate(
                                                '/admin/comprobante/' +
                                                    cita.id,
                                            )
                                        }
                                    >
                                        Ver comprobante
                                    </Button>

                                    <Button
                                        size="sm"
                                        variant="danger"
                                        onClick={() =>
                                            cambiarEstado(
                                                cita.id,
                                                'cancelada',
                                            )
                                        }
                                    >
                                        Cancelar
                                    </Button>

                                    <div className="mt-2">
                                        <input
                                            type="date"
                                            className="form-control form-control-sm mb-1"
                                            value={fechaNueva}
                                            onChange={(e) =>
                                                setFechaNueva(
                                                    e.target.value,
                                                )
                                            }
                                        />

                                        <input
                                            type="time"
                                            className="form-control form-control-sm mb-1"
                                            value={horaNueva}
                                            onChange={(e) =>
                                                setHoraNueva(
                                                    e.target.value,
                                                )
                                            }
                                        />

                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() =>
                                                cambiarFechaHora(cita.id)
                                            }
                                        >
                                            Reprogramar
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </>
    )
}

export default AdminCitas