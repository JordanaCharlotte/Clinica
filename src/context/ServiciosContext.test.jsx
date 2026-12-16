import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { apiFalsa } = vi.hoisted(() => ({
  apiFalsa: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('../services/api', () => ({
  api: apiFalsa,
}));

import {
  ServiciosProvider,
  useServicios,
} from './ServiciosContext';

const serviciosDePrueba = [
  {
    id: 1,
    codigo: 'CN001',
    nombre: 'Primera consulta nutricional',
    precio: 35000,
  },
  {
    id: 2,
    codigo: 'CN002',
    nombre: 'Control nutricional',
    precio: 25000,
  },
];

function Consumidor() {
  const serviciosCtx = useServicios();

  return (
    <div>
      <p>Total: {serviciosCtx.servicios.length}</p>

      <button
        onClick={() =>
          serviciosCtx.crear({
            codigo: 'CN003',
            nombre: 'Nuevo',
            precio: 1000,
          })
        }
      >
        Crear
      </button>
    </div>
  );
}

describe('ServiciosContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('entrega la lista de servicios a los componentes de adentro', async () => {
    apiFalsa.get.mockResolvedValue({
      data: serviciosDePrueba,
    });

    render(
      <ServiciosProvider>
        <Consumidor />
      </ServiciosProvider>,
    );

    expect(
      await screen.findByText('Total: 2'),
    ).toBeInTheDocument();

    expect(apiFalsa.get).toHaveBeenCalledWith('/servicios');
  });

  it('al crear un servicio, la pantalla se actualiza', async () => {
    const serviciosActualizados = [
      ...serviciosDePrueba,
      {
        id: 3,
        codigo: 'CN003',
        nombre: 'Nuevo',
        precio: 1000,
      },
    ];

    apiFalsa.get
      .mockResolvedValueOnce({
        data: serviciosDePrueba,
      })
      .mockResolvedValueOnce({
        data: serviciosActualizados,
      });

    apiFalsa.post.mockResolvedValue({
      data: serviciosActualizados[2],
    });

    render(
      <ServiciosProvider>
        <Consumidor />
      </ServiciosProvider>,
    );

    expect(
      await screen.findByText('Total: 2'),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Crear' }),
    );

    expect(
      await screen.findByText('Total: 3'),
    ).toBeInTheDocument();

    expect(apiFalsa.post).toHaveBeenCalledWith('/servicios', {
      codigo: 'CN003',
      nombre: 'Nuevo',
      precio: 1000,
    });
  });
});
