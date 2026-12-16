// Pruebas de "Mi perfil": valida antes de guardar y nunca permite cambiar el rol.
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const { contextoFalso } = vi.hoisted(() => ({
  contextoFalso: {
    usuario: { id: 2, nombre: 'Camila', apellidos: 'Rojas', telefono: '', correo: 'camila@correo.cl', run: '12.345.678-5', rol: 'cliente' },
    actualizarPerfil: vi.fn(),
  },
}));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => contextoFalso }));

import Perfil from './Perfil';

describe('Perfil', () => {
  it('muestra el rol con su nombre en la clínica y sin opción de cambiarlo', () => {
    render(<Perfil />);
    expect(screen.getByText('Paciente')).toBeTruthy();
    expect(screen.queryByLabelText(/^Rol/)).toBeNull();
  });

  it('no guarda si las contraseñas no coinciden', () => {
    render(<Perfil />);
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/), { target: { value: 'Nueva123' } });
    fireEvent.change(screen.getByLabelText(/^Repite la contraseña/), { target: { value: 'Otra1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(contextoFalso.actualizarPerfil).not.toHaveBeenCalled();
  });

  it('guarda los cambios y muestra la confirmación', async () => {
    contextoFalso.actualizarPerfil.mockResolvedValue({ ok: true });
    render(<Perfil />);
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: 'Camila Andrea' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Tu perfil se actualizó.')).toBeTruthy();
    expect(contextoFalso.actualizarPerfil).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Camila Andrea' }));
    expect(contextoFalso.actualizarPerfil.mock.calls[0][0]).not.toHaveProperty('rol');
  });
});
