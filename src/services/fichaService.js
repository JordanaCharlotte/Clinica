// Datos clínicos (ficha, mediciones y plan alimenticio) contra la API REST: /api/pacientes/...
// El backend decide quién puede ver o editar: el paciente solo lo suyo y el nutricionista solo a sus pacientes.
import { api } from './api';

// Convierte un error de axios en { ok: false, error, errores, estado } para mostrarlo en pantalla.
function errorDeApi(error, mensajePorDefecto) {
  if (!error?.response) return { ok: false, error: 'No fue posible conectar con el backend.' };
  const { status, data = {} } = error.response;
  if (data.errores) {
    return { ok: false, estado: status, errores: data.errores, error: Object.values(data.errores)[0] };
  }
  return { ok: false, estado: status, error: data.error ?? mensajePorDefecto };
}

// GET /api/pacientes (rol nutricionista): sus pacientes.
export async function obtenerMisPacientes() {
  try {
    const respuesta = await api.get('/pacientes');
    return { ok: true, pacientes: Array.isArray(respuesta.data) ? respuesta.data : [] };
  } catch (error) {
    return { ...errorDeApi(error, 'No se pudieron cargar tus pacientes.'), pacientes: [] };
  }
}

// GET /api/pacientes/:id/ficha: ficha, mediciones, plan vigente y progreso.
export async function obtenerFicha(pacienteId) {
  try {
    const respuesta = await api.get(`/pacientes/${pacienteId}/ficha`);
    return { ok: true, datos: respuesta.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo cargar la ficha.');
  }
}

// PUT /api/pacientes/:id/ficha (su nutricionista).
export async function guardarFicha(pacienteId, datos) {
  try {
    const respuesta = await api.put(`/pacientes/${pacienteId}/ficha`, datos);
    return { ok: true, ficha: respuesta.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo guardar la ficha.');
  }
}

// POST /api/pacientes/:id/mediciones (su nutricionista).
export async function registrarMedicion(pacienteId, datos) {
  try {
    const respuesta = await api.post(`/pacientes/${pacienteId}/mediciones`, datos);
    return { ok: true, medicion: respuesta.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo registrar la medición.');
  }
}

// POST /api/pacientes/:id/plan (su nutricionista): el plan nuevo pasa a ser el vigente.
export async function registrarPlan(pacienteId, datos) {
  try {
    const respuesta = await api.post(`/pacientes/${pacienteId}/plan`, datos);
    return { ok: true, plan: respuesta.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo registrar el plan.');
  }
}
