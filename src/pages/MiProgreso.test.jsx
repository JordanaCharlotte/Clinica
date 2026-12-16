// Pruebas de "Mi progreso": el paciente ve su resumen, su plan y sus mediciones, o el aviso si no puede.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const { obtenerFicha } = vi.hoisted(() => ({ obtenerFicha: vi.fn() }));
vi.mock('../services/fichaService', () => ({ obtenerFicha }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ usuario: { id: 2, rol: 'cliente' } }) }));

import MiProgreso from './MiProgreso';

const datos = {
  paciente: { id: 2, nombre: 'Camila' },
  ficha: { objetivo: 'Bajar 5 kg en 3 meses', nutricionista: 'Nut. Daniela Morales C.' },
  mediciones: [
    { id: 1, fecha: '2026-11-02', peso_kg: 78.4, talla_cm: 165, cintura_cm: 92, imc: 28.8, notas: '' },
    { id: 2, fecha: '2026-12-01', peso_kg: 76.1, talla_cm: 165, cintura_cm: 89, imc: 28, notas: 'Buena adherencia' },
  ],
  plan_vigente: { id: 1, objetivo: 'Déficit calórico moderado', indicaciones: 'Cinco porciones de verduras.', vigente_desde: '2026-12-16' },
  planes_anteriores: [],
  progreso: { sesiones: 2, peso_actual: 76.1, diferencia_peso: -2.3, cintura_actual: 89, diferencia_cintura: -3, imc_actual: 28, clasificacion_imc: 'Sobrepeso' },
};

describe('MiProgreso', () => {
  it('muestra el progreso, el plan y las mediciones del paciente', async () => {
    obtenerFicha.mockResolvedValue({ ok: true, datos });
    render(<MiProgreso />);
    expect(await screen.findByText('-2,3 kg desde la primera sesión')).toBeTruthy();
    expect(screen.getByText('Déficit calórico moderado')).toBeTruthy();
    expect(screen.getByText('Bajar 5 kg en 3 meses')).toBeTruthy();
    expect(screen.getByText('Buena adherencia')).toBeTruthy();
    expect(obtenerFicha).toHaveBeenCalledWith(2);
  });

  it('muestra el error si el backend rechaza la consulta', async () => {
    obtenerFicha.mockResolvedValue({ ok: false, error: 'No fue posible conectar con el backend.' });
    render(<MiProgreso />);
    expect((await screen.findByRole('alert')).textContent).toContain('No fue posible conectar');
  });
});
