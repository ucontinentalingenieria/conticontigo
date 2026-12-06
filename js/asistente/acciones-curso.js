// «¿Y ahora qué hacemos con este curso?»: el siguiente paso que el asistente SUGIERE según la situación
// del estudiante en el curso, más todo lo que puede hacer con él. Es por reglas (sin IA) y solo usa la ficha.
// En la integración, el agente enrutador de n8n podrá reordenar estas acciones, pero no inventar otras.

import { ESTADOS } from '../motor/motor.js';

/** Unidad en la que conviene enfocarse: la más baja o, si no hay, la que sigue. */
export function unidadFoco(c) {
  return c.unidadMasBaja?.n ?? c.unidades.find((u) => !u.completa)?.n ?? null;
}

/** Evaluaciones de un curso según la agenda (pendientes con fecha y vencidas sin nota). */
export function agendaDeCurso(f, codigo) {
  const de = (lista) => (lista ?? []).filter((e) => e.cursoCodigo === codigo);
  return { proximas: de(f.agenda?.proximas), sinNota: de(f.agenda?.sinNota) };
}

export function accionesDeCurso(f, c) {
  const silabo = f.silabos[c.codigo];
  const { proximas, sinNota } = agendaDeCurso(f, c.codigo);
  const proxima = proximas[0];
  const n = unidadFoco(c);
  const motivo = (doc) => f.tramites.find((t) => t.documento === doc && (!t.curso || t.curso === c.codigo))?.motivo;
  const info = (id, documento, icono, titulo, detalle, etiqueta) => ({ id, accion: 'info', documento, icono, titulo, detalle: motivo(documento) ?? detalle, etiqueta });

  const A = {
    estudiar: { id: 'estudiar', accion: 'curso-estudiar', icono: 'recomendaciones', titulo: 'Estudiar con el asistente', detalle: 'Repasa lo que necesitas y prepárate para lo que viene', etiqueta: `Ayúdame a estudiar ${c.nombre}` },
    plan: { id: 'plan', accion: 'curso-plan', icono: 'recomendaciones', titulo: 'Armar mi plan de estudio', detalle: n ? `Pasos con los temas de la Unidad ${n}` : 'Pasos con los temas del sílabo', etiqueta: `Ármame un plan de estudio para ${c.nombre}` },
    evaluaciones: { id: 'evaluaciones', accion: 'curso-evaluaciones', icono: 'calendario', titulo: 'Qué me falta rendir', detalle: proxima ? `Lo próximo: ${proxima.etiqueta}, ${proxima.fechaTexto}` : 'Tus evaluaciones y sus fechas', etiqueta: `¿Qué me falta rendir en ${c.nombre}?` },
    silabo: { id: 'silabo', accion: 'curso-silabo', icono: 'documento', titulo: 'Ver el sílabo', detalle: 'Unidades y temas, y en cuál estás', etiqueta: `Muéstrame el sílabo de ${c.nombre}` },
    cita: { id: 'cita', accion: 'cita', para: 'docente', icono: 'video', titulo: 'Agendar cita con mi docente', detalle: 'Sesión por Google Meet', etiqueta: `Quiero una cita con mi docente de ${c.nombre}` },
    docente: { id: 'docente', accion: 'curso-docente', icono: 'mensaje', titulo: 'Escribir a mi docente', detalle: 'Te dejo un mensaje listo para enviar', etiqueta: `Quiero escribirle a mi docente de ${c.nombre}` },
    aula: info('aula', 'aula-virtual', 'panel', 'Entrar a mi aula virtual', 'Actividades, materiales y mensajes del curso', '¿Cómo entro al aula virtual?'),
    fortalecimiento: info('fortalecimiento', 'fortalecimiento', 'reforzar', 'Pedir apoyo académico', 'Cursos de Fortalecimiento Académico', '¿Qué son los cursos de Fortalecimiento Académico?'),
    asesor: info('asesor', 'asesor', 'persona', 'Hablar con mi asesor', 'Te orienta y te da seguimiento', '¿Quién es mi asesor de acompañamiento?'),
    sustitutoria: info('sustitutoria', 'sustitutoria', 'check', 'Prepararme para la sustitutoria', 'Cómo funciona y dónde ver la fecha', '¿Qué es la evaluación sustitutoria?'),
    subsanacion: info('subsanacion', 'subsanacion', 'check', 'Ver el examen de subsanación', 'Con autorización de tu director de carrera', '¿Qué es el examen de subsanación?'),
    todos: { id: 'todos', accion: 'resumen', icono: 'capas', titulo: 'Ver mis otros cursos', detalle: 'Volver a la lista del periodo', etiqueta: 'Ver todos mis cursos' },
  };

  // 1) Lo que sugiere el asistente, con el porqué (se dice en voz del asistente, sin alarmar).
  let sugerida;
  let razon;
  const susDisponible = c.sustitutoria.aplica && c.sustitutoria.nota === null;
  if (c.estado === ESTADOS.DESAPROBADO && susDisponible) {
    sugerida = A.sustitutoria; razon = 'Aún tienes la sustitutoria: es tu mejor oportunidad para recuperar este curso. Te explico cómo funciona.';
  } else if (c.estado === ESTADOS.DESAPROBADO) {
    sugerida = A.subsanacion; razon = 'Todavía hay una opción: el examen de subsanación, con autorización de tu director de carrera.';
  } else if (!c.cerrado && sinNota.length) {
    sugerida = A.docente; razon = `Veo que ${sinNota[0].etiqueta} ya venció y aún no tiene nota registrada. Conviene consultarlo con tu docente; te dejo el mensaje listo.`;
  } else if (c.estado === ESTADOS.REQUIERE_ATENCION && silabo) {
    sugerida = A.estudiar;
    razon = c.unidadMasBaja
      ? `Estudiemos juntos: repasamos la Unidad ${c.unidadMasBaja.n}, donde tu promedio fue más bajo, y te preparo para lo que viene${proxima ? ` (${proxima.etiqueta}, el ${proxima.fechaTexto})` : ''}.`
      : 'Estudiemos juntos con los temas del sílabo y te preparo para lo que viene.';
  } else if (c.estado === ESTADOS.REQUIERE_ATENCION) {
    sugerida = A.plan;
    razon = 'Lo que más te sirve ahora es un plan por temas, empezando por tu unidad más baja.';
  } else if (c.estado === ESTADOS.VA_BIEN) {
    sugerida = silabo ? A.estudiar : A.evaluaciones;
    razon = proxima
      ? `Vas bien. Preparemos lo que viene según el sílabo: tu próxima entrega es ${proxima.etiqueta}, el ${proxima.fechaTexto}.`
      : 'Vas bien. Preparemos lo que te falta para cerrar el curso con tranquilidad.';
  } else if (c.estado === ESTADOS.SIN_NOTAS) {
    sugerida = silabo ? A.silabo : A.aula; razon = 'Aún no hay notas registradas. Empieza por conocer los temas del curso.';
  } else {
    sugerida = A.todos; razon = `Ya aprobaste ${c.nombre}. ¡Felicitaciones! Revisemos cómo vas en tus otros cursos.`;
  }

  // 2) Todo lo demás que se puede hacer con el curso, según su situación.
  const atencion = c.estado === ESTADOS.REQUIERE_ATENCION || c.estado === ESTADOS.DESAPROBADO;
  const candidatas = c.cerrado
    ? [silabo && (atencion || susDisponible) ? A.estudiar : null, atencion && susDisponible ? A.plan : null, silabo ? A.silabo : null, A.docente, atencion ? A.cita : null, c.vecesLlevado >= 2 || atencion ? A.asesor : null, A.aula, A.todos]
    : [silabo ? A.estudiar : null, A.evaluaciones, silabo ? A.plan : null, silabo ? A.silabo : null, A.cita, A.docente, atencion ? A.fortalecimiento : null, c.vecesLlevado >= 2 ? A.asesor : null, A.aula, A.todos];
  const acciones = candidatas.filter((a) => a && a.id !== sugerida.id).slice(0, 8);

  // 3) Trámites que se suelen necesitar con un curso.
  const tramites = c.cerrado
    ? [{ etiqueta: 'Creo que hay un error en mi nota', documento: 'rectificacion' }, susDisponible ? { etiqueta: '¿Cuándo es mi sustitutoria?', documento: 'horario-sustitutoria' } : null]
    : [{ etiqueta: 'No podré rendir una evaluación', documento: 'reprogramacion' }, { etiqueta: 'Justificar una inasistencia', documento: 'justificar' }, { etiqueta: 'Retirarme de este curso', documento: 'retiro-curso' }];

  return {
    tipo: 'acciones-curso',
    curso: { codigo: c.codigo, nombre: c.nombre },
    titulo: `¿Y ahora qué hacemos con ${c.nombre}?`,
    sugerida: { ...sugerida, razon },
    acciones,
    tramites: tramites.filter(Boolean).map((t) => ({ ...t, accion: 'info' })),
  };
}
