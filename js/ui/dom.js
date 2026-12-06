// Ayudantes para construir la pantalla sin innerHTML (evita inyección de código con lo que escribe el usuario).

const SVG = 'http://www.w3.org/2000/svg';

/** h('div', { class: 'x', onclick: fn, style: { width: '10%' } }, hijo1, 'texto', ...) */
export function h(tag, attrs = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'style') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  agregar(el, hijos);
  return el;
}

function agregar(el, hijos) {
  for (const c of hijos.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const limpiar = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

/** ¿El estudiante pidió reducir el movimiento en su equipo? Entonces no se anima nada. */
export const movimientoReducido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Cifras que «cuentan» desde 0 hasta su valor (elementos con data-contar).
 * Solo es presentación: el texto final es exactamente el que calculó el motor.
 */
export function contarCifras(raiz, duracion = 700) {
  if (movimientoReducido()) return;
  for (const el of raiz.querySelectorAll('[data-contar]')) {
    const final = el.textContent;
    const m = /^(\d+)(?:\.(\d+))?$/.exec(final.trim());
    if (!m) continue;
    const valor = Number(final);
    const decimales = m[2]?.length ?? 0;
    const inicio = performance.now();
    const paso = (t) => {
      const x = Math.min(1, (t - inicio) / duracion);
      const suave = 1 - (1 - x) ** 3;
      el.textContent = x < 1 ? (valor * suave).toFixed(decimales) : final;
      if (x < 1) requestAnimationFrame(paso);
    };
    el.textContent = (0).toFixed(decimales);
    requestAnimationFrame(paso);
  }
}

// Íconos de línea simples (24×24), dibujados con trazos.
const ICONOS = {
  notas: ['M6 3h9l3 3v15H6z', 'M9 10h6', 'M9 14h6', 'M9 18h4'],
  reforzar: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 12h.01'],
  recomendaciones: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v6', 'M12 7.5h.01'],
  correo: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  panel: ['M3 4h18v16H3z', 'M14 4v16'],
  salir: ['M15 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'],
  enviar: ['M5 12h14', 'M13 6l6 6-6 6'],
  copiar: ['M8 8h12v12H8z', 'M4 16V4h12'],
  cerrar: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5 9-10'],
  historial: ['M12 21a9 9 0 1 0-9-9', 'M3 12l-1-3', 'M3 12l3-1', 'M12 7v5l3 2'],
  persona: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c1-4 4-6 8-6s7 2 8 6'],
  capas: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5'],
  chevron: ['M9 6l6 6-6 6'],
  calendario: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  documento: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 12h6', 'M9 16h6'],
  soporte: ['M4 14v-2a8 8 0 0 1 16 0v2', 'M4 14h3v5H4z', 'M17 14h3v5h-3z'],
  corazon: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  externo: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v6H4V6h6'],
  telefono: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z'],
  mensaje: ['M4 5h16v11H9l-5 4z'],
  buscar: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M16 16l4 4'],
  reloj: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  ley: ['M12 4v16', 'M5 8h14', 'M5 8l-3 6h6z', 'M19 8l-3 6h6z', 'M8 20h8'],
  video: ['M3 7h12v10H3z', 'M15 11l6-4v10l-6-4'],
  campana: ['M6 16V11a6 6 0 0 1 12 0v5l2 2H4z', 'M10 21h4'],
  sonido: ['M4 9h4l5-4v14l-5-4H4z', 'M16 9a4 4 0 0 1 0 6', 'M18.5 6.5a8 8 0 0 1 0 11'],
  silencio: ['M4 9h4l5-4v14l-5-4H4z', 'M16 9l5 6', 'M21 9l-5 6'],
  bandeja: ['M3 13h5l2 3h4l2-3h5', 'M5 5h14l2 8v6H3v-6z'],
};

export function icono(nombre, clase = 'icono') {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  for (const d of ICONOS[nombre] ?? []) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

/**
 * Avatar del asistente: un cuadrado morado con una cara sencilla (ojos y sonrisa).
 * Recto y plano, como pide la línea gráfica; el nombre y la forma finales los aprueba Marca.
 */
export function avatarAgente(clase = 'avatar') {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  const forma = (tag, attrs) => {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  };
  forma('rect', { width: 40, height: 40, fill: '#5A00AA' });
  forma('rect', { x: 11, y: 14, width: 5, height: 7, fill: '#FFFFFF', class: 'avatar__ojo' });
  forma('rect', { x: 24, y: 14, width: 5, height: 7, fill: '#FFFFFF', class: 'avatar__ojo' });
  forma('path', { d: 'M12 26c4.5 4 11.5 4 16 0', fill: 'none', stroke: '#B9E1FF', 'stroke-width': 3, 'stroke-linecap': 'square' });
  return svg;
}

/** Logo «G» de Google: solo se usa en la pantalla de ingreso (regla de Marca). */
export function logoGoogle() {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('class', 'logo-google');
  svg.setAttribute('aria-hidden', 'true');
  const trazos = [
    ['#EA4335', 'M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z'],
    ['#4285F4', 'M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z'],
    ['#FBBC05', 'M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z'],
    ['#34A853', 'M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z'],
  ];
  for (const [color, d] of trazos) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('fill', color);
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

/**
 * Mosaico decorativo de cuadrados con los colores de la marca (recto y plano: sin degradados ni sombras).
 * Siempre igual para la misma «semilla». Los cuadrados aparecen uno tras otro y algunos «respiran».
 * @param {{ columnas?: number, filas?: number, semilla?: number, colores?: string[], vacio?: number, clase?: string }} o
 */
export function mosaico({ columnas = 6, filas = 4, semilla = 7, colores = ['#5A00AA', '#9169FF', '#B9E1FF', '#FAAAFA', '#FFFFFF'], vacio = 0.35, clase = 'mosaico' } = {}) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${columnas * 10} ${filas * 10}`);
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  let s = semilla;
  const azar = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  let n = 0;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      if (azar() < vacio) continue;
      const r = document.createElementNS(SVG, 'rect');
      r.setAttribute('x', c * 10 + 1);
      r.setAttribute('y', f * 10 + 1);
      r.setAttribute('width', 8);
      r.setAttribute('height', 8);
      r.setAttribute('fill', colores[Math.floor(azar() * colores.length)]);
      r.setAttribute('class', azar() < 0.18 ? 'mosaico__pieza mosaico__pieza--viva' : 'mosaico__pieza');
      r.style.animationDelay = `${(n++ * 0.035).toFixed(3)}s`;
      svg.append(r);
    }
  }
  return svg;
}
