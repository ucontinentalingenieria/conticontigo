// MENÚ «¿Qué puedo preguntarte?»: todo lo que el asistente sabe hacer, por temas.
// Cada opción es una pregunta escrita como la diría el estudiante y una acción del asistente:
//   accion: 'notas' | 'reforzar' | ... (respuestas con datos del motor)
//   accion: 'info' + documento (respuesta con la ficha de ContiGuía)
//   accion: 'cita' | 'solicitud' + para (formulario de cita por Google Meet o de solicitud de atención)

const p = (pregunta, accion, extra = {}) => ({ pregunta, accion, ...extra });
const info = (pregunta, documento) => p(pregunta, 'info', { documento });

export const CATALOGO = [
  {
    id: 'notas', icono: 'notas', titulo: 'Mis notas y mi progreso', descripcion: 'Cómo vas en tus cursos y en tu plan de estudios',
    opciones: [
      p('¿Cómo voy en mis cursos?', 'notas'),
      p('¿Qué evaluaciones tengo pendientes?', 'agenda'),
      p('¿Cómo me fue en periodos anteriores?', 'historial'),
      info('¿Dónde veo mi boleta de notas?', 'boleta-notas'),
      info('¿Cómo veo mi avance en el plan de estudios?', 'avance-academico'),
    ],
  },
  {
    id: 'mejorar', icono: 'reforzar', titulo: 'Mejorar mis resultados', descripcion: 'Qué reforzar, qué estudiar y quién te acompaña',
    opciones: [
      p('¿Qué cursos debo reforzar?', 'reforzar'),
      p('Dame recomendaciones de estudio', 'recomendaciones'),
      p('Ármame un plan de estudio para un curso', 'curso-plan'),
      p('Quiero escribirle a mi docente', 'curso-docente'),
      info('¿Qué son los cursos de Fortalecimiento Académico?', 'fortalecimiento'),
      info('¿Quién es mi asesor de acompañamiento?', 'asesor'),
      info('¿En qué se diferencia mi asesor del director de carrera?', 'asesor-vs-director'),
    ],
  },
  {
    id: 'evaluaciones', icono: 'check', titulo: 'Evaluaciones y notas', descripcion: 'Exámenes, sustitutoria, subsanación y errores de nota',
    opciones: [
      info('No pude dar un examen, ¿qué hago?', 'reprogramacion'),
      info('Creo que hay un error en mi nota', 'rectificacion'),
      info('¿Qué es la evaluación sustitutoria?', 'sustitutoria'),
      info('¿Dónde veo el horario de mi sustitutoria?', 'horario-sustitutoria'),
      info('¿Qué es el examen de subsanación?', 'subsanacion'),
      info('¿Cómo justifico una inasistencia?', 'justificar'),
    ],
  },
  {
    id: 'matricula', icono: 'calendario', titulo: 'Matrícula y plan de estudios', descripcion: 'Créditos, fechas, retiros y reincorporación',
    opciones: [
      info('¿Cuántos créditos puedo llevar?', 'creditos'),
      info('¿Dónde veo los prerrequisitos de mis cursos?', 'prerrequisitos'),
      info('¿Dónde veo el calendario académico?', 'calendario'),
      info('¿Cómo me retiro de un curso?', 'retiro-curso'),
      info('¿Cómo me retiro del periodo académico?', 'retiro-periodo'),
      info('¿Cómo me reincorporo a mis estudios?', 'reincorporacion'),
      info('¿Cuántos créditos extracurriculares necesito?', 'extracurriculares'),
      info('¿Qué es una retención?', 'retenciones'),
      info('¿A quién le pregunto sobre mi plan de estudios?', 'dudas-plan'),
    ],
  },
  {
    id: 'documentos', icono: 'documento', titulo: 'Documentos', descripcion: 'Constancias, certificados y carné',
    opciones: [
      info('¿Cómo pido una constancia de estudios?', 'constancia-estudios'),
      info('¿Cómo pido mi historial académico?', 'historial-academico'),
      info('¿Cómo pido mi certificado de estudios?', 'certificado'),
      info('¿Cómo tramito mi carné universitario?', 'carne'),
      p('Envíame un reporte de mis notas', 'reporte'),
    ],
  },
  {
    id: 'soporte', icono: 'soporte', titulo: 'Soporte técnico', descripcion: 'Contraseña, aula virtual y correo',
    opciones: [
      info('Olvidé mi contraseña', 'contrasena'),
      info('¿Cómo entro al aula virtual?', 'aula-virtual'),
      info('No puedo entrar al aula virtual', 'aula-virtual-problema'),
    ],
  },
  {
    id: 'citas', icono: 'video', titulo: 'Citas y atención', descripcion: 'Google Meet con tu docente o director, y solicitudes',
    opciones: [
      p('Quiero una cita con mi docente', 'cita', { para: 'docente' }),
      p('Quiero una cita con mi director de programa', 'cita', { para: 'director' }),
      p('Necesito atención de Programa académico', 'solicitud', { para: 'programa' }),
      p('Tengo un problema técnico: Mesa de ayuda', 'solicitud', { para: 'mesa' }),
      p('¿Cómo van mis citas y solicitudes?', 'mis-solicitudes'),
    ],
  },
  {
    id: 'bienestar', icono: 'corazon', titulo: 'Bienestar y contacto', descripcion: 'Apoyo emocional y hablar con una persona',
    opciones: [
      info('Me siento con mucha carga o estrés', 'bienestar'),
      p('Quiero hablar con una persona', 'contacto'),
      info('¿Cómo genero un ticket en el Centro de Ayuda?', 'centro-ayuda'),
    ],
  },
];
