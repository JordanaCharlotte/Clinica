import { useEffect, useState } from 'react'
import { Alert, Button, Table } from 'react-bootstrap'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import { useAuth } from '../context/AuthContext'
import {
    obtenerCitas,
    cancelarCita,
    reprogramarCita,
} from '../services/citaService'

function obtenerFechaManana() {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() + 1)

    const año = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')

    return año + '-' + mes + '-' + dia
}

function MisCitas() {
    const { usuario } = useAuth()
    const [citas, setCitas] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mensaje, setMensaje] = useState('')

    async function cargarCitas() {
        if (!usuario) {
            setCitas([])
            setCargando(false)
            return
        }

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
            setError('No se pudieron cargar tus citas.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarCitas()
    }, [usuario])

    async function manejarCancelar(id) {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas cancelar esta cita?',
        )

        if (!confirmar) {
            return
        }

        try {
            setError('')
            setMensaje('')

            await cancelarCita(id)

            setMensaje('La cita fue cancelada correctamente.')
            await cargarCitas()
        } catch (error) {
            console.error(error)
            setError('No se pudo cancelar la cita.')
        }
    }

    async function manejarReprogramar(id) {
        const fecha = window.prompt(
            'Ingresa la nueva fecha con formato AAAA-MM-DD:',
        )

        if (!fecha) {
            return
        }

        const hora = window.prompt(
            'Ingresa la nueva hora con formato HH:MM:',
        )

        if (!hora) {
            return
        }

        try {
            setError('')
            setMensaje('')

            await reprogramarCita(id, fecha, hora)

            setMensaje('La cita fue reprogramada correctamente.')
            await cargarCitas()
        } catch (error) {
            console.error(error)
            setError(
                error.response?.data?.error ||
                    'No se pudo reprogramar la cita.',
            )
        }
    }

    const fechaManana = obtenerFechaManana()

    return (
        <PlantillaPublica>
            <div className="container mt-5">
                <h2>Mis citas</h2>

                {!usuario ? (
                    <p>Debes iniciar sesión para ver tus citas.</p>
                ) : cargando ? (
                    <p>Cargando tus citas...</p>
                ) : error ? (
                    <Alert variant="danger">{error}</Alert>
                ) : (
                    <>
                        {mensaje && (
                            <Alert variant="success">{mensaje}</Alert>
                        )}

                        {citas.some(
                            (cita) => cita.fecha === fechaManana,
                        ) && (
                            <Alert variant="warning">
                                Tienes una cita programada para mañana.
                            </Alert>
                        )}

                        {citas.length === 0 ? (
                            <p>No tienes citas registradas.</p>
                        ) : (
                            <Table striped bordered responsive>
                                <thead>
                                    <tr>
                                        <th>Número</th>
                                        <th>Servicio</th>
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
                                                {cita.servicio ||
                                                    cita.servicioNombre ||
                                                    'Servicio no informado'}
                                            </td>
                                            <td>{cita.fecha}</td>
                                            <td>{cita.hora}</td>
                                            <td>{cita.estado}</td>
                                            <td>
                                                {cita.estado !==
                                                    'cancelada' && (
                                                    <>
                                                        <Button
                                                            variant="warning"
                                                            size="sm"
                                                            className="me-2"
                                                            onClick={() =>
                                                                manejarReprogramar(
                                                                    cita.id,
                                                                )
                                                            }
                                                        >
                                                            Reprogramar
                                                        </Button>

                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() =>
                                                                manejarCancelar(
                                                                    cita.id,
                                                                )
                                                            }
                                                        >
                                                            Cancelar
                                                        </Button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </>
                )}
            </div>
        </PlantillaPublica>
    )
}

export default MisCitas