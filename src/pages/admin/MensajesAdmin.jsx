// Bandeja de mensajes del formulario de contacto (GET /api/contacto). Solo admin.
import { useEffect, useState } from 'react';
import Alerta from '../../components/atoms/Alerta';
import { listarMensajes, marcarLeido } from '../../services/contactoService';

// Fecha legible en horario de Chile.
function formatearFecha(fecha) {
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Santiago' }).format(
    new Date(fecha),
  );
}

export default function MensajesAdmin() {
  const [mensajes, setMensajes] = useState([]);
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let vigente = true;
    listarMensajes(soloPendientes).then((resultado) => {
      if (!vigente) return;
      setMensajes(resultado.mensajes);
      setError(resultado.ok ? null : resultado.error);
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
  }, [soloPendientes]);

  // Marca como leído o pendiente y actualiza la tarjeta sin recargar.
  async function alternarLeido(m) {
    const resultado = await marcarLeido(m.id, !m.leido);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setMensajes((lista) =>
      soloPendientes && resultado.mensaje.leido
        ? lista.filter((x) => x.id !== m.id)
        : lista.map((x) => (x.id === m.id ? resultado.mensaje : x)),
    );
  }

  const pendientes = mensajes.filter((m) => !m.leido).length;

  return (
    <>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
        <h1 className="h3 mb-0">Mensajes de contacto</h1>
        <div className="form-check form-switch">
          <input id="solo-pendientes" type="checkbox" className="form-check-input" checked={soloPendientes}
            onChange={(e) => {
              setCargando(true);
              setSoloPendientes(e.target.checked);
            }} />
          <label htmlFor="solo-pendientes" className="form-check-label">
            Solo sin leer
          </label>
        </div>
      </div>

      {error && <Alerta tipo="danger">{error}</Alerta>}
      {cargando && <p className="text-body-secondary">Cargando mensajes...</p>}
      {!cargando && mensajes.length === 0 && <p className="text-body-secondary">No hay mensajes para mostrar.</p>}
      {!cargando && mensajes.length > 0 && (
        <p className="small text-body-secondary">
          {mensajes.length} mensajes · {pendientes} sin leer
        </p>
      )}

      <div className="row g-3">
        {mensajes.map((m) => (
          <div key={m.id} className="col-12 col-xl-6">
            <article className={`card h-100 ${m.leido ? '' : 'border-primary shadow-sm'}`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h2 className="h6 mb-0">{m.asunto}</h2>
                    <p className="small text-body-secondary mb-0">
                      {m.nombre} · <a href={`mailto:${m.correo}`}>{m.correo}</a>
                    </p>
                  </div>
                  <span className={`badge ${m.leido ? 'text-bg-light' : 'text-bg-primary'}`}>
                    {m.leido ? 'Leído' : 'Nuevo'}
                  </span>
                </div>
                <p className="mb-2">{m.mensaje}</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="small text-body-secondary">{formatearFecha(m.creado_en)}</span>
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => alternarLeido(m)}>
                    {m.leido ? 'Marcar como pendiente' : 'Marcar como leído'}
                  </button>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </>
  );
}
