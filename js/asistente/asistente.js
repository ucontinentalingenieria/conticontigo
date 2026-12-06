// ASISTENTE: recibe un mensaje (o una acción de un botón) y devuelve una respuesta en bloques.
//
// Contrato común (lo cumplen las dos implementaciones):
//   responder({ codigo, mensaje?, accion?, curso?, documento?, cursoContexto? }) → Promise<Respuesta>
//   Respuesta = { intencion, bloques[], sugerencias[], contexto?, origen, guardia: { ok, extranas[] } }
//   `cursoContexto` = último curso consultado: permite preguntar «¿y el sílabo?» sin repetir el nombre.
//
// · AsistenteLocal  → HOY: enrutador por reglas + plantillas, todo en el navegador.
// · AsistenteRemoto → MAÑANA: el navegador llama SOLO al backend propio; el backend arma la ficha,
//   llama a n8n (enrutador + agentes Notas, Refuerzo, Recomendaciones, Información UC y Reporte),
//   aplica la guardia numérica y devuelve la misma forma de Respuesta. La interfaz no cambia.

import { detectarIntencion, INTENCIONES, ACCIONES_DE_CURSO } from './intenciones.js';
import * as T from './plantillas.js';
import { cifrasDeFicha, verificarCifras } from '../motor/guardia.js';
import { PARAMETROS } from '../motor/parametros.js';

/** Todos los textos de una respuesta que deben pasar por la guardia numérica. */
export function textosDe(bloques) {
  const out = [];
  for (const b of bloques) {
    if (b.tipo === 'texto' || b.tipo === 'aviso') out.push(b.texto);
    if (b.tipo === 'reforzar') b.cursos.forEach((c) => out.push(c.detalle));
    if (b.tipo === 'ficha-tramite') out.push(b.doc.titulo, b.doc.resumen, ...b.doc.pasos, b.doc.plazo ?? '');
    if (b.tipo === 'tramites') b.tramites.forEach((t) => out.push(t.motivo));
    if (b.tipo === 'acciones-curso') out.push(b.titulo, b.sugerida.titulo, b.sugerida.detalle, b.sugerida.razon, ...b.acciones.flatMap((a) => [a.titulo, a.detalle]), ...b.tramites.map((t) => t.etiqueta));
    if (b.tipo === 'agenda') b.items.forEach((e) => out.push(e.cursoNombre, e.etiqueta, e.fechaTexto));
    if (b.tipo === 'plan') b.pasos.forEach((x) => out.push(x.texto, x.detalle));
    if (b.tipo === 'silabo') out.push(b.resultado, ...b.unidades.flatMap((u) => [u.titulo, ...u.temas]));
    if (b.tipo === 'borrador') out.push(b.asunto, b.texto);
    if (b.tipo === 'estudio') b.pasos.forEach((x) => out.push(x.titulo, x.texto, ...x.temas));
    if (b.tipo === 'tema') out.push(b.tema, b.titulo, b.idea, b.practica ?? '', b.respuesta ?? '', ...b.pasos);
  }
  return out.filter(Boolean);
}

export class AsistenteLocal {
  /** @param {import('../servicio/servicio-academico.js').ServicioAcademico} servicio */
  /**
   * @param {object} servicio  ServicioAcademico (arma la ficha)
   * @param {object} [opciones]
   * @param {object} [opciones.redactor]  quién redacta: hoy las plantillas; es el punto donde entrarán los agentes
   */
  constructor(servicio, { P = PARAMETROS, redactor = T } = {}) {
    this.servicio = servicio;
    this.P = P;
    this.T = redactor;
    this.origen = 'Plantillas locales · cifras del motor';
  }

  async responder({ codigo, mensaje = '', accion = null, curso = null, documento = null, para = null, cursoContexto = null }) {
    const ficha = await this.servicio.ficha(codigo);
    const docs = await this.servicio.documentosUC();
    const contexto = ficha.periodo.cursos.find((c) => c.codigo === cursoContexto) ?? null;
    let det = accion
      ? { intencion: accion, curso: null, para, documento: documento ? docs.find((d) => d.id === documento) ?? null : null }
      : detectarIntencion(mensaje, ficha.periodo.cursos, docs, contexto,
        ficha.periodo.cursos.flatMap((c) => (ficha.silabos[c.codigo]?.unidades ?? []).flatMap((u) => u.temas.map((tema) => ({ tema, curso: c })))));
    let { intencion } = det;
    const codigoCurso = curso ?? det.curso?.codigo ?? null;
    // Una acción de curso sin curso: se pregunta cuál, en vez de adivinar.
    if (ACCIONES_DE_CURSO.has(intencion) && !codigoCurso) { det = { ...det, para: intencion }; intencion = INTENCIONES.ELEGIR_CURSO; }
    // Cita con docente sin curso: se pregunta de qué curso.
    if (intencion === INTENCIONES.CITA && (det.para ?? 'docente') === 'docente' && !codigoCurso) { det = { ...det, para: 'cita', paraCita: 'docente' }; intencion = INTENCIONES.ELEGIR_CURSO; }

    let r;
    let fuenteExtra = null;
    switch (intencion) {
      case INTENCIONES.RESUMEN: r = this.T.resumen(ficha); break;
      case INTENCIONES.SALUDO: r = this.T.saludo(ficha); break;
      case INTENCIONES.AYUDA: r = this.T.ayuda(ficha, { noEntendi: Boolean(det.implicita) }); break;
      case INTENCIONES.MENU: r = this.T.menu(ficha); break;
      case INTENCIONES.NOTAS: r = this.T.notas(ficha); break;
      case INTENCIONES.REFORZAR: r = this.T.reforzar(ficha, this.P); break;
      case INTENCIONES.RECOMENDACIONES: r = this.T.recomendaciones(ficha); break;
      case INTENCIONES.CURSO: r = this.T.curso(ficha, codigoCurso, this.P); break;
      case INTENCIONES.CURSO_PLAN: r = this.T.cursoPlan(ficha, codigoCurso); break;
      case INTENCIONES.CURSO_SILABO: r = this.T.cursoSilabo(ficha, codigoCurso); break;
      case INTENCIONES.CURSO_EVALUACIONES: r = this.T.cursoEvaluaciones(ficha, codigoCurso); break;
      case INTENCIONES.CURSO_DOCENTE: r = this.T.cursoDocente(ficha, codigoCurso); break;
      case INTENCIONES.CURSO_ESTUDIAR: r = this.T.cursoEstudiar(ficha, codigoCurso); break;
      case INTENCIONES.CURSO_TEMA: r = this.T.cursoTema(ficha, codigoCurso, det.para); break;
      case INTENCIONES.AGENDA: r = this.T.agenda(ficha); break;
      case INTENCIONES.ELEGIR_CURSO: r = this.T.elegirCurso(ficha, det.para ?? INTENCIONES.CURSO, det.paraCita); break;
      case INTENCIONES.CITA: r = this.T.cita(ficha, { con: det.para ?? 'docente', codigo: codigoCurso }); break;
      case INTENCIONES.SOLICITUD: r = this.T.solicitud(ficha, det.para === 'mesa' ? 'mesa' : 'programa'); break;
      case INTENCIONES.MIS_SOLICITUDES: r = this.T.misSolicitudes(ficha, await this.servicio.solicitudes(codigo)); break;
      case INTENCIONES.HISTORIAL: r = this.T.historial(ficha); break;
      case INTENCIONES.CONTACTO: r = this.T.contacto(ficha, await this.servicio.canales()); break;
      case INTENCIONES.CRISIS: r = this.T.crisis(ficha, await this.servicio.canales()); fuenteExtra = this.T.LINEAS_AYUDA; break;
      case INTENCIONES.REPORTE: r = this.T.reporte(ficha); break;
      case 'enviar-reporte': r = this.T.reporteEnviado(ficha); break;
      case INTENCIONES.INFO:
        if (det.documento) { r = { ...this.T.infoUC(ficha, det.documento), ...(codigoCurso ? { contexto: { curso: codigoCurso } } : {}) }; fuenteExtra = det.documento; }
        else { r = this.T.ayuda(ficha, { noEntendi: true }); intencion = INTENCIONES.AYUDA; }
        break;
      default: r = this.T.ayuda(ficha, { noEntendi: true });
    }

    // Guardia numérica: toda cifra escrita debe existir en la ficha (o en la fuente citada).
    const permitidas = cifrasDeFicha({ ficha, fuenteExtra, parametros: this.P });
    const guardia = verificarCifras(textosDe(r.bloques).join(' '), permitidas);
    if (!guardia.ok) {
      console.warn('Guardia numérica: respuesta descartada', guardia.extranas);
      r = this.T.respuestaSegura(ficha);
    }
    return { intencion, ...r, origen: this.origen, guardia };
  }
}

/** Esqueleto de la versión integrada (NO se usa en el prototipo). */
export class AsistenteRemoto {
  constructor(base = '/api') {
    this.base = base;
    this.origen = 'Agentes n8n vía backend';
  }

  async responder({ mensaje = '', accion = null, curso = null, documento = null, para = null, cursoContexto = null }) {
    // El código del estudiante NO se envía: el backend lo toma de la sesión de Google verificada.
    // Una llamada por mensaje (nunca sondeos): cada llamada a n8n cuenta como una ejecución.
    const r = await fetch(`${this.base}/asistente/mensaje`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ mensaje, accion, curso, documento, para, cursoContexto }),
    });
    if (!r.ok) throw new Error(`Backend respondió ${r.status}`);
    return r.json();
  }
}
