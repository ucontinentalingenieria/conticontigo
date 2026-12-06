// Motor determinista de calificaciones.
// Todas las cifras que ve el estudiante salen de aquí, nunca del asistente ni de un modelo de IA.
// Funciones puras: reciben datos y parámetros y devuelven resultados. Sin red, sin pantalla.

import { PARAMETROS } from './parametros.js';

export const ESTADOS = Object.freeze({
  APROBADO: 'aprobado',
  DESAPROBADO: 'desaprobado',
  VA_BIEN: 'va-bien',
  REQUIERE_ATENCION: 'requiere-atencion',
  SIN_NOTAS: 'sin-notas',
});

export function redondear(valor, decimales = PARAMETROS.decimales) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return null;
  const f = 10 ** decimales;
  return Math.round((valor + Number.EPSILON) * f) / f;
}

/** Convierte la nota que llega como texto desde TI («14», «09», «14.5») en número, o null. */
export function parsearNota(texto) {
  if (texto === null || texto === undefined) return null;
  if (typeof texto === 'number') return Number.isFinite(texto) ? texto : null;
  const limpio = String(texto).trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d+)?$/.test(limpio)) return null;
  const n = Number(limpio);
  return n >= PARAMETROS.escala.minima && n <= PARAMETROS.escala.maxima ? n : null;
}

const vacio = (v) => v === null || v === undefined;

/** Lista de componentes evaluables de un curso, cada uno con su peso individual. */
export function componentesDelCurso(curso, P = PARAMETROS) {
  const comps = [];
  const unidades = curso.unidades ?? [];
  const nUnidades = unidades.length || 4;
  for (const u of unidades) {
    comps.push({ clave: `ae${u.n}`, unidad: u.n, tipo: 'autoevaluacion', etiqueta: `Autoevaluación U${u.n}`, peso: P.pesos.autoevaluacion / nUnidades, nota: parsearNota(u.autoevaluacion) });
    comps.push({ clave: `ff${u.n}`, unidad: u.n, tipo: 'foro', etiqueta: `Foro formativo U${u.n}`, peso: P.pesos.foro / nUnidades, nota: parsearNota(u.foro) });
    if ('producto' in u) {
      const pesoPA = P.pesos[`producto${u.n}`] ?? 0;
      comps.push({ clave: `pa${u.n}`, unidad: u.n, tipo: 'producto', etiqueta: `Producto académico ${u.n}`, peso: pesoPA, nota: parsearNota(u.producto) });
    }
  }
  comps.push({ clave: 'ef', unidad: null, tipo: 'evaluacionFinal', etiqueta: 'Evaluación final', peso: P.pesos.evaluacionFinal, nota: parsearNota(curso.evaluacionFinal) });

  // Sustitutoria: reemplaza una nota (o una evaluación no rendida) si la nueva es mayor.
  const sus = curso.sustitutoria ?? {};
  const notaSus = parsearNota(sus.nota);
  if (sus.aplica && notaSus !== null) {
    const candidatos = P.sustitutoriaReemplaza === 'evaluacionFinal'
      ? comps.filter((c) => c.tipo === 'evaluacionFinal')
      : comps.filter((c) => c.tipo === 'producto' || c.tipo === 'evaluacionFinal');
    const valor = (c) => (c.nota === null ? -1 : c.nota);
    const objetivo = candidatos.reduce((a, c) => (valor(c) < valor(a) ? c : a), candidatos[0]);
    if (objetivo && notaSus > valor(objetivo)) {
      objetivo.notaOriginal = objetivo.nota;
      objetivo.nota = notaSus;
      objetivo.sustituida = true;
    }
  }
  return comps;
}

/** Evalúa un curso: promedio parcial o final, estado, unidades y cuánto se necesita en lo pendiente. */
export function evaluarCurso(curso, P = PARAMETROS) {
  const componentes = componentesDelCurso(curso, P);
  let pesoRegistrado = 0;
  let pesoPendiente = 0;
  let sumaPonderada = 0;
  for (const c of componentes) {
    if (vacio(c.nota)) pesoPendiente += c.peso;
    else { pesoRegistrado += c.peso; sumaPonderada += c.peso * c.nota; }
  }
  pesoRegistrado = redondear(pesoRegistrado, 6);
  pesoPendiente = redondear(pesoPendiente, 6);
  const cerrado = pesoPendiente === 0;
  const promedioParcial = pesoRegistrado > 0 ? redondear(sumaPonderada / pesoRegistrado) : null;
  const notaFinal = cerrado ? redondear(sumaPonderada) : null;
  const nota = cerrado ? notaFinal : promedioParcial;

  let estado;
  if (nota === null) estado = ESTADOS.SIN_NOTAS;
  else if (cerrado) estado = nota >= P.notaMinima ? ESTADOS.APROBADO : ESTADOS.DESAPROBADO;
  else estado = nota < P.notaMinima + P.margenAtencion ? ESTADOS.REQUIERE_ATENCION : ESTADOS.VA_BIEN;

  // Promedio que haría falta en lo que queda para llegar a la mínima (estimación mientras no se confirmen pesos).
  let necesitaEnPendientes = null;
  if (!cerrado && pesoPendiente > 0) {
    necesitaEnPendientes = redondear(Math.max(0, (P.notaMinima - sumaPonderada) / pesoPendiente));
  }

  const unidades = (curso.unidades ?? []).map((u) => {
    const propios = componentes.filter((c) => c.unidad === u.n);
    const conNota = propios.filter((c) => !vacio(c.nota));
    const promedio = conNota.length ? redondear(conNota.reduce((s, c) => s + c.nota, 0) / conNota.length) : null;
    return {
      n: u.n,
      promedio,
      completa: conNota.length === propios.length,
      componentes: propios.map(({ clave, tipo, etiqueta, nota, sustituida, notaOriginal }) => ({ clave, tipo, etiqueta, nota, sustituida: Boolean(sustituida), notaOriginal: sustituida ? notaOriginal : undefined })),
    };
  });

  const conPromedio = unidades.filter((u) => u.promedio !== null);
  const masBaja = conPromedio.length ? conPromedio.reduce((a, b) => (b.promedio < a.promedio ? b : a)) : null;
  const unidadMasBaja = masBaja && masBaja.promedio < P.notaMinima + P.margenAtencion ? { n: masBaja.n, promedio: masBaja.promedio } : null;

  const ef = componentes.find((c) => c.tipo === 'evaluacionFinal');
  const sustituido = componentes.find((c) => c.sustituida);
  return {
    codigo: curso.curso.codigo,
    nombre: curso.curso.nombre,
    creditos: curso.curso.creditos,
    nrc: curso.curso.nrc ?? null,
    periodo: curso.periodo,
    componentes,
    pesoRegistrado,
    pesoPendiente,
    porcentajeRegistrado: Math.round(pesoRegistrado * 100),
    cerrado,
    promedioParcial,
    notaFinal,
    nota,
    estado,
    diferenciaMinimo: nota === null ? null : redondear(nota - P.notaMinima),
    necesitaEnPendientes,
    alcanzable: necesitaEnPendientes === null ? null : necesitaEnPendientes <= P.escala.maxima,
    unidades,
    unidadMasBaja,
    evaluacionFinal: { nota: ef.nota, sustituida: Boolean(ef.sustituida) },
    sustitutoria: {
      aplica: Boolean(curso.sustitutoria?.aplica),
      nota: parsearNota(curso.sustitutoria?.nota),
      reemplazo: sustituido ? { clave: sustituido.clave, etiqueta: sustituido.etiqueta, notaOriginal: sustituido.notaOriginal } : null,
    },
    vecesLlevado: Number(curso.vecesLlevado ?? 1),
  };
}

/** Evalúa el periodo completo: cursos, promedio ponderado por créditos y conteos. */
export function evaluarPeriodo(cursos, P = PARAMETROS) {
  const evaluados = cursos.map((c) => evaluarCurso(c, P));
  const conNota = evaluados.filter((e) => e.nota !== null);
  const creditosConNota = conNota.reduce((s, e) => s + e.creditos, 0);
  const promedioPonderado = creditosConNota > 0
    ? redondear(conNota.reduce((s, e) => s + e.nota * e.creditos, 0) / creditosConNota)
    : null;
  const contar = (estado) => evaluados.filter((e) => e.estado === estado).length;
  const periodoCerrado = evaluados.length > 0 && evaluados.every((e) => e.cerrado);
  return {
    periodo: cursos[0]?.periodo ?? null,
    periodoCerrado,
    cursos: evaluados,
    promedioPonderado,
    totalCursos: evaluados.length,
    totalCreditos: evaluados.reduce((s, e) => s + e.creditos, 0),
    aprobados: contar(ESTADOS.APROBADO),
    vanBien: contar(ESTADOS.VA_BIEN),
    requierenAtencion: contar(ESTADOS.REQUIERE_ATENCION) + contar(ESTADOS.DESAPROBADO),
    desaprobados: contar(ESTADOS.DESAPROBADO),
    notaMinima: P.notaMinima,
    parametrosConfirmados: P.confirmados,
  };
}

/** Cursos a reforzar: los que requieren atención o están desaprobados, de menor a mayor nota. */
export function cursosAReforzar(periodo) {
  return periodo.cursos
    .filter((c) => c.estado === ESTADOS.REQUIERE_ATENCION || c.estado === ESTADOS.DESAPROBADO)
    .sort((a, b) => a.nota - b.nota);
}

/**
 * Recomendaciones por reglas: para cada curso a reforzar, los temas del sílabo de su unidad más baja
 * (o de la siguiente unidad pendiente). Más una técnica de estudio general.
 */
export function recomendaciones(periodo, silabos, P = PARAMETROS) {
  const lista = [];
  for (const c of cursosAReforzar(periodo)) {
    const silabo = silabos[c.codigo];
    const nUnidad = c.unidadMasBaja?.n ?? siguienteUnidadPendiente(c) ?? 1;
    const unidad = silabo?.unidades.find((u) => u.n === nUnidad);
    lista.push({
      id: `${c.codigo}-u${nUnidad}`,
      tipo: 'silabo',
      cursoCodigo: c.codigo,
      cursoNombre: c.nombre,
      unidad: nUnidad,
      unidadTitulo: unidad?.titulo ?? null,
      temas: unidad?.temas ?? [],
      resultado: unidad?.resultado ?? null,
      promedioUnidad: c.unidades.find((u) => u.n === nUnidad)?.promedio ?? null,
    });
  }
  const abiertos = periodo.cursos.filter((c) => !c.cerrado);
  if (abiertos.some((c) => c.unidades.some((u) => u.componentes.some((k) => k.tipo === 'autoevaluacion' && k.nota === null)))) {
    lista.push({ id: 'tecnica-autoevaluaciones', tipo: 'tecnica', texto: 'Resuelve las autoevaluaciones pendientes antes del producto académico: te muestran qué temas repasar.' });
  }
  lista.push({ id: 'tecnica-agenda', tipo: 'tecnica', texto: 'Reserva dos bloques fijos de estudio por semana y empieza por el curso que más atención necesita.' });
  return lista;
}

function siguienteUnidadPendiente(curso) {
  return curso.unidades.find((u) => !u.completa)?.n ?? null;
}

/** Resumen del historial (notas registradas de periodos anteriores, como las entrega PlanEstudioCompleto). */
export function resumenHistorial(historial, P = PARAMETROS) {
  const porPeriodo = new Map();
  for (const h of historial) {
    if (!porPeriodo.has(h.periodo)) porPeriodo.set(h.periodo, []);
    porPeriodo.get(h.periodo).push(h);
  }
  const periodos = [...porPeriodo.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([periodo, cursos]) => {
      const conNota = cursos.map((c) => ({ ...c, notaNum: parsearNota(c.nota) })).filter((c) => c.notaNum !== null);
      const cred = conNota.reduce((s, c) => s + c.creditos, 0);
      return {
        periodo,
        cursos: conNota.map((c) => ({ codigo: c.codigo, nombre: c.nombre, creditos: c.creditos, nota: c.notaNum, aprobado: c.notaNum >= P.notaMinima })),
        promedioPonderado: cred ? redondear(conNota.reduce((s, c) => s + c.notaNum * c.creditos, 0) / cred) : null,
        creditosAprobados: conNota.filter((c) => c.notaNum >= P.notaMinima).reduce((s, c) => s + c.creditos, 0),
      };
    });
  return { periodos };
}

/**
 * Trámites de ContiGuía que conviene recomendar según la situación del estudiante.
 * Cada sugerencia apunta a un documento de la base «Información UC» y explica el motivo.
 * Tono: apoyo, nunca alarma. Las retenciones NO se anuncian aquí: se deriva al asesor.
 */
/** «A», «A y B», «A, B y C». */
const enumerar = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);

export function tramitesSugeridos(periodo) {
  const lista = [];
  const agregar = (documento, motivo, curso = null) => {
    if (!lista.some((t) => t.documento === documento)) lista.push({ documento, motivo, curso });
  };
  const abiertosConAtencion = periodo.cursos.filter((c) => !c.cerrado && c.estado === ESTADOS.REQUIERE_ATENCION);
  const repetidos = periodo.cursos.filter((c) => c.vecesLlevado >= 2);
  const desaprobados = periodo.cursos.filter((c) => c.estado === ESTADOS.DESAPROBADO);

  for (const c of repetidos) agregar('asesor', `Llevas ${c.nombre} por segunda vez o más: tu asesor de acompañamiento puede ayudarte a organizarte.`, c.codigo);
  if (abiertosConAtencion.length) {
    agregar('fortalecimiento', `Te pueden ayudar con ${enumerar(abiertosConAtencion.map((c) => c.nombre))}.`, abiertosConAtencion[0].codigo);
    agregar('asesor', 'Puede orientarte y darte seguimiento durante el periodo.');
  }
  for (const c of desaprobados) {
    if (c.sustitutoria.aplica && c.sustitutoria.nota === null) agregar('sustitutoria', `Tienes la sustitutoria disponible en ${c.nombre}.`, c.codigo);
    agregar('subsanacion', `Otra opción para ${c.nombre}, con autorización de tu director de carrera.`, c.codigo);
  }
  if (periodo.periodoCerrado) agregar('rectificacion', 'Si ves un error en alguna nota, el plazo para pedir la revisión es corto.');
  if (!periodo.periodoCerrado) agregar('reprogramacion', 'Por si no puedes rendir una evaluación: hay que avisar dentro de las 48 horas.');
  return lista;
}
