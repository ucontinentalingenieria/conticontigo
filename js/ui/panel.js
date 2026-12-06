// «Mi panel académico»: vista integral al lado del chat. Solo muestra la ficha calculada por el motor.

import { h, icono, limpiar, contarCifras, movimientoReducido } from './dom.js';
import { nota, hora } from '../motor/formato.js';
import { mensajeCurso } from '../asistente/plantillas.js';
import { PARAMETROS } from '../motor/parametros.js';
import * as K from './tarjetas.js';

const claveChecklist = (ficha) => `aa.recomendaciones.${ficha.estudiante.codigo}.${ficha.periodo.periodo}`;

function leerChecklist(ficha) {
  try { return new Set(JSON.parse(localStorage.getItem(claveChecklist(ficha)) ?? '[]')); } catch { return new Set(); }
}

/**
 * @param {HTMLElement} raiz
 * @param {object} ficha
 * @param {{ enviar: Function, cerrar: Function, docPorId: Function, visible?: Function }} acciones
 * @returns {{ resaltar: (codigo: string) => void }}
 */
export function dibujarPanel(raiz, ficha, acciones) {
  const p = ficha.periodo;
  const estadoBien = p.periodoCerrado ? { n: p.aprobados, t: 'Aprobados' } : { n: p.vanBien, t: 'Van bien' };

  const seccion = (titulo, extra, ...contenido) => h('section', { class: 'panel__seccion' },
    h('header', { class: 'panel__cabecera-seccion' }, h('h3', { class: 'subtitular' }, titulo), extra ?? null),
    ...contenido);

  // Resumen
  const resumen = h('section', { class: 'panel__seccion panel__resumen' },
    h('div', { class: 'promedio' },
      h('span', { class: 'promedio__rotulo' }, p.periodoCerrado ? 'Promedio ponderado' : 'Promedio ponderado parcial'),
      h('span', { class: 'promedio__valor' }, h('span', { 'data-contar': '' }, nota(p.promedioPonderado)), h('small', {}, ' de 20'))),
    h('dl', { class: 'cifras' },
      cifra(p.totalCursos, 'Cursos'), cifra(p.totalCreditos, 'Créditos'),
      cifra(estadoBien.n, estadoBien.t), cifra(p.requierenAtencion, 'Requieren atención', p.requierenAtencion > 0)));

  // Notas por curso, cada una desplegable con sus unidades
  const notas = seccion('Notas por curso', h('span', { class: 'nota-al-pie' }, `Mínimo ${nota(p.notaMinima)}*`),
    h('div', { class: 'cursos' }, p.cursos.map((c) => h('details', { class: 'curso', 'data-curso': c.codigo },
      h('summary', {},
        h('div', { class: 'curso__fila' },
          h('div', { class: 'curso__nombre' }, h('strong', {}, c.nombre), h('span', {}, `${c.creditos} créditos · ${c.cerrado ? 'cerrado' : `${c.porcentajeRegistrado}% registrado`}`)),
          K.etiquetaEstado(c.estado),
          h('strong', { class: `curso__nota nota--${c.estado}` }, nota(c.nota))),
        K.barra(c.nota, c.estado, p.notaMinima)),
      h('div', { class: 'curso__detalle' },
        K.tablaUnidades(c),
        h('button', { class: 'enlace', type: 'button', onclick: () => acciones.enviar({ accion: 'curso', curso: c.codigo, etiqueta: `Detalle de ${c.nombre}` }) }, 'Preguntar al asistente por este curso', icono('chevron', 'icono icono--s')))))));

  // Lo que viene: semana del periodo y próximas entregas
  const a = ficha.agenda;
  const agenda = a && !p.periodoCerrado
    ? seccion('Lo que viene', h('span', { class: 'etiqueta etiqueta--neutra' }, `Semana ${a.semanaActual} de ${a.semanas}`),
      K.lineaPeriodo(a),
      a.proximas.length
        ? K.listaProximas(a.proximas, {
          max: 3,
          onGrupo: (g) => (g.cursos.length === 1
            ? acciones.enviar({ accion: 'curso-evaluaciones', curso: g.cursos[0].codigo, etiqueta: `¿Qué me falta rendir en ${g.cursos[0].nombre}?` })
            : acciones.enviar({ accion: 'agenda', etiqueta: '¿Qué tengo pendiente en el periodo?' })),
        })
        : h('p', { class: 'vacio' }, 'No tienes entregas pendientes.'),
      h('button', { class: 'enlace', type: 'button', onclick: () => acciones.enviar({ accion: 'agenda', etiqueta: '¿Qué tengo pendiente en el periodo?' }) }, 'Ver todo lo que viene', icono('chevron', 'icono icono--s')))
    : null;

  // Cursos a reforzar
  const reforzar = seccion('Cursos a reforzar', h('span', { class: 'etiqueta etiqueta--neutra' }, `${ficha.reforzar.length} de ${p.totalCursos}`),
    ficha.reforzar.length
      ? h('ul', { class: 'lista-reforzar lista-reforzar--panel' }, ficha.reforzar.map((c) => h('li', { class: 'reforzar' },
        h('div', { class: `reforzar__nota nota--${c.estado}` }, nota(c.nota)),
        h('div', { class: 'reforzar__cuerpo' },
          h('strong', {}, c.nombre),
          h('p', {}, mensajeCurso(c, PARAMETROS)),
          h('button', { class: 'boton boton--secundario boton--s', type: 'button', onclick: () => acciones.enviar({ accion: 'curso', curso: c.codigo, etiqueta: `Plan de mejora para ${c.nombre}` }) }, 'Plan de mejora')))))
      : h('p', { class: 'vacio' }, '¡Bien! Ningún curso necesita atención especial por ahora.'));

  // Recomendaciones como lista de verificación (se guarda solo en este navegador)
  const hechos = leerChecklist(ficha);
  const contador = h('span', { class: 'etiqueta etiqueta--neutra' });
  const progreso = h('div', { class: 'progreso__relleno' });
  const actualizar = () => {
    const total = ficha.recomendaciones.length;
    contador.textContent = `${hechos.size} de ${total}`;
    progreso.style.width = `${total ? (hechos.size / total) * 100 : 0}%`;
    localStorage.setItem(claveChecklist(ficha), JSON.stringify([...hechos]));
  };
  const recs = seccion('Recomendaciones', contador,
    h('div', { class: 'progreso', 'aria-hidden': 'true' }, progreso),
    h('ul', { class: 'checklist' }, ficha.recomendaciones.map((r) => {
      const casilla = h('input', { type: 'checkbox', id: `rec-${r.id}`, checked: hechos.has(r.id) });
      casilla.addEventListener('change', () => { casilla.checked ? hechos.add(r.id) : hechos.delete(r.id); actualizar(); });
      return h('li', {}, casilla, h('label', { for: `rec-${r.id}` },
        r.tipo === 'silabo'
          ? [h('strong', {}, `${r.cursoNombre} · Unidad ${r.unidad}`), h('span', {}, `Repasa: ${r.temas.join(', ')}`)]
          : h('span', {}, r.texto)));
    })),
    h('button', { class: 'enlace', type: 'button', onclick: () => acciones.enviar({ accion: 'recomendaciones', etiqueta: 'Dame recomendaciones de estudio' }) }, 'Pedir al asistente', icono('chevron', 'icono icono--s')));
  actualizar();

  // Trámites que le pueden servir según su situación (fichas de ContiGuía)
  const tramites = ficha.tramites.length
    ? seccion('Trámites que te pueden servir', null,
      K.tarjetaTramites(ficha.tramites, acciones.docPorId, {
        onVer: (t, doc) => acciones.enviar({ accion: 'info', documento: t.documento, etiqueta: doc?.titulo ?? 'Ver información' }),
      }))
    : null;

  // Periodos anteriores
  const historial = seccion('Periodos anteriores', null,
    ficha.historial.periodos.length
      ? h('ul', { class: 'lista-simple' }, ficha.historial.periodos.map((x) => h('li', {},
        h('span', {}, `Periodo ${x.periodo}`, h('small', {}, ` · ${x.creditosAprobados} créditos aprobados`)),
        h('strong', {}, nota(x.promedioPonderado)))))
      : h('p', { class: 'vacio' }, 'Este es tu primer periodo académico.'));

  // Reporte
  const reporte = seccion('Reporte académico', null,
    h('p', {}, 'Recíbelo en ', h('strong', {}, ficha.estudiante.correo)),
    h('button', { class: 'boton boton--primario', type: 'button', onclick: () => acciones.enviar({ accion: 'reporte', etiqueta: 'Envíame un reporte por correo' }) }, icono('correo'), 'Enviar reporte'));

  limpiar(raiz).append(
    h('header', { class: 'panel__cabecera' },
      h('div', {},
        h('h2', { class: 'titular titular--s' }, h('span', { class: 'bloque' }, 'Mi panel académico')),
        h('p', { class: 'nota-al-pie' }, `Periodo ${p.periodo} · actualizado ${hora(new Date(ficha.generadaEn))}`)),
      h('button', { class: 'boton-icono panel__cerrar', type: 'button', 'aria-label': 'Cerrar panel', onclick: acciones.cerrar }, icono('cerrar'))),
    h('div', { class: 'panel__cuerpo' },
      resumen, agenda, notas, reforzar, recs, tramites, historial, reporte,
      h('p', { class: 'panel__nota' }, '* Pesos de evaluación y nota mínima de ejemplo: por confirmar con Registros. Datos ficticios.')));
  contarCifras(raiz, 900);

  return {
    /** Resalta un curso del panel cuando el chat habla de él. */
    resaltar(codigo) {
      const el = raiz.querySelector(`[data-curso="${CSS.escape(codigo)}"]`);
      if (!el) return;
      el.classList.remove('is-resaltado');
      void el.offsetWidth; // reinicia la animación
      el.classList.add('is-resaltado');
      if (acciones.visible?.()) el.scrollIntoView({ block: 'nearest', behavior: movimientoReducido() ? 'auto' : 'smooth' });
    },
  };
}

function cifra(n, texto, resaltar = false) {
  return h('div', { class: `cifra${resaltar ? ' cifra--resaltada' : ''}` }, h('dt', {}, texto), h('dd', {}, String(n)));
}
