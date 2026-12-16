// Pruebas del formulario de mediciones: valida antes de enviar y muestra el IMC al guardar.
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import FormularioMedicion from './FormularioMedicion';

describe('FormularioMedicion', () => {
  it('no envía con el peso vacío y muestra el error bajo el campo', () => {
    const onGuardar = vi.fn();
    render(<FormularioMedicion tallaAnterior={165} onGuardar={onGuardar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar medición' }));
    expect(screen.getByText('El peso debe estar entre 2 y 400 kg.')).toBeTruthy();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('propone la talla de la sesión anterior', () => {
    render(<FormularioMedicion tallaAnterior={165} onGuardar={vi.fn()} />);
    expect(screen.getByLabelText(/^Talla/).value).toBe('165');
  });

  it('envía la medición y muestra el IMC que calculó el servidor', async () => {
    const onGuardar = vi.fn().mockResolvedValue({ ok: true, medicion: { imc: 28 } });
    render(<FormularioMedicion tallaAnterior={165} onGuardar={onGuardar} />);
    fireEvent.change(screen.getByLabelText(/^Peso/), { target: { value: '76,1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar medición' }));
    expect(await screen.findByText('Medición registrada. IMC: 28.')).toBeTruthy();
    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ pesoKg: '76,1', tallaCm: 165 }));
  });

  it('muestra el error del servidor y marca el campo', async () => {
    const onGuardar = vi.fn().mockResolvedValue({
      ok: false, error: 'No se puede registrar una medición en una fecha futura.',
      errores: { fecha: 'No se puede registrar una medición en una fecha futura.' },
    });
    render(<FormularioMedicion tallaAnterior={165} onGuardar={onGuardar} />);
    fireEvent.change(screen.getByLabelText(/^Peso/), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar medición' }));
    expect((await screen.findByRole('alert')).textContent).toContain('fecha futura');
  });
});
