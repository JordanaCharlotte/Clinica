// Pruebas del LoginForm: errores en pantalla, login correcto e incorrecto.
// useNavigate se reemplaza por un mock para revisar a dónde redirige.
// La API (axios) también es un mock: responde como el backend según el correo y la contraseña.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginForm from './LoginForm';
import { AuthProvider } from '../../context/AuthContext';

// Mock de useNavigate: se reemplaza por una función espía para verificar
// a dónde redirige el formulario sin navegar de verdad.
// vi.hoisted crea el espía antes de que vi.mock (que se eleva al inicio) lo use.
const { navigateFalso } = vi.hoisted(() => ({ navigateFalso: vi.fn() }));
vi.mock('react-router-dom', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, useNavigate: () => navigateFalso };
});

// Cuentas de prueba que "conoce" el backend falso.
const CUENTAS = {
  'admin@clinica.cl': { password: 'Admin123', usuario: { id: 1, nombre: 'Admin', correo: 'admin@clinica.cl', rol: 'admin' } },
  'camila@correo.cl': { password: 'Cliente123', usuario: { id: 2, nombre: 'Camila', correo: 'camila@correo.cl', rol: 'cliente' } },
};

const { apiFalsa } = vi.hoisted(() => ({
  apiFalsa: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));
vi.mock('../../services/api', () => ({ api: apiFalsa }));

// POST /auth/login falso: 200 con token si la clave es correcta, 401 si no.
function loginFalso(url, { correo, password }) {
  const cuenta = CUENTAS[correo];
  if (cuenta && cuenta.password === password) {
    return Promise.resolve({ data: { ok: true, usuario: cuenta.usuario, token: 'jwt-de-prueba' } });
  }
  return Promise.reject(
    Object.assign(new Error('401'), { response: { status: 401, data: { ok: false, error: 'Correo o contraseña incorrectos.' } } }),
  );
}

function renderizar(estadoRuta) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: estadoRuta }]}>
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    </MemoryRouter>,
  );
}

// Regex con ^ porque la etiqueta incluye el asterisco de obligatorio ("Contraseña*")
// y así no se confunde con el botón "Mostrar contraseña".
const CORREO = /^Correo electrónico/;
const PASSWORD = /^Contraseña/;

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('LoginForm', () => {
  beforeEach(() => {
    localStorage.clear();
    navigateFalso.mockClear();
    apiFalsa.post.mockImplementation(loginFalso);
    // El formulario no debe usar alert(): si lo llamara, esta prueba lo detecta.
    // Espía de alert para comprobar que el formulario nunca lo usa.
    vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('muestra errores bajo los campos al enviar vacío y no navega', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByText('El correo es obligatorio.')).toBeTruthy();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeTruthy();
    expect(navigateFalso).not.toHaveBeenCalled();
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('asocia cada etiqueta con su campo y marca el campo inválido', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    const correo = screen.getByLabelText(CORREO);
    expect(correo.getAttribute('aria-invalid')).toBe('true');
    expect(correo.className).toContain('is-invalid');
  });

  it('muestra un mensaje en pantalla si las credenciales son incorrectas', async () => {
    renderizar();
    escribir(CORREO, 'admin@clinica.cl');
    escribir(PASSWORD, 'otraClave1');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Correo o contraseña incorrectos.');
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigateFalso).not.toHaveBeenCalled();
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('redirige al panel cuando inicia sesión un administrador y guarda el token', async () => {
    renderizar();
    escribir(CORREO, 'admin@clinica.cl');
    escribir(PASSWORD, 'Admin123');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await waitFor(() => expect(navigateFalso).toHaveBeenCalledWith('/admin', { replace: true }));
    expect(apiFalsa.post).toHaveBeenCalledWith('/auth/login', { correo: 'admin@clinica.cl', password: 'Admin123' });
    expect(localStorage.getItem('token')).toBe('jwt-de-prueba');
  });

  it('vuelve a la página protegida de origen cuando existe', async () => {
    renderizar({ desde: '/confirmacion' });
    escribir(CORREO, 'camila@correo.cl');
    escribir(PASSWORD, 'Cliente123');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await waitFor(() => expect(navigateFalso).toHaveBeenCalledWith('/confirmacion', { replace: true }));
  });

  it('muestra el aviso cuando la cuenta está desactivada', async () => {
    apiFalsa.post.mockRejectedValue(
      Object.assign(new Error('403'), {
        response: { status: 403, data: { ok: false, error: 'Tu cuenta está desactivada. Contacta a la clínica.' } },
      }),
    );
    renderizar();
    escribir(CORREO, 'camila@correo.cl');
    escribir(PASSWORD, 'Cliente123');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect((await screen.findByRole('alert')).textContent).toContain('desactivada');
    expect(navigateFalso).not.toHaveBeenCalled();
  });

  it('sugiere corregir el dominio del correo y lo aplica con un clic', () => {
    renderizar();
    escribir(CORREO, 'camila@gmial.com');
    fireEvent.click(screen.getByRole('button', { name: 'camila@gmail.com' }));
    expect(screen.getByLabelText(CORREO).value).toBe('camila@gmail.com');
  });
});
