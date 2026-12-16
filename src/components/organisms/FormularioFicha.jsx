// Formulario de la ficha clínica (lo usa el nutricionista). Valida en React y el backend vuelve a validar.
import { useState } from 'react';
import Alerta from '../atoms/Alerta';
import CampoFormulario from '../molecules/CampoFormulario';
import useFormulario from '../../hooks/useFormulario';
import { validarFicha } from '../../utils/fichaClinica';

export default function FormularioFicha({ ficha, onGuardar }) {
  const { valores, errores, setErrores, manejarCambio, manejarBlur, validarTodo } = useFormulario(
    { objetivo: ficha?.objetivo ?? '', antecedentes: ficha?.antecedentes ?? '', observaciones: ficha?.observaciones ?? '' },
    validarFicha,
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
    if (resultado.ok) setMensaje({ tipo: 'success', texto: 'Ficha guardada.' });
    else {
      if (resultado.errores) setErrores(resultado.errores);
      setMensaje({ tipo: 'danger', texto: resultado.error });
    }
  }

  return (
    <form onSubmit={enviar} noValidate aria-label="Ficha clínica">
      {mensaje && <Alerta tipo={mensaje.tipo} onCerrar={() => setMensaje(null)}>{mensaje.texto}</Alerta>}
      <CampoFormulario id="ficha-objetivo" name="objetivo" label="Objetivo del tratamiento" value={valores.objetivo}
        onChange={manejarCambio} onBlur={manejarBlur} error={errores.objetivo} required maxLength={120} />
      <CampoFormulario id="ficha-antecedentes" name="antecedentes" type="textarea" label="Antecedentes" rows={3}
        value={valores.antecedentes} onChange={manejarCambio} onBlur={manejarBlur} error={errores.antecedentes}
        maxLength={1000} ayuda="Enfermedades, alergias, medicamentos o hábitos relevantes." />
      <CampoFormulario id="ficha-observaciones" name="observaciones" type="textarea" label="Observaciones" rows={2}
        value={valores.observaciones} onChange={manejarCambio} onBlur={manejarBlur} error={errores.observaciones}
        maxLength={1000} />
      <button type="submit" className="btn btn-primary" disabled={guardando}>
        {guardando ? 'Guardando...' : 'Guardar ficha'}
      </button>
    </form>
  );
}
