// Pruebas del formulario de contacto: validación, envío al backend y manejo de errores.
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ContactoForm from './ContactoForm';

function llenar({ nombre = 'Pedro Soto', correo = 'pedro@correo.cl', asunto = 'Agendamiento', mensaje = 'Quisiera saber si atienden los sábados.' } = {}) {
  fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: nombre } });
  fireEvent.change(screen.getByLabelText(/^Correo electrónico/), { target: { value: correo } });
  fireEvent.change(screen.getByLabelText(/^Asunto/), { target: { value: asunto } });
  fireEvent.change(screen.getByLabelText(/^Mensaje/), { target: { value: mensaje } });
}

describe('ContactoForm', () => {
  it('no envía si el mensaje es muy corto y muestra el error bajo el campo', () => {
    const onEnviar = vi.fn();
    render(<ContactoForm onEnviar={onEnviar} />);
    llenar({ mensaje: 'Hola' });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('El mensaje debe tener al menos 10 caracteres.')).toBeTruthy();
    expect(onEnviar).not.toHaveBeenCalled();
  });

  it('envía los datos y muestra la confirmación solo cuando el backend responde ok', async () => {
    const onEnviar = vi.fn().mockResolvedValue({ ok: true, id: 1 });
    render(<ContactoForm onEnviar={onEnviar} />);
    llenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(await screen.findByText(/Recibimos tu mensaje/)).toBeTruthy();
    expect(onEnviar).toHaveBeenCalledWith(expect.objectContaining({ correo: 'pedro@correo.cl', asunto: 'Agendamiento' }));
    expect(screen.getByLabelText(/^Mensaje/).value).toBe('');
  });

  it('si el backend falla muestra el error y conserva lo escrito', async () => {
    const onEnviar = vi.fn().mockResolvedValue({ ok: false, error: 'No fue posible conectar con el backend.' });
    render(<ContactoForm onEnviar={onEnviar} />);
    llenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect((await screen.findByRole('alert')).textContent).toContain('No fue posible conectar con el backend.');
    expect(screen.queryByText(/Recibimos tu mensaje/)).toBeNull();
    expect(screen.getByLabelText(/^Mensaje/).value).toBe('Quisiera saber si atienden los sábados.');
  });

  it('sugiere corregir un correo mal escrito', () => {
    render(<ContactoForm onEnviar={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/^Correo electrónico/), { target: { value: 'pedro@gmial.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'pedro@gmail.com' }));
    expect(screen.getByLabelText(/^Correo electrónico/).value).toBe('pedro@gmail.com');
  });
});
