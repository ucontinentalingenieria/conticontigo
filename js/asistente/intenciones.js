// Agente ENRUTADOR (versión por reglas): decide de qué trata el mensaje.
// En la integración, este paso lo hará el agente enrutador de n8n; el resto del flujo no cambia.

import { normalizar } from '../motor/formato.js';
import { buscar, UMBRAL, UMBRAL_FUERTE } from './buscador-uc.js';

export const INTENCIONES = Object.freeze({
  SALUDO: 'saludo',
  RESUMEN: 'resumen',
  NOTAS: 'notas',
  REFORZAR: 'reforzar',
  RECOMENDACIONES: 'recomendaciones',
  CURSO: 'curso',
  HISTORIAL: 'historial',
  INFO: 'info',
  MENU: 'menu',
  CONTACTO: 'contacto',
  CRISIS: 'crisis',
  REPORTE: 'reporte',
  AYUDA: 'ayuda',
  AGENDA: 'agenda',
  // Acciones sobre UN curso (el que nombra el mensaje o el último que se consultó).
  CURSO_PLAN: 'curso-plan',
  CURSO_SILABO: 'curso-silabo',
  CURSO_EVALUACIONES: 'curso-evaluaciones',
  CURSO_DOCENTE: 'curso-docente',
  CURSO_ESTUDIAR: 'curso-estudiar', // el asistente como tutor: repasar lo pasado y preparar lo que viene
  CURSO_TEMA: 'curso-tema',         // un tema del sílabo: idea clave y pregunta de práctica
  ELEGIR_CURSO: 'elegir-curso',
  // Citas por Google Meet y solicitudes de atención.
  CITA: 'cita',
  SOLICITUD: 'solicitud',
  MIS_SOLICITUDES: 'mis-solicitudes',
});

/** Acciones que necesitan saber de qué curso se habla. */
export const ACCIONES_DE_CURSO = new Set(['curso', 'curso-plan', 'curso-silabo', 'curso-evaluaciones', 'curso-docente', 'curso-estudiar', 'curso-tema']);

// Señales de que la persona podría estar en peligro: se responde con contención y líneas de ayuda.
const CRISIS = ['suicid', 'quitarme la vida', 'matarme', 'no quiero vivir', 'hacerme dano', 'me quiero morir', 'quiero morir', 'lastimarme'];

const REGLAS = [
  [INTENCIONES.REPORTE, ['reporte', 'enviame', 'mandame', 'enviar el reporte', 'por correo mis notas']],
  [INTENCIONES.CONTACTO, ['hablar con una persona', 'hablar con alguien', 'persona real', 'humano', 'atencion personal', 'contactar', 'numero de whatsapp', 'whatsapp', 'telefono']],
  [INTENCIONES.HISTORIAL, ['historial de notas', 'periodos anteriores', 'periodo anterior', 'notas anteriores', 'como me fue']],
  [INTENCIONES.REFORZAR, ['reforzar', 'refuerzo', 'mejorar', 'jalado', 'jalando', 'desaprob', 'bajo', 'baja', 'atencion', 'preocupa', 'cuanto me falta', 'que me falta', 'aprobar']],
  [INTENCIONES.RECOMENDACIONES, ['recomend', 'consejo', 'que estudio', 'que repaso', 'como estudio', 'como estudiar', 'estudiar', 'repasar', 'temas', 'silabo', 'plan de mejora']],
  [INTENCIONES.NOTAS, ['nota', 'calificacion', 'promedio', 'como voy', 'resultados', 'mis notas']],
  [INTENCIONES.RESUMEN, ['resumen', 'como estoy', 'que tengo pendiente', 'que me recomiendas hoy']],
  [INTENCIONES.MENU, ['menu', 'opciones', 'que puedes hacer', 'que puedo preguntar', 'que sabes hacer', 'ayuda', 'informacion uc', 'tramites']],
  [INTENCIONES.SALUDO, ['hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'buenas', 'gracias']],
];

// Preguntas sobre un curso concreto. Sin curso nombrado se usa el del contexto (el último consultado).
const REGLAS_CURSO = [
  [INTENCIONES.CURSO_ESTUDIAR, ['ayudame a estudiar', 'quiero estudiar', 'estudiar con', 'estudiemos', 'repasemos', 'ayudame a repasar', 'tutor', 'practicar', 'preguntas de practica', 'prepararme para']],
  [INTENCIONES.CURSO_DOCENTE, ['docente', 'profesor', 'profesora', 'escribirle', 'escribir al', 'escribir a mi']],
  [INTENCIONES.CURSO_SILABO, ['silabo', 'temario', 'de que trata', 'que voy a ver', 'que se ve en']],
  [INTENCIONES.CURSO_EVALUACIONES, ['que me falta rendir', 'que me falta entregar', 'evaluaciones pendientes', 'proxima evaluacion', 'proximas evaluaciones', 'proxima entrega', 'cuando es', 'cuando vence', 'fecha de entrega', 'fechas de entrega', 'pendientes']],
  [INTENCIONES.CURSO_PLAN, ['plan de estudio', 'plan para', 'armame un plan', 'arma un plan', 'como me preparo', 'como preparo', 'organizarme', 'organizar mi estudio', 'por donde empiezo', 'plan de mejora']],
];

// Citas (Google Meet) y solicitudes de atención.
const CLAVES_CITA = ['cita', 'reunion', 'meet', 'videollamada', 'agendar', 'separar una', 'sesion virtual', 'sesion por'];
const CLAVES_DIRECTOR = ['director', 'directora', 'coordinador', 'coordinadora', 'direccion'];
const CLAVES_MESA = ['mesa de ayuda', 'reportar un problema', 'problema tecnico'];
const CLAVES_PROGRAMA = ['programa academico', 'area academica', 'atencion academica', 'solicitar atencion', 'pedir atencion'];
const CLAVES_MIS_SOLICITUDES = ['mis solicitudes', 'mis citas', 'estado de mi solicitud', 'estado de mi cita'];

// Lo que viene en TODOS los cursos (si no se nombra un curso).
const CLAVES_AGENDA = ['esta semana', 'proximas evaluaciones', 'proximas entregas', 'mis evaluaciones', 'mis entregas', 'mi agenda', 'que viene', 'que se viene'];

const PALABRAS_VACIAS = new Set(['de', 'la', 'el', 'los', 'las', 'y', 'a', 'en', 'para', 'por', 'i', 'ii', 'iii', 'general', 'del']);

/** Busca si el mensaje nombra un tema del sílabo de alguno de sus cursos («explícame límites laterales»). */
export function temaMencionado(texto, temas) {
  const t = ` ${normalizar(texto)} `;
  return temas
    .filter((x) => normalizar(x.tema).length > 4 && t.includes(` ${normalizar(x.tema)}`))
    .sort((a, b) => b.tema.length - a.tema.length)[0] ?? null;
}

/** Busca si el mensaje menciona alguno de los cursos del estudiante. */
export function cursoMencionado(texto, cursos) {
  const t = ` ${normalizar(texto)} `;
  let mejor = null;
  for (const c of cursos) {
    const nombre = normalizar(c.nombre);
    if (t.includes(` ${nombre} `)) return c;
    const palabras = nombre.split(' ').filter((p) => p.length > 3 && !PALABRAS_VACIAS.has(p));
    const coincidencias = palabras.filter((p) => t.includes(` ${p} `)).length;
    if (coincidencias > 0 && (!mejor || coincidencias > mejor.n)) mejor = { c, n: coincidencias };
  }
  return mejor?.c ?? null;
}

/**
 * @param {string} texto
 * @param {Array} cursos      cursos del estudiante (para detectar menciones)
 * @param {Array} documentos  fichas de ContiGuía (para detectar trámites)
 * @param {object|null} cursoContexto  último curso consultado (para «¿y el sílabo?»)
 * @param {Array<{tema: string, curso: object}>} temas  temas de los sílabos de sus cursos
 * @returns {{ intencion: string, curso: object|null, documento: object|null, implicita?: boolean }}
 */
export function detectarIntencion(texto, cursos = [], documentos = [], cursoContexto = null, temas = []) {
  const t = ` ${normalizar(texto)} `;
  // Claves cortas (≤ 3 letras) deben ser palabra completa; las demás, inicio de palabra («nota» → «notas»).
  const hit = (claves) => claves.some((k) => (k.length <= 3 ? t.includes(` ${k} `) : t.includes(` ${k}`)));
  const regla = (i) => REGLAS.find(([x]) => x === i)[1];
  const r = (intencion, extra = {}) => ({ intencion, curso: null, documento: null, ...extra });

  if (CRISIS.some((k) => t.includes(k))) return r(INTENCIONES.CRISIS);
  if (hit(regla(INTENCIONES.REPORTE))) return r(INTENCIONES.REPORTE);
  if (hit(regla(INTENCIONES.CONTACTO))) return r(INTENCIONES.CONTACTO);

  // Citas y solicitudes: antes que ContiGuía («cita con mi director» no es una pregunta de trámite).
  if (hit(CLAVES_MIS_SOLICITUDES)) return r(INTENCIONES.MIS_SOLICITUDES);
  if (hit(CLAVES_CITA)) {
    const conDirector = hit(CLAVES_DIRECTOR);
    const cursoCita = conDirector ? null : (cursoMencionado(texto, cursos) ?? cursoContexto);
    return r(INTENCIONES.CITA, { para: conDirector ? 'director' : 'docente', curso: cursoCita });
  }
  if (hit(CLAVES_MESA)) return r(INTENCIONES.SOLICITUD, { para: 'mesa' });
  if (hit(CLAVES_PROGRAMA)) return r(INTENCIONES.SOLICITUD, { para: 'programa' });

  const [mejor] = buscar(texto, documentos);
  // Un trámite claro gana a todo lo demás («creo que hay un error en mi nota»).
  if (mejor && mejor.puntaje >= UMBRAL_FUERTE) return r(INTENCIONES.INFO, { documento: mejor.ficha });

  // «Explícame las formas indeterminadas»: un tema del sílabo va al tutor.
  const tema = temaMencionado(texto, temas);
  if (tema) return r(INTENCIONES.CURSO_TEMA, { curso: tema.curso, para: tema.tema });

  const curso = cursoMencionado(texto, cursos);
  // Pregunta de trámite sobre un curso («¿cómo me retiro de Química?»): responde el trámite.
  if (curso && mejor && mejor.puntaje >= UMBRAL) return r(INTENCIONES.INFO, { documento: mejor.ficha, curso });

  if (!curso && hit(CLAVES_AGENDA)) return r(INTENCIONES.AGENDA);

  // «¿Qué temas tiene el sílabo de Algoritmia?» o, después de ver un curso, «¿y el sílabo?».
  const deCurso = REGLAS_CURSO.find(([, claves]) => hit(claves));
  if (deCurso) {
    const [accion] = deCurso;
    const objetivo = curso ?? cursoContexto;
    if (objetivo) return r(accion, { curso: objetivo });
    if (accion === INTENCIONES.CURSO_EVALUACIONES) return r(INTENCIONES.AGENDA);
    if (accion === INTENCIONES.CURSO_PLAN) return r(INTENCIONES.RECOMENDACIONES);
    return r(INTENCIONES.ELEGIR_CURSO, { para: accion });
  }
  if (curso) return r(INTENCIONES.CURSO, { curso });

  for (const [intencion, claves] of REGLAS.slice(2)) {
    if (intencion === INTENCIONES.MENU || intencion === INTENCIONES.SALUDO) continue;
    if (!hit(claves)) continue;
    // Después de ver un curso, «¿qué estudio?» se entiende como un plan para ESE curso.
    if (intencion === INTENCIONES.RECOMENDACIONES && cursoContexto) return r(INTENCIONES.CURSO_PLAN, { curso: cursoContexto });
    return r(intencion);
  }
  if (mejor && mejor.puntaje >= UMBRAL) return r(INTENCIONES.INFO, { documento: mejor.ficha });
  if (hit(regla(INTENCIONES.MENU))) return r(INTENCIONES.MENU);
  if (hit(regla(INTENCIONES.SALUDO))) return r(INTENCIONES.SALUDO);
  // Sin intención clara: no se inventa; se ofrece el menú y la opción de hablar con una persona.
  return r(INTENCIONES.AYUDA, { implicita: true });
}
