// Formulario para registrar una medición (peso, talla y cintura) en la sesión.
import { useState } from 'react';
import Alerta from '../atoms/Alerta';
import CampoFormulario from '../molecules/CampoFormulario';
import useFormulario from '../../hooks/useFormulario';
import { formatearNumero, hoyEnChile, validarMedicion } from '../../utils/fichaClinica';

export default function FormularioMedicion({ tallaAnterior, onGuardar }) {
  const inicial = { fecha: hoyEnChile(), pesoKg: '', tallaCm: tallaAnterior ?? '', cinturaCm: '', notas: '' };
  const { valores, errores, setErrores, manejarCambio, manejarBlur, validarTodo, reiniciar } = useFormulario(
    inicial,
    (datos) => validarMedicion(datos),
  );
  const [mensaje, setMensaje] = useState(null);
  const [guardando, setGuardando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setMensaje(null);
    if (!validarTodo()) return;
    setGuardando(true);
    const resultado = await onGuardar(valores);
    setGuardando(false);
    if (resultado.ok) {
      setMensaje({ tipo: 'success', texto: `Medición registrada. IMC: ${formatearNumero(resultado.medicion.imc)}.` });
      reiniciar({ ...inicial, tallaCm: valores.tallaCm });
    } else {
      if (resultado.errores) setErrores(resultado.errores);
      setMensaje({ tipo: 'danger', texto: resultado.error });
    }
  }

  return (
    <form onSubmit={enviar} noValidate aria-label="Nueva medición">
      {mensaje && <Alerta tipo={mensaje.tipo} onCerrar={() => setMensaje(null)}>{mensaje.texto}</Alerta>}
      <div className="row g-0 g-md-3">
        <div className="col-12 col-md-6">
          <CampoFormulario id="med-fecha" name="fecha" type="date" label="Fecha" value={valores.fecha} max={hoyEnChile()}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.fecha} required />
        </div>
        <div className="col-6 col-md-3">
          <CampoFormulario id="med-peso" name="pesoKg" label="Peso (kg)" inputMode="decimal" value={valores.pesoKg}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.pesoKg} required placeholder="72,5" />
        </div>
        <div className="col-6 col-md-3">
          <CampoFormulario id="med-talla" name="tallaCm" label="Talla (cm)" inputMode="decimal" value={valores.tallaCm}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.tallaCm} required placeholder="165" />
        </div>
        <div className="col-6 col-md-3">
          <CampoFormulario id="med-cintura" name="cinturaCm" label="Cintura (cm)" inputMode="decimal" value={valores.cinturaCm}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.cinturaCm} placeholder="Opcional" />
        </div>
        <div className="col-12 col-md-9">
          <CampoFormulario id="med-notas" name="notas" label="Notas" value={valores.notas} maxLength={300}
            onChange={manejarCambio} onBlur={manejarBlur} error={errores.notas} />
        </div>
      </div>
      <button type="submit" className="btn btn-primary" disabled={guardando}>
        {guardando ? 'Guardando...' : 'Registrar medición'}
      </button>
    </form>
  );
}
