// Página de reportes: atenciones por período, estado y nutricionista, tasa de inasistencia,
// ingresos por servicio y descarga en CSV. Los datos vienen del backend (GET /api/reportes/citas).
import { useEffect, useState } from 'react';
import Alerta from '../../components/atoms/Alerta';
import { listarNutricionistas } from '../../services/nutricionistaService';
import { aCSV, formatearCLP, obtenerReporteCitas } from '../../services/reporteService';

// Barra horizontal simple con Bootstrap (sin librerías de gráficos).
function Barras({ titulo, filas, formato = (f) => f.cantidad, valor = (f) => f.cantidad }) {
  const maximo = Math.max(1, ...filas.map(valor));
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body">
        <h2 className="h6">{titulo}</h2>
        {filas.length === 0 && <p className="small text-body-secondary mb-0">Sin datos en este período.</p>}
        {filas.map((f) => (
          <div key={f.etiqueta} className="mb-2">
            <div className="d-flex justify-content-between small">
              <span className="text-capitalize">{f.etiqueta}</span>
              <span className="fw-semibold">{formato(f)}</span>
            </div>
            <div className="progress" role="progressbar" aria-label={f.etiqueta} aria-valuenow={valor(f)}
              aria-valuemin={0} aria-valuemax={maximo} style={{ height: 8 }}>
              <div className="progress-bar" style={{ width: `${(valor(f) / maximo) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Tarjeta con un número.
function Indicador({ titulo, valor, detalle }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card shadow-sm h-100">
        <div className="card-body">
          <p className="small text-body-secondary mb-1">{titulo}</p>
          <p className="h3 mb-0">{valor}</p>
          {detalle && <p className="small text-body-secondary mb-0">{detalle}</p>}
        </div>
      </div>
    </div>
  );
}

const SIN_FILTROS = { desde: '', hasta: '', nutricionistaId: '' };

export default function Reportes() {
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [nutricionistas, setNutricionistas] = useState([]);
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Lista de profesionales para el filtro (GET /api/nutricionistas).
  useEffect(() => {
    listarNutricionistas()
      .then((lista) => setNutricionistas(Array.isArray(lista) ? lista : []))
      .catch(() => setNutricionistas([]));
  }, []);

  // Cada vez que cambia un filtro se vuelve a pedir el reporte, sin recargar la página.
  useEffect(() => {
    let vigente = true;
    obtenerReporteCitas(filtros).then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setReporte(resultado.datos);
        setError(null);
      } else {
        setError(resultado.error);
      }
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
  }, [filtros]);

  function cambiarFiltro(evento) {
    setCargando(true);
    setFiltros({ ...filtros, [evento.target.name]: evento.target.value });
  }

  function limpiarFiltros() {
    setCargando(true);
    setFiltros(SIN_FILTROS);
  }

  // Arma un archivo CSV con las citas del período y lo descarga.
  function descargarCSV() {
    const filas = reporte.citas.map((c) => ({
      numero: c.id,
      fecha: c.fecha,
      hora: c.hora,
      paciente: c.paciente,
      servicio: c.servicio,
      nutricionista: c.nutricionista,
      estado: c.estado,
      total: c.precio,
    }));
    // BOM para que Excel reconozca los acentos.
    const blob = new Blob(['﻿' + aCSV(filas)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'reporte-citas.csv';
    enlace.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <h1 className="h3 mb-0">Reportes de atención</h1>
        <button type="button" className="btn btn-outline-primary text-nowrap" onClick={descargarCSV}
          disabled={!reporte?.citas?.length}>
          Descargar CSV
        </button>
      </div>

      <form className="row g-2 mb-3" onSubmit={(e) => e.preventDefault()} aria-label="Filtros del reporte">
        <div className="col-6 col-md-3">
          <label htmlFor="rep-desde" className="form-label small mb-1">Desde</label>
          <input id="rep-desde" name="desde" type="date" className="form-control" value={filtros.desde}
            onChange={cambiarFiltro} />
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="rep-hasta" className="form-label small mb-1">Hasta</label>
          <input id="rep-hasta" name="hasta" type="date" className="form-control" value={filtros.hasta}
            onChange={cambiarFiltro} />
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="rep-nutricionista" className="form-label small mb-1">Nutricionista</label>
          <select id="rep-nutricionista" name="nutricionistaId" className="form-select" value={filtros.nutricionistaId}
            onChange={cambiarFiltro}>
            <option value="">Todos los nutricionistas</option>
            {nutricionistas.map((n) => (
              <option key={n.id} value={n.id}>
                {n.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12 col-md-2 d-flex align-items-end">
          <button type="button" className="btn btn-outline-secondary w-100" onClick={limpiarFiltros}>
            Limpiar
          </button>
        </div>
      </form>

      {error && <Alerta tipo="danger">{error}</Alerta>}
      {cargando && !reporte && <p className="text-body-secondary">Cargando reporte...</p>}

      {reporte && (
        <>
          <div className="row g-3 mb-3">
            <Indicador titulo="Atenciones" valor={reporte.total_citas} detalle="Citas en el período" />
            <Indicador titulo="Inasistencias" valor={reporte.inasistencias}
              detalle={`Tasa: ${reporte.tasa_inasistencia}%`} />
            <Indicador titulo="Ingresos" valor={formatearCLP(reporte.ingresos)} detalle="Sin canceladas ni inasistencias" />
            <Indicador titulo="Ticket promedio"
              valor={formatearCLP(reporte.total_citas ? reporte.ingresos / reporte.total_citas : 0)} />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-6">
              <Barras titulo="Atenciones por mes" filas={reporte.por_mes} />
            </div>
            <div className="col-12 col-lg-6">
              <Barras titulo="Citas por estado" filas={reporte.por_estado}
                formato={(f) => `${f.cantidad} (${f.porcentaje}%)`} />
            </div>
            <div className="col-12 col-lg-6">
              <Barras titulo="Distribución por nutricionista" filas={reporte.por_nutricionista}
                formato={(f) => `${f.cantidad} · ${f.tasa_inasistencia}% inasistencia`} />
            </div>
            <div className="col-12 col-lg-6">
              <Barras titulo="Ingresos por servicio" filas={reporte.ingresos_por_servicio} valor={(f) => f.monto}
                formato={(f) => formatearCLP(f.monto)} />
            </div>
          </div>
          <p className="small text-body-secondary">
            Los reportes muestran solo datos administrativos (cantidades, estados y montos), sin información clínica de
            los pacientes.
          </p>
        </>
      )}
    </>
  );
}
