// Chat: muestra mensajes y respuestas en bloques. No sabe de dónde viene la respuesta
// (plantillas locales hoy, agentes de n8n mañana): solo dibuja la forma común de Respuesta.

import { h, icono, limpiar, avatarAgente, contarCifras, movimientoReducido } from './dom.js';
import { hora, normalizar } from '../motor/formato.js';
import { textosDe } from '../asistente/asistente.js';
import { CATALOGO } from '../asistente/catalogo.js';
import { AGENTE } from './agente.js';
import { sonar, sonidoActivo, activarSonido } from './sonidos.js';
import * as K from './tarjetas.js';

/** Pedido que sale de una opción del menú (pregunta escrita como la diría el estudiante). */
const pedidoDeOpcion = (o) => ({ accion: o.accion, documento: o.documento, para: o.para, etiqueta: o.pregunta });

export class Chat {
  /**
   * @param {HTMLElement} raiz
   * @param {{
   *   enviar: (pedido: {mensaje?: string, accion?: string, curso?: string, documento?: string, etiqueta?: string, silencioso?: boolean}) => void,
   *   abrirPanel: () => void,
   *   docPorId: (id: string) => object|null,
   *   guardado: string,  // prefijo para guardar en este navegador lo que marca el estudiante (planes)
   *   registrarSolicitud: (datos: object) => object|null,  // citas y solicitudes de atención
   * }} acciones
   */
  constructor(raiz, acciones) {
    this.raiz = raiz;
    this.acciones = acciones;
    this.historial = h('div', { class: 'chat__mensajes', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversación con el asistente' });
    this.sugerencias = h('div', { class: 'chips', role: 'group', 'aria-label': 'Sugerencias' });
    this.entrada = h('input', { class: 'compositor__entrada', type: 'text', placeholder: 'Cuéntame qué necesitas… por ejemplo: «no pude dar mi examen»', 'aria-label': 'Escribe tu consulta', maxlength: 400, autocomplete: 'off' });
    const formulario = h('form', { class: 'compositor' },
      h('button', { class: 'boton-icono compositor__menu', type: 'button', 'aria-label': '¿Qué puedo preguntarte?', title: '¿Qué puedo preguntarte?', onclick: () => this.abrirMenu() }, icono('capas')),
      this.entrada,
      h('button', { class: 'boton boton--primario boton--icono', type: 'submit', 'aria-label': 'Enviar' }, icono('enviar')));
    formulario.addEventListener('submit', (e) => {
      e.preventDefault();
      const mensaje = this.entrada.value.trim();
      if (!mensaje) return;
      this.entrada.value = '';
      this.acciones.enviar({ mensaje });
    });
    this.dialogo = this.#crearDialogoMenu();
    limpiar(raiz).append(
      this.#barraAgente(),
      this.historial,
      h('div', { class: 'chat__pie' },
        this.sugerencias,
        formulario,
        h('p', { class: 'aviso-ia' }, 'El asistente puede equivocarse. Confirma la información importante en el Portal del estudiante.')),
      this.dialogo,
      this.tostada = h('div', { class: 'tostada', role: 'status', hidden: true }));
  }

  /** Aviso breve que aparece y se va solo (por ejemplo, «Reporte enviado»). */
  avisar(texto) {
    limpiar(this.tostada).append(icono('check', 'icono tostada__check'), h('span', {}, texto));
    this.tostada.hidden = false;
    this.tostada.classList.remove('is-visible');
    void this.tostada.offsetWidth; // reinicia la animación
    this.tostada.classList.add('is-visible');
    clearTimeout(this.tostadaTiempo);
    this.tostadaTiempo = setTimeout(() => { this.tostada.hidden = true; }, 3200);
  }

  /** Sonidos cortos: se pueden apagar y la preferencia queda guardada. */
  #botonSonido() {
    const boton = h('button', { class: 'boton-icono agente__sonido', type: 'button' });
    const pintar = () => {
      const si = sonidoActivo();
      boton.replaceChildren(icono(si ? 'sonido' : 'silencio'));
      boton.setAttribute('aria-label', si ? 'Silenciar sonidos' : 'Activar sonidos');
      boton.title = si ? 'Sonidos activados' : 'Sonidos apagados';
      boton.setAttribute('aria-pressed', String(si));
    };
    boton.addEventListener('click', () => { activarSonido(!sonidoActivo()); pintar(); sonar('enviar'); });
    pintar();
    return boton;
  }

  /** El avatar de la barra reacciona: «piensa» mientras responde y saluda al llegar la respuesta. */
  animarAvatar(estado) {
    const a = this.avatar;
    if (!a) return;
    a.classList.remove('is-pensando', 'is-saludando', 'is-alerta');
    void a.getBoundingClientRect();
    if (estado) a.classList.add(`is-${estado}`);
  }

  #barraAgente() {
    this.avatar = avatarAgente('avatar avatar--l avatar--agente');
    return h('div', { class: 'agente' },
      this.avatar,
      h('div', { class: 'agente__texto' },
        h('strong', {}, AGENTE.nombre),
        h('span', { class: 'agente__estado' }, h('span', { class: 'agente__punto', 'aria-hidden': 'true' }), AGENTE.estado, h('span', { class: 'solo-ancho' }, AGENTE.detalleEstado))),
      h('div', { class: 'agente__acciones' },
        this.#botonSonido(),
        h('button', { class: 'boton boton--secundario boton--s', type: 'button', onclick: () => this.abrirMenu() }, icono('capas', 'icono icono--s'), h('span', { class: 'solo-ancho' }, '¿Qué puedo preguntarte?'), h('span', { class: 'solo-angosto' }, 'Temas')),
        h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => this.acciones.enviar({ accion: 'contacto', etiqueta: 'Quiero hablar con una persona' }) }, icono('persona', 'icono icono--s'), h('span', { class: 'solo-ancho' }, 'Hablar con una persona'), h('span', { class: 'solo-angosto' }, 'Persona'))));
  }

  /** Ventana «¿Qué puedo preguntarte?» con buscador. */
  #crearDialogoMenu() {
    const lista = h('div', { class: 'menu-dialogo__lista' });
    const buscador = h('input', { class: 'campo', type: 'search', placeholder: 'Busca un tema: notas, retiro, constancia…', 'aria-label': 'Buscar un tema' });
    const vacio = h('p', { class: 'vacio', hidden: true }, 'No encontré ese tema. Escríbeme tu pregunta en el chat y lo reviso, o habla con una persona.');
    const dialogo = h('dialog', { class: 'dialogo dialogo--menu', 'aria-labelledby': 'titulo-menu' },
      h('header', { class: 'dialogo__cabecera' },
        h('h2', { class: 'subtitular', id: 'titulo-menu' }, '¿Qué puedo preguntarte?'),
        h('button', { class: 'boton-icono', type: 'button', 'aria-label': 'Cerrar', onclick: () => dialogo.close() }, icono('cerrar'))),
      h('div', { class: 'dialogo__cuerpo' },
        h('p', {}, 'Toca una pregunta y te respondo en el chat. También puedes escribirme con tus propias palabras.'),
        h('label', { class: 'buscador' }, icono('buscar', 'icono icono--s'), buscador),
        lista, vacio));
    const elegir = (o) => { dialogo.close(); this.acciones.enviar(pedidoDeOpcion(o)); };
    const dibujar = (abierto) => {
      const q = normalizar(buscador.value);
      const categorias = q
        ? CATALOGO.map((c) => ({ ...c, opciones: c.opciones.filter((o) => normalizar(`${o.pregunta} ${c.titulo}`).includes(q)) })).filter((c) => c.opciones.length)
        : CATALOGO;
      limpiar(lista).append(K.menuTemas(categorias, { onPregunta: elegir, abierto: q ? null : abierto }));
      if (q) lista.querySelectorAll('details').forEach((d) => { d.open = true; });
      vacio.hidden = categorias.length > 0;
    };
    buscador.addEventListener('input', () => dibujar());
    this.dibujarMenu = (abierto) => { buscador.value = ''; dibujar(abierto); };
    return dialogo;
  }

  abrirMenu(categoria = null) {
    this.dibujarMenu(categoria);
    this.dialogo.showModal();
    if (categoria) this.dialogo.querySelector('details[open]')?.scrollIntoView({ block: 'nearest' });
  }

  /** Portada de la conversación: saludo y temas con los que puede ayudar. */
  bienvenida({ saludo, nombre, subtitulo }) {
    limpiar(this.historial).append(h('div', { class: 'bienvenida' },
      h('h1', { class: 'titular' }, h('span', { class: 'bloque' }, `¡${saludo},`), ' ', h('span', { class: 'bloque' }, `${nombre}!`)),
      h('p', { class: 'bienvenida__sub' }, subtitulo),
      h('div', { class: 'bienvenida__temas' },
        h('span', { class: 'bienvenida__rotulo' }, 'Puedo ayudarte con'),
        h('div', { class: 'accesos' }, CATALOGO.map((c) => h('button', {
          class: 'acceso', type: 'button', onclick: () => this.abrirMenu(c.id),
        }, h('span', { class: 'acceso__icono' }, icono(c.icono)), h('strong', {}, c.titulo)))))));
  }

  agregarUsuario(texto) {
    this.historial.append(h('div', { class: 'mensaje mensaje--usuario' },
      h('div', { class: 'mensaje__burbuja' }, texto),
      h('div', { class: 'mensaje__meta' }, hora())));
    this.#bajar();
  }

  escribiendo(texto = 'Escribiendo…') {
    const el = h('div', { class: 'mensaje mensaje--asistente escribiendo', role: 'status' },
      avatarAgente(),
      h('div', { class: 'escribiendo__caja' }, h('div', { class: 'puntos', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')), h('span', {}, texto)));
    this.historial.append(el);
    this.#bajar();
    this.animarAvatar('pensando');
    return () => { el.remove(); this.animarAvatar(null); };
  }

  agregarAsistente(respuesta, { valorar = true, desplazar = true } = {}) {
    const cuerpo = h('div', { class: 'mensaje__cuerpo' }, respuesta.bloques.map((b) => this.#bloque(b)));
    const copiar = h('button', { class: 'enlace enlace--gris', type: 'button' }, icono('copiar', 'icono icono--s'), 'Copiar');
    copiar.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(textosDe(respuesta.bloques).join('\n')); copiar.lastChild.textContent = 'Copiado'; } catch { copiar.lastChild.textContent = 'No se pudo copiar'; }
    });
    const mensaje = h('div', { class: 'mensaje mensaje--asistente' },
      avatarAgente(),
      h('div', { class: 'mensaje__contenido' },
        cuerpo,
        h('div', { class: 'mensaje__meta' },
          h('span', {}, hora()),
          h('span', { class: 'origen', title: 'Quién respondió' }, respuesta.origen),
          copiar,
          valorar ? this.#valoracion() : null)));
    this.historial.append(mensaje);
    this.ponerSugerencias(respuesta.sugerencias);
    contarCifras(mensaje);
    this.#escribirProgresivo(cuerpo);
    this.animarAvatar('saludando');
    // Respuestas largas: se muestra desde su inicio, no desde el final.
    // Se ve la pregunta del estudiante y la respuesta desde su inicio.
    const ancla = mensaje.previousElementSibling?.classList.contains('mensaje--usuario') ? mensaje.previousElementSibling : mensaje;
    requestAnimationFrame(() => { this.historial.scrollTop = desplazar ? Math.max(0, ancla.offsetTop - 16) : 0; });
  }

  /** El primer párrafo aparece palabra por palabra, como escribirá el modelo cuando esté conectado. */
  #escribirProgresivo(cuerpo) {
    const burbuja = cuerpo.querySelector(':scope > .burbuja');
    if (!burbuja || movimientoReducido()) return;
    const completo = burbuja.textContent;
    const palabras = completo.split(' ');
    const porPalabra = Math.max(12, Math.min(35, 700 / palabras.length));
    burbuja.style.minHeight = `${burbuja.offsetHeight}px`;
    this.historial.setAttribute('aria-busy', 'true');
    let i = 0;
    const paso = () => {
      i += 1;
      burbuja.textContent = palabras.slice(0, i).join(' ');
      if (i < palabras.length) setTimeout(paso, porPalabra);
      else { burbuja.textContent = completo; burbuja.style.minHeight = ''; this.historial.removeAttribute('aria-busy'); }
    };
    burbuja.textContent = '';
    paso();
  }

  /** «¿Te sirvió?»: en la integración, el backend guardará solo el voto (sin datos personales) para mejorar. */
  #valoracion() {
    const caja = h('span', { class: 'valoracion' });
    const gracias = (texto, extra = null) => limpiar(caja).append(h('span', {}, texto), extra);
    caja.append(
      h('span', {}, '¿Te sirvió?'),
      h('button', { class: 'valoracion__boton', type: 'button', onclick: () => gracias('¡Gracias! Me alegra ayudarte.') }, 'Sí'),
      h('button', { class: 'valoracion__boton', type: 'button', onclick: () => gracias('Gracias por contarme.', h('button', { class: 'enlace', type: 'button', onclick: () => this.acciones.enviar({ accion: 'contacto', etiqueta: 'Quiero hablar con una persona' }) }, 'Hablar con una persona')) }, 'No'));
    return caja;
  }

  ponerSugerencias(lista = []) {
    limpiar(this.sugerencias).append(...lista.map((s) => h('button', {
      class: 'chip', type: 'button',
      onclick: () => this.acciones.enviar({ accion: s.accion, curso: s.curso, documento: s.documento, para: s.para, etiqueta: s.etiqueta }),
    }, s.etiqueta)));
  }

  #bloque(b) {
    const enviar = this.acciones.enviar;
    const verInfo = (id, etiqueta) => enviar({ accion: 'info', documento: id, etiqueta: etiqueta ?? this.acciones.docPorId(id)?.titulo ?? 'Ver información' });
    switch (b.tipo) {
      case 'texto': return h('p', { class: 'burbuja' }, b.texto);
      case 'aviso': return h('p', { class: 'aviso' }, b.texto);
      case 'resumen': return K.tarjetaResumen(b.periodo, b.foco, {
        agenda: b.agenda,
        onCurso: (c) => c && enviar({ accion: 'curso', curso: c.codigo, etiqueta: `¿Cómo voy en ${c.nombre}?` }),
        onAgenda: () => enviar({ accion: 'agenda', etiqueta: '¿Qué tengo pendiente en el periodo?' }),
      });
      case 'acciones-curso': return K.tarjetaAccionesCurso(b, {
        onAccion: (a) => enviar({ accion: a.accion, curso: a.accion === 'resumen' ? undefined : b.curso.codigo, documento: a.documento, para: a.para, etiqueta: a.etiqueta }),
      });
      case 'agenda': return K.tarjetaAgenda(b, { onItem: (e) => enviar({ accion: 'curso-evaluaciones', curso: e.cursoCodigo, etiqueta: `¿Qué me falta rendir en ${e.cursoNombre}?` }) });
      case 'plan': return K.tarjetaPlan(b, { clave: `${this.acciones.guardado}.plan.${b.curso.codigo}` });
      case 'silabo': return K.tarjetaSilabo(b);
      case 'borrador': return K.tarjetaBorrador(b, { onAula: () => verInfo('aula-virtual') });
      case 'tramites': return K.tarjetaTramites(b.tramites, this.acciones.docPorId, { onVer: (t, doc) => verInfo(t.documento, doc?.titulo) });
      case 'menu': return K.menuTemas(b.categorias, { onPregunta: (o) => enviar(pedidoDeOpcion(o)) });
      case 'ficha-tramite': return K.tarjetaFichaTramite(b.doc);
      case 'contactos': return K.tarjetaContactos(b.canales, { soloBienestar: b.soloBienestar, programa: b.programa, onInfo: (id) => verInfo(id), onAccion: (p) => enviar(p) });
      case 'cita': return K.tarjetaCita(b, { onEnviar: (d) => this.#registrar(d) });
      case 'solicitud': return K.tarjetaSolicitud(b, { onEnviar: (d) => this.#registrar(d) });
      case 'mis-solicitudes': return K.tarjetaMisSolicitudes(b.lista);
      case 'estudio': return K.tarjetaEstudio(b, { onTema: (t) => enviar({ accion: 'curso-tema', curso: b.curso.codigo, para: t, etiqueta: `Explícame «${t}»` }) });
      case 'tema': return K.tarjetaTema(b);
      case 'lineas-ayuda': return K.tarjetaLineasAyuda(b.lineas);
      case 'notas': return K.tarjetaNotas(b.periodo, { onVerPanel: this.acciones.abrirPanel });
      case 'reforzar': return K.tarjetaReforzar(b.cursos, { onPlan: (c) => enviar({ accion: 'curso', curso: c.codigo, etiqueta: `Plan de mejora para ${c.nombre}` }) });
      case 'recomendaciones': return K.tarjetaRecomendaciones(b.items);
      case 'curso': return K.tarjetaCurso(b.curso, b.notaMinima);
      case 'historial': return K.tarjetaHistorial(b.periodos);
      case 'reporte': return K.tarjetaReporte(b, { onEnviar: () => enviar({ accion: 'enviar-reporte', etiqueta: 'Sí, envíalo' }) });
      default: return null;
    }
  }

  /** Envía una cita o solicitud (la guarda la app) y celebra con un sonido y un aviso. */
  #registrar(datos) {
    const s = this.acciones.registrarSolicitud?.(datos);
    if (s) { sonar('exito'); this.avisar(`Solicitud ${s.id} enviada`); }
    return s;
  }

  #bajar() {
    requestAnimationFrame(() => { this.historial.scrollTop = this.historial.scrollHeight; });
  }

  enfocar() { this.entrada.focus(); }
}
