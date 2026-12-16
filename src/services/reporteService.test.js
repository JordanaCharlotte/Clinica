// Pruebas del reporteService: formato de montos, CSV y llamadas a la API de reportes (con mock).
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { apiFalsa } = vi.hoisted(() => ({ apiFalsa: { get: vi.fn() } }));
vi.mock('./api', () => ({ api: apiFalsa }));

import { aCSV, formatearCLP, limpiarFiltros, obtenerReporteCitas, obtenerResumen } from './reporteService';

describe('reporteService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('formatea montos como pesos chilenos', () => {
    expect(formatearCLP(35000)).toBe('$35.000');
    expect(formatearCLP('no es número')).toBe('$0');
  });

  it('arma un CSV con punto y coma y escapa las comillas', () => {
    const csv = aCSV([{ servicio: 'Consulta "inicial"', total: 35000 }]);
    expect(csv).toBe('"servicio";"total"\n"Consulta ""inicial""";"35000"');
    expect(aCSV([])).toBe('');
  });

  it('no envía los filtros vacíos', () => {
    expect(limpiarFiltros({ desde: '2026-12-01', hasta: '', nutricionistaId: '' })).toEqual({ desde: '2026-12-01' });
  });

  it('pide el reporte de citas con los filtros como parámetros de la URL', async () => {
    apiFalsa.get.mockResolvedValue({ data: { total_citas: 3 } });
    const resultado = await obtenerReporteCitas({ desde: '2026-12-01', hasta: '', nutricionistaId: 'NUT001' });
    expect(apiFalsa.get).toHaveBeenCalledWith('/reportes/citas', { params: { desde: '2026-12-01', nutricionistaId: 'NUT001' } });
    expect(resultado).toEqual({ ok: true, datos: { total_citas: 3 } });
  });

  it('devuelve el mensaje de validación del backend (400)', async () => {
    apiFalsa.get.mockRejectedValue({ response: { status: 400, data: { errores: { hasta: 'La fecha "hasta" no puede ser anterior a "desde".' } } } });
    const resultado = await obtenerReporteCitas({ desde: '2026-12-31', hasta: '2026-12-01' });
    expect(resultado).toEqual({ ok: false, error: 'La fecha "hasta" no puede ser anterior a "desde".' });
  });

  it('avisa si un usuario sin permiso pide el resumen (403) o si no hay conexión', async () => {
    apiFalsa.get.mockRejectedValueOnce({ response: { status: 403, data: { error: 'No tienes permiso para esta acción.' } } });
    expect(await obtenerResumen()).toEqual({ ok: false, error: 'No tienes permiso para esta acción.' });

    apiFalsa.get.mockRejectedValueOnce(new Error('Network Error'));
    expect((await obtenerResumen()).error).toBe('No fue posible conectar con el backend.');
  });
});
