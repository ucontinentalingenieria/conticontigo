// Tarjetas visuales. Solo MUESTRAN cifras que vienen del motor; no calculan nada.

import { h, icono } from './dom.js';
import { nota } from '../motor/formato.js';

const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

export const ETIQUETA_ESTADO = Object.freeze({
  aprobado: 'Aprobado',
  desaprobado: 'No aprobado',
  'va-bien': 'Va bien',
  'requiere-atencion': 'Requiere atención',
  'sin-notas': 'Sin notas aún',
});

export const etiquetaEstado = (estado) => h('span', { class: `etiqueta etiqueta--${estado}` }, ETIQUETA_ESTADO[estado] ?? estado);

/** Barra 0–20 con la marca de la nota mínima. */
export function barra(valor, estado, minima, maxima = 20) {
  const pct = valor === null ? 0 : Math.max(0, Math.min(100, (valor / maxima) * 100));
  return h('div', { class: 'barra', role: 'img', 'aria-label': `${nota(valor)} de ${maxima}` },
    h('div', { class: `barra__relleno barra__relleno--${estado}`, style: { width: `${pct}%` } }),
    h('div', { class: 'barra__minimo', style: { left: `${(minima / maxima) * 100}%` }, title: `Mínimo ${nota(minima)}` }));
}

/** Tabla de notas del periodo (chat). */
export function tarjetaNotas(periodo, { onVerPanel } = {}) {
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' },
      h('span', { class: 'tarjeta__titulo' }, `Notas del periodo ${periodo.periodo}`),
      h('span', { class: 'tarjeta__dato' }, periodo.periodoCerrado ? 'Promedio ' : 'Promedio parcial ', h('strong', {}, nota(periodo.promedioPonderado)))),
    h('ul', { class: 'lista-notas' }, periodo.cursos.map((c) => h('li', { class: 'lista-notas__fila' },
      h('span', { class: 'lista-notas__nombre' }, c.nombre),
      barra(c.nota, c.estado, periodo.notaMinima),
      h('strong', { class: `lista-notas__nota nota--${c.estado}` }, nota(c.nota))))),
    onVerPanel ? h('footer', { class: 'tarjeta__pie' }, h('button', { class: 'enlace', type: 'button', onclick: onVerPanel }, 'Ver detalle en mi panel', icono('chevron', 'icono icono--s'))) : null);
}

/** Cursos a reforzar (chat). */
export function tarjetaReforzar(cursos, { onPlan } = {}) {
  return h('ul', { class: 'lista-reforzar' }, cursos.map((c) => h('li', { class: 'reforzar' },
    h('div', { class: `reforzar__nota nota--${c.estado}` }, nota(c.nota)),
    h('div', { class: 'reforzar__cuerpo' },
      h('div', { class: 'reforzar__titulo' }, h('strong', {}, c.nombre), etiquetaEstado(c.estado)),
      h('p', {}, c.detalle),
      onPlan ? h('button', { class: 'boton boton--secundario boton--s', type: 'button', onclick: () => onPlan(c) }, 'Plan de mejora') : null))));
}

/** Lista de recomendaciones (chat). */
export function tarjetaRecomendaciones(items) {
  return h('ol', { class: 'lista-recomendaciones' }, items.map((r) => h('li', { class: 'recomendacion' },
    r.tipo === 'silabo'
      ? [
        h('div', { class: 'recomendacion__titulo' }, h('strong', {}, r.cursoNombre), ` · Unidad ${r.unidad}`, r.unidadTitulo ? `: ${r.unidadTitulo}` : ''),
        r.temas.length ? h('div', { class: 'temas' }, h('span', { class: 'temas__rotulo' }, 'Repasa del sílabo:'), r.temas.map((t) => h('span', { class: 'tema' }, t))) : null,
        r.resultado ? h('p', { class: 'nota-al-pie' }, r.resultado) : null,
      ]
      : h('p', {}, r.texto))));
}

/** Detalle de un curso por unidades. */
export function tablaUnidades(c) {
  const celda = (k) => {
    if (k === undefined) return h('td', {});
    if (k.sustituida) {
      return h('td', { class: 'sustituida', title: `Reemplazada por la sustitutoria (antes ${nota(k.notaOriginal)})` }, nota(k.nota), h('sup', {}, '*'));
    }
    return h('td', { class: k.nota === null ? 'vacia' : '' }, nota(k.nota));
  };
  const filas = c.unidades.map((u) => {
    const por = (tipo) => u.componentes.find((k) => k.tipo === tipo);
    return h('tr', {},
      h('th', { scope: 'row' }, `Unidad ${u.n}`),
      celda(por('autoevaluacion')), celda(por('foro')),
      u.n === 4 ? h('td', { class: 'no-aplica' }, '—') : celda(por('producto')),
      h('td', { class: 'promedio' }, nota(u.promedio)));
  });
  const pie = c.sustitutoria.reemplazo
    ? h('caption', { class: 'tabla-unidades__nota' }, `* La sustitutoria reemplazó tu nota de ${minuscula(c.sustitutoria.reemplazo.etiqueta)} (antes ${nota(c.sustitutoria.reemplazo.notaOriginal)}).`)
    : null;
  return h('table', { class: 'tabla-unidades' },
    pie,
    h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', { scope: 'col', title: 'Autoevaluación' }, 'Autoev.'), h('th', { scope: 'col', title: 'Foro formativo' }, 'Foro'), h('th', { scope: 'col', title: 'Producto académico' }, 'Producto'), h('th', { scope: 'col' }, 'Prom.'))),
    h('tbody', {}, filas,
      h('tr', { class: 'fila-final' }, h('th', { scope: 'row' }, 'Evaluación final'), h('td', { colspan: 3, class: c.evaluacionFinal.sustituida ? 'sustituida' : c.evaluacionFinal.nota === null ? 'vacia' : '' }, nota(c.evaluacionFinal.nota), c.evaluacionFinal.sustituida ? h('sup', {}, '*') : null), h('td', {})),
      c.sustitutoria.aplica ? h('tr', { class: 'fila-final' }, h('th', { scope: 'row' }, 'Sustitutoria'), h('td', { colspan: 3, class: c.sustitutoria.nota === null ? 'vacia' : '' }, c.sustitutoria.nota === null ? 'Pendiente' : nota(c.sustitutoria.nota)), h('td', {})) : null));
}

export function tarjetaCurso(c, minima) {
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' },
      h('span', { class: 'tarjeta__titulo' }, c.nombre),
      etiquetaEstado(c.estado)),
    h('div', { class: 'curso-resumen' },
      h('div', {}, h('strong', { class: `curso-resumen__nota nota--${c.estado}` }, nota(c.nota)), h('span', {}, c.cerrado ? ' nota final' : ' promedio parcial')),
      h('div', { class: 'curso-resumen__meta' }, `${c.creditos} créditos · ${c.porcentajeRegistrado}% registrado`)),
    barra(c.nota, c.estado, minima),
    tablaUnidades(c));
}

export function tarjetaHistorial(periodos) {
  return h('div', { class: 'historial' }, periodos.map((p) => h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, `Periodo ${p.periodo}`), h('span', { class: 'tarjeta__dato' }, 'Promedio ', h('strong', {}, nota(p.promedioPonderado)))),
    h('ul', { class: 'lista-simple' }, p.cursos.map((c) => h('li', {}, h('span', {}, c.nombre), h('strong', { class: c.aprobado ? '' : 'nota--desaprobado' }, nota(c.nota))))))));
}

export function tarjetaReporte(b, { onEnviar } = {}) {
  const boton = h('button', { class: 'boton boton--primario', type: 'button' }, icono('correo'), 'Enviar reporte');
  boton.addEventListener('click', () => { boton.disabled = true; boton.lastChild.textContent = 'Enviado'; onEnviar?.(); });
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Reporte académico')),
    h('dl', { class: 'datos' },
      h('dt', {}, 'Para'), h('dd', {}, b.destino, h('span', { class: 'nota-al-pie' }, ' (tu correo institucional)')),
      h('dt', {}, 'Periodo'), h('dd', {}, b.resumen.periodo),
      h('dt', {}, 'Incluye'), h('dd', {}, `${b.resumen.cursos} cursos, promedio ${nota(b.resumen.promedio)}, ${b.resumen.reforzar} por reforzar y tus recomendaciones`)),
    h('footer', { class: 'tarjeta__pie' }, boton));
}

/** Resumen proactivo del primer mensaje: cifras clave y TODOS los cursos del periodo, cada uno consultable. */
export function tarjetaResumen(p, foco, { onCurso, agenda = null, onAgenda } = {}) {
  const bien = p.periodoCerrado ? { n: p.aprobados, t: 'aprobados' } : { n: p.vanBien, t: 'van bien' };
  return h('section', { class: 'resumen' },
    h('dl', { class: 'resumen__cifras' },
      dato(nota(p.promedioPonderado), p.periodoCerrado ? 'promedio' : 'promedio parcial'),
      dato(p.totalCursos, 'cursos'),
      dato(bien.n, bien.t),
      dato(p.requierenAtencion, 'por reforzar', p.requierenAtencion > 0)),
    agenda && !p.periodoCerrado ? franjaPeriodo(agenda, { onAgenda, onCurso: (codigo) => onCurso?.(p.cursos.find((c) => c.codigo === codigo)) }) : null,
    h('div', { class: 'resumen__cuerpo' },
      h('div', { class: 'resumen__encabezado' },
        h('span', { class: 'resumen__rotulo' }, `Tus cursos del periodo ${p.periodo}`),
        h('span', { class: 'nota-al-pie' }, 'Toca un curso para ver su detalle y qué hacer')),
      h('ul', { class: 'cursos-grilla' }, p.cursos.map((c) => {
        const esFoco = foco?.codigo === c.codigo;
        return h('li', {}, h('button', {
          class: `curso-tarjeta${esFoco ? ' curso-tarjeta--foco' : ''}`, type: 'button',
          'aria-label': `${c.nombre}: ${nota(c.nota)}, ${ETIQUETA_ESTADO[c.estado] ?? c.estado}. Ver detalle`,
          onclick: () => onCurso?.(c),
        },
        esFoco ? h('span', { class: 'curso-tarjeta__sugerido' }, 'Te sugiero empezar aquí') : null,
        h('span', { class: 'curso-tarjeta__nombre' }, c.nombre),
        h('span', { class: 'curso-tarjeta__meta' }, `${c.creditos} créditos · ${c.cerrado ? 'cerrado' : `${c.porcentajeRegistrado}% registrado`}`),
        h('span', { class: 'curso-tarjeta__fila' },
          etiquetaEstado(c.estado),
          h('strong', { class: `curso-tarjeta__nota nota--${c.estado}` }, nota(c.nota))),
        barra(c.nota, c.estado, p.notaMinima),
        h('span', { class: 'curso-tarjeta__accion' }, esFoco ? 'Ver mi plan' : 'Ver detalle', icono('chevron', 'icono icono--s'))));
      }))));
}

function dato(valor, texto, resaltar = false) {
  return h('div', { class: `resumen__dato${resaltar ? ' resumen__dato--resaltado' : ''}` }, h('dt', {}, texto), h('dd', { 'data-contar': '' }, String(valor)));
}

/** Línea del periodo: una celda por semana, la actual resaltada y las de producto académico o evaluación final marcadas. */
export function lineaPeriodo(a) {
  return h('div', { class: 'linea-periodo', role: 'img', 'aria-label': `Semana ${a.semanaActual} de ${a.semanas} del periodo`, style: { gridTemplateColumns: `repeat(${a.semanas}, 1fr)` } },
    Array.from({ length: a.semanas }, (_, i) => {
      const n = i + 1;
      const clase = ['linea-periodo__semana', n < a.semanaActual ? 'is-pasada' : '', n === a.semanaActual ? 'is-actual' : '', a.hitos.includes(n) ? 'is-hito' : ''].filter(Boolean).join(' ');
      return h('span', { class: clase, title: `Semana ${n}${a.hitos.includes(n) ? (n === a.semanas ? ' · evaluación final' : ' · producto académico') : ''}` });
    }));
}

/**
 * Agrupa las entregas iguales del mismo día («Foro formativo U4» en 5 cursos = 1 fila).
 * Solo presentación: no cambia ninguna fecha ni nota.
 */
export function agruparEntregas(items) {
  const grupos = new Map();
  for (const e of items) {
    const clave = `${e.fecha}|${e.etiqueta}`;
    if (!grupos.has(clave)) grupos.set(clave, { ...e, cursos: [] });
    grupos.get(clave).cursos.push({ codigo: e.cursoCodigo, nombre: e.cursoNombre });
  }
  return [...grupos.values()];
}

const nombresCursos = (cursos) => (cursos.length === 1 ? cursos[0].nombre
  : cursos.length === 2 ? `${cursos[0].nombre} y ${cursos[1].nombre}`
    : `${cursos[0].nombre} y ${cursos.length - 1} cursos más`);

/** Lista corta de próximas entregas agrupadas (resumen del chat y panel). */
export function listaProximas(items, { max = 3, onGrupo } = {}) {
  const grupos = agruparEntregas(items).slice(0, max);
  return h('ul', { class: 'proximas' }, grupos.map((g) => h('li', {}, h('button', {
    class: 'proxima', type: 'button', onclick: () => onGrupo?.(g),
    title: g.cursos.map((c) => c.nombre).join(', '),
  },
  fechaBloque(g),
  h('span', { class: 'proxima__texto' }, h('strong', {}, g.etiqueta), h('span', {}, g.cursos.length > 1 ? `En ${nombresCursos(g.cursos)}` : g.cursos[0].nombre)),
  g.estaSemana ? h('span', { class: 'etiqueta etiqueta--requiere-atencion' }, 'Esta semana') : null,
  icono('chevron', 'icono icono--s proxima__flecha')))));
}

/** Franja del resumen: semana actual y lo próximo que vence. */
function franjaPeriodo(a, { onAgenda, onCurso } = {}) {
  return h('div', { class: 'franja-periodo' },
    h('div', { class: 'franja-periodo__semana' },
      h('span', { class: 'resumen__rotulo' }, 'Tu periodo'),
      h('strong', {}, `Semana ${a.semanaActual} de ${a.semanas}`),
      lineaPeriodo(a),
      h('span', { class: 'linea-periodo__leyenda' }, h('span', { class: 'linea-periodo__clave is-actual' }), 'Hoy', h('span', { class: 'linea-periodo__clave is-hito' }), 'Producto o evaluación final')),
    h('div', { class: 'franja-periodo__proximas' },
      h('span', { class: 'resumen__rotulo' }, 'Lo próximo que vence'),
      a.proximas.length
        ? listaProximas(a.proximas, { max: 2, onGrupo: (g) => (g.cursos.length === 1 ? onCurso?.(g.cursos[0].codigo) : onAgenda?.()) })
        : h('p', { class: 'vacio' }, 'No tienes entregas pendientes.'),
      a.proximas.length && onAgenda ? h('button', { class: 'enlace', type: 'button', onclick: onAgenda }, 'Ver todo lo que viene', icono('chevron', 'icono icono--s')) : null));
}

/** Bloque de fecha tipo calendario: «DIC 13». */
function fechaBloque(e) {
  const [, , dia] = e.fecha.split('-');
  const mes = e.fechaTexto.split(' de ')[1]?.slice(0, 3) ?? '';
  return h('span', { class: `fecha${e.vencida ? ' fecha--vencida' : ''}`, 'aria-hidden': 'true' }, h('span', { class: 'fecha__mes' }, mes), h('span', { class: 'fecha__dia' }, String(Number(dia))));
}

/** Evaluaciones con fecha (todas o de un curso). */
export function tarjetaAgenda(b, { onItem } = {}) {
  return h('section', { class: `tarjeta agenda${b.vencidas ? ' agenda--vencidas' : ''}${b.compacta ? ' agenda--compacta' : ''}` },
    b.vencidas || b.compacta ? null : h('header', { class: 'tarjeta__cabecera' },
      h('span', { class: 'tarjeta__titulo' }, 'Lo que viene'),
      b.semanaActual ? h('span', { class: 'etiqueta etiqueta--neutra' }, `Semana ${b.semanaActual} de ${b.semanas}`) : null),
    b.mostrarCurso && onItem
      // Todos los cursos: se agrupan las entregas iguales del mismo día, con un botón por curso.
      ? h('ul', { class: 'agenda__lista' }, agruparEntregas(b.items).map((g) => h('li', {}, h('div', { class: 'agenda__item agenda__item--grupo' },
        fechaBloque(g),
        h('span', { class: 'agenda__texto' },
          h('strong', {}, g.etiqueta),
          h('span', {}, g.fechaTexto),
          h('span', { class: 'agenda__cursos' }, g.cursos.map((c) => h('button', { class: 'agenda__curso', type: 'button', onclick: () => onItem({ ...g, cursoCodigo: c.codigo, cursoNombre: c.nombre }) }, c.nombre)))),
        g.estaSemana && !g.vencida ? h('span', { class: 'etiqueta etiqueta--requiere-atencion' }, 'Esta semana') : null,
        g.vencida ? h('span', { class: 'etiqueta etiqueta--neutra' }, 'Sin nota aún') : null))))
      : h('ul', { class: 'agenda__lista' }, b.items.map((e) => h('li', {}, h('div', { class: 'agenda__item' },
        fechaBloque(e),
        h('span', { class: 'agenda__texto' }, h('strong', {}, e.etiqueta), h('span', {}, b.mostrarCurso ? `${e.cursoNombre} · ${e.fechaTexto}` : e.fechaTexto)),
        e.estaSemana && !e.vencida ? h('span', { class: 'etiqueta etiqueta--requiere-atencion' }, 'Esta semana') : null,
        e.vencida ? h('span', { class: 'etiqueta etiqueta--neutra' }, 'Sin nota aún') : null)))),
    b.vencidas || b.compacta ? null : h('footer', { class: 'tarjeta__pie' }, h('span', { class: 'nota-al-pie' }, 'Fechas de ejemplo: en la versión real vendrán del aula virtual.')));
}

/** «¿Y ahora qué?»: la acción que sugiere el asistente y todo lo demás que se puede hacer con el curso. */
export function tarjetaAccionesCurso(b, { onAccion } = {}) {
  const s = b.sugerida;
  return h('section', { class: 'acciones-curso' },
    h('h3', { class: 'acciones-curso__titulo' }, b.titulo),
    h('div', { class: 'sugerida' },
      h('span', { class: 'sugerida__rotulo' }, icono('recomendaciones', 'icono icono--s'), 'Te sugiero'),
      h('div', { class: 'sugerida__cuerpo' },
        h('span', { class: 'sugerida__icono' }, icono(s.icono)),
        h('div', {}, h('strong', { class: 'sugerida__nombre' }, s.titulo), h('p', {}, s.razon))),
      h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => onAccion?.(s) }, 'Empecemos', icono('enviar', 'icono icono--s'))),
    h('span', { class: 'acciones-curso__rotulo' }, 'También puedo ayudarte a'),
    h('ul', { class: 'acciones' }, b.acciones.map((a) => h('li', {}, h('button', { class: 'accion', type: 'button', onclick: () => onAccion?.(a) },
      h('span', { class: 'accion__icono' }, icono(a.icono)),
      h('span', { class: 'accion__texto' }, h('strong', {}, a.titulo), h('span', {}, a.detalle)),
      icono('chevron', 'icono icono--s accion__flecha'))))),
    b.tramites.length ? h('div', { class: 'acciones-curso__tramites' },
      h('span', { class: 'acciones-curso__rotulo' }, 'Trámites de este curso'),
      h('div', { class: 'chips' }, b.tramites.map((t) => h('button', { class: 'chip chip--pregunta', type: 'button', onclick: () => onAccion?.(t) }, t.etiqueta)))) : null);
}

/** Plan de estudio con casillas. Lo marcado se guarda solo en este navegador. */
export function tarjetaPlan(b, { clave } = {}) {
  let hechos = new Set();
  try { hechos = new Set(JSON.parse(localStorage.getItem(clave) ?? '[]')); } catch { /* sin guardado */ }
  const contador = h('span', { class: 'etiqueta etiqueta--neutra' });
  const relleno = h('div', { class: 'progreso__relleno' });
  const actualizar = () => {
    contador.textContent = `${hechos.size} de ${b.pasos.length}`;
    relleno.style.width = `${(hechos.size / b.pasos.length) * 100}%`;
    try { localStorage.setItem(clave, JSON.stringify([...hechos])); } catch { /* sin guardado */ }
  };
  const lista = h('ul', { class: 'checklist plan__pasos' }, b.pasos.map((x, i) => {
    const id = `plan-${b.curso.codigo}-${i}-${Math.random().toString(36).slice(2, 7)}`;
    const casilla = h('input', { type: 'checkbox', id, checked: hechos.has(x.id) });
    casilla.addEventListener('change', () => { casilla.checked ? hechos.add(x.id) : hechos.delete(x.id); actualizar(); });
    return h('li', {}, casilla, h('label', { for: id }, h('strong', {}, x.texto), x.detalle ? h('span', {}, x.detalle) : null));
  }));
  actualizar();
  return h('section', { class: 'tarjeta plan' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, `Mi plan · ${b.curso.nombre}`), contador),
    h('div', { class: 'plan__cuerpo' }, h('div', { class: 'progreso', 'aria-hidden': 'true' }, relleno), lista));
}

const ESTADO_UNIDAD = { completa: 'Completa', actual: 'Estás aquí', 'por-venir': 'Por venir' };

/** Sílabo: resultado del curso y unidades con sus temas. */
export function tarjetaSilabo(b) {
  return h('section', { class: 'tarjeta silabo' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, `Sílabo · ${b.curso}`), h('span', { class: 'etiqueta etiqueta--neutra' }, 'Ficticio')),
    b.resultado ? h('p', { class: 'silabo__resultado' }, h('strong', {}, 'Al terminar el curso: '), b.resultado) : null,
    h('ol', { class: 'silabo__unidades' }, b.unidades.map((u) => h('li', { class: `unidad unidad--${u.estado}` },
      h('div', { class: 'unidad__cabecera' },
        h('span', { class: 'unidad__numero' }, String(u.n)),
        h('strong', {}, u.titulo),
        h('span', { class: `etiqueta ${u.estado === 'actual' ? 'etiqueta--aprobado' : 'etiqueta--neutra'}` }, ESTADO_UNIDAD[u.estado]),
        u.promedio !== null ? h('span', { class: 'unidad__promedio' }, nota(u.promedio)) : null),
      h('div', { class: 'temas' }, u.temas.map((t) => h('span', { class: 'tema' }, t)))))));
}

/** Mensaje para el docente: editable y con botón para copiar. El asistente no lo envía. */
export function tarjetaBorrador(b, { onAula } = {}) {
  const area = h('textarea', { class: 'borrador__texto', rows: 11, 'aria-label': 'Mensaje para tu docente' });
  area.value = b.texto;
  const copiar = h('button', { class: 'boton boton--primario boton--s', type: 'button' }, icono('copiar', 'icono icono--s'), h('span', {}, 'Copiar mensaje'));
  copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(`${b.asunto}\n\n${area.value}`); copiar.lastChild.textContent = '¡Copiado!'; copiar.classList.add('is-hecho'); } catch { copiar.lastChild.textContent = 'Selecciónalo y cópialo'; }
  });
  return h('section', { class: 'tarjeta borrador' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Mensaje para tu docente'), h('span', { class: 'etiqueta etiqueta--neutra' }, 'Borrador')),
    h('div', { class: 'borrador__cuerpo' },
      h('p', { class: 'borrador__asunto' }, h('strong', {}, 'Asunto: '), b.asunto),
      area),
    h('footer', { class: 'tarjeta__pie borrador__pie' }, copiar,
      onAula ? h('button', { class: 'enlace', type: 'button', onclick: onAula }, '¿Cómo entro al aula virtual?', icono('chevron', 'icono icono--s')) : null));
}

/** Trámites sugeridos según la situación del estudiante. `docPorId` da el título de cada ficha. */
export function tarjetaTramites(tramites, docPorId, { onVer } = {}) {
  return h('ul', { class: 'tramites' }, tramites.map((t) => {
    const doc = docPorId(t.documento);
    return h('li', { class: 'tramite' },
      h('span', { class: 'tramite__icono' }, icono('documento')),
      h('div', { class: 'tramite__cuerpo' },
        h('strong', {}, doc?.titulo ?? t.documento),
        h('p', {}, t.motivo),
        onVer ? h('button', { class: 'enlace', type: 'button', onclick: () => onVer(t, doc) }, 'Ver cómo se hace', icono('chevron', 'icono icono--s')) : null));
  }));
}

/** Menú de temas: cada tema se despliega con preguntas listas para tocar. */
export function menuTemas(categorias, { onPregunta, abierto = null } = {}) {
  return h('div', { class: 'temas-menu' }, categorias.map((c) => h('details', { class: 'tema-menu', open: c.id === abierto },
    h('summary', {},
      h('span', { class: 'tema-menu__icono' }, icono(c.icono)),
      h('span', { class: 'tema-menu__texto' }, h('strong', {}, c.titulo), h('span', {}, c.descripcion)),
      icono('chevron', 'icono icono--s tema-menu__flecha')),
    h('div', { class: 'tema-menu__preguntas' }, c.opciones.map((o) => h('button', {
      class: 'chip chip--pregunta', type: 'button', onclick: () => onPregunta?.(o),
    }, o.pregunta))))));
}

/** Ficha de un trámite de ContiGuía: resumen, pasos, plazo, base y enlace oficial. */
export function tarjetaFichaTramite(doc) {
  return h('article', { class: 'tarjeta ficha' },
    h('header', { class: 'tarjeta__cabecera' },
      h('span', { class: 'tarjeta__titulo' }, doc.categoria),
      h('span', { class: 'etiqueta etiqueta--neutra' }, 'ContiGuía')),
    h('div', { class: 'ficha__cuerpo' },
      h('h3', { class: 'ficha__titulo' }, doc.titulo),
      h('p', {}, doc.resumen),
      doc.pasos.length
        ? h('div', { class: 'ficha__pasos' }, h('span', { class: 'ficha__rotulo' }, 'Cómo hacerlo'), h('ol', {}, doc.pasos.map((x) => h('li', {}, x))))
        : null,
      doc.plazo ? h('p', { class: 'ficha__dato' }, icono('reloj', 'icono icono--s'), h('span', {}, h('strong', {}, 'Plazo: '), doc.plazo)) : null,
      doc.reglamento ? h('p', { class: 'ficha__dato' }, icono('ley', 'icono icono--s'), h('span', {}, h('strong', {}, 'Base: '), doc.reglamento)) : null,
      doc.conCosto ? h('p', { class: 'aviso' }, 'Este trámite tiene un costo. Revisa el detalle en ContiGuía o en el Portal antes de solicitarlo.') : null),
    h('footer', { class: 'tarjeta__pie ficha__pie' },
      h('span', { class: 'nota-al-pie' }, `Fuente: ContiGuía${doc.revisado ? ` · revisado el ${doc.revisado}` : ''}`),
      h('a', { class: 'enlace', href: doc.url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir en ContiGuía', icono('externo', 'icono icono--s'))));
}

/** Personas y canales que pueden ayudar. `soloBienestar` muestra solo el apoyo personal. */
export function tarjetaContactos(canales, { soloBienestar = false, onInfo, onAccion, programa } = {}) {
  const fila = (ico, titulo, texto, accion) => h('li', { class: 'contacto' },
    h('span', { class: 'contacto__icono' }, icono(ico)),
    h('div', { class: 'contacto__cuerpo' }, h('strong', {}, titulo), h('span', {}, texto)),
    accion);
  const verInfo = (id, texto = 'Cómo encontrarlo') => (onInfo ? h('button', { class: 'enlace', type: 'button', onclick: () => onInfo(id) }, texto) : null);
  const externo = (href, texto) => h('a', { class: 'enlace', href, target: '_blank', rel: 'noopener noreferrer' }, texto);

  const personas = [
    fila('persona', 'Tu asesor de acompañamiento integral', 'Te orienta y acompaña durante tus estudios.', verInfo('asesor')),
    soloBienestar
      ? fila('corazon', 'Centro de Atención Psicológica', 'Gratuito y confidencial para estudiantes activos.', verInfo('bienestar', 'Cómo pedir una cita'))
      : fila('persona', 'Tu director o coordinador de carrera', 'Para decisiones sobre tu plan de estudios y autorizaciones.', verInfo('asesor-vs-director', '¿A quién escribo?')),
  ];
  const canalesUC = soloBienestar || !canales ? [] : [
    fila('mensaje', 'WhatsApp del Centro de Atención', canales.whatsapp.texto, externo(canales.whatsapp.enlace, 'Escribir')),
    fila('correo', 'Correo del Centro de Atención', canales.correo, h('a', { class: 'enlace', href: `mailto:${canales.correo}` }, 'Escribir')),
    fila('telefono', 'Teléfono (Modalidad A Distancia)', canales.telefonoADistancia, null),
    fila('soporte', 'Centro de Ayuda del Portal', 'Registra un ticket y dale seguimiento.', verInfo('centro-ayuda', 'Cómo hacerlo')),
  ];
  const boton = (texto, pedido) => (onAccion ? h('button', { class: 'boton boton--secundario boton--s', type: 'button', onclick: () => onAccion(pedido) }, texto) : null);
  const atencion = soloBienestar || !onAccion ? null : h('div', { class: 'contactos__atencion' },
    h('span', { class: 'acciones-curso__rotulo' }, 'Pide atención directa'),
    h('ul', { class: 'contactos' },
      fila('video', `Cita con la Dirección de ${programa ?? 'tu programa'}`, 'Sesión por Google Meet, en el día y la hora que elijas.', boton('Agendar', { accion: 'cita', para: 'director', etiqueta: 'Quiero una cita con mi director de programa' })),
      fila('documento', 'Programa académico', 'Matrícula, plan de estudios, constancias y tu situación académica.', boton('Solicitar', { accion: 'solicitud', para: 'programa', etiqueta: 'Necesito atención de Programa académico' })),
      fila('soporte', 'Mesa de ayuda', 'Aula virtual, correo, contraseña y Portal del estudiante.', boton('Reportar', { accion: 'solicitud', para: 'mesa', etiqueta: 'Tengo un problema técnico: Mesa de ayuda' })),
      fila('mensaje', 'Chat con tu director de programa', 'Próximamente: que una persona te responda aquí mismo.', h('span', { class: 'etiqueta etiqueta--neutra' }, 'Próximamente'))));
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, soloBienestar ? 'Quién puede acompañarte' : 'Quién puede ayudarte')),
    h('ul', { class: 'contactos' }, personas, canalesUC),
    atencion,
    canales && !soloBienestar ? h('footer', { class: 'tarjeta__pie' }, externo(canales.url, 'Ver todos los canales en ContiGuía')) : null);
}

/** Líneas de ayuda inmediata (crisis). */
export function tarjetaLineasAyuda(lineas) {
  return h('ul', { class: 'lineas-ayuda' }, lineas.map((l) => h('li', {},
    icono('telefono'), h('div', {}, h('strong', {}, l.nombre), h('span', {}, l.detalle)))));
}


/** Tira de pasos 1-2-3 para formularios. */
const paso = (n, titulo, ...contenido) => h('fieldset', { class: 'formulario__paso' },
  h('legend', {}, h('span', { class: 'formulario__numero' }, String(n)), titulo), ...contenido);

/** Grupo de opciones de una sola elección, como píldoras. */
function opciones(nombre, lista, { alElegir, etiqueta = (x) => x, valor = (x) => x } = {}) {
  return h('div', { class: 'opciones', role: 'radiogroup' }, lista.map((x, i) => {
    const id = `${nombre}-${i}-${Math.random().toString(36).slice(2, 6)}`;
    const radio = h('input', { type: 'radio', name: nombre, id, value: valor(x) });
    radio.addEventListener('change', () => alElegir?.(x));
    return h('span', { class: 'opcion' }, radio, h('label', { for: id }, etiqueta(x)));
  }));
}

/** Confirmación de una cita o solicitud enviada. */
function confirmacion(s, texto) {
  return h('div', { class: 'confirmacion', role: 'status' },
    h('span', { class: 'confirmacion__check' }, icono('check')),
    h('div', {},
      h('strong', {}, `Solicitud enviada · ${s.id}`),
      h('p', {}, texto),
      h('dl', { class: 'datos datos--compactos' },
        s.fechaTexto ? [h('dt', {}, 'Cuándo'), h('dd', {}, `${s.fechaTexto}, ${s.hora}`)] : null,
        h('dt', {}, 'Motivo'), h('dd', {}, s.motivo),
        h('dt', {}, 'Estado'), h('dd', {}, h('span', { class: 'etiqueta etiqueta--requiere-atencion' }, s.estado)))));
}

/** Pedir una cita por Google Meet: motivo, día, hora y una nota. */
export function tarjetaCita(b, { onEnviar } = {}) {
  const sel = { motivo: null, dia: null, hora: null };
  const horas = h('div', { class: 'opciones' }, h('span', { class: 'nota-al-pie' }, 'Primero elige un día.'));
  const nota = h('textarea', { class: 'formulario__texto', rows: 3, maxlength: 600, placeholder: 'Cuéntale en pocas palabras qué necesitas (opcional)', 'aria-label': 'Qué necesitas' });
  const urgente = h('p', { class: 'aviso', hidden: true }, 'Si tu salud o tu seguridad están en peligro, no esperes la cita: llama a la Línea 113 (opción 5) o al SAMU 106.');
  const error = h('p', { class: 'error', role: 'alert', hidden: true });
  const enviar = h('button', { class: 'boton boton--primario', type: 'button' }, icono('video', 'icono icono--s'), 'Solicitar cita');
  const cuerpo = h('div', { class: 'formulario' },
    paso(1, '¿Para qué es la cita?', opciones('motivo', b.motivos, { alElegir: (m) => { sel.motivo = m; urgente.hidden = !/urgente/i.test(m); } })),
    urgente,
    paso(2, 'Elige el día', opciones('dia', b.horarios, {
      etiqueta: (d) => [h('span', { class: 'opcion__dia' }, d.diaCorto), h('strong', {}, String(d.dia))],
      valor: (d) => d.fecha,
      alElegir: (d) => {
        sel.dia = d; sel.hora = null;
        while (horas.firstChild) horas.firstChild.remove();
        horas.append(...(d.horas.length
          ? opciones('hora', d.horas, { alElegir: (x) => { sel.hora = x; } }).childNodes
          : [h('span', { class: 'nota-al-pie' }, 'No hay horas libres ese día. Prueba con otro.')]));
      },
    }), h('span', { class: 'nota-al-pie' }, 'Horarios de ejemplo: en la versión real saldrán de su calendario.')),
    paso(3, 'Elige la hora', horas),
    paso(4, 'Una nota para la persona que te atiende', nota),
    error);
  enviar.addEventListener('click', () => {
    const falta = !sel.motivo ? 'el motivo' : !sel.dia ? 'el día' : !sel.hora ? 'la hora' : null;
    if (falta) { error.textContent = `Te falta elegir ${falta}.`; error.hidden = false; return; }
    const s = onEnviar?.({ tipo: `cita-${b.con}`, curso: b.curso, motivo: sel.motivo, detalle: nota.value.trim(), fecha: sel.dia.fecha, fechaTexto: sel.dia.fechaTexto, hora: sel.hora });
    if (!s) return;
    tarjeta.replaceChildren(cabecera, confirmacion(s, 'Cuando la confirmen, te llegará la invitación de Google Meet a tu correo institucional y te avisaré aquí.'));
  });
  const cabecera = h('header', { class: 'tarjeta__cabecera' },
    h('span', { class: 'tarjeta__titulo' }, `Cita con ${b.destinatario}`),
    h('span', { class: 'etiqueta etiqueta--neutra' }, icono('video', 'icono icono--s'), ' Google Meet'));
  const tarjeta = h('section', { class: 'tarjeta cita' }, cabecera, cuerpo, h('footer', { class: 'tarjeta__pie' }, enviar));
  return tarjeta;
}

/** Solicitud de atención a Programa académico o Mesa de ayuda. */
export function tarjetaSolicitud(b, { onEnviar } = {}) {
  const sel = { categoria: null };
  const curso = h('select', { class: 'formulario__select', 'aria-label': 'Curso relacionado' },
    h('option', { value: '' }, 'Ninguno en particular'), b.cursos.map((c) => h('option', { value: c.codigo }, c.nombre)));
  const detalle = h('textarea', { class: 'formulario__texto', rows: 4, maxlength: 600, placeholder: 'Describe lo que pasa con el mayor detalle posible', 'aria-label': 'Descripción' });
  const error = h('p', { class: 'error', role: 'alert', hidden: true });
  const enviar = h('button', { class: 'boton boton--primario', type: 'button' }, icono('enviar', 'icono icono--s'), 'Enviar solicitud');
  const cabecera = h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, `Solicitud a ${b.titulo}`));
  const tarjeta = h('section', { class: 'tarjeta cita' }, cabecera,
    h('div', { class: 'formulario' },
      paso(1, '¿De qué se trata?', opciones('categoria', b.categorias, { alElegir: (x) => { sel.categoria = x; } })),
      paso(2, '¿Tiene que ver con un curso?', curso),
      paso(3, 'Cuéntanos qué pasa', detalle),
      error),
    h('footer', { class: 'tarjeta__pie' }, enviar));
  enviar.addEventListener('click', () => {
    if (!sel.categoria) { error.textContent = 'Te falta elegir de qué se trata.'; error.hidden = false; return; }
    if (detalle.value.trim().length < 10) { error.textContent = 'Cuéntanos un poco más para que puedan ayudarte.'; error.hidden = false; return; }
    const c = b.cursos.find((x) => x.codigo === curso.value) ?? null;
    const s = onEnviar?.({ tipo: b.area, curso: c, motivo: sel.categoria, detalle: detalle.value.trim() });
    if (!s) return;
    tarjeta.replaceChildren(cabecera, confirmacion(s, 'Te responderán a tu correo institucional. Puedes ver el estado en «Mis citas y solicitudes».'));
  });
  return tarjeta;
}

const COLOR_ESTADO = { 'Pendiente de confirmación': 'requiere-atencion', Recibida: 'requiere-atencion', Confirmada: 'va-bien', 'Se propuso otro horario': 'requiere-atencion', Atendida: 'aprobado' };

/** Lista de citas y solicitudes del estudiante con su estado. */
export function tarjetaMisSolicitudes(lista) {
  return h('ul', { class: 'solicitudes' }, lista.map((s) => h('li', { class: 'solicitud' },
    h('span', { class: 'tramite__icono' }, icono(s.tipo.startsWith('cita') ? 'video' : s.tipo === 'mesa' ? 'soporte' : 'documento')),
    h('div', { class: 'solicitud__cuerpo' },
      h('div', { class: 'solicitud__fila' }, h('strong', {}, s.tipo.startsWith('cita') ? `Cita · ${s.curso ? s.curso.nombre : 'Dirección de programa'}` : `${s.tipo === 'mesa' ? 'Mesa de ayuda' : 'Programa académico'} · ${s.motivo}`),
        h('span', { class: `etiqueta etiqueta--${COLOR_ESTADO[s.estado] ?? 'neutra'}` }, s.estado)),
      h('span', {}, [s.id, s.fechaTexto ? `${s.fechaTexto}, ${s.hora}` : null, s.tipo.startsWith('cita') ? 'Google Meet' : null].filter(Boolean).join(' · ')),
      s.respuesta ? h('p', { class: 'solicitud__respuesta' }, h('strong', {}, 'Respuesta: '), s.respuesta) : null,
      s.enlace ? h('p', { class: 'solicitud__respuesta' }, icono('video', 'icono icono--s'), ` ${s.enlace}`) : null))));
}

const ROTULO_ESTUDIO = { refuerzo: 'Primero', viene: 'Luego', final: 'Para la evaluación final' };

/** Ruta de estudio del tutor: reforzar lo pasado, preparar lo que viene y repasar para la final. Cada tema se toca. */
export function tarjetaEstudio(b, { onTema } = {}) {
  return h('section', { class: 'tarjeta estudio' },
    h('header', { class: 'tarjeta__cabecera' },
      h('span', { class: 'tarjeta__titulo' }, `Estudiemos · ${b.curso.nombre}`),
      h('span', { class: 'etiqueta etiqueta--aprobado' }, icono('recomendaciones', 'icono icono--s'), ' Tutor')),
    h('ol', { class: 'estudio__pasos' }, b.pasos.map((x) => h('li', { class: `estudio__paso estudio__paso--${x.tipo}` },
      h('span', { class: 'estudio__rotulo' }, ROTULO_ESTUDIO[x.tipo] ?? 'Repaso'),
      h('strong', {}, x.titulo),
      h('p', {}, x.texto),
      h('div', { class: 'estudio__temas' }, x.temas.map((t) => h('button', { class: 'tema tema--boton', type: 'button', onclick: () => onTema?.(t) }, t, icono('chevron', 'icono icono--s'))))))));
}

/** Un tema: idea clave, cómo estudiarlo y una pregunta de práctica con la respuesta oculta. */
export function tarjetaTema(b) {
  return h('section', { class: 'tarjeta tema-tutor' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, b.tema), h('span', { class: 'etiqueta etiqueta--neutra' }, b.titulo)),
    h('div', { class: 'tema-tutor__cuerpo' },
      h('div', { class: 'tema-tutor__idea' }, h('span', { class: 'acciones-curso__rotulo' }, 'La idea clave'), h('p', {}, b.idea)),
      h('div', {}, h('span', { class: 'acciones-curso__rotulo' }, 'Cómo estudiarlo'),
        h('ol', { class: 'tema-tutor__pasos' }, b.pasos.map((x) => h('li', {}, x)))),
      b.practica ? h('div', { class: 'practica' },
        h('span', { class: 'acciones-curso__rotulo' }, 'Pon a prueba lo que sabes'),
        h('p', { class: 'practica__pregunta' }, b.practica),
        h('details', { class: 'practica__respuesta' },
          h('summary', {}, 'Ver la respuesta'),
          h('p', {}, b.respuesta))) : null));
}
