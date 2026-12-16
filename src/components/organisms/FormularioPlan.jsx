// Formulario para registrar un plan alimenticio nuevo (reemplaza al vigente; el anterior queda en el historial).
import { useState } from 'react';
import Alerta from '../atoms/Alerta';
import CampoFormulario from '../molecules/CampoFormulario';
import useFormulario from '../../hooks/useFormulario';
import { validarPlan } from '../../utils/fichaClinica';

const VACIO = { objetivo: '', indicaciones: '' };

export default function FormularioPlan({ onGuardar }) {
  const { valores, errores, setErrores, manejarCambio, manejarBlur, validarTodo, reiniciar } = useFormulario(
    VACIO,
    validarPlan,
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
      setMensaje({ tipo: 'success', texto: 'Plan registrado. Ahora es el plan vigente.' });
      reiniciar(VACIO);
    } else {
      if (resultado.errores) setErrores(resultado.errores);
      setMensaje({ tipo: 'danger', texto: resultado.error });
    }
  }

  return (
    <form onSubmit={enviar} noValidate aria-label="Nuevo plan alimenticio">
      {mensaje && <Alerta tipo={mensaje.tipo} onCerrar={() => setMensaje(null)}>{mensaje.texto}</Alerta>}
      <CampoFormulario id="plan-objetivo" name="objetivo" label="Objetivo del plan" value={valores.objetivo}
        onChange={manejarCambio} onBlur={manejarBlur} error={errores.objetivo} required maxLength={120} />
      <CampoFormulario id="plan-indicaciones" name="indicaciones" type="textarea" label="Indicaciones" rows={5}
        value={valores.indicaciones} onChange={manejarCambio} onBlur={manejarBlur} error={errores.indicaciones}
        required maxLength={2000} ayuda="Comidas, porciones, horarios y recomendaciones." />
      <button type="submit" className="btn btn-primary" disabled={guardando}>
        {guardando ? 'Guardando...' : 'Registrar plan'}
      </button>
    </form>
  );
}
