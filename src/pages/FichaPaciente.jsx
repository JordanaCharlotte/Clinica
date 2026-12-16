// Página /pacientes/:id (rol nutricionista): ficha clínica, mediciones, progreso y plan alimenticio
// de uno de sus pacientes. Cada vez que se guarda algo se vuelve a pedir la ficha, así la vista se actualiza sola.
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alerta from '../components/atoms/Alerta';
import FormularioFicha from '../components/organisms/FormularioFicha';
import FormularioMedicion from '../components/organisms/FormularioMedicion';
import FormularioPlan from '../components/organisms/FormularioPlan';
import PlanVigente from '../components/organisms/PlanVigente';
import ResumenProgreso from '../components/organisms/ResumenProgreso';
import TablaMediciones from '../components/organisms/TablaMediciones';
import * as fichaService from '../services/fichaService';

function Tarjeta({ titulo, children }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h5 mb-3">{titulo}</h2>
        {children}
      </div>
    </div>
  );
}

export default function FichaPaciente() {
  const { id } = useParams();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  // Aplica la respuesta de GET /api/pacientes/:id/ficha.
  const aplicar = useCallback((resultado) => {
    if (resultado.ok) {
      setDatos(resultado.datos);
      setError(null);
    } else {
      setError(resultado.error);
    }
  }, []);

  const cargar = useCallback(async () => aplicar(await fichaService.obtenerFicha(id)), [id, aplicar]);

  useEffect(() => {
    fichaService.obtenerFicha(id).then(aplicar);
  }, [id, aplicar]);

  // Guarda y, si salió bien, recarga la ficha para ver el cambio sin recargar la página.
  function guardarYRecargar(operacion) {
    return async (valores) => {
      const resultado = await operacion(id, valores);
      if (resultado.ok) await cargar();
      return resultado;
    };
  }

  if (error) {
    return (
      <section className="container py-4">
        <Alerta tipo="danger">{error}</Alerta>
        <Link to="/pacientes" className="btn btn-outline-primary">Volver a mis pacientes</Link>
      </section>
    );
  }
  if (!datos) return <p className="container py-5 text-center">Cargando ficha...</p>;

  const { paciente, ficha, mediciones, plan_vigente: plan, planes_anteriores: anteriores, progreso } = datos;
  const ultimaTalla = mediciones.length ? mediciones[mediciones.length - 1].talla_cm : '';

  return (
    <section className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/pacientes">Mis pacientes</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{paciente.nombre} {paciente.apellidos}</li>
        </ol>
      </nav>
      <h1 className="h3 mb-1">{paciente.nombre} {paciente.apellidos}</h1>
      <p className="text-body-secondary">{paciente.correo}{paciente.telefono ? ` · ${paciente.telefono}` : ''}</p>

      <Tarjeta titulo="Progreso">
        <ResumenProgreso progreso={progreso} mediciones={mediciones} />
      </Tarjeta>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <Tarjeta titulo="Ficha clínica">
            <FormularioFicha ficha={ficha}
              onGuardar={guardarYRecargar(fichaService.guardarFicha)} />
          </Tarjeta>
        </div>
        <div className="col-12 col-lg-6">
          <Tarjeta titulo="Nueva medición">
            <FormularioMedicion tallaAnterior={ultimaTalla}
              onGuardar={guardarYRecargar(fichaService.registrarMedicion)} />
          </Tarjeta>
        </div>
      </div>

      <Tarjeta titulo={`Historial de mediciones (${mediciones.length})`}>
        <TablaMediciones mediciones={mediciones} />
      </Tarjeta>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <Tarjeta titulo="Plan alimenticio vigente">
            <PlanVigente plan={plan} anteriores={anteriores} />
          </Tarjeta>
        </div>
        <div className="col-12 col-lg-6">
          <Tarjeta titulo="Nuevo plan alimenticio">
            <FormularioPlan onGuardar={guardarYRecargar(fichaService.registrarPlan)} />
          </Tarjeta>
        </div>
      </div>
    </section>
  );
}
