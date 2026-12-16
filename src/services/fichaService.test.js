// Pruebas del fichaService con la API (axios) simulada: rutas, datos enviados y errores 400, 403 y sin conexión.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { apiFalsa } = vi.hoisted(() => ({ apiFalsa: { get: vi.fn(), put: vi.fn(), post: vi.fn() } }));
vi.mock('./api', () => ({ api: apiFalsa }));

import { guardarFicha, obtenerFicha, obtenerMisPacientes, registrarMedicion, registrarPlan } from './fichaService';

describe('fichaService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('trae la ficha completa del paciente', async () => {
    apiFalsa.get.mockResolvedValue({ data: { paciente: { id: 2 }, mediciones: [] } });
    const resultado = await obtenerFicha(2);
    expect(apiFalsa.get).toHaveBeenCalledWith('/pacientes/2/ficha');
    expect(resultado.ok).toBe(true);
  });

  it('avisa cuando el usuario no puede ver esa ficha (403)', async () => {
    apiFalsa.get.mockRejectedValue({ response: { status: 403, data: { error: 'Solo puedes ver tu propia ficha.' } } });
    expect(await obtenerFicha(37)).toEqual({ ok: false, estado: 403, error: 'Solo puedes ver tu propia ficha.' });
  });

  it('lista los pacientes del nutricionista o devuelve una lista vacía si falla', async () => {
    apiFalsa.get.mockResolvedValueOnce({ data: [{ id: 2 }] });
    expect((await obtenerMisPacientes()).pacientes).toHaveLength(1);
    apiFalsa.get.mockRejectedValueOnce(new Error('Network Error'));
    expect(await obtenerMisPacientes()).toMatchObject({ ok: false, pacientes: [], error: 'No fue posible conectar con el backend.' });
  });

  it('guarda la ficha con PUT y registra mediciones y planes con POST', async () => {
    apiFalsa.put.mockResolvedValue({ data: { objetivo: 'Bajar 5 kg' } });
    apiFalsa.post.mockResolvedValue({ data: { id: 1, imc: 28 } });
    await guardarFicha(2, { objetivo: 'Bajar 5 kg' });
    await registrarMedicion(2, { fecha: '2026-12-01', pesoKg: 76 });
    await registrarPlan(2, { objetivo: 'Plan', indicaciones: 'Indicaciones del plan.' });
    expect(apiFalsa.put).toHaveBeenCalledWith('/pacientes/2/ficha', { objetivo: 'Bajar 5 kg' });
    expect(apiFalsa.post).toHaveBeenCalledWith('/pacientes/2/mediciones', { fecha: '2026-12-01', pesoKg: 76 });
    expect(apiFalsa.post).toHaveBeenCalledWith('/pacientes/2/plan', { objetivo: 'Plan', indicaciones: 'Indicaciones del plan.' });
  });

  it('devuelve los errores de validación del servidor (400) por campo', async () => {
    apiFalsa.post.mockRejectedValue({ response: { status: 400, data: { errores: { fecha: 'No se puede registrar una medición en una fecha futura.' } } } });
    const resultado = await registrarMedicion(2, {});
    expect(resultado.errores).toHaveProperty('fecha');
    expect(resultado.error).toContain('fecha futura');
  });
});
