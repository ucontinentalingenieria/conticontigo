// Recorrido de bienvenida: 3 o 4 globos que señalan las partes de la pantalla.
// Se muestra la primera vez en este navegador; después, desde «Ver recorrido».

import { h, icono } from './dom.js';

const CLAVE = 'aa.recorrido.visto';

export const recorridoVisto = () => {
  try { return localStorage.getItem(CLAVE) === '1'; } catch { return true; }
};

/**
 * @param {Array<{ objetivo: string, titulo: string, texto: string }>} pasos
 */
export function iniciarRecorrido(pasos) {
  const disponibles = pasos.filter((p) => document.querySelector(p.objetivo));
  if (!disponibles.length) return;
  document.querySelector('.recorrido')?.remove();

  let i = 0;
  const marco = h('div', { class: 'recorrido__marco', 'aria-hidden': 'true' });
  // Velo oscuro alrededor del elemento: cuatro capas planas (sin sombras).
  const velos = ['arriba', 'abajo', 'izquierda', 'derecha'].map((lado) => h('div', { class: `recorrido__velo recorrido__velo--${lado}`, 'aria-hidden': 'true' }));
  const titulo = h('h2', { class: 'recorrido__titulo', id: 'recorrido-titulo' });
  const texto = h('p', { class: 'recorrido__texto' });
  const contador = h('span', { class: 'recorrido__contador' });
  const anterior = h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => ir(i - 1) }, 'Anterior');
  const siguiente = h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => (i === disponibles.length - 1 ? cerrar() : ir(i + 1)) });
  const globo = h('div', { class: 'recorrido__globo', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'recorrido-titulo' },
    h('div', { class: 'recorrido__cabecera' }, contador,
      h('button', { class: 'boton-icono', type: 'button', 'aria-label': 'Cerrar recorrido', onclick: () => cerrar() }, icono('cerrar'))),
    titulo, texto,
    h('div', { class: 'recorrido__acciones' }, h('button', { class: 'enlace enlace--gris', type: 'button', onclick: () => cerrar() }, 'Saltar'), anterior, siguiente));
  const capa = h('div', { class: 'recorrido' }, ...velos, marco, globo);
  document.body.append(capa);

  const teclado = (e) => {
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowRight' && i < disponibles.length - 1) ir(i + 1);
    if (e.key === 'ArrowLeft' && i > 0) ir(i - 1);
  };
  const reubicar = () => ubicar(disponibles[i]);
  document.addEventListener('keydown', teclado);
  window.addEventListener('resize', reubicar);

  function ubicar(paso) {
    const el = document.querySelector(paso.objetivo);
    if (!el) return;
    const margen = 6;
    // Solo la parte visible del elemento (si es más alto que la pantalla, se recorta).
    const r = parteVisible(el);
    const alto = Math.max(0, r.bottom - r.top);
    const caja = { top: r.top - margen, left: r.left - margen, width: r.right - r.left + margen * 2, height: alto + margen * 2 };
    Object.assign(marco.style, { top: `${caja.top}px`, left: `${caja.left}px`, width: `${caja.width}px`, height: `${caja.height}px` });
    const [arriba, abajo, izquierda, derecha] = velos;
    Object.assign(arriba.style, { top: '0', left: '0', right: '0', height: `${Math.max(0, caja.top)}px` });
    Object.assign(abajo.style, { top: `${caja.top + caja.height}px`, left: '0', right: '0', bottom: '0' });
    Object.assign(izquierda.style, { top: `${caja.top}px`, left: '0', width: `${Math.max(0, caja.left)}px`, height: `${caja.height}px` });
    Object.assign(derecha.style, { top: `${caja.top}px`, left: `${caja.left + caja.width}px`, right: '0', height: `${caja.height}px` });
    // El globo va al costado si hay espacio; si no, debajo o encima; si tampoco, centrado.
    const g = globo.getBoundingClientRect();
    const ancho = Math.min(360, window.innerWidth - 24);
    let top;
    let left;
    if (r.right + margen + ancho + 24 <= window.innerWidth) {
      left = r.right + margen + 14;
      top = Math.min(Math.max(12, r.top), window.innerHeight - g.height - 12);
    } else if (r.left - margen - ancho - 24 >= 0) {
      left = r.left - margen - ancho - 14;
      top = Math.min(Math.max(12, r.top), window.innerHeight - g.height - 12);
    } else {
      top = r.top + alto + 14;
      if (top + g.height > window.innerHeight - 12) top = r.top - g.height - 14;
      if (top < 12) top = Math.max(12, (window.innerHeight - g.height) / 2);
      left = Math.min(Math.max(12, r.left), window.innerWidth - ancho - 12);
    }
    Object.assign(globo.style, { top: `${top}px`, left: `${left}px`, width: `${ancho}px` });
  }

  function ir(n) {
    i = n;
    const paso = disponibles[i];
    contador.textContent = `${i + 1} de ${disponibles.length}`;
    titulo.textContent = paso.titulo;
    texto.textContent = paso.texto;
    anterior.hidden = i === 0;
    siguiente.textContent = i === disponibles.length - 1 ? '¡Listo!' : 'Siguiente';
    // Desplazamiento inmediato y luego se ubica el recuadro (así no queda corrido).
    const el = document.querySelector(paso.objetivo);
    const alto = el?.getBoundingClientRect().height ?? 0;
    el?.scrollIntoView({ block: alto > window.innerHeight * 0.6 ? 'start' : 'nearest', behavior: 'auto' });
    globo.classList.remove('is-entrando');
    void globo.offsetWidth;
    globo.classList.add('is-entrando');
    requestAnimationFrame(() => requestAnimationFrame(() => ubicar(paso)));
    siguiente.focus();
  }

  function cerrar() {
    try { localStorage.setItem(CLAVE, '1'); } catch { /* sin guardado */ }
    document.removeEventListener('keydown', teclado);
    window.removeEventListener('resize', reubicar);
    capa.remove();
  }

  ir(0);
}

/** Rectángulo visible del elemento: recortado por la pantalla y por los contenedores con desplazamiento. */
function parteVisible(el) {
  const b = el.getBoundingClientRect();
  const r = { top: b.top, left: b.left, bottom: b.bottom, right: b.right };
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === 'auto' || o === 'scroll' || o === 'hidden') {
      const c = p.getBoundingClientRect();
      r.top = Math.max(r.top, c.top); r.bottom = Math.min(r.bottom, c.bottom);
      r.left = Math.max(r.left, c.left); r.right = Math.min(r.right, c.right);
    }
  }
  r.top = Math.max(r.top, 8); r.left = Math.max(r.left, 8);
  r.bottom = Math.min(r.bottom, window.innerHeight - 8); r.right = Math.min(r.right, window.innerWidth - 8);
  return r;
}
