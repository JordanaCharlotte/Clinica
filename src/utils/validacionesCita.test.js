import { describe, it, expect } from 'vitest'
import {
    validarObligatorio,
    validarCorreo,
    validarFecha,
} from './validacionesCita'

describe('validarObligatorio', () => {
    it('devuelve un error cuando el valor está vacío', () => {
        expect(
            validarObligatorio('', 'Elige un servicio'),
        ).toBe('Elige un servicio')
    })

    it('no devuelve error cuando el valor tiene contenido', () => {
        expect(
            validarObligatorio('5', 'Elige un servicio'),
        ).toBe('')
    })

    it('acepta valores numéricos', () => {
        expect(
            validarObligatorio(5, 'Elige un servicio'),
        ).toBe('')
    })
})

describe('validarCorreo', () => {
    it('acepta un correo válido', () => {
        expect(validarCorreo('cliente@correo.cl')).toBe('')
    })

    it('rechaza un correo sin arroba', () => {
        expect(validarCorreo('clientecorreo.cl')).toBe(
            'Ingresa un correo válido',
        )
    })
})

describe('validarFecha', () => {
    it('rechaza una fecha anterior al día actual', () => {
        expect(
            validarFecha('2026-12-15', '2026-12-16'),
        ).toBe('La fecha no puede ser anterior a hoy')
    })

    it('acepta una fecha igual o posterior al día actual', () => {
        expect(
            validarFecha('2026-12-20', '2026-12-16'),
        ).toBe('')
    })

    it('rechaza una fecha vacía', () => {
        expect(
            validarFecha('', '2026-12-16'),
        ).toBe('Elige una fecha')
    })
})