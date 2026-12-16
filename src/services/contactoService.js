// Mensajes del formulario de contacto, contra la API REST (/api/contacto).
import { api } from './api';

// Convierte un error de axios en { ok: false, error, campo } para mostrarlo en pantalla.
function errorDeApi(error, mensajePorDefecto) {
  if (!error?.response) return { ok: false, error: 'No fue posible conectar con el backend.' };
  const datos = error.response.data ?? {};
  if (datos.errores) {
    const [campo, mensaje] = Object.entries(datos.errores)[0] ?? [];
    return { ok: false, error: mensaje ?? mensajePorDefecto, campo };
  }
  return { ok: false, error: datos.error ?? mensajePorDefecto };
}

// POST /api/contacto (público). El backend vuelve a validar los datos.
export async function enviarMensaje(datos) {
  try {
    const respuesta = await api.post('/contacto', datos);
    return { ok: true, id: respuesta.data.id };
  } catch (error) {
    return errorDeApi(error, 'No se pudo enviar tu mensaje. Intenta nuevamente.');
  }
}

// GET /api/contacto (solo admin). soloPendientes = true trae solo los no leídos.
export async function listarMensajes(soloPendientes = false) {
  try {
    const respuesta = await api.get('/contacto', { params: soloPendientes ? { pendientes: true } : {} });
    return { ok: true, mensajes: Array.isArray(respuesta.data) ? respuesta.data : [] };
  } catch (error) {
    return { ...errorDeApi(error, 'No se pudieron cargar los mensajes.'), mensajes: [] };
  }
}

// PATCH /api/contacto/:id (solo admin): marca el mensaje como leído o pendiente.
export async function marcarLeido(id, leido = true) {
  try {
    const respuesta = await api.patch('/contacto/' + id, { leido });
    return { ok: true, mensaje: respuesta.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo actualizar el mensaje.');
  }
}
