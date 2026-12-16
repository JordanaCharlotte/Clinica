import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ServiciosProvider } from '../context/ServiciosContext';
import serviciosIniciales from '../data/servicios';
import Catalogo from './Catalogo';

const navegarMock = vi.hoisted(() => vi.fn());

const { apiFalsa } = vi.hoisted(() => ({
  apiFalsa: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

vi.mock('../services/api', () => ({
  api: apiFalsa,
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const real = await importOriginal();

  return {
    ...real,
    useNavigate: () => navegarMock,
  };
});

function dibujarCatalogo() {
  return render(
    <ServiciosProvider>
      <MemoryRouter>
        <Catalogo />
      </MemoryRouter>
    </ServiciosProvider>,
  );
}

describe('Catalogo', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    apiFalsa.get.mockResolvedValue({
      data: serviciosIniciales,
    });
  });

  it('muestra una tarjeta por cada servicio', async () => {
    dibujarCatalogo();

    expect(
      await screen.findAllByRole('button', { name: 'Agendar' }),
    ).toHaveLength(serviciosIniciales.length);
  });

  it('el buscador deja solo los servicios que coinciden', async () => {
    dibujarCatalogo();

    await screen.findAllByRole('button', {
      name: 'Agendar',
    });

    await userEvent.type(
      screen.getByLabelText('Buscar servicio'),
      'teleconsulta',
    );

    expect(
      await screen.findByText('Teleconsulta nutricional'),
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Taller de cocina nutritiva'),
    ).not.toBeInTheDocument();
  });

  it('muestra un aviso si la búsqueda no encuentra nada', async () => {
    dibujarCatalogo();

    await screen.findAllByRole('button', {
      name: 'Agendar',
    });

    await userEvent.type(
      screen.getByLabelText('Buscar servicio'),
      'zzzz',
    );

    expect(
      await screen.findByText(
        'No encontramos servicios con esa búsqueda.',
      ),
    ).toBeInTheDocument();
  });

  it('"Ver detalle" navega a la ficha del servicio', async () => {
    dibujarCatalogo();

    const botones = await screen.findAllByRole('button', {
      name: 'Ver detalle',
    });

    await userEvent.click(botones[0]);

    expect(navegarMock).toHaveBeenCalledWith('/servicio/1');
  });

  it('elegir una categoría navega a /categoria/:nombre', async () => {
    dibujarCatalogo();

    expect(
      await screen.findByRole('button', {
        name: 'Taller (2)',
      }),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Taller (2)',
      }),
    );

    expect(navegarMock).toHaveBeenCalledWith(
      '/categoria/Taller',
    );
  });
});
