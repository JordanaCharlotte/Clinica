// Formulario de contacto. Si hay sesión, el nombre y correo ya vienen llenos.
import { useState } from 'react';
import CampoFormulario from '../molecules/CampoFormulario';
import Alerta from '../atoms/Alerta';
import { useAuth } from '../../context/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { ASUNTOS_CONTACTO, MAX_MENSAJE, sugerirCorreo, validarContacto } from '../../utils/validaciones';

// onEnviar(datos) se recibe por props: la página decide qué hacer con el mensaje.
// Debe devolver { ok, error, campo } (por ejemplo, la respuesta del backend).
export default function ContactoForm({ onEnviar }) {
  const { usuario } = useAuth();
  const [enviado, setEnviado] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const inicial = {
    nombre: usuario ? `${usuario.nombre}` : '',
    correo: usuario?.correo ?? '',
    asunto: '',
    mensaje: '',
  };
  const { valores, setValores, errores, setErrores, manejarCambio, manejarBlur, validarTodo, reiniciar } = useFormulario(
    inicial,
    validarContacto,
  );
  const sugerencia = sugerirCorreo(valores.correo);
  const caracteres = valores.mensaje.length;

  // Si está todo bien, envía el mensaje. Solo muestra el aviso de éxito si el backend lo guardó;
  // si responde un error, lo muestra y marca el campo que falló.
  async function manejarEnvio(evento) {
    evento.preventDefault();
    setEnviado(false);
    setErrorEnvio(null);
    if (!validarTodo()) return;
    setEnviando(true);
    const resultado = (await onEnviar?.({ ...valores, mensaje: valores.mensaje.trim() })) ?? { ok: true };
    setEnviando(false);
    if (!resultado.ok) {
      setErrorEnvio(resultado.error);
      if (resultado.campo) setErrores({ ...errores, [resultado.campo]: resultado.error });
      return;
    }
    setEnviado(true);
    reiniciar(inicial);
  }

  return (
    <form onSubmit={manejarEnvio} noValidate aria-label="Formulario de contacto">
      {enviado && (
        <Alerta tipo="success" onCerrar={() => setEnviado(false)}>
          Recibimos tu mensaje. Te responderemos al correo indicado en un máximo de 48 horas hábiles.
        </Alerta>
      )}
      {errorEnvio && (
        <Alerta tipo="danger" onCerrar={() => setErrorEnvio(null)}>
          {errorEnvio}
        </Alerta>
      )}
      <div className="row g-0 g-md-3">
        <div className="col-12 col-md-6">
          <CampoFormulario id="contacto-nombre" name="nombre" label="Nombre" value={valores.nombre}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.nombre} autoComplete="name" required />
        </div>
        <div className="col-12 col-md-6">
          <CampoFormulario id="contacto-correo" name="correo" type="email" label="Correo electrónico"
            value={valores.correo} onChange={manejarCambio} onBlur={manejarBlur} error={errores.correo}
            sugerencia={sugerencia} onAceptarSugerencia={() => setValores({ ...valores, correo: sugerencia })}
            autoComplete="email" required />
        </div>
      </div>
      <CampoFormulario id="contacto-asunto" name="asunto" type="select" label="Asunto" value={valores.asunto}
        onChange={manejarCambio} onBlur={manejarBlur} error={errores.asunto} opciones={ASUNTOS_CONTACTO} required />
      <CampoFormulario id="contacto-mensaje" name="mensaje" type="textarea" label="Mensaje" value={valores.mensaje}
        onChange={manejarCambio} onBlur={manejarBlur} error={errores.mensaje} maxLength={MAX_MENSAJE}
        ayuda={`${caracteres}/${MAX_MENSAJE} caracteres (mínimo 10).`} required />
      <button type="submit" className="btn btn-primary" disabled={enviando}>
        {enviando ? 'Enviando...' : 'Enviar mensaje'}
      </button>
    </form>
  );
}
