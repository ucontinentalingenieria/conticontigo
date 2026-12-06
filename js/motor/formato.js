// Formatos para textos al estudiante (fechas, horas y notas), según las reglas de contenido.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** 14.5 → «14.5»; 15 → «15.0»; null → «—». */
export const nota = (x) => (x === null || x === undefined ? '—' : Number(x).toFixed(1));

/** «13 de noviembre de 2026». */
export const fechaLarga = (d = new Date()) => `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;

/** «7:00 p. m.». */
export const hora = (d = new Date()) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'a. m.' : 'p. m.'}`;
};

export const saludoDelDia = (d = new Date()) => {
  const h = d.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

/** Quita tildes y pasa a minúsculas, para comparar textos. */
export const normalizar = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:()"]/g, ' ').replace(/\s+/g, ' ').trim();

export const plural = (n, uno, varios) => (n === 1 ? uno : varios);
