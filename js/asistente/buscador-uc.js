// Agente INFORMACIÓN UC (versión por reglas): busca la ficha de ContiGuía que mejor responde.
// En la integración será un RAG (búsqueda semántica sobre ContiGuía y los PDFs oficiales).
// La regla no cambia: se responde SOLO con lo que dice la fuente, y siempre se cita y enlaza.

import { normalizar } from '../motor/formato.js';

const VACIAS = new Set(['que', 'como', 'cual', 'cuando', 'donde', 'para', 'por', 'una', 'uno', 'los', 'las', 'del', 'mis', 'puedo', 'hago', 'tengo', 'esta', 'este', 'con', 'hay', 'mas', 'muy', 'pero', 'quiero', 'necesito', 'saber', 'favor']);

/** Puntaje alto (≥ 3): coincide una frase clave de varias palabras o el título. */
export const UMBRAL_FUERTE = 3;
/** Puntaje mínimo para responder con una ficha. */
export const UMBRAL = 2;

/** Devuelve las fichas ordenadas por puntaje (mayor primero). */
export function buscar(pregunta, fichas) {
  const t = ` ${normalizar(pregunta)} `;
  const palabras = t.trim().split(' ').filter((p) => p.length > 3 && !VACIAS.has(p));
  return fichas
    .map((f) => {
      let puntaje = 0;
      for (const clave of f.claves) {
        const k = normalizar(clave);
        if (t.includes(` ${k}`)) puntaje += k.includes(' ') ? 3 : 2;
      }
      if (t.includes(normalizar(f.titulo))) puntaje += 4;
      const cuerpo = normalizar(`${f.titulo} ${f.resumen}`);
      for (const p of palabras) if (cuerpo.includes(p)) puntaje += 0.3;
      return { ficha: f, puntaje };
    })
    .filter((r) => r.puntaje > 0)
    .sort((a, b) => b.puntaje - a.puntaje);
}

export function mejorRespuesta(pregunta, fichas, umbral = UMBRAL) {
  const [primero] = buscar(pregunta, fichas);
  return primero && primero.puntaje >= umbral ? primero.ficha : null;
}
