// CITAS (Google Meet) Y SOLICITUDES DE ATENCIÓN.
//
// Prototipo: se guardan en ESTE navegador (localStorage) para que el panel de dirección las vea en la demo.
// Integración: el backend las guarda en su base de datos y, cuando el docente o el director confirma una cita,
// crea el evento en Google Calendar con enlace de Google Meet (API de Google Workspace) y lo envía al correo
// institucional del estudiante. Las solicitudes a Mesa de ayuda pueden crear un ticket en el Centro de Ayuda.
// La solicitud lleva nombre, código y lo que el estudiante escribe: se le avisa antes de enviarla.

const CLAVE = 'aa.solicitudes';
let memoria = []; // respaldo cuando no hay localStorage (pruebas en Node)

const leer = () => {
  try { return JSON.parse(globalThis.localStorage?.getItem(CLAVE) ?? 'null') ?? memoria; } catch { return memoria; }
};
const guardar = (lista) => {
  memoria = lista;
  try { globalThis.localStorage?.setItem(CLAVE, JSON.stringify(lista)); } catch { /* solo memoria */ }
};

export const TIPOS_SOLICITUD = Object.freeze({
  'cita-docente': { prefijo: 'CIT', titulo: 'Cita con docente', destino: 'Docente del curso' },
  'cita-director': { prefijo: 'CIT', titulo: 'Cita con dirección de programa', destino: 'Dirección de programa' },
  programa: { prefijo: 'SOL', titulo: 'Atención de Programa académico', destino: 'Programa académico' },
  mesa: { prefijo: 'MDA', titulo: 'Mesa de ayuda', destino: 'Mesa de ayuda' },
});

export const ESTADOS_SOLICITUD = Object.freeze({
  PENDIENTE: 'Pendiente de confirmación',
  RECIBIDA: 'Recibida',
  CONFIRMADA: 'Confirmada',
  OTRO_HORARIO: 'Se propuso otro horario',
  ATENDIDA: 'Atendida',
});

export const RegistroSolicitudes = {
  todas: () => leer(),
  delEstudiante: (codigo) => leer().filter((s) => s.estudiante.codigo === codigo),
  delPrograma: (programa) => leer().filter((s) => !programa || s.estudiante.programa === programa),

  /** @returns {object} la solicitud creada, con su número */
  crear({ tipo, estudiante, curso = null, motivo, detalle = '', fecha = null, fechaTexto = null, hora = null }) {
    const lista = leer();
    const t = TIPOS_SOLICITUD[tipo];
    const n = lista.filter((s) => s.id.startsWith(t.prefijo)).length + 1;
    const solicitud = {
      id: `${t.prefijo}-${String(n).padStart(4, '0')}`,
      tipo,
      estudiante: { codigo: estudiante.codigo, nombre: `${estudiante.nombre} ${estudiante.apellidos}`, programa: estudiante.programa, correo: estudiante.correo },
      curso, motivo, detalle: String(detalle).slice(0, 600), fecha, fechaTexto, hora,
      modalidad: tipo.startsWith('cita') ? 'Google Meet' : null,
      estado: tipo.startsWith('cita') ? ESTADOS_SOLICITUD.PENDIENTE : ESTADOS_SOLICITUD.RECIBIDA,
      creada: new Date().toISOString(),
      vistaPorEstudiante: true,
    };
    guardar([solicitud, ...lista]);
    return solicitud;
  },

  /** Lo usa el panel de dirección: confirmar, proponer otro horario o marcar como atendida. */
  actualizar(id, cambios, { avisarEstudiante = true } = {}) {
    // Un cambio interno (por ejemplo, a quién se asigna) no genera aviso para el estudiante.
    const lista = leer().map((s) => (s.id === id ? { ...s, ...cambios, ...(avisarEstudiante ? { vistaPorEstudiante: false, actualizada: new Date().toISOString() } : {}) } : s));
    guardar(lista);
    return lista.find((s) => s.id === id) ?? null;
  },

  marcarVistas(codigo) {
    guardar(leer().map((s) => (s.estudiante.codigo === codigo ? { ...s, vistaPorEstudiante: true } : s)));
  },

  borrarTodo() { guardar([]); },
};
