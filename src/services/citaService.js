import { api } from './api';

const CLAVE_EN_CURSO = 'citaEnCurso'


export async function obtenerCitas() {
  const respuesta = await api.get('/citas');
  return respuesta.data;
}


export async function obtenerCita(id) {
  const respuesta = await api.get('/citas/' + id);
  return respuesta.data;
}


export async function guardarCita(cita) {
  const datos = {
    servicioId: Number(cita.servicioId),
    nutricionistaId: cita.nutricionistaId,
    fecha: cita.fecha,
    hora: cita.hora,
  };

  const respuesta = await api.post('/citas', datos);
  return respuesta.data;
}


export async function cancelarCita(id) {
  const respuesta = await api.delete('/citas/' + id)
  return respuesta.data
}

export async function reprogramarCita(id, fecha, hora) {
  const respuesta = await api.patch(
    '/citas/' + id + '/reprogramar',
    {
      fecha,
      hora,
    },
  )

  return respuesta.data
}

export async function cambiarEstadoCita(id, estado) {
  const respuesta = await api.patch(
    '/citas/' + id + '/estado',
    {
      estado,
    },
  )

  return respuesta.data
}

export function obtenerCitaEnCurso() {
  const guardado = localStorage.getItem(CLAVE_EN_CURSO)
  if (guardado === null) {
    return null
  }
  return JSON.parse(guardado)
}

export function guardarCitaEnCurso(cita) {
  localStorage.setItem(CLAVE_EN_CURSO, JSON.stringify(cita))
}

export function limpiarCitaEnCurso() {
  localStorage.removeItem(CLAVE_EN_CURSO)
}