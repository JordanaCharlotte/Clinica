// Datos públicos para Inicio y Nosotros: servicios y nutricionistas desde la API REST
// (GET /api/servicios y GET /api/nutricionistas). Ya no se usan arreglos fijos.
import { useEffect, useState } from 'react';
import { listarServicios } from './servicioService';
import { listarNutricionistas } from './nutricionistaService';

// Hook: devuelve { servicios, nutricionistas, cargando }. Si el backend no responde, quedan vacíos.
export function useDatosPublicos() {
  const [datos, setDatos] = useState({ servicios: [], nutricionistas: [], cargando: true });
  useEffect(() => {
    let vigente = true;
    Promise.allSettled([listarServicios(), listarNutricionistas()]).then(([servicios, nutricionistas]) => {
      if (!vigente) return;
      setDatos({
        servicios: servicios.status === 'fulfilled' && Array.isArray(servicios.value) ? servicios.value : [],
        nutricionistas:
          nutricionistas.status === 'fulfilled' && Array.isArray(nutricionistas.value) ? nutricionistas.value : [],
        cargando: false,
      });
    });
    return () => {
      vigente = false;
    };
  }, []);
  return datos;
}

// Funciones para leer cada dato aunque esté con otro nombre
// (ej: precio o valor, nombre o titulo). Si no existe, se muestra un texto por defecto.
export const campo = {
  nombreServicio: (s) => s?.nombre ?? s?.titulo ?? 'Servicio',
  descripcionServicio: (s) => s?.descripcion ?? s?.resumen ?? '',
  precioServicio: (s) => Number(s?.precio ?? s?.valor ?? 0),
  categoriaServicio: (s) => s?.categoria?.nombre ?? s?.categoria ?? 'Sin categoría',
  idServicio: (s) => s?.id ?? s?.codigo ?? campo.nombreServicio(s),

  nombreNutricionista: (n) =>
    n?.nombre ? `${n.nombre}${n.apellido ? ` ${n.apellido}` : ''}${n.apellidos ? ` ${n.apellidos}` : ''}` : 'Nutricionista',
  especialidadNutricionista: (n) => n?.especialidad ?? n?.area ?? n?.descripcion ?? '',

  nutricionistaCita: (c) =>
    c?.nutricionista?.nombre
      ? campo.nombreNutricionista(c.nutricionista)
      : c?.nutricionista ?? c?.nutricionistaNombre ?? c?.profesional ?? 'Sin asignar',
  servicioCita: (c) => c?.servicio?.nombre ?? c?.servicio ?? c?.servicioNombre ?? 'Sin servicio',
  estadoCita: (c) => String(c?.estado ?? 'pendiente').toLowerCase(),
  totalCita: (c) => Number(c?.total ?? c?.precio ?? c?.monto ?? c?.servicio?.precio ?? 0),
  fechaCita: (c) => c?.fecha ?? c?.fechaHora ?? c?.creadaEn ?? '',
  numeroCita: (c) => c?.numero ?? c?.id ?? c?.codigo ?? '—',
  clienteCita: (c) =>
    c?.paciente?.nombre ?? c?.persona?.nombre ?? c?.cliente?.nombre ?? c?.nombre ?? c?.correo ?? '—',
};
