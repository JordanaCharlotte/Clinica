// Página /contacto: datos de la clínica, mapa interactivo de Temuco con indicaciones y formulario.
// El mensaje se guarda en la base de datos con POST /api/contacto.
import ContactoForm from '../components/organisms/ContactoForm';
import { enviarMensaje } from '../services/contactoService';

// Ubicación de la clínica en Temuco (centro de la ciudad).
const CLINICA = {
  direccion: 'Manuel Montt 850, Temuco, Región de La Araucanía',
  latitud: -38.739,
  longitud: -72.5984,
};

// Mapa de OpenStreetMap: se puede mover y hacer zoom, y no necesita clave de API.
const DELTA = 0.006;
const URL_MAPA =
  'https://www.openstreetmap.org/export/embed.html?bbox=' +
  [CLINICA.longitud - DELTA, CLINICA.latitud - DELTA / 2, CLINICA.longitud + DELTA, CLINICA.latitud + DELTA / 2].join('%2C') +
  `&layer=mapnik&marker=${CLINICA.latitud}%2C${CLINICA.longitud}`;
const URL_COMO_LLEGAR = `https://www.google.com/maps/dir/?api=1&destination=${CLINICA.latitud},${CLINICA.longitud}`;
const URL_MAPA_GRANDE = `https://www.openstreetmap.org/?mlat=${CLINICA.latitud}&mlon=${CLINICA.longitud}#map=17/${CLINICA.latitud}/${CLINICA.longitud}`;

// Indicaciones para llegar.
const INDICACIONES = [
  ['A pie', 'A tres cuadras de la Plaza Aníbal Pinto, en pleno centro de Temuco.'],
  ['En micro', 'Las líneas que pasan por Avenida Caupolicán y Manuel Montt dejan a media cuadra.'],
  ['En auto', 'Hay estacionamientos públicos en Manuel Montt y en Portales.'],
  ['Accesibilidad', 'Entrada a nivel de calle y ascensor para llegar a los boxes de atención.'],
];

export default function Contacto() {
  return (
    <section className="container py-5">
      <div className="row g-5">
        <div className="col-12 col-lg-5">
          <h2 className="h4 mb-3">Datos de contacto</h2>
          <ul className="list-unstyled">
            <li className="mb-2">
              <strong>Dirección:</strong> {CLINICA.direccion}
            </li>
            <li className="mb-2">
              <strong>Correo:</strong> <a href="mailto:contacto@nutrivida.cl">contacto@nutrivida.cl</a>
            </li>
            <li className="mb-2">
              <strong>Teléfono:</strong> <a href="tel:+56222223333">+56 2 2222 3333</a>
            </li>
            <li className="mb-2">
              <strong>Horario:</strong> lunes a viernes, de 9:00 a 19:00
            </li>
          </ul>

          <h3 className="h5 mt-4 mb-3">Cómo llegar</h3>
          <dl className="row small mb-3">
            {INDICACIONES.map(([titulo, texto]) => (
              <div key={titulo} className="col-12 mb-2">
                <dt className="fw-semibold">{titulo}</dt>
                <dd className="mb-0 text-body-secondary">{texto}</dd>
              </div>
            ))}
          </dl>
          <div className="d-flex flex-column flex-sm-row gap-2">
            <a className="btn btn-primary" href={URL_COMO_LLEGAR} target="_blank" rel="noopener noreferrer">
              Cómo llegar desde mi ubicación
            </a>
            <a className="btn btn-outline-primary" href={URL_MAPA_GRANDE} target="_blank" rel="noopener noreferrer">
              Ver mapa grande
            </a>
          </div>
        </div>
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h2 className="h4 mb-3">Escríbenos</h2>
              <ContactoForm onEnviar={enviarMensaje} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h2 className="h4 mb-3">Encuéntranos en Temuco</h2>
        <div className="ratio ratio-21x9 mapa-clinica rounded overflow-hidden shadow-sm">
          <iframe
            title="Mapa interactivo de la clínica NutriVida en Temuco"
            src={URL_MAPA}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
        <p className="small text-body-secondary mt-2 mb-0">
          Puedes mover el mapa y acercarte con los botones + y -. Mapa de OpenStreetMap.
        </p>
      </div>
    </section>
  );
}
