// Validaciones y formato de los datos clínicos en el frontend.
// El backend vuelve a validar todo; aquí se valida para avisar antes de enviar.

// Fecha de hoy en Chile (AAAA-MM-DD).
export function hoyEnChile() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
}

// Número con coma o punto ("72,5" o "72.5"). Vacío = null.
export function aNumero(valor) {
  if (valor === null || valor === undefined || String(valor).trim() === '') return null;
  const numero = Number(String(valor).replace(',', '.'));
  return Number.isFinite(numero) ? numero : NaN;
}

function fueraDeRango(valor, minimo, maximo) {
  return valor === null || Number.isNaN(valor) || valor < minimo || valor > maximo;
}

export function validarMedicion(datos, hoy = hoyEnChile()) {
  const errores = {};
  if (!datos.fecha) errores.fecha = 'La fecha es obligatoria.';
  else if (datos.fecha > hoy) errores.fecha = 'No se puede registrar una medición en una fecha futura.';
  if (fueraDeRango(aNumero(datos.pesoKg), 2, 400)) errores.pesoKg = 'El peso debe estar entre 2 y 400 kg.';
  if (fueraDeRango(aNumero(datos.tallaCm), 40, 250)) errores.tallaCm = 'La talla debe estar entre 40 y 250 cm.';
  const cintura = aNumero(datos.cinturaCm);
  if (cintura !== null && fueraDeRango(cintura, 30, 250)) errores.cinturaCm = 'La cintura debe estar entre 30 y 250 cm.';
  if (String(datos.notas ?? '').length > 300) errores.notas = 'Las notas pueden tener hasta 300 caracteres.';
  return errores;
}

export function validarFicha(datos) {
  const errores = {};
  const objetivo = String(datos.objetivo ?? '').trim();
  if (objetivo.length < 3 || objetivo.length > 120) errores.objetivo = 'El objetivo debe tener entre 3 y 120 caracteres.';
  if (String(datos.antecedentes ?? '').length > 1000) errores.antecedentes = 'Hasta 1000 caracteres.';
  if (String(datos.observaciones ?? '').length > 1000) errores.observaciones = 'Hasta 1000 caracteres.';
  return errores;
}

export function validarPlan(datos) {
  const errores = {};
  const objetivo = String(datos.objetivo ?? '').trim();
  if (objetivo.length < 3 || objetivo.length > 120) errores.objetivo = 'El objetivo debe tener entre 3 y 120 caracteres.';
  const indicaciones = String(datos.indicaciones ?? '').trim();
  if (indicaciones.length < 10 || indicaciones.length > 2000) {
    errores.indicaciones = 'Las indicaciones deben tener entre 10 y 2000 caracteres.';
  }
  return errores;
}

// Diferencia con signo y unidad: -2.3 -> "-2,3 kg", 1 -> "+1 kg", 0 -> "sin cambios".
export function formatearDiferencia(valor, unidad) {
  if (valor === null || valor === undefined) return '-';
  if (valor === 0) return 'sin cambios';
  const texto = Math.abs(valor).toLocaleString('es-CL', { maximumFractionDigits: 1 });
  return `${valor > 0 ? '+' : '-'}${texto} ${unidad}`;
}

// Fecha AAAA-MM-DD -> DD-MM-AAAA (como se usa en Chile).
export function formatearFecha(fecha) {
  if (!fecha) return '-';
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}-${mes}-${anio}`;
}

// Número con coma decimal, como se escribe en Chile (74.8 -> "74,8"). Vacío -> "-".
export function formatearNumero(valor) {
  if (valor === null || valor === undefined || valor === '') return '-';
  return String(valor).replace('.', ',');
}
