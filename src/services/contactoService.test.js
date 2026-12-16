// Pruebas del contactoService con la API (axios) simulada.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { apiFalsa } = vi.hoisted(() => ({ apiFalsa: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));
vi.mock('./api', () => ({ api: apiFalsa }));

import { enviarMensaje, listarMensajes, marcarLeido } from './contactoService';

describe('contactoService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('envía el mensaje con POST /contacto', async () => {
    apiFalsa.post.mockResolvedValue({ status: 201, data: { ok: true, id: 7 } });
    expect(await enviarMensaje({ nombre: 'Pedro' })).toEqual({ ok: true, id: 7 });
    expect(apiFalsa.post).toHaveBeenCalledWith('/contacto', { nombre: 'Pedro' });
  });

  it('devuelve el campo que rechazó el servidor (400)', async () => {
    apiFalsa.post.mockRejectedValue({ response: { status: 400, data: { errores: { asunto: 'Elige un asunto.' } } } });
    expect(await enviarMensaje({})).toEqual({ ok: false, error: 'Elige un asunto.', campo: 'asunto' });
  });

  it('avisa si se enviaron demasiados mensajes (429)', async () => {
    apiFalsa.post.mockRejectedValue({ response: { status: 429, data: { error: 'Enviaste demasiados mensajes.' } } });
    expect((await enviarMensaje({})).error).toBe('Enviaste demasiados mensajes.');
  });

  it('lista solo los pendientes cuando se pide', async () => {
    apiFalsa.get.mockResolvedValue({ data: [{ id: 1, leido: false }] });
    const resultado = await listarMensajes(true);
    expect(apiFalsa.get).toHaveBeenCalledWith('/contacto', { params: { pendientes: true } });
    expect(resultado.mensajes).toHaveLength(1);
  });

  it('marca un mensaje como leído con PATCH /contacto/:id', async () => {
    apiFalsa.patch.mockResolvedValue({ data: { id: 1, leido: true } });
    expect((await marcarLeido(1)).mensaje.leido).toBe(true);
    expect(apiFalsa.patch).toHaveBeenCalledWith('/contacto/1', { leido: true });
  });
});
