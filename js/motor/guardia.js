// Guardia numérica: toda cifra que aparezca en una respuesta debe venir de los datos
// que entregó el motor (la «ficha»). Si el redactor (hoy plantillas, mañana un modelo en n8n)
// escribe un número que no está en la ficha, la respuesta se descarta.

const NUMERO = /\d+(?:[.,]\d+)?/g;

const normalizar = (s) => {
  const n = Number(String(s).replace(',', '.'));
  return Number.isFinite(n) ? String(n) : null;
};

/** Reúne todas las cifras presentes en un objeto (números y dígitos dentro de textos). */
export function cifrasDeFicha(ficha, acumulado = new Set()) {
  if (ficha === null || ficha === undefined) return acumulado;
  if (typeof ficha === 'number') {
    if (Number.isFinite(ficha)) {
      acumulado.add(String(ficha));
      acumulado.add(ficha.toFixed(1).replace(/\.0$/, ''));
      acumulado.add(String(Number(ficha.toFixed(1))));
    }
  } else if (typeof ficha === 'string') {
    for (const m of ficha.match(NUMERO) ?? []) {
      const n = normalizar(m);
      if (n !== null) acumulado.add(n);
    }
  } else if (Array.isArray(ficha)) {
    ficha.forEach((v) => cifrasDeFicha(v, acumulado));
  } else if (typeof ficha === 'object') {
    Object.values(ficha).forEach((v) => cifrasDeFicha(v, acumulado));
  }
  return acumulado;
}

/** Verifica un texto contra las cifras permitidas. Devuelve { ok, extranas }. */
export function verificarCifras(texto, permitidas) {
  const extranas = [];
  for (const m of String(texto).match(NUMERO) ?? []) {
    const n = normalizar(m);
    if (n !== null && !permitidas.has(n)) extranas.push(m);
  }
  return { ok: extranas.length === 0, extranas };
}
