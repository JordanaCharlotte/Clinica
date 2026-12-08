// Reportes del panel admin. Los números se calculan en el backend con consultas SQL
// sobre la base de datos real (GET /api/reportes/...). Aquí solo se piden y se dan formato.
import { api } from './api';

// Muestra un número como peso chileno: 35000 -> $35.000
export function formatearCLP(monto) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(
    Number(monto) || 0,
  );
}

// Convierte un error de axios en un mensaje para mostrar en pantalla.
function mensajeDeError(error) {
  if (!error?.response) return 'No fue posible conectar con el backend.';
  const datos = error.response.data ?? {};
  if (datos.errores) return Object.values(datos.errores)[0];
  return datos.error ?? 'No se pudo cargar el reporte.';
}

// GET /api/reportes/resumen: totales del Dashboard y últimas solicitudes.
export async function obtenerResumen() {
  try {
    const respuesta = await api.get('/reportes/resumen');
    return { ok: true, datos: respuesta.data };
  } catch (error) {
    return { ok: false, error: mensajeDeError(error) };
  }
}

// Quita los filtros vacíos para no mandar "?desde=&hasta=" al backend.
export function limpiarFiltros(filtros = {}) {
  return Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
}

// GET /api/reportes/citas?desde=&hasta=&nutricionistaId=
export async function obtenerReporteCitas(filtros = {}) {
  try {
    const respuesta = await api.get('/reportes/citas', { params: limpiarFiltros(filtros) });
    return { ok: true, datos: respuesta.data };
  } catch (error) {
    return { ok: false, error: mensajeDeError(error) };
  }
}

// Convierte filas [{...}] a CSV (separador ; para que Excel en español lo abra bien).
export function aCSV(filas) {
  if (!filas.length) return '';
  const columnas = Object.keys(filas[0]);
  const escapar = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [columnas.map(escapar).join(';'), ...filas.map((f) => columnas.map((c) => escapar(f[c])).join(';'))].join('\n');
}
