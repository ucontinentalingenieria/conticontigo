// AVISOS DE LA DIRECCIÓN para los estudiantes de su carrera (llegan a la campana del estudiante).
//
// Prototipo: se guardan en ESTE navegador (localStorage), igual que las solicitudes.
// Integración: el backend los guarda con la carrera de destino, solo los publica una cuenta con rol de dirección
// y el estudiante los recibe al abrir el asistente (sin consultas repetidas al servidor).
// No llevan datos personales: son mensajes generales para toda la carrera.

const CLAVE = 'aa.comunicados';
let memoria = [];

const leer = () => {
  try { return JSON.parse(globalThis.localStorage?.getItem(CLAVE) ?? 'null') ?? memoria; } catch { return memoria; }
};
const guardar = (lista) => {
  memoria = lista;
  try { globalThis.localStorage?.setItem(CLAVE, JSON.stringify(lista)); } catch { /* solo memoria */ }
};

export const LIMITES_COMUNICADO = Object.freeze({ titulo: 80, texto: 400 });

export const Comunicados = {
  todos: () => leer(),
  /** Avisos que ve un estudiante de esta carrera (los de su carrera y los enviados a todas). */
  paraCarrera: (programa) => leer().filter((a) => !a.carrera || a.carrera === programa),
  /** Avisos que envió esta dirección (la jefatura, con carrera vacía, ve todos). */
  deDireccion: (carrera) => leer().filter((a) => !carrera || a.carrera === carrera),

  crear({ carrera = '', titulo, texto, autor }) {
    const t = String(titulo ?? '').trim().slice(0, LIMITES_COMUNICADO.titulo);
    const x = String(texto ?? '').trim().slice(0, LIMITES_COMUNICADO.texto);
    if (t.length < 4 || x.length < 10) return null;
    const lista = leer();
    const aviso = { id: `AV-${String(lista.length + 1).padStart(4, '0')}`, carrera, titulo: t, texto: x, autor, creado: new Date().toISOString() };
    guardar([aviso, ...lista]);
    return aviso;
  },

  borrarTodo() { guardar([]); },
};
