// Página /mi-progreso (rol paciente): su ficha, sus mediciones, su progreso y su plan alimenticio.
// Solo lectura: los datos los registra su nutricionista. El backend no deja ver la ficha de otro paciente.
import { useEffect, useState } from 'react';
import Alerta from '../components/atoms/Alerta';
import PlanVigente from '../components/organisms/PlanVigente';
import ResumenProgreso from '../components/organisms/ResumenProgreso';
import TablaMediciones from '../components/organisms/TablaMediciones';
import { useAuth } from '../context/AuthContext';
import { obtenerFicha } from '../services/fichaService';

export default function MiProgreso() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    obtenerFicha(usuario.id).then((resultado) => {
      if (resultado.ok) setDatos(resultado.datos);
      else setError(resultado.error);
    });
  }, [usuario.id]);

  return (
    <section className="container py-4">
      <h1 className="h3">Mi progreso</h1>
      <p className="text-body-secondary">Tus mediciones y tu plan, registrados por tu nutricionista en cada sesión.</p>

      {error && <Alerta tipo="danger">{error}</Alerta>}
      {!datos && !error && <p className="text-body-secondary">Cargando tu ficha...</p>}

      {datos && (
        <>
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h2 className="h5">Resumen</h2>
              <ResumenProgreso progreso={datos.progreso} mediciones={datos.mediciones} />
            </div>
          </div>
          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h5">Mi plan alimenticio</h2>
                  <PlanVigente plan={datos.plan_vigente} anteriores={datos.planes_anteriores} />
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h5">Mi objetivo</h2>
                  {datos.ficha ? (
                    <>
                      <p className="mb-1">{datos.ficha.objetivo}</p>
                      <p className="small text-body-secondary mb-0">{datos.ficha.nutricionista}</p>
                    </>
                  ) : (
                    <p className="text-body-secondary mb-0">Tu nutricionista completará tu ficha en tu primera sesión.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="card shadow-sm mt-4">
            <div className="card-body">
              <h2 className="h5">Mis mediciones</h2>
              <TablaMediciones mediciones={datos.mediciones} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
