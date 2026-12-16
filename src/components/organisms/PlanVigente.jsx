// Plan alimenticio vigente y, plegados, los planes anteriores.
import { formatearFecha } from '../../utils/fichaClinica';

function DetallePlan({ plan }) {
  return (
    <>
      <p className="fw-semibold mb-1">{plan.objetivo}</p>
      <p className="mb-2" style={{ whiteSpace: 'pre-line' }}>{plan.indicaciones}</p>
      <p className="small text-body-secondary mb-0">
        Vigente desde {formatearFecha(plan.vigente_desde)}
        {plan.nutricionista ? ` · ${plan.nutricionista}` : ''}
      </p>
    </>
  );
}

export default function PlanVigente({ plan, anteriores = [] }) {
  if (!plan) return <p className="text-body-secondary mb-0">Todavía no hay un plan alimenticio.</p>;
  return (
    <>
      <DetallePlan plan={plan} />
      {anteriores.length > 0 && (
        <details className="mt-3">
          <summary className="small">Planes anteriores ({anteriores.length})</summary>
          {anteriores.map((p) => (
            <div key={p.id} className="border-start ps-3 mt-2">
              <DetallePlan plan={p} />
            </div>
          ))}
        </details>
      )}
    </>
  );
}
