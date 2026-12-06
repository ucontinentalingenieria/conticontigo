// Horarios para pedir una cita por Google Meet. FICTICIOS en el prototipo:
// en la integración saldrán de la disponibilidad real del docente o del director (Google Calendar).

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const HORAS = { docente: ['9:00 a. m.', '11:00 a. m.', '4:00 p. m.', '7:00 p. m.'], director: ['10:00 a. m.', '12:00 p. m.', '3:00 p. m.', '6:00 p. m.'] };

/**
 * Próximos días hábiles (desde mañana) con sus horas libres. Determinista: siempre igual para la misma fecha.
 * @param {string} hoyISO  'AAAA-MM-DD'
 * @param {'docente'|'director'} con
 */
export function horariosDisponibles(hoyISO, con = 'docente', dias = 5) {
  const [a, m, d] = hoyISO.split('-').map(Number);
  const lista = [];
  for (let i = 1; lista.length < dias && i < 15; i++) {
    const f = new Date(Date.UTC(a, m - 1, d + i));
    const dia = f.getUTCDay();
    if (dia === 0 || dia === 6) continue;
    const horas = HORAS[con].filter((_, k) => (f.getUTCDate() + k) % 3 !== 0); // algunas horas ocupadas
    lista.push({ fecha: f.toISOString().slice(0, 10), fechaTexto: `${DIAS[dia]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`, diaCorto: DIAS[dia].slice(0, 3), dia: f.getUTCDate(), horas });
  }
  return lista;
}
