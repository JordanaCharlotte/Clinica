// Pruebas de las validaciones y formatos de los datos clínicos.
import { describe, expect, it } from 'vitest';
import { aNumero, formatearDiferencia, formatearFecha, formatearNumero, validarFicha, validarMedicion, validarPlan } from './fichaClinica';

describe('fichaClinica', () => {
  it('acepta decimales con coma o punto', () => {
    expect(aNumero('72,5')).toBe(72.5);
    expect(aNumero('72.5')).toBe(72.5);
    expect(aNumero('')).toBeNull();
  });

  it('valida una medición: fecha no futura y valores en rango', () => {
    const hoy = '2026-12-16';
    expect(validarMedicion({ fecha: '2026-12-01', pesoKg: '76,1', tallaCm: '165', cinturaCm: '' }, hoy)).toEqual({});
    const errores = validarMedicion({ fecha: '2027-01-01', pesoKg: '0', tallaCm: '300', cinturaCm: '5' }, hoy);
    expect(Object.keys(errores)).toEqual(['fecha', 'pesoKg', 'tallaCm', 'cinturaCm']);
  });

  it('exige objetivo en la ficha y objetivo e indicaciones en el plan', () => {
    expect(validarFicha({ objetivo: 'ab' })).toHaveProperty('objetivo');
    expect(validarPlan({ objetivo: 'Bajar de peso', indicaciones: 'corto' })).toHaveProperty('indicaciones');
    expect(validarPlan({ objetivo: 'Bajar de peso', indicaciones: 'Cinco porciones de verduras al día.' })).toEqual({});
  });

  it('muestra diferencias con signo y fechas como en Chile', () => {
    expect(formatearDiferencia(-2.3, 'kg')).toBe('-2,3 kg');
    expect(formatearDiferencia(1, 'cm')).toBe('+1 cm');
    expect(formatearDiferencia(0, 'kg')).toBe('sin cambios');
    expect(formatearFecha('2026-12-01')).toBe('01-12-2026');
    expect(formatearNumero(74.8)).toBe('74,8');
    expect(formatearNumero(null)).toBe('-');
  });
});
