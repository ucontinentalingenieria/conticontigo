// Identidad visible del asistente. El NOMBRE y el avatar finales los debe aprobar la Oficina de Experiencia y Marca
// (evitar «Kai Conti», que ya existe). Mientras tanto se usa un nombre descriptivo.

export const AGENTE = Object.freeze({
  nombre: 'Tu asistente académico',
  estado: 'En línea',
  detalleEstado: ' · te respondo al instante',
});

/** Texto de «escribiendo…» según lo que se pidió, para que se sienta que el asistente está haciendo algo concreto. */
const PENSANDO = {
  resumen: 'Revisando tu periodo…',
  notas: 'Revisando tus notas…',
  reforzar: 'Revisando tus cursos…',
  recomendaciones: 'Revisando los sílabos de tus cursos…',
  curso: 'Revisando el curso…',
  historial: 'Buscando tus periodos anteriores…',
  info: 'Buscando en ContiGuía…',
  contacto: 'Buscando quién puede ayudarte…',
  reporte: 'Preparando tu reporte…',
  'enviar-reporte': 'Enviando tu reporte…',
};

export const textoPensando = (pedido) => PENSANDO[pedido.accion] ?? 'Leyendo tu mensaje…';
