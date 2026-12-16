import { useEffect, useState } from 'react'
import { Alert, Card } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import { obtenerCita } from '../../services/citaService'

function ComprobanteAdmin() {
    const { id } = useParams()
    const [cita, setCita] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarCita() {
            try {
                setCargando(true)
                setError('')

                const datos = await obtenerCita(Number(id))
                setCita(datos)
            } catch (error) {
                console.error(error)
                setError('No se pudo cargar la cita.')
            } finally {
                setCargando(false)
            }
        }

        cargarCita()
    }, [id])

    if (cargando) {
        return (
            <>
                <h1 className="h3 mb-4">Comprobante</h1>
                <p>Cargando comprobante...</p>
            </>
        )
    }

    if (error) {
        return (
            <>
                <h1 className="h3 mb-4">Comprobante</h1>
                <Alert variant="danger">{error}</Alert>
            </>
        )
    }

    if (!cita) {
        return (
            <>
                <h1 className="h3 mb-4">Comprobante</h1>
                <p>No se encontró la solicitud.</p>
            </>
        )
    }

    return (
        <>
            <h1 className="h3 mb-4">
                Comprobante de solicitud
            </h1>

            <Card>
                <Card.Body>
                    <p>
                        <strong>Número:</strong> {cita.id}
                    </p>

                    <p>
                        <strong>Paciente:</strong>{' '}
                        {cita.nombre ||
                            cita.usuario ||
                            'No informado'}
                    </p>

                    <p>
                        <strong>Correo:</strong>{' '}
                        {cita.correo ||
                            cita.usuario_correo ||
                            'No informado'}
                    </p>

                    <p>
                        <strong>Servicio:</strong>{' '}
                        {cita.servicio ||
                            cita.servicioNombre ||
                            'No informado'}
                    </p>

                    <p>
                        <strong>Nutricionista:</strong>{' '}
                        {cita.nutricionista ||
                            cita.nutricionistaNombre ||
                            'No informado'}
                    </p>

                    <p>
                        <strong>Fecha:</strong> {cita.fecha}
                    </p>

                    <p>
                        <strong>Hora:</strong> {cita.hora}
                    </p>

                    <p>
                        <strong>Total:</strong> ${cita.precio}
                    </p>

                    <p>
                        <strong>Estado:</strong> {cita.estado}
                    </p>
                </Card.Body>
            </Card>
        </>
    )
}

export default ComprobanteAdmin