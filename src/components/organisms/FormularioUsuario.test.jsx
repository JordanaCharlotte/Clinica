// Pruebas del formulario de usuarios del admin: validaciones, roles y profesional vinculado.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../services/nutricionistaService', () => ({
  listarNutricionistas: vi.fn().mockResolvedValue([
    { id: 'NUT001', nombre: 'Nut. Carolina Fuentes M.' },
    { id: 'NUT003', nombre: 'Nut. Daniela Morales C.' },
  ]),
}));

import FormularioUsuario from './FormularioUsuario';

describe('FormularioUsuario', () => {
  let onGuardar;
  beforeEach(() => {
    onGuardar = vi.fn().mockResolvedValue({ ok: true });
  });

  it('no guarda y muestra los errores si el formulario está vacío', async () => {
    render(<FormularioUsuario onGuardar={onGuardar} textoBoton="Crear usuario" />);
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));
    expect(await screen.findByText('El nombre es obligatorio.')).toBeTruthy();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('ofrece los tres roles de la clínica', () => {
    render(<FormularioUsuario onGuardar={onGuardar} />);
    // La primera opción es la indicación "Selecciona una opción" que agrega CampoFormulario.
    const opciones = [...screen.getByLabelText(/^Rol/).options].slice(1).map((o) => o.textContent);
    expect(opciones).toEqual(['Paciente', 'Nutricionista', 'Administrador']);
  });

  it('al elegir rol nutricionista pide vincular un profesional cargado desde la API', async () => {
    render(<FormularioUsuario onGuardar={onGuardar} />);
    expect(screen.queryByLabelText(/^Profesional vinculado/)).toBeNull();

    fireEvent.change(screen.getByLabelText(/^Rol/), { target: { value: 'nutricionista' } });

    const selector = await screen.findByLabelText(/^Profesional vinculado/);
    await waitFor(() => expect(selector.options).toHaveLength(3));
    expect(selector.options[1].textContent).toBe('Nut. Carolina Fuentes M.');
  });

  it('en edición carga el profesional que ya tenía vinculado', async () => {
    const usuario = {
      id: 5, run: '12.345.678-5', nombre: 'Daniela', apellidos: 'Morales', correo: 'daniela@clinica.cl',
      telefono: '', rol: 'nutricionista', nutricionista_id: 'NUT003',
    };
    render(<FormularioUsuario usuarioInicial={usuario} onGuardar={onGuardar} textoBoton="Guardar" />);
    const selector = await screen.findByLabelText(/^Profesional vinculado/);
    await waitFor(() => expect(selector.value).toBe('NUT003'));
  });
});
