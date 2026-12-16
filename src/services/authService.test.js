// Pruebas del authService. Desde la evaluación 3 los usuarios viven en el backend,
// así que la API (axios) se reemplaza por un mock: las pruebas no necesitan el servidor
// y se puede controlar qué responde en cada caso (éxito, 401, 403, 409, sin conexión).
import { beforeEach, describe, expect, it, vi } from 'vitest';

// vi.hoisted crea el mock antes de que vi.mock (que se eleva al inicio del archivo) lo use.
const { apiFalsa } = vi.hoisted(() => ({
  apiFalsa: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));
vi.mock('./api', () => ({ api: apiFalsa }));

import * as auth from './authService';

// Arma un error como el que entrega axios cuando el backend responde con un código de error.
function errorHttp(status, data) {
  return Object.assign(new Error('HTTP ' + status), { response: { status, data } });
}

const admin = { id: 1, run: '11.111.111-1', nombre: 'Admin', apellidos: 'Clínica', correo: 'admin@clinica.cl', rol: 'admin' };
const camila = { id: 2, run: '12.345.678-5', nombre: 'Camila', apellidos: 'Rojas', correo: 'camila@correo.cl', rol: 'cliente' };

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('inicio y cierre de sesión', () => {
    it('inicia sesión, guarda el token JWT y una sesión sin contraseña', async () => {
      apiFalsa.post.mockResolvedValue({ data: { ok: true, usuario: { ...admin, password_hash: 'x' }, token: 'jwt-123' } });

      const resultado = await auth.iniciarSesion('admin@clinica.cl', 'Admin123');

      expect(apiFalsa.post).toHaveBeenCalledWith('/auth/login', { correo: 'admin@clinica.cl', password: 'Admin123' });
      expect(resultado.ok).toBe(true);
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBe('jwt-123');
      const sesion = JSON.parse(localStorage.getItem(auth.CLAVE_SESION));
      expect(sesion).not.toHaveProperty('password');
      expect(sesion).not.toHaveProperty('password_hash');
      expect(auth.esAdmin()).toBe(true);
    });

    it('rechaza credenciales incorrectas con el mensaje genérico del backend (401)', async () => {
      apiFalsa.post.mockRejectedValue(errorHttp(401, { ok: false, error: 'Correo o contraseña incorrectos.' }));

      const resultado = await auth.iniciarSesion('admin@clinica.cl', 'malaClave1');

      expect(resultado).toEqual({ ok: false, error: 'Correo o contraseña incorrectos.' });
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBeNull();
    });

    it('avisa cuando la cuenta está desactivada (403)', async () => {
      apiFalsa.post.mockRejectedValue(errorHttp(403, { error: 'Tu cuenta está desactivada. Contacta a la clínica.' }));
      const resultado = await auth.iniciarSesion('camila@correo.cl', 'Cliente123');
      expect(resultado.error).toContain('desactivada');
    });

    it('avisa cuando no hay conexión con el backend', async () => {
      apiFalsa.post.mockRejectedValue(new Error('Network Error'));
      const resultado = await auth.iniciarSesion('admin@clinica.cl', 'Admin123');
      expect(resultado).toEqual({ ok: false, error: 'No fue posible conectar con el backend.' });
    });

    it('cerrarSesion borra la sesión y el token', () => {
      localStorage.setItem(auth.CLAVE_TOKEN, 'jwt-123');
      localStorage.setItem(auth.CLAVE_SESION, JSON.stringify(admin));
      auth.cerrarSesion();
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBeNull();
      expect(auth.obtenerSesion()).toBeNull();
    });

    it('sin token no hay sesión, aunque quede una sesión guardada', () => {
      localStorage.setItem(auth.CLAVE_SESION, JSON.stringify(admin));
      expect(auth.obtenerSesion()).toBeNull();
    });

    it('obtenerUsuarioActual confirma la sesión con GET /auth/me al recargar', async () => {
      localStorage.setItem(auth.CLAVE_TOKEN, 'jwt-123');
      apiFalsa.get.mockResolvedValue({ data: camila });
      const resultado = await auth.obtenerUsuarioActual();
      expect(apiFalsa.get).toHaveBeenCalledWith('/auth/me');
      expect(resultado.usuario.correo).toBe('camila@correo.cl');
    });

    it('renovarToken reemplaza el token por uno nuevo', async () => {
      localStorage.setItem(auth.CLAVE_TOKEN, 'jwt-viejo');
      apiFalsa.post.mockResolvedValue({ data: { ok: true, usuario: camila, token: 'jwt-nuevo' } });
      const resultado = await auth.renovarToken();
      expect(apiFalsa.post).toHaveBeenCalledWith('/auth/renovar');
      expect(resultado.ok).toBe(true);
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBe('jwt-nuevo');
    });
  });

  describe('registro', () => {
    it('registra la cuenta y deja la sesión iniciada con el token que entrega el backend', async () => {
      apiFalsa.post.mockResolvedValue({ status: 201, data: { ok: true, usuario: camila, token: 'jwt-nuevo' } });
      const resultado = await auth.registrarUsuario({ correo: 'camila@correo.cl', password: 'Cliente123' });
      expect(resultado.ok).toBe(true);
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBe('jwt-nuevo');
      expect(auth.obtenerSesion().rol).toBe('cliente');
    });

    it('si el correo ya existe (409) indica el campo para marcarlo en el formulario', async () => {
      apiFalsa.post.mockRejectedValue(errorHttp(409, { ok: false, error: 'Ya existe una cuenta con ese correo.', campo: 'correo' }));
      const resultado = await auth.registrarUsuario({ correo: 'camila@correo.cl' });
      expect(resultado).toMatchObject({ ok: false, campo: 'correo', estado: 409 });
    });

    it('si el backend rechaza un dato (400) devuelve el primer error y su campo', async () => {
      apiFalsa.post.mockRejectedValue(errorHttp(400, { errores: { run: 'El RUN no es válido.' } }));
      const resultado = await auth.registrarUsuario({ run: '1-1' });
      expect(resultado).toMatchObject({ ok: false, campo: 'run', error: 'El RUN no es válido.' });
    });
  });

  describe('administración de usuarios', () => {
    it('obtenerUsuarios devuelve la lista, o una lista vacía si el backend falla', async () => {
      apiFalsa.get.mockResolvedValueOnce({ data: [admin, camila] });
      expect(await auth.obtenerUsuarios()).toHaveLength(2);

      vi.spyOn(console, 'error').mockImplementation(() => {});
      apiFalsa.get.mockRejectedValueOnce(errorHttp(500, { error: 'Error interno del servidor.' }));
      expect(await auth.obtenerUsuarios()).toEqual([]);
    });

    it('obtenerUsuarioPorId usa GET /usuarios/:id y devuelve null si no existe', async () => {
      apiFalsa.get.mockResolvedValueOnce({ data: camila });
      expect(await auth.obtenerUsuarioPorId(2)).toEqual(camila);
      expect(apiFalsa.get).toHaveBeenCalledWith('/usuarios/2');

      apiFalsa.get.mockRejectedValueOnce(errorHttp(404, { error: 'El usuario no existe.' }));
      expect(await auth.obtenerUsuarioPorId(99)).toBeNull();
    });

    it('al crear un paciente desde el panel no reemplaza la sesión del administrador', async () => {
      localStorage.setItem(auth.CLAVE_TOKEN, 'jwt-admin');
      apiFalsa.post.mockResolvedValue({ data: { ok: true, usuario: camila, token: 'jwt-de-camila' } });

      const resultado = await auth.crearUsuario({ ...camila, password: 'Cliente123', rol: 'cliente' });

      expect(resultado.ok).toBe(true);
      expect(apiFalsa.post).toHaveBeenCalledWith('/auth/register', expect.objectContaining({ aceptaTerminos: true }));
      expect(apiFalsa.put).not.toHaveBeenCalled();
      expect(localStorage.getItem(auth.CLAVE_TOKEN)).toBe('jwt-admin');
    });

    it('al crear un nutricionista asigna el rol y el profesional con PUT /usuarios/:id', async () => {
      apiFalsa.post.mockResolvedValue({ data: { ok: true, usuario: { ...camila, id: 5 }, token: 'x' } });
      apiFalsa.put.mockResolvedValue({ data: { ...camila, id: 5, rol: 'nutricionista', nutricionista_id: 'NUT001' } });

      const resultado = await auth.crearUsuario({ ...camila, password: 'Clave123', rol: 'nutricionista', nutricionistaId: 'NUT001' });

      expect(apiFalsa.put).toHaveBeenCalledWith('/usuarios/5', expect.objectContaining({ rol: 'nutricionista', nutricionistaId: 'NUT001' }));
      expect(resultado.usuario.rol).toBe('nutricionista');
    });

    it('al editar con la contraseña vacía no la envía (se mantiene la anterior)', async () => {
      apiFalsa.put.mockResolvedValue({ data: camila });
      await auth.actualizarUsuario(2, { ...camila, password: '' });
      expect(apiFalsa.put.mock.calls[0][1]).not.toHaveProperty('password');
    });

    it('muestra el error del backend al intentar eliminar al único administrador (409)', async () => {
      apiFalsa.delete.mockRejectedValue(errorHttp(409, { error: 'No puedes eliminar al único administrador.' }));
      expect(await auth.eliminarUsuario(1)).toMatchObject({ ok: false, error: 'No puedes eliminar al único administrador.' });
    });

    it('activa o desactiva una cuenta con PATCH /usuarios/:id/estado', async () => {
      apiFalsa.patch.mockResolvedValue({ data: { ...camila, activo: false } });
      const resultado = await auth.cambiarEstadoUsuario(2, false);
      expect(apiFalsa.patch).toHaveBeenCalledWith('/usuarios/2/estado', { activo: false });
      expect(resultado.usuario.activo).toBe(false);
    });

    it('trae el historial de citas de un usuario', async () => {
      apiFalsa.get.mockResolvedValue({ data: [{ id: 1, estado: 'confirmada' }] });
      expect(await auth.obtenerCitasDeUsuario(2)).toHaveLength(1);
      expect(apiFalsa.get).toHaveBeenCalledWith('/usuarios/2/citas');
    });
  });

  describe('perfil propio', () => {
    it('actualiza con PUT /auth/me sin enviar el rol y refresca la sesión', async () => {
      localStorage.setItem(auth.CLAVE_TOKEN, 'jwt-123');
      apiFalsa.put.mockResolvedValue({ data: { ...camila, nombre: 'Camila Andrea' } });

      const resultado = await auth.actualizarPerfil({ nombre: 'Camila Andrea', apellidos: 'Rojas', telefono: '', rol: 'admin' });

      const [url, cuerpo] = apiFalsa.put.mock.calls[0];
      expect(url).toBe('/auth/me');
      expect(cuerpo).not.toHaveProperty('rol');
      expect(cuerpo).not.toHaveProperty('password');
      expect(resultado.ok).toBe(true);
      expect(auth.obtenerSesion().nombre).toBe('Camila Andrea');
    });

    it('incluye la contraseña nueva solo cuando se escribió una', async () => {
      apiFalsa.put.mockResolvedValue({ data: camila });
      await auth.actualizarPerfil({ nombre: 'Camila', apellidos: 'Rojas', password: 'Nueva123', confirmarPassword: 'Nueva123' });
      expect(apiFalsa.put.mock.calls[0][1]).toMatchObject({ password: 'Nueva123', confirmarPassword: 'Nueva123' });
    });
  });

  it('muestra los roles con nombres de la clínica', () => {
    expect(auth.nombreRol('cliente')).toBe('Paciente');
    expect(auth.nombreRol('nutricionista')).toBe('Nutricionista');
    expect(auth.nombreRol('admin')).toBe('Administrador');
  });
});
