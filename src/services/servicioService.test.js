import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const { apiFalsa } = vi.hoisted(() => ({
  apiFalsa: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('./api', () => ({
  api: apiFalsa,
}));

import {
  listarServicios,
  obtenerServicio,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from './servicioService';

const serviciosDePrueba = [
  {
    id: 1,
    codigo: 'CN001',
    nombre: 'Primera consulta nutricional',
    categoria: 'Consulta',
    precio: 35000,
    disponibilidad: true,
    cupos: 10,
  },
  {
    id: 2,
    codigo: 'CN002',
    nombre: 'Control nutricional',
    categoria: 'Control',
    precio: 25000,
    disponibilidad: true,
    cupos: 8,
  },
];

describe('servicioService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista los servicios mediante GET /servicios', async () => {
    apiFalsa.get.mockResolvedValue({
      data: serviciosDePrueba,
    });

    const lista = await listarServicios();

    expect(apiFalsa.get).toHaveBeenCalledWith('/servicios');
    expect(lista).toEqual(serviciosDePrueba);
  });

  it('obtiene un servicio por id mediante GET', async () => {
    apiFalsa.get.mockResolvedValue({
      data: serviciosDePrueba[0],
    });

    const servicio = await obtenerServicio(1);

    expect(apiFalsa.get).toHaveBeenCalledWith('/servicios/1');
    expect(servicio.codigo).toBe('CN001');
  });

  it('crea un servicio mediante POST', async () => {
    const nuevoServicio = {
      id: 3,
      codigo: 'CN003',
      nombre: 'Consulta de prueba',
      precio: 10000,
    };

    apiFalsa.post.mockResolvedValue({
      data: nuevoServicio,
    });

    const resultado = await crearServicio({
      codigo: 'CN003',
      nombre: 'Consulta de prueba',
      precio: 10000,
    });

    expect(apiFalsa.post).toHaveBeenCalledWith('/servicios', {
      codigo: 'CN003',
      nombre: 'Consulta de prueba',
      precio: 10000,
    });
    expect(resultado).toEqual(nuevoServicio);
  });

  it('actualiza un servicio mediante PUT', async () => {
    const actualizado = {
      ...serviciosDePrueba[0],
      precio: 40000,
    };

    apiFalsa.put.mockResolvedValue({
      data: actualizado,
    });

    const resultado = await actualizarServicio(1, {
      precio: 40000,
    });

    expect(apiFalsa.put).toHaveBeenCalledWith('/servicios/1', {
      precio: 40000,
    });
    expect(resultado.precio).toBe(40000);
  });

  it('elimina un servicio mediante DELETE', async () => {
    apiFalsa.delete.mockResolvedValue({
      status: 204,
    });

    await eliminarServicio(1);

    expect(apiFalsa.delete).toHaveBeenCalledWith('/servicios/1');
  });
});
