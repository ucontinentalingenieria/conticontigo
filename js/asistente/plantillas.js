// REDACCIÓN por plantillas (sin modelo de IA).
// Cada plantilla recibe la ficha (cifras ya calculadas por el motor) y devuelve bloques.
// En la integración, los agentes de n8n redactarán en lugar de estas plantillas, con la misma ficha
// y pasando por la misma guardia numérica. Las tarjetas (tablas, barras) siguen saliendo del motor.
//
// Voz del asistente: primera persona, cercana, por su nombre, un paso a la vez, pregunta de cierre;
// nunca «riesgo» ni «crítico»; «curso» y no «asignatura»; nada que prometa terminar antes; sin montos.

import { nota, plural } from '../motor/formato.js';
import { ESTADOS } from '../motor/motor.js';
import { CATALOGO } from './catalogo.js';
import { accionesDeCurso, agendaDeCurso, unidadFoco } from './acciones-curso.js';
import { horariosDisponibles } from '../motor/citas.js';

const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

const texto = (t) => ({ tipo: 'texto', texto: t });

export const SUGERENCIAS = Object.freeze({
  resumen: { etiqueta: '¿Cómo estoy?', accion: 'resumen' },
  notas: { etiqueta: 'Mis notas', accion: 'notas' },
  reforzar: { etiqueta: 'Qué reforzar', accion: 'reforzar' },
  recomendaciones: { etiqueta: 'Recomendaciones', accion: 'recomendaciones' },
  menu: { etiqueta: 'Ver todo lo que puedo hacer', accion: 'menu' },
  reporte: { etiqueta: 'Enviar reporte', accion: 'reporte' },
  historial: { etiqueta: 'Periodos anteriores', accion: 'historial' },
  persona: { etiqueta: 'Hablar con una persona', accion: 'contacto' },
  agenda: { etiqueta: '¿Qué tengo esta semana?', accion: 'agenda' },
  todos: { etiqueta: 'Ver todos mis cursos', accion: 'resumen' },
  citaDirector: { etiqueta: 'Cita con mi director', accion: 'cita', para: 'director' },
  misSolicitudes: { etiqueta: 'Mis citas y solicitudes', accion: 'mis-solicitudes' },
  mesa: { etiqueta: 'Mesa de ayuda', accion: 'solicitud', para: 'mesa' },
});
const S = SUGERENCIAS;

/** Líneas de ayuda para situaciones de crisis. ⚠ CONFIRMAR con Bienestar antes de producción. */
export const LINEAS_AYUDA = Object.freeze([
  { nombre: 'Línea 113, opción 5 (salud mental, Minsa)', detalle: 'Gratuita, las 24 horas' },
  { nombre: 'SAMU 106', detalle: 'Emergencias médicas' },
]);

const AVISO_ESTIMACION = { tipo: 'aviso', texto: 'Es una estimación: los pesos de cada evaluación y la nota mínima están por confirmar con Registros.' };

/** Frase sobre un curso. Solo usa cifras del motor. */
export function mensajeCurso(c, P) {
  const partes = [];
  if (c.cerrado) {
    if (c.estado === ESTADOS.DESAPROBADO) {
      partes.push(`Tu nota final fue ${nota(c.nota)}.`);
      if (c.sustitutoria.aplica && c.sustitutoria.nota === null) partes.push('Tienes la evaluación sustitutoria disponible: es una buena oportunidad para recuperarte. También existe el examen de subsanación, con autorización de tu director de carrera.');
    } else {
      partes.push(`Lo aprobaste con ${nota(c.nota)}.`);
      if (c.sustitutoria.reemplazo) partes.push(`La sustitutoria reemplazó tu nota de ${minuscula(c.sustitutoria.reemplazo.etiqueta)}.`);
    }
  } else if (c.nota !== null && c.nota < P.notaMinima) {
    partes.push(`Llevas ${nota(c.nota)} con el ${c.porcentajeRegistrado}% del curso registrado.`);
    if (c.alcanzable) partes.push(`Para llegar a ${nota(P.notaMinima)} necesitarías un promedio de ${nota(c.necesitaEnPendientes)} en lo que falta.`);
    else partes.push('Solo con las evaluaciones que faltan no se llegaría al mínimo; conversa con tu docente sobre tus opciones.');
  } else if (c.nota !== null) {
    partes.push(`Llevas ${nota(c.nota)}, ${nota(c.diferenciaMinimo)} sobre el mínimo. Un buen resultado en lo que falta te dará tranquilidad.`);
  }
  if (c.unidadMasBaja && c.estado !== ESTADOS.APROBADO) partes.push(`Tu unidad más baja es la Unidad ${c.unidadMasBaja.n} (${nota(c.unidadMasBaja.promedio)}).`);
  return partes.join(' ');
}

/** Primer mensaje al entrar: resumen proactivo y siguiente paso sugerido. */
export function resumen(f) {
  const p = f.periodo;
  const nombre = f.estudiante.nombre;
  const n = f.reforzar.length;
  let intro;
  if (p.periodoCerrado) {
    intro = n
      ? `¡Hola, ${nombre}! Ya cerró tu periodo ${p.periodo}. Aprobaste ${p.aprobados} de ${p.totalCursos} cursos y hay ${n} ${plural(n, 'curso', 'cursos')} que podemos revisar juntos.`
      : `¡Hola, ${nombre}! Ya cerró tu periodo ${p.periodo} y aprobaste todos tus cursos. ¡Felicitaciones!`;
  } else {
    const bien = p.vanBien ? `vas bien en ${p.vanBien} ${plural(p.vanBien, 'curso', 'cursos')} y ` : '';
    intro = n
      ? `¡Hola, ${nombre}! Revisé tu periodo ${p.periodo}: ${bien}${n} ${plural(n, 'curso necesita', 'cursos necesitan')} un empujón. Aquí están todos tus cursos; te marqué por dónde empezaría yo.`
      : `¡Hola, ${nombre}! Revisé tu periodo ${p.periodo} y vas bien en todos tus cursos. ¡Sigue así! Toca cualquiera para ver su detalle.`;
  }
  const bloques = [texto(intro), { tipo: 'resumen', periodo: p, foco: f.reforzar[0] ?? null, agenda: f.agenda }];
  if (f.tramites.length) bloques.push(texto('También te dejo algunos trámites que te pueden servir ahora:'), { tipo: 'tramites', tramites: f.tramites.slice(0, 3) });
  bloques.push(texto('¿Por dónde quieres empezar?'));
  return {
    bloques,
    sugerencias: n
      ? [{ etiqueta: `Ayúdame con ${f.reforzar[0].nombre}`, accion: 'curso', curso: f.reforzar[0].codigo }, S.agenda, S.recomendaciones, S.menu]
      : [S.agenda, S.notas, S.recomendaciones, S.menu],
    contexto: { curso: null }, // vuelve a la vista de todos los cursos
  };
}

export function saludo(f) {
  return {
    bloques: [texto(`¡Hola, ${f.estudiante.nombre}! Aquí estoy para ayudarte con tus notas, tus cursos y tus trámites. ¿Qué necesitas?`)],
    sugerencias: [S.resumen, S.notas, S.reforzar, S.menu],
  };
}

export function ayuda(f, { noEntendi = false } = {}) {
  const inicio = noEntendi
    ? `Perdona, ${f.estudiante.nombre}, no tengo información sobre eso y prefiero no adivinar.`
    : `Claro, ${f.estudiante.nombre}.`;
  return {
    bloques: [
      texto(`${inicio} Esto es todo lo que puedo hacer por ti; elige un tema o escríbeme con tus palabras:`),
      menuBloque(),
      ...(noEntendi ? [texto('Si tu consulta es de otro tema, una persona del equipo puede ayudarte.')] : []),
    ],
    sugerencias: noEntendi ? [S.persona, S.notas] : [S.notas, S.reforzar, S.persona],
  };
}

const menuBloque = () => ({ tipo: 'menu', categorias: CATALOGO });

export function menu(f) {
  return {
    bloques: [texto(`Esto es todo lo que puedo hacer por ti, ${f.estudiante.nombre}. Elige un tema:`), menuBloque()],
    sugerencias: [S.notas, S.reforzar, S.persona],
  };
}

export function notas(f) {
  const p = f.periodo;
  const cerrado = p.periodoCerrado;
  const cierre = p.requierenAtencion > 0
    ? '¿Quieres que te diga en qué cursos conviene reforzar?'
    : '¡Vas muy bien! ¿Quieres recomendaciones para mantener el ritmo?';
  return {
    bloques: [
      texto(cerrado
        ? `${f.estudiante.nombre}, estas son tus notas finales del periodo ${p.periodo}:`
        : `${f.estudiante.nombre}, estas son tus notas del periodo ${p.periodo}, con lo registrado hasta hoy:`),
      { tipo: 'notas', periodo: p },
      texto(`Tu promedio ponderado ${cerrado ? '' : 'parcial '}es ${nota(p.promedioPonderado)}. ${cierre}`),
    ],
    sugerencias: p.requierenAtencion > 0 ? [S.reforzar, S.recomendaciones, S.historial] : [S.recomendaciones, S.historial, S.reporte],
  };
}

export function reforzar(f, P) {
  const lista = f.reforzar;
  if (!lista.length) {
    return {
      bloques: [texto(`¡Buenas noticias, ${f.estudiante.nombre}! Por ahora ningún curso necesita atención especial. ¿Quieres recomendaciones para mantener tu ritmo?`)],
      sugerencias: [S.recomendaciones, S.notas, S.reporte],
    };
  }
  const n = lista.length;
  return {
    bloques: [
      texto(`${f.estudiante.nombre}, te sugiero poner atención en ${n} ${plural(n, 'curso', 'cursos')}. Vamos uno a la vez:`),
      { tipo: 'reforzar', cursos: lista.map((c) => ({ ...c, detalle: mensajeCurso(c, P) })), notaMinima: P.notaMinima },
      ...(P.confirmados ? [] : [AVISO_ESTIMACION]),
      texto(`¿Quieres que te dé recomendaciones de estudio para ${lista[0].nombre}?`),
    ],
    sugerencias: [{ etiqueta: `Plan para ${lista[0].nombre}`, accion: 'curso', curso: lista[0].codigo }, S.recomendaciones, { etiqueta: 'Fortalecimiento Académico', accion: 'info', documento: 'fortalecimiento' }],
  };
}

export function recomendaciones(f) {
  const items = f.recomendaciones;
  const conSilabo = items.filter((i) => i.tipo === 'silabo');
  const intro = conSilabo.length
    ? `${f.estudiante.nombre}, te propongo estos pasos según tus notas y el sílabo de cada curso. Ve uno a la vez y márcalos en tu panel cuando los completes:`
    : `Vas bien en todos tus cursos, ${f.estudiante.nombre}. Para mantener el ritmo, te propongo:`;
  return {
    bloques: [texto(intro), { tipo: 'recomendaciones', items }, texto('¿Quieres ver el detalle de algún curso?')],
    sugerencias: [...conSilabo.slice(0, 2).map((i) => ({ etiqueta: i.cursoNombre, accion: 'curso', curso: i.cursoCodigo })), S.reporte],
  };
}

export function curso(f, codigo, P) {
  const c = f.periodo.cursos.find((x) => x.codigo === codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const rec = f.recomendaciones.find((r) => r.cursoCodigo === codigo);
  const silabo = f.silabos[codigo];
  const siguiente = c.unidades.find((u) => !u.completa)?.n;
  const temasSiguiente = siguiente ? silabo?.unidades.find((u) => u.n === siguiente) : null;
  const bloques = [texto(`Este es el detalle de ${c.nombre}:`), { tipo: 'curso', curso: c, notaMinima: P.notaMinima }];
  const msg = mensajeCurso(c, P);
  if (msg) bloques.push(texto(msg));
  if (rec) {
    bloques.push({ tipo: 'recomendaciones', items: [rec] });
  } else if (temasSiguiente) {
    bloques.push(texto(`Vas bien. Para la Unidad ${temasSiguiente.n} («${temasSiguiente.titulo}») prepárate con: ${temasSiguiente.temas.join(', ')}.`));
  }
  if (!P.confirmados && !c.cerrado && c.nota !== null && c.nota < P.notaMinima) bloques.push(AVISO_ESTIMACION);
  bloques.push(accionesDeCurso(f, c));
  const otros = f.reforzar.filter((x) => x.codigo !== codigo).slice(0, 2);
  return {
    bloques,
    sugerencias: [S.todos, ...otros.map((o) => ({ etiqueta: o.nombre, accion: 'curso', curso: o.codigo })), S.agenda],
    contexto: { curso: codigo },
  };
}

export function historial(f) {
  const periodos = f.historial.periodos;
  if (!periodos.length) {
    return {
      bloques: [texto(`Todavía no tienes periodos anteriores registrados, ${f.estudiante.nombre}. ¡Este es tu primer periodo académico con nosotros!`)],
      sugerencias: [S.notas, S.recomendaciones],
    };
  }
  return {
    bloques: [texto('Estos son tus resultados de periodos anteriores, según las notas registradas:'), { tipo: 'historial', periodos }, texto('¿Quieres volver a tus notas del periodo actual?')],
    sugerencias: [S.notas, S.reforzar],
  };
}

/** Respuesta con una ficha de ContiGuía (fuente citada y enlazada). */
export function infoUC(f, doc) {
  const relacionadas = CATALOGO.find((c) => c.opciones.some((o) => o.documento === doc.id))?.opciones
    .filter((o) => o.documento && o.documento !== doc.id).slice(0, 2)
    .map((o) => ({ etiqueta: o.pregunta, accion: 'info', documento: o.documento })) ?? [];
  return {
    bloques: [
      texto(`Te cuento lo que dice ContiGuía, ${f.estudiante.nombre}:`),
      { tipo: 'ficha-tramite', doc },
      texto('¿Te quedó claro o prefieres que te ayude una persona?'),
    ],
    sugerencias: [...relacionadas, S.persona],
  };
}

export function contacto(f, canales) {
  return {
    bloques: [
      texto(`Claro, ${f.estudiante.nombre}. Estas personas pueden ayudarte; elige según tu consulta:`),
      { tipo: 'contactos', canales, programa: f.estudiante.programa },
      texto('También puedes pedir una cita por Google Meet o enviar una solicitud, y yo te aviso cuando te respondan.'),
    ],
    sugerencias: [S.citaDirector, { etiqueta: 'Programa académico', accion: 'solicitud', para: 'programa' }, S.mesa, S.misSolicitudes],
  };
}

export function crisis(f, canales) {
  return {
    bloques: [
      texto(`${f.estudiante.nombre}, gracias por contármelo. Lo que sientes importa y no tienes que pasarlo sin apoyo. Si estás en peligro ahora, busca ayuda de inmediato:`),
      { tipo: 'lineas-ayuda', lineas: LINEAS_AYUDA },
      texto('En la universidad, el Centro de Atención Psicológica es gratuito y confidencial, y tu asesor de acompañamiento integral también puede acompañarte.'),
      { tipo: 'contactos', canales, soloBienestar: true },
    ],
    sugerencias: [{ etiqueta: 'Centro de Atención Psicológica', accion: 'info', documento: 'bienestar' }, S.persona],
  };
}

export function reporte(f) {
  const p = f.periodo;
  return {
    bloques: [
      texto(`Puedo enviarte un reporte con tus notas del periodo ${p.periodo}, los cursos a reforzar y tus recomendaciones. Llegará solo a tu correo institucional:`),
      { tipo: 'reporte', destino: f.estudiante.correo, resumen: { periodo: p.periodo, promedio: p.promedioPonderado, cursos: p.totalCursos, reforzar: f.reforzar.length } },
    ],
    sugerencias: [S.notas, S.recomendaciones],
  };
}

export function reporteEnviado(f) {
  return {
    bloques: [
      texto(`Listo, ${f.estudiante.nombre}. Tu reporte va camino a ${f.estudiante.correo}.`),
      { tipo: 'aviso', texto: 'Prototipo: no se envió ningún correo. En la versión real lo enviará el servidor, solo a tu propio correo.' },
      texto('¿Necesitas algo más?'),
    ],
    sugerencias: [S.notas, S.menu],
  };
}

export function respuestaSegura(f) {
  return {
    bloques: [texto(`Tuve un problema para preparar esta respuesta, ${f.estudiante.nombre}. Tus notas siguen disponibles en «Mi panel académico». ¿Lo intentamos de nuevo?`)],
    sugerencias: [S.notas, S.persona],
  };
}

// ---------- Acciones sobre un curso (lo que sigue después de ver su detalle) ----------

/** Chips para seguir con el mismo curso sin perder el hilo. */
function chipsDeCurso(c, excluir) {
  const todas = [
    { id: 'curso', etiqueta: `Volver a ${c.nombre}`, accion: 'curso', curso: c.codigo },
    { id: 'curso-plan', etiqueta: 'Mi plan de estudio', accion: 'curso-plan', curso: c.codigo },
    { id: 'curso-evaluaciones', etiqueta: 'Qué me falta rendir', accion: 'curso-evaluaciones', curso: c.codigo },
    { id: 'curso-silabo', etiqueta: 'Ver el sílabo', accion: 'curso-silabo', curso: c.codigo },
    { id: 'curso-docente', etiqueta: 'Escribir a mi docente', accion: 'curso-docente', curso: c.codigo },
  ];
  return [...todas.filter((x) => x.id !== excluir).slice(0, 4), S.todos];
}

const cursoDe = (f, codigo) => f.periodo.cursos.find((x) => x.codigo === codigo);

/** Plan de estudio corto para un curso: temas del sílabo + entregas con fecha. Se marca en pantalla. */
export function cursoPlan(f, codigo) {
  const c = cursoDe(f, codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const n = unidadFoco(c);
  const unidad = n ? f.silabos[codigo]?.unidades.find((u) => u.n === n) : null;
  const { proximas } = agendaDeCurso(f, codigo);
  const pasos = [
    ...(unidad ? unidad.temas.map((t) => ({ id: `u${n}-${t}`, texto: `Repasa «${t}»`, detalle: `Unidad ${n} · ${unidad.titulo}` })) : []),
    ...proximas.map((e) => ({ id: `entrega-${e.clave}`, texto: `Entrega: ${e.etiqueta}`, detalle: `Vence el ${e.fechaTexto}` })),
    { id: 'dudas', texto: 'Anota tus dudas y llévalas al foro del curso o a tu docente', detalle: 'Mejor antes de la entrega que después' },
  ];
  const porque = unidad
    ? `Empecemos por la Unidad ${n} («${unidad.titulo}»)${c.unidadMasBaja ? ', donde tu promedio es más bajo' : ', que es la que sigue'}.`
    : 'Empecemos por tus entregas pendientes.';
  return {
    bloques: [
      texto(`Te armé un plan corto para ${c.nombre}, ${f.estudiante.nombre}. ${porque}`),
      { tipo: 'plan', curso: { codigo, nombre: c.nombre }, pasos },
      texto('Ve un paso a la vez y márcalo cuando lo termines. ¿Quieres que te prepare un mensaje para tu docente con tus dudas?'),
    ],
    sugerencias: chipsDeCurso(c, 'curso-plan'),
    contexto: { curso: codigo },
  };
}

/** Sílabo del curso con la unidad en la que va el estudiante. */
export function cursoSilabo(f, codigo) {
  const c = cursoDe(f, codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const silabo = f.silabos[codigo];
  if (!silabo) {
    return {
      bloques: [texto(`Todavía no tengo el sílabo de ${c.nombre}, ${f.estudiante.nombre}. Lo encuentras en tu aula virtual, dentro del curso.`)],
      sugerencias: chipsDeCurso(c, 'curso-silabo'),
      contexto: { curso: codigo },
    };
  }
  const actual = c.unidades.find((u) => !u.completa)?.n ?? null;
  const unidades = silabo.unidades.map((u) => {
    const notas = c.unidades.find((x) => x.n === u.n);
    return { n: u.n, titulo: u.titulo, temas: u.temas, estado: notas?.completa ? 'completa' : u.n === actual ? 'actual' : 'por-venir', promedio: notas?.promedio ?? null };
  });
  return {
    bloques: [
      texto(`Este es el sílabo de ${c.nombre}. Te marqué en qué unidad vas:`),
      { tipo: 'silabo', curso: c.nombre, resultado: silabo.resultadoCurso, unidades },
      texto('¿Te armo un plan con los temas que más te conviene repasar?'),
    ],
    sugerencias: chipsDeCurso(c, 'curso-silabo'),
    contexto: { curso: codigo },
  };
}

/** Lo que le falta rendir en un curso, con fechas (calendario ficticio). */
export function cursoEvaluaciones(f, codigo) {
  const c = cursoDe(f, codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const { proximas, sinNota } = agendaDeCurso(f, codigo);
  const bloques = [];
  if (!proximas.length && !sinNota.length) {
    bloques.push(texto(`Ya tienes todas tus notas de ${c.nombre} registradas, ${f.estudiante.nombre}. No te falta rendir nada en este curso.`));
  } else {
    if (proximas.length) {
      bloques.push(texto(`Esto es lo que te falta en ${c.nombre}, en orden de fecha:`), { tipo: 'agenda', items: proximas, semanaActual: f.agenda.semanaActual, semanas: f.agenda.semanas, mostrarCurso: false });
    }
    if (sinNota.length) {
      bloques.push({ tipo: 'aviso', texto: 'Estas evaluaciones ya vencieron y aún no veo su nota. Puede que tu docente todavía las esté calificando; si te preocupa, consúltale.' },
        { tipo: 'agenda', items: sinNota, vencidas: true, mostrarCurso: false });
    }
    bloques.push(texto('¿Te armo un plan para llegar bien a la próxima entrega?'));
  }
  return { bloques, sugerencias: chipsDeCurso(c, 'curso-evaluaciones'), contexto: { curso: codigo } };
}

/** Mensaje listo para el docente: el estudiante lo revisa y lo envía él mismo. */
export function cursoDocente(f, codigo) {
  const c = cursoDe(f, codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const e = f.estudiante;
  const { sinNota } = agendaDeCurso(f, codigo);
  const n = unidadFoco(c);
  const unidad = n ? f.silabos[codigo]?.unidades.find((u) => u.n === n) : null;
  const nrc = c.nrc ? ` (NRC ${c.nrc})` : '';
  let cuerpo;
  let motivo;
  if (!c.cerrado && sinNota.length) {
    motivo = 'por las notas que aún no veo registradas';
    cuerpo = `Quisiera consultarle por ${sinNota.map((x) => x.etiqueta.toLowerCase()).join(', ')}: ya pasó la fecha de entrega y todavía no veo la nota en el aula virtual. ¿Me podría confirmar si la recibió?`;
  } else if (c.estado === 'desaprobado' && c.sustitutoria.aplica && c.sustitutoria.nota === null) {
    motivo = 'para prepararte para la sustitutoria';
    cuerpo = 'Quisiera pedirle orientación para prepararme para la evaluación sustitutoria. ¿Qué temas me recomienda priorizar?';
  } else if (c.estado === 'requiere-atencion' && unidad) {
    motivo = `para pedir apoyo con la Unidad ${n}`;
    cuerpo = `Quisiera pedirle orientación para reforzar la Unidad ${n} («${unidad.titulo}»), en especial ${unidad.temas.slice(0, 2).join(' y ')}. ¿Me podría recomendar material o ejercicios adicionales?`;
  } else {
    motivo = 'con una consulta general';
    cuerpo = 'Quisiera hacerle una consulta sobre [escribe aquí tu duda].';
  }
  const mensaje = [
    'Estimado(a) docente:',
    `Le saluda ${e.nombre} ${e.apellidos}, estudiante de ${e.programa} de la Modalidad A Distancia, del curso ${c.nombre}${nrc}.`,
    cuerpo,
    'Muchas gracias por su tiempo.',
    `Atentamente,\n${e.nombre} ${e.apellidos}`,
  ].join('\n\n');
  return {
    bloques: [
      texto(`Te dejé un mensaje listo ${motivo}. Revísalo, cámbialo como quieras y envíalo tú desde tu aula virtual o tu correo institucional:`),
      { tipo: 'borrador', asunto: `Consulta sobre ${c.nombre}${nrc}`, texto: mensaje },
      texto('Yo no envío mensajes por ti: así tú decides qué decir. ¿Te ayudo con algo más de este curso?'),
    ],
    sugerencias: chipsDeCurso(c, 'curso-docente'),
    contexto: { curso: codigo },
  };
}

/** Próximas evaluaciones de todos los cursos. */
export function agenda(f) {
  const a = f.agenda;
  if (!a) return ayuda(f, { noEntendi: true });
  if (!a.proximas.length && !a.sinNota.length) {
    return {
      bloques: [texto(`No tienes evaluaciones pendientes en este periodo, ${f.estudiante.nombre}. ¿Quieres revisar tus notas?`)],
      sugerencias: [S.notas, S.historial, S.menu],
    };
  }
  const bloques = [texto(`${f.estudiante.nombre}, vas en la semana ${a.semanaActual} de ${a.semanas} del periodo. Esto es lo que viene, en orden de fecha:`)];
  if (a.proximas.length) bloques.push({ tipo: 'agenda', items: a.proximas, semanaActual: a.semanaActual, semanas: a.semanas, mostrarCurso: true });
  if (a.sinNota.length) {
    bloques.push({ tipo: 'aviso', texto: 'Estas evaluaciones ya vencieron y aún no veo su nota. Puede que tu docente todavía las esté calificando.' },
      { tipo: 'agenda', items: a.sinNota, vencidas: true, mostrarCurso: true });
  }
  bloques.push(texto('Toca un curso para ver qué te falta en él. ¿Te armo un plan para alguno?'));
  // Primero los cursos que conviene reforzar.
  const conEntregas = new Map([...a.sinNota, ...a.proximas].map((e) => [e.cursoCodigo, e.cursoNombre]));
  const cursos = [...f.reforzar.filter((c) => conEntregas.has(c.codigo)).map((c) => [c.codigo, c.nombre]), ...conEntregas.entries()]
    .filter(([codigo], i, xs) => xs.findIndex(([x]) => x === codigo) === i).slice(0, 2);
  return {
    bloques,
    sugerencias: [...cursos.map(([codigo, nombre]) => ({ etiqueta: `Plan para ${nombre}`, accion: 'curso-plan', curso: codigo })), S.todos],
  };
}

/** Pedido sobre un curso sin decir cuál: se pregunta, con un botón por curso. */
export function elegirCurso(f, accion, para) {
  return {
    bloques: [texto(`Claro, ${f.estudiante.nombre}. ¿De qué curso?`)],
    sugerencias: f.periodo.cursos.map((c) => ({ etiqueta: c.nombre, accion, curso: c.codigo, ...(para ? { para } : {}) })),
  };
}

// ---------- Citas por Google Meet y solicitudes de atención ----------

const AVISO_DATOS = 'Tu solicitud llegará con tu nombre, tu código y lo que escribas, solo a quien la atiende.';
const MOTIVOS_CITA = {
  docente: ['No entiendo un tema del curso', 'Orientación sobre mis notas', 'Una situación urgente', 'Otro motivo'],
  director: ['Orientación académica', 'Mi plan de estudios', 'Una situación urgente', 'Otro motivo'],
};

/** Formulario para pedir una cita por Google Meet (con el docente de un curso o con la dirección de programa). */
export function cita(f, { con = 'docente', codigo = null }) {
  const c = con === 'docente' ? f.periodo.cursos.find((x) => x.codigo === codigo) : null;
  if (con === 'docente' && !c) return elegirCurso(f, 'cita', 'docente');
  const destinatario = c ? `tu docente de ${c.nombre}` : `la Dirección de ${f.estudiante.programa}`;
  return {
    bloques: [
      texto(`Claro, ${f.estudiante.nombre}. Pidamos una cita por Google Meet con ${destinatario}. Elige el motivo, el día y la hora:`),
      {
        tipo: 'cita', con,
        curso: c ? { codigo: c.codigo, nombre: c.nombre } : null,
        destinatario: c ? `Docente de ${c.nombre}` : `Dirección de ${f.estudiante.programa}`,
        motivos: MOTIVOS_CITA[con],
        horarios: horariosDisponibles(f.agenda?.hoy ?? new Date().toISOString().slice(0, 10), con),
      },
      { tipo: 'aviso', texto: `${AVISO_DATOS} La cita queda lista cuando la confirmen: ahí te llegará la invitación de Google Meet a tu correo institucional.` },
    ],
    sugerencias: [S.misSolicitudes, ...(con === 'docente' ? [S.citaDirector] : []), S.persona],
    ...(c ? { contexto: { curso: c.codigo } } : {}),
  };
}

const AREAS = {
  programa: {
    titulo: 'Programa académico',
    intro: 'te ayudo a enviar tu solicitud al equipo de Programa académico',
    categorias: ['Matrícula y plan de estudios', 'Mi situación académica', 'Convalidaciones o equivalencias', 'Constancias y documentos', 'Otro tema académico'],
  },
  mesa: {
    titulo: 'Mesa de ayuda',
    intro: 'te ayudo a reportar tu problema a Mesa de ayuda',
    categorias: ['No puedo entrar al aula virtual', 'Correo o contraseña institucional', 'Portal del estudiante', 'Otro problema técnico'],
  },
};

/** Formulario de solicitud de atención (Programa académico o Mesa de ayuda). */
export function solicitud(f, area) {
  const a = AREAS[area];
  return {
    bloques: [
      texto(`Claro, ${f.estudiante.nombre}, ${a.intro}. Cuéntame de qué se trata:`),
      { tipo: 'solicitud', area, titulo: a.titulo, categorias: a.categorias, cursos: f.periodo.cursos.map((c) => ({ codigo: c.codigo, nombre: c.nombre })) },
      { tipo: 'aviso', texto: `${AVISO_DATOS} Te responderán a tu correo institucional.` },
    ],
    sugerencias: [S.misSolicitudes, area === 'mesa' ? { etiqueta: '¿Cómo entro al aula virtual?', accion: 'info', documento: 'aula-virtual' } : S.citaDirector, S.persona],
  };
}

/** Estado de las citas y solicitudes del estudiante. */
export function misSolicitudes(f, lista = []) {
  if (!lista.length) {
    return {
      bloques: [texto(`Aún no tienes citas ni solicitudes, ${f.estudiante.nombre}. ¿Quieres pedir una?`)],
      sugerencias: [{ etiqueta: 'Cita con mi docente', accion: 'cita', para: 'docente' }, S.citaDirector, { etiqueta: 'Programa académico', accion: 'solicitud', para: 'programa' }, S.mesa],
    };
  }
  return {
    bloques: [texto(`Estas son tus citas y solicitudes, ${f.estudiante.nombre}. Te aviso aquí cuando cambie su estado:`), { tipo: 'mis-solicitudes', lista }],
    sugerencias: [{ etiqueta: 'Pedir otra cita', accion: 'cita', para: 'docente' }, S.citaDirector, S.persona],
  };
}

// ---------- El asistente como tutor (simulado): ayuda a estudiar con el sílabo ----------

const AVISO_TUTOR = 'Simulación: en la versión real, un agente de IA te explicará cada tema con los materiales de tu curso y te hará preguntas de práctica, siempre basado en el sílabo.';

/** Qué estudiar en un curso: reforzar lo que fue más bajo, prepararse para lo que viene y para la evaluación final. */
export function cursoEstudiar(f, codigo) {
  const c = f.periodo.cursos.find((x) => x.codigo === codigo);
  if (!c) return ayuda(f, { noEntendi: true });
  const silabo = f.silabos[codigo];
  if (!silabo) return cursoSilabo(f, codigo);
  const unidad = (n) => silabo.unidades.find((u) => u.n === n);
  const { proximas } = agendaDeCurso(f, codigo);
  const pasos = [];

  // 1) Lo que ya pasó y salió más bajo.
  if (c.unidadMasBaja) {
    const u = unidad(c.unidadMasBaja.n);
    pasos.push({ tipo: 'refuerzo', titulo: `Refuerza la Unidad ${u.n}: ${u.titulo}`, texto: 'Es donde tu promedio fue más bajo. Lo que no quede claro aquí suele costar después.', temas: u.temas });
  }
  // 2) Lo que viene: la unidad en curso o la siguiente sin terminar.
  const nViene = c.unidades.find((x) => !x.completa)?.n ?? null;
  if (nViene && nViene !== c.unidadMasBaja?.n) {
    const u = unidad(nViene);
    const entrega = proximas.find((e) => e.unidad === nViene);
    pasos.push({ tipo: 'viene', titulo: `Prepárate para la Unidad ${u.n}: ${u.titulo}`, texto: entrega ? `Es lo que estás viendo ahora. Tu entrega: ${entrega.etiqueta}, el ${entrega.fechaTexto}.` : 'Es lo que estás viendo ahora: lee el material de la unidad antes de hacer las actividades.', temas: u.temas });
  }
  // 3) La evaluación final abarca todo: un repaso corto de cada unidad.
  const final = proximas.find((e) => e.tipo === 'evaluacionFinal');
  if (final) {
    const otras = silabo.unidades.filter((u) => u.n !== c.unidadMasBaja?.n && u.n !== nViene);
    pasos.push({ tipo: 'final', titulo: 'Repaso para la evaluación final', texto: `Es el ${final.fechaTexto} y abarca todas las unidades. Repasa un tema por día de las demás unidades.`, temas: otras.map((u) => u.temas[0]) });
  }
  if (!pasos.length) {
    pasos.push({ tipo: 'viene', titulo: 'Repaso general del curso', texto: 'Ya tienes tus notas registradas. Si quieres, repasa los temas clave de cada unidad.', temas: silabo.unidades.map((u) => u.temas[0]) });
  }
  const temas = [...new Set(pasos.flatMap((x) => x.temas))];
  return {
    bloques: [
      texto(`¡Vamos a estudiar ${c.nombre}, ${f.estudiante.nombre}! Revisé tus notas y el sílabo, y te propongo este orden:`),
      { tipo: 'estudio', curso: { codigo, nombre: c.nombre }, pasos },
      texto('Toca un tema y te doy la idea clave y una pregunta para practicar.'),
      { tipo: 'aviso', texto: AVISO_TUTOR },
    ],
    sugerencias: [...temas.slice(0, 3).map((t) => ({ etiqueta: t, accion: 'curso-tema', curso: codigo, para: t })), { etiqueta: 'Cita con mi docente', accion: 'cita', curso: codigo, para: 'docente' }],
    contexto: { curso: codigo },
  };
}

/** Un tema del sílabo: idea clave, cómo estudiarlo y una pregunta de práctica (si hay guía). */
export function cursoTema(f, codigo, tema) {
  const c = f.periodo.cursos.find((x) => x.codigo === codigo);
  const silabo = c ? f.silabos[codigo] : null;
  const u = silabo?.unidades.find((x) => x.temas.includes(tema));
  if (!c || !u) return cursoEstudiar(f, codigo);
  const guia = silabo.guias?.[tema];
  const notaUnidad = c.unidades.find((x) => x.n === u.n);
  const momento = c.unidadMasBaja?.n === u.n ? 'Es de la unidad donde tu promedio fue más bajo: vale la pena dedicarle tiempo.'
    : notaUnidad && !notaUnidad.completa ? 'Es de la unidad que estás viendo ahora.'
      : 'Entra en la evaluación final, que abarca todas las unidades.';
  const siguiente = u.temas[u.temas.indexOf(tema) + 1] ?? null;
  return {
    bloques: [
      texto(`Hablemos de «${tema}» (Unidad ${u.n} de ${c.nombre}). ${momento}`),
      {
        tipo: 'tema', tema, titulo: `Unidad ${u.n} · ${u.titulo}`,
        idea: guia?.idea ?? `Es uno de los temas de la Unidad ${u.n}. Empieza por el material de esa unidad en tu aula virtual.`,
        practica: guia?.practica ?? null, respuesta: guia?.respuesta ?? null,
        pasos: [
          `Lee el material de la Unidad ${u.n} sobre «${tema}» en tu aula virtual`,
          'Explícalo con tus palabras, como si se lo contaras a un compañero',
          guia ? 'Responde la pregunta de práctica antes de ver la respuesta' : 'Resuelve los ejercicios del material y compara con la solución',
          'Si algo no queda claro, llévalo al foro del curso o pide una cita a tu docente',
        ],
      },
      texto(siguiente ? `¿Seguimos con «${siguiente}»?` : '¿Seguimos con otro tema?'),
      ...(guia ? [] : [{ tipo: 'aviso', texto: AVISO_TUTOR }]),
    ],
    sugerencias: [
      ...(siguiente ? [{ etiqueta: siguiente, accion: 'curso-tema', curso: codigo, para: siguiente }] : []),
      { etiqueta: `Estudiar ${c.nombre}`, accion: 'curso-estudiar', curso: codigo },
      { etiqueta: 'Cita con mi docente', accion: 'cita', curso: codigo, para: 'docente' },
    ],
    contexto: { curso: codigo },
  };
}
