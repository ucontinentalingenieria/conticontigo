// BASE DE CONOCIMIENTO «Información UC» a partir de ContiGuía (centro de ayuda oficial del pregrado).
// Revisión: 5 de diciembre de 2026. Son RESÚMENES PROPIOS; el texto oficial está en cada `url`.
// Reglas aplicadas:
// - Sin montos: si el trámite tiene costo, `conCosto: true` y se remite al artículo.
// - Terminología al estudiante («curso», «plan de estudios»); el nombre exacto de un trámite o botón
//   del Portal va entre «comillas» para que el estudiante lo encuentre.
// - Plazos tal como en la fuente.
// En la integración, esta lista la reemplaza la ingesta (RAG) de ContiGuía, repetida cada periodo.

export const REVISADO = '5 de diciembre de 2026';
const BASE = 'https://contiguiacie.continentalinternationaleducation.com';

const f = (id, categoria, titulo, resumen, { pasos = [], plazo = null, conCosto = false, reglamento = null, ruta, claves = [] }) =>
  ({ id, categoria, titulo, resumen, pasos, plazo, conCosto, reglamento, url: `${BASE}${ruta}`, claves });

export const CONTIGUIA = [
  // ---------- Notas y progreso ----------
  f('boleta-notas', 'Notas y progreso', '¿Dónde veo mi boleta de notas?',
    'Tus notas de todos los periodos están en la boleta de notas del Portal del Estudiante; puedes verla y descargarla.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Abre «Vida académica»', 'Elige «Boleta de notas»'], ruta: '/es_ES/academico/como-visualizo-mi-boleta-de-notas', claves: ['boleta', 'boleta de notas', 'ver mis notas oficiales', 'descargar notas'] }),
  f('avance-academico', 'Notas y progreso', '¿Cómo veo mi avance en el plan de estudios?',
    'En el Portal puedes revisar tus calificaciones, tu promedio y cuántos créditos te faltan para completar tu plan de estudios.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Pulsa «Ver más»', 'Revisa la sección de avance académico'], ruta: '/es_ES/academico/como-veo-mi-avance-y-cumplimiento-academico', claves: ['avance', 'cuantos creditos me faltan', 'progreso', 'plan de estudios completo', 'creditos aprobados'] }),

  // ---------- Mejorar mis resultados ----------
  f('fortalecimiento', 'Mejorar mis resultados', '¿Qué son los cursos de Fortalecimiento Académico?',
    'Son cursos para reforzar temas clave de los cursos que más apoyo necesitan, con estrategias de estudio y acompañamiento. Hay versión para la modalidad A Distancia. Tu asesor de acompañamiento integral puede orientarte para inscribirte.',
    { ruta: '/es_ES/matricula/como-inscribirse-a-los-cursos-de-fortalecimiento-academico', claves: ['fortalecimiento', 'reforzamiento', 'tutoria', 'clases de refuerzo', 'apoyo academico'] }),
  f('asesor', 'Mejorar mis resultados', '¿Quién es mi asesor de acompañamiento integral?',
    'Es la persona que te acompaña en tu vida universitaria para ayudarte a cumplir tus objetivos académicos. Lo tienen los ingresantes, quienes se reincorporan y quienes han desaprobado un mismo curso dos o más veces, entre otros. Puedes ver quién es en el Portal.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Abre «Vida académica»', 'Elige «Mi asesor de acompañamiento integral»'], ruta: '/es_ES/academico/quien-es-mi-asesor-de-acompanamiento-integral', claves: ['asesor', 'acompanamiento', 'tutor', 'consejero', 'quien me puede ayudar'] }),
  f('asesor-vs-director', 'Mejorar mis resultados', '¿En qué se diferencia mi asesor del director de carrera?',
    'Tu asesor de acompañamiento integral te orienta y da seguimiento personal durante tus estudios. El director de carrera supervisa lo académico de tu programa y autoriza ciertos trámites. Para dudas sobre tu plan de estudios, escribe a tu director o coordinador de carrera, o a Registros Académicos.',
    { ruta: '/es_ES/academico/que-diferencias-hay-entre-asesor-de-exito-universitario-y-director-academico', claves: ['director', 'coordinador', 'diferencia', 'registros academicos', 'dudas de mi carrera'] }),

  // ---------- Evaluaciones y notas ----------
  f('reprogramacion', 'Evaluaciones y notas', 'No pude dar un examen, ¿qué hago?',
    'Escribe por correo a tu docente y a la Oficina de Evaluación con el sustento. Por salud (tuya o de un familiar directo) o por motivos personales o laborales, tienes 48 horas; por problemas de conexión, avisa de inmediato con evidencias. Si el docente no responde en 48 horas, repórtalo al Centro de Atención.',
    { plazo: 'Dentro de las 48 horas', reglamento: 'Reglamento Académico, art. 87', ruta: '/es_ES/academico/%C2%BFque-puedo-hacer-en-caso-pierda-mi-examen-parcial-o-final', claves: ['no pude dar', 'no di', 'perdi mi examen', 'perdi el examen', 'reprogramar', 'reprogramacion', 'me enferme', 'se fue el internet', 'no rendi'] }),
  f('rectificacion', 'Evaluaciones y notas', 'Creo que hay un error en mi nota',
    'Primero díselo a tu docente dentro de las 24 horas de comunicada la nota. Si sigues en desacuerdo, pide una revisión formal en 48 horas por el Portal o al Centro de Atención, con evidencias. Para rectificar una nota ya publicada, el plazo es el día hábil siguiente a su publicación.',
    { plazo: '24 horas con el docente; 48 horas para la revisión formal; día hábil siguiente para la rectificación', reglamento: 'Reglamento Académico, arts. 88 y 89', pasos: ['Revisa tu nota en «Vida académica» → «Boleta de notas»', 'Completa el formato «FRE» con el fundamento', 'Adjunta tus evidencias'], ruta: '/es_ES/academico/%C2%BFcomo-solicitar-la-rectificacionrecalificacion-de-notas-fre', claves: ['error en mi nota', 'nota mal', 'rectificacion', 'recalificacion', 'reclamo de nota', 'no estoy de acuerdo con mi nota', 'fre'] }),
  f('sustitutoria', 'Evaluaciones y notas', '¿Qué es la evaluación sustitutoria?',
    'Es para quien no pudo rendir una evaluación o quiere reemplazar su nota más baja. Antes, revisa en el sílabo del curso si está disponible. Se programa en las fechas del cronograma de trámites y se rinde en el aula virtual. La nota que obtengas es definitiva.',
    { conCosto: true, pasos: ['Ingresa al Portal del Estudiante', 'Abre «Trámites» → «Trámites académicos»', 'Elige «Programar el examen sustitutorio»'], ruta: '/es_ES/academico/como-solicito-el-examen-sustitutorio', claves: ['sustitutoria', 'sustitutorio', 'examen sustitutorio', 'reemplazar mi nota', 'nota mas baja'] }),
  f('horario-sustitutoria', 'Evaluaciones y notas', '¿Dónde veo el horario de mi sustitutoria?',
    'Una vez que la programaste, en el Portal ves la fecha, la hora y el lugar. Si no aparece, verifica que la hayas programado y, si sigue sin aparecer, escribe a los canales de atención.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Abre «Vida académica»', 'Elige «Horario de evaluación sustitutoria»'], ruta: '/es_ES/academico/d-nde-puedo-visualizar-el-horario-de-mi-evaluaci-n-sustitutoria', claves: ['horario de la sustitutoria', 'cuando es mi sustitutoria', 'fecha de sustitutoria'] }),
  f('subsanacion', 'Evaluaciones y notas', '¿Qué es el examen de subsanación?',
    'Reemplaza la nota desaprobatoria de un curso. Necesitas haberlo desaprobado y contar con la autorización de tu director o coordinador de carrera. Las fechas están en el calendario académico y la nota es definitiva.',
    { conCosto: true, reglamento: 'Reglamento Académico, art. 59', pasos: ['Ingresa al Portal del Estudiante', 'Abre «Trámites» → «Trámites académicos»', 'Elige «Examen de Subsanación» y escribe el motivo'], ruta: '/es_ES/academico/como-solicito-el-examen-de-subsanacion', claves: ['subsanacion', 'subsanar', 'recuperar un curso desaprobado', 'examen de recuperacion'] }),
  f('justificar', 'Evaluaciones y notas', '¿Cómo justifico una inasistencia?',
    'Si faltaste por trabajo u otros motivos personales, preséntale la justificación a tu docente. Si fue por salud, contacta a tu asesor de acompañamiento integral, que coordinará con el docente. Avisa a tiempo y guarda tus documentos de sustento.',
    { ruta: '/es_ES/matricula/con-quien-puedo-justificar-mis-inasistencias', claves: ['justificar', 'justificacion', 'inasistencia', 'falte', 'faltas', 'no asisti'] }),

  // ---------- Matrícula y plan de estudios ----------
  f('creditos', 'Matrícula y plan de estudios', '¿Cuántos créditos puedo llevar?',
    'Para mantenerte como estudiante regular debes matricularte en al menos 12 créditos por periodo académico, salvo que te falten menos para terminar tu plan de estudios u otra razón justificada. El máximo es de 25 créditos en los periodos regulares.',
    { reglamento: 'Reglamento Académico, art. 51', ruta: '/es_ES/matricula/cuantos-creditos-puedo-llevar', claves: ['cuantos creditos', 'creditos minimos', 'creditos maximos', 'limite de creditos'] }),
  f('prerrequisitos', 'Matrícula y plan de estudios', '¿Dónde veo los prerrequisitos de mis cursos?',
    'Los prerrequisitos son cursos que debes aprobar antes de llevar otros. Los ves en tu plan de estudios del Portal, junto con los que ya aprobaste.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Abre «Vida académica»', 'Elige «Plan de estudios»'], ruta: '/es_ES/academico/consulta-tus-prerrequisitos-en-tu-plan-de-estudios-', claves: ['prerrequisito', 'requisito de un curso', 'que curso necesito antes'] }),
  f('calendario', 'Matrícula y plan de estudios', '¿Dónde veo el calendario académico?',
    'Es el documento oficial con las fechas importantes de cada periodo: matrícula, evaluaciones, inicio y fin de clases. Lo encuentras en el Portal, según tu modalidad.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Abre «Matrícula»', 'Elige «Calendario académico»'], ruta: '/es_ES/matricula/que-es-el-calendario-academico-y-para-que-te-sirve', claves: ['calendario', 'fechas', 'cuando empiezan las clases', 'cuando termina el periodo', 'fecha de examenes'] }),
  f('retiro-curso', 'Matrícula y plan de estudios', '¿Cómo me retiro de un curso?',
    'Puedes retirarte de un curso hasta la séptima semana de clases del bloque correspondiente (en la modalidad presencial, hasta la semana 14). El curso queda sin efecto: no genera nota ni figura como desaprobado. La decisión es definitiva y los pagos asumidos se mantienen. Se atiende pasadas las 48 horas y la respuesta llega a tu correo institucional.',
    { reglamento: 'Reglamento Académico, art. 61', pasos: ['Ingresa al Portal del Estudiante', 'Abre «Trámites» → «Trámites académicos»', 'Elige «Retiro de asignatura»'], ruta: '/es_ES/academico/como-realizo-el-tramite-de-retiro-de-una-asignatura', claves: ['retiro', 'retirarme', 'retiro de curso', 'retirarme de un curso', 'retirar un curso', 'dejar un curso', 'retiro de asignatura'] }),
  f('retiro-periodo', 'Matrícula y plan de estudios', '¿Cómo me retiro del periodo académico?',
    'Si necesitas pausar tus estudios, puedes retirarte del periodo en curso desde el Portal, dentro de las fechas del calendario académico. No se considera desaprobación y luego deberás matricularte de nuevo para retomar. Si tienes Beca 18, habla primero con tu asesor de becas.',
    { plazo: 'Según el calendario académico; atención en unas 48 horas', ruta: '/es_ES/academico/como-solicito-el-retiro-de-periodo-academico-', claves: ['retiro del periodo', 'retirarme del periodo', 'pausar mis estudios', 'dejar de estudiar este periodo'] }),
  f('reincorporacion', 'Matrícula y plan de estudios', '¿Cómo me reincorporo a mis estudios?',
    'Si pausaste tus estudios, puedes pedir tu reincorporación para el periodo vigente por formulario o por el Portal («Matrícula» → «Solicitar»). Necesitas no tener deudas ni documentos de admisión pendientes. La solicitud no tiene costo y puede aprobarse el mismo día.',
    { ruta: '/es_ES/matricula/como-accedo-al-programa-de-reincorporacion-de-estudios', claves: ['reincorporacion', 'reincorporarme', 'volver a estudiar', 'retomar mis estudios'] }),
  f('extracurriculares', 'Matrícula y plan de estudios', '¿Cuántos créditos extracurriculares necesito?',
    'Debes aprobar 4 créditos extracurriculares. Los ejes dependen de tu año de ingreso: desde 2023-10 se pide una actividad de Responsabilidad Social Universitaria, una de Pensamiento y Acción Emprendedora y dos de arte y cultura, herramientas digitales, bienestar, crecimiento personal o comunidades estudiantiles.',
    { ruta: '/es_ES/academico/%C2%BFcuantos-creditos-extracurriculares-me-faltan-para-cumplir-con-mi-plan-de-estudios', claves: ['extracurricular', 'creditos extracurriculares', 'actividades extracurriculares', 'voluntariado'] }),
  f('retenciones', 'Matrícula y plan de estudios', '¿Qué es una retención?',
    'Es una condición académica que puede limitar tu matrícula; la ves en el Portal, en «Matrícula». Por ejemplo, quien se matricula por tercera vez en un mismo curso puede llevar hasta 16 créditos, acepta una carta de compromiso y participa en Fortalecimiento Académico. Si tienes dudas sobre tu caso, tu asesor de acompañamiento integral te orienta.',
    { ruta: '/es_ES/matricula/que-es-una-retencion', claves: ['retencion', 'tercera vez', 'carta de compromiso', 'restriccion de matricula', 'suspension'] }),
  f('dudas-plan', 'Matrícula y plan de estudios', '¿A quién le pregunto sobre mi carrera o plan de estudios?',
    'Para dudas sobre tu plan de estudios, la modalidad de tus cursos o los lineamientos académicos, escribe a tu director o coordinador de carrera. También puedes pedir orientación a Registros Académicos.',
    { ruta: '/es_ES/matricula/donde-puedo-resolver-dudas-sobre-mi-carrera-o-plan-de-estudios', claves: ['dudas de mi carrera', 'dudas del plan', 'a quien le pregunto', 'registros academicos'] }),

  // ---------- Documentos ----------
  f('constancia-estudios', 'Documentos', '¿Cómo pido una constancia de estudios?',
    'Acredita que estás matriculado o hasta qué periodo estudiaste. Necesitas matrícula registrada y no tener deudas ni documentos pendientes. Llega en digital a tu correo institucional cuando se confirma el pago; si no pagas en 48 horas, la solicitud se cancela.',
    { conCosto: true, ruta: '/es_ES/documentario/como-obtener-mi-constancia-de-estudios-con-fecha', claves: ['constancia', 'constancia de estudios', 'constancia de matricula', 'documento que diga que estudio'] }),
  f('historial-academico', 'Documentos', '¿Cómo pido mi historial académico?',
    'Lista tus notas aprobadas y desaprobadas de todos tus periodos. Se tramita en línea y llega a tu correo institucional, en unos 15 minutos dentro del horario de oficina, una vez confirmado el pago.',
    { conCosto: true, ruta: '/es_ES/documentario/como-obtener-mi-historial-academico', claves: ['historial academico', 'record de notas', 'todas mis notas oficiales'] }),
  f('certificado', 'Documentos', '¿Cómo pido mi certificado de estudios?',
    'Detalla tus notas aprobadas por periodo. Necesitas tu foto actualizada en el Portal y no tener deudas ni documentos pendientes. Se tramita en unas 72 horas hábiles y llega en digital a tu correo institucional.',
    { conCosto: true, ruta: '/es_ES/documentario/como-obtener-mi-certificado-de-estudios', claves: ['certificado', 'certificado de estudios'] }),
  f('carne', 'Documentos', '¿Cómo tramito mi carné universitario?',
    'Debes estar matriculado en el periodo actual y tener tu foto aprobada en el Portal. Tienes 72 horas para completar el pago después de generar la solicitud.',
    { conCosto: true, pasos: ['Ingresa al Portal del Estudiante', 'Abre «Trámites» → «Trámites académicos»', 'Elige «Carné universitario» y genera la solicitud'], ruta: '/es_ES/documentario/como-tramito-mi-carne-universitario', claves: ['carne', 'carnet', 'carne universitario'] }),

  // ---------- Soporte técnico ----------
  f('contrasena', 'Soporte técnico', 'Olvidé mi contraseña',
    'Desde el Portal del Estudiante usa «Olvidé mi contraseña»: te llegará un correo de Notificaciones Continental a tu correo personal (revisa también spam) para crear una nueva. Si ya no tienes acceso a ese correo, solicita la actualización de tus datos.',
    { ruta: '/es_ES/pregrado-tecnologicos/como-recupero-mi-contrasena', claves: ['contrasena', 'clave', 'olvide', 'no puedo entrar al portal', 'recuperar cuenta'] }),
  f('aula-virtual', 'Soporte técnico', '¿Cómo entro al aula virtual?',
    'Entra desde el Portal del Estudiante y elige el aula de tu modalidad; ingresa con tu cuenta institucional de Google. Nunca compartas tu contraseña ni aceptes que otra persona resuelva tus actividades.',
    { ruta: '/es_ES/pregrado-tecnologicos/%C2%BFcomo-accedo-a-mi-aula-virtual', claves: ['aula virtual', 'como entro', 'acceder al aula', 'canvas', 'plataforma'] }),
  f('aula-virtual-problema', 'Soporte técnico', 'No puedo entrar al aula virtual',
    'Escribe al Centro de Atención y Soluciones (centrodeatencion@continental.edu.pe) y adjunta capturas de pantalla del problema para que lo resuelvan más rápido.',
    { ruta: '/es_ES/pregrado-tecnologicos/si-no-puedo-acceder-al-aula-virtual-uc-a-donde-debo-reportarlo', claves: ['no puedo entrar al aula', 'aula virtual no carga', 'error en el aula', 'no abre el aula'] }),

  // ---------- Bienestar y contacto ----------
  f('bienestar', 'Bienestar y contacto', 'Me siento con mucha carga o estrés',
    'No tienes que pasar por esto sin apoyo. La universidad tiene el Centro de Atención Psicológica (CAP): es gratuito y confidencial, y solo necesitas ser estudiante activo para pedir una cita por correo. Tu asesor de acompañamiento integral también puede ayudarte.',
    { ruta: '/es_ES/servicios-complementarios/a-donde-puedo-acudir-si-tengo-dificultades-emocionales', claves: ['estres', 'estresado', 'ansiedad', 'ansioso', 'triste', 'agobiado', 'no puedo mas', 'psicologo', 'psicologica', 'emocional', 'deprimido', 'carga'] }),
  f('centro-ayuda', 'Bienestar y contacto', '¿Cómo genero un ticket en el Centro de Ayuda?',
    'El Centro de Ayuda del Portal te permite registrar consultas, incidencias, quejas o sugerencias y darles seguimiento.',
    { pasos: ['Ingresa al Portal del Estudiante', 'Pulsa «Nuevo Ticket»', 'Completa los campos y pulsa «Guardar»'], ruta: '/es_ES/academico/%C2%BFcomo-genero-un-ticket-de-atencion-en-el-centro-de-ayuda', claves: ['ticket', 'centro de ayuda', 'queja', 'incidencia', 'reclamo'] }),
];

/** Canales de atención oficiales (ContiGuía, «Encuentra ayuda: nuestros canales de contacto»). */
export const CANALES = {
  url: `${BASE}/es_ES/academico/encuentra-ayuda-nuestros-canales-de-contacto`,
  whatsapp: { texto: '+51 942 386 237', enlace: 'https://api.whatsapp.com/send?phone=51942386237' },
  correo: 'centrodeatencion@continental.edu.pe',
  telefonoADistancia: '(064) 481430',
};
