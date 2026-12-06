// Agenda del periodo: en qué semana va el estudiante y qué evaluaciones le faltan, con su fecha.
// Funciones puras (sin red ni pantalla). Las fechas son de un calendario FICTICIO hasta integrar el aula virtual.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIA_MS = 86_400_000;

/** '2026-08-31' → fecha en UTC (evita saltos por zona horaria). */
const desdeISO = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d)); };
const aISO = (f) => f.toISOString().slice(0, 10);
const soloDia = (f) => new Date(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()));

/** «domingo 13 de diciembre». */
export const fechaCorta = (f) => `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`;

/**
 * Semana del periodo en que vence cada evaluación (Modalidad A Distancia: 4 unidades de 2 semanas).
 * Autoevaluación y foro: 1.a semana de la unidad · producto académico: 2.a semana ·
 * evaluación final: última semana · sustitutoria: la semana siguiente.
 */
export function semanaDeEntrega(componente, semanas, porUnidad = 2) {
  if (componente.tipo === 'sustitutoria') return semanas + 1;
  if (componente.tipo === 'evaluacionFinal') return semanas;
  if (componente.tipo === 'producto') return componente.unidad * porUnidad;
  return (componente.unidad - 1) * porUnidad + 1; // autoevaluación y foro
}

/**
 * @param {object} periodo   resultado de evaluarPeriodo
 * @param {object} cal       { inicio, semanas, fechaSimulada }
 * @param {Date}   [hoy]
 */
export function agendaDelPeriodo(periodo, cal, hoy = new Date()) {
  if (!cal) return null;
  const inicio = desdeISO(cal.inicio);
  const fin = new Date(inicio.getTime() + (cal.semanas * 7 - 1) * DIA_MS);
  let dia = soloDia(hoy);
  const simulada = dia < inicio || dia > fin;
  if (simulada) dia = desdeISO(cal.fechaSimulada);
  const semanaActual = Math.min(cal.semanas, Math.floor((dia - inicio) / DIA_MS / 7) + 1);

  const porUnidad = cal.semanasPorUnidad ?? 2;
  const evaluaciones = [];
  for (const c of periodo.cursos) {
    // La sustitutoria solo aparece si aplica y aún no tiene nota.
    const extra = c.sustitutoria.aplica && c.sustitutoria.nota === null
      ? [{ clave: 'sus', tipo: 'sustitutoria', unidad: null, etiqueta: 'Evaluación sustitutoria', nota: null }]
      : [];
    for (const k of [...c.componentes, ...extra]) {
      const semana = semanaDeEntrega(k, cal.semanas, porUnidad);
      const fecha = new Date(inicio.getTime() + (semana * 7 - 1) * DIA_MS);
      const pendiente = k.nota === null;
      evaluaciones.push({
        cursoCodigo: c.codigo,
        cursoNombre: c.nombre,
        clave: k.clave,
        tipo: k.tipo,
        unidad: k.unidad,
        etiqueta: k.etiqueta,
        semana,
        fecha: aISO(fecha),
        fechaTexto: fechaCorta(fecha),
        pendiente,
        vencida: pendiente && fecha < dia,
        estaSemana: semana === semanaActual,
      });
    }
  }
  const proximas = evaluaciones
    .filter((e) => e.pendiente && !e.vencida)
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.cursoNombre.localeCompare(b.cursoNombre));
  const sinNota = evaluaciones.filter((e) => e.vencida);

  return {
    hoy: aISO(dia),
    unidadActual: Math.min(4, Math.ceil(semanaActual / porUnidad)),
    semanaActual,
    semanas: cal.semanas,
    fechaSimulada: simulada,
    // Semanas con producto académico o evaluación final: se marcan en la línea del periodo.
    hitos: [...new Set(evaluaciones.filter((e) => e.tipo === 'producto' || e.tipo === 'evaluacionFinal').map((e) => e.semana))].sort((a, b) => a - b),
    proximas,
    sinNota,
  };
}
