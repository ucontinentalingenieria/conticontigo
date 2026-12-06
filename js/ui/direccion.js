// PANEL DE DIRECCIÓN DE PROGRAMA (y vista general para la jefatura).
//
// Qué muestra:
//   · «Qué consultan»: temas, trámites y días de uso de los estudiantes de la carrera. Cifras SIMULADAS;
//     en producción salen de registros ANÓNIMOS (sin nombres, códigos, correos ni notas).
//   · «Citas y solicitudes»: la bandeja de lo que los estudiantes pidieron (cita por Google Meet,
//     Programa académico, Mesa de ayuda). Aquí SÍ va el nombre y el código: el estudiante pidió ser atendido
//     y se le avisó antes de enviar. En el prototipo se leen de este navegador.
//   · «Chat en vivo»: lo que se habilitará más adelante («Hablar con una persona» atendido por la dirección).
//
// Acceso real: inicio de sesión con Google + rol «director de programa» validado en el servidor;
// cada director ve SOLO su carrera. La jefatura ve todas.

import { h, icono, limpiar, contarCifras } from './dom.js';
import { PROGRAMAS } from '../datos/mock/programas.js';
import { FuenteMock } from '../datos/fuente-datos.js';
import { RegistroSolicitudes, TIPOS_SOLICITUD, ESTADOS_SOLICITUD } from '../servicio/solicitudes.js';
import { horariosDisponibles } from '../motor/citas.js';
import { sonar } from './sonidos.js';

const TODAS = '';
const CLAVE_CARRERA = 'aa.direccion.carrera';

// ---- Cifras SIMULADAS (deterministas por carrera: siempre las mismas para la demo) ----
const BASE = {
  temas: [['Notas y cómo voy', 31], ['Trámites (ContiGuía)', 24], ['Estudiar con el asistente', 18], ['Próximas evaluaciones', 12], ['Citas y atención', 8], ['Bienestar y contacto', 7]],
  tramites: [['Evaluación sustitutoria', 96], ['Reprogramación de evaluaciones', 71], ['Entrar al aula virtual', 58], ['Constancia de estudios', 40], ['Retiro de un curso', 22]],
  dias: [['Lun', 210], ['Mar', 245], ['Mié', 198], ['Jue', 230], ['Vie', 160], ['Sáb', 82], ['Dom', 115]],
  preguntas: ['¿Puedo cambiar de NRC a mitad del periodo?', '¿Cómo pido una carta de presentación para prácticas?', '¿Cuándo publican los horarios del próximo periodo?'],
};

const semilla = (texto) => [...texto].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

function simulado(carrera) {
  if (!carrera) {
    return { conversaciones: 1240, estudiantes: 860, sirvio: 87, derivadas: 9, sinRespuesta: 4, citas: 64, ...BASE };
  }
  const s = semilla(carrera);
  const f = 0.04 + (s % 9) / 100; // cada carrera, una parte del total
  const ajustar = (lista, k) => lista.map(([t, n], i) => [t, Math.max(1, Math.round(n * f * (0.8 + ((s >> (i + k)) % 5) / 10)))]);
  // Temas: porcentajes que suman 100.
  const pesos = BASE.temas.map(([t, p], i) => [t, p * (0.75 + ((s >> i) % 6) / 10)]);
  const total = pesos.reduce((a, [, p]) => a + p, 0);
  const temas = pesos.map(([t, p]) => [t, Math.round((p / total) * 100)]);
  temas[0][1] += 100 - temas.reduce((a, [, p]) => a + p, 0);
  return {
    conversaciones: Math.round(1240 * f),
    estudiantes: Math.round(860 * f),
    sirvio: 82 + (s % 11),
    derivadas: 6 + (s % 7),
    sinRespuesta: 2 + (s % 5),
    citas: 3 + (s % 9),
    temas: temas.sort((a, b) => b[1] - a[1]),
    tramites: ajustar(BASE.tramites, 1).sort((a, b) => b[1] - a[1]),
    dias: ajustar(BASE.dias, 2),
    preguntas: [BASE.preguntas[s % BASE.preguntas.length]],
  };
}

/**
 * @param {HTMLElement} raiz
 * @param {{ volver: () => void }} opciones
 */
export function dibujarDireccion(raiz, { volver }) {
  let carrera = sessionStorage.getItem(CLAVE_CARRERA) ?? TODAS;
  let pestana = 'consultas';
  let filtro = 'por-atender';

  const selector = h('select', { class: 'formulario__select direccion__selector', id: 'direccion-carrera', onchange: (ev) => { carrera = ev.target.value; sessionStorage.setItem(CLAVE_CARRERA, carrera); pintar(); } },
    h('option', { value: TODAS }, 'Todas las carreras (jefatura)'),
    PROGRAMAS.map((p) => h('option', { value: p }, p)));
  selector.value = carrera;

  const titulo = h('h1', { class: 'titular titular--l' });
  const subtitulo = h('p', { class: 'indicadores__periodo' });
  const pestanas = h('div', { class: 'pestanas', role: 'tablist', 'aria-label': 'Secciones del panel' });
  const contenido = h('div', { class: 'direccion__contenido', role: 'tabpanel' });

  limpiar(raiz).append(h('main', { class: 'indicadores direccion' },
    h('header', { class: 'indicadores__cabecera' },
      h('div', {},
        h('p', { class: 'antetitulo' }, 'Asistente académico · Panel de dirección de programa'),
        titulo, subtitulo),
      h('div', { class: 'direccion__controles' },
        h('label', { class: 'direccion__etiqueta', for: 'direccion-carrera' }, 'Carrera'),
        selector,
        h('button', { class: 'boton boton--claro boton--s', type: 'button', onclick: volver }, icono('salir', 'icono icono--s'), 'Volver al prototipo'))),
    h('p', { class: 'aviso indicadores__aviso' },
      'Prototipo: cifras SIMULADAS y solicitudes guardadas solo en este navegador. En producción, cada director ingresa con Google y ve solo su carrera; ',
      'las cifras salen de registros anónimos (sin nombres, códigos, correos ni notas).'),
    pestanas, contenido));

  // Si un estudiante envía una solicitud en otra pestaña, la bandeja se actualiza sola (evento del navegador, sin consultas).
  const alCambiar = (ev) => {
    if (ev.key !== 'aa.solicitudes') return;
    if (!document.body.contains(contenido)) return window.removeEventListener('storage', alCambiar);
    sonar('aviso');
    pintar();
  };
  window.addEventListener('storage', alCambiar);

  pintar();

  function pintar() {
    titulo.replaceChildren(h('span', { class: 'bloque' }, carrera || 'Todas las carreras'));
    subtitulo.textContent = carrera
      ? 'Modalidad A Distancia · Semana del 30 de noviembre al 6 de diciembre de 2026'
      : 'Modalidad A Distancia · 16 carreras · Semana del 30 de noviembre al 6 de diciembre de 2026';
    const porAtender = RegistroSolicitudes.delPrograma(carrera).filter((s) => s.estado !== ESTADOS_SOLICITUD.ATENDIDA && s.estado !== ESTADOS_SOLICITUD.CONFIRMADA).length;
    const tabs = [
      ['consultas', 'Qué consultan', 'panel'],
      ['solicitudes', `Citas y solicitudes${porAtender ? ` (${porAtender})` : ''}`, 'bandeja'],
      ['chat', 'Chat en vivo', 'mensaje'],
    ];
    pestanas.replaceChildren(...tabs.map(([id, texto, ic]) => h('button', {
      class: `pestana${pestana === id ? ' is-activa' : ''}`, type: 'button', role: 'tab', 'aria-selected': String(pestana === id),
      onclick: () => { pestana = id; pintar(); },
    }, icono(ic, 'icono icono--s'), texto)));
    limpiar(contenido);
    if (pestana === 'consultas') contenido.append(...vistaConsultas());
    if (pestana === 'solicitudes') contenido.append(...vistaSolicitudes());
    if (pestana === 'chat') contenido.append(...vistaChat());
    contarCifras(contenido, 700);
  }

  // ---------- Qué consultan ----------
  function vistaConsultas() {
    const s = simulado(carrera);
    const maxDia = Math.max(...s.dias.map(([, n]) => n));
    const maxTramite = Math.max(...s.tramites.map(([, n]) => n));
    const cifras = [
      { valor: s.conversaciones, texto: 'Conversaciones' },
      { valor: s.estudiantes, texto: 'Estudiantes que lo usaron' },
      { valor: s.sirvio, unidad: '%', texto: 'Dijeron que les sirvió', detalle: 'De quienes votaron «¿Te sirvió?»' },
      { valor: s.derivadas, unidad: '%', texto: 'Pasaron a una persona', detalle: 'CAS, docente o dirección de programa' },
      { valor: s.citas, texto: 'Citas pedidas', detalle: 'Docente o dirección, por Google Meet' },
      { valor: s.sinRespuesta, unidad: '%', texto: 'Sin respuesta en las fuentes', detalle: 'El asistente no adivinó y derivó' },
    ];
    return [
      h('dl', { class: 'indicadores__cifras' }, cifras.map((c) => h('div', { class: 'kpi' },
        h('dt', {}, c.texto),
        h('dd', {}, h('span', { 'data-contar': '' }, String(c.valor)), c.unidad ?? ''),
        c.detalle ? h('span', { class: 'kpi__detalle' }, c.detalle) : null))),
      h('div', { class: 'indicadores__grilla' },
        tarjeta('Qué consultan los estudiantes', h('ul', { class: 'barras' }, s.temas.map(([t, pct]) => h('li', { class: 'barras__fila' },
          h('span', { class: 'barras__nombre' }, t),
          h('span', { class: 'barras__pista' }, h('span', { class: 'barras__relleno', style: { width: `${pct}%` } })),
          h('strong', {}, `${pct}%`))))),
        tarjeta('Trámites más consultados', h('ul', { class: 'barras' }, s.tramites.map(([t, n]) => h('li', { class: 'barras__fila' },
          h('span', { class: 'barras__nombre' }, t),
          h('span', { class: 'barras__pista' }, h('span', { class: 'barras__relleno barras__relleno--lila', style: { width: `${(n / maxTramite) * 100}%` } })),
          h('strong', {}, String(n)))))),
        tarjeta('Conversaciones por día', h('div', { class: 'columnas', role: 'img', 'aria-label': s.dias.map(([d, n]) => `${d} ${n}`).join(', ') }, s.dias.map(([d, n]) => h('div', { class: 'columnas__item' },
          h('span', { class: 'columnas__valor' }, String(n)),
          h('span', { class: 'columnas__pista' }, h('span', { class: 'columnas__relleno', style: { height: `${(n / maxDia) * 100}%` } })),
          h('span', { class: 'columnas__dia' }, d))))),
        tarjeta('Preguntas que no supo responder', h('div', { class: 'indicadores__texto' },
          h('p', {}, 'El asistente no inventa: estas consultas se derivaron a una persona. Sirven para ampliar la información oficial con el área responsable.'),
          h('ul', { class: 'lista-simple' }, s.preguntas.map((q) => h('li', {}, h('span', {}, q))))))),
      h('section', { class: 'tarjeta indicadores__privacidad' },
        h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Qué se registra y qué no')),
        h('div', { class: 'indicadores__dos' },
          h('div', {}, h('strong', {}, 'Se registra (anónimo)'), h('ul', {}, ['El tema de la consulta y la carrera', 'El voto «¿Te sirvió?»', 'Si se derivó a una persona', 'El tiempo de respuesta'].map((t) => h('li', {}, t)))),
          h('div', {}, h('strong', {}, 'No se registra'), h('ul', {}, ['Nombre, código ni correo en las cifras', 'Sus notas', 'El texto completo de la conversación'].map((t) => h('li', {}, t)))))),
    ];
  }

  // ---------- Citas y solicitudes ----------
  function vistaSolicitudes() {
    const todas = RegistroSolicitudes.delPrograma(carrera);
    const cerrada = (s) => s.estado === ESTADOS_SOLICITUD.ATENDIDA || s.estado === ESTADOS_SOLICITUD.CONFIRMADA;
    const lista = todas.filter((s) => (filtro === 'por-atender' ? !cerrada(s) : filtro === 'atendidas' ? cerrada(s) : true));
    const filtros = [['por-atender', 'Por atender'], ['atendidas', 'Confirmadas y atendidas'], ['todas', 'Todas']];
    return [
      h('div', { class: 'direccion__barra' },
        h('div', { class: 'filtros', role: 'group', 'aria-label': 'Filtrar solicitudes' }, filtros.map(([id, texto]) => h('button', {
          class: `filtro${filtro === id ? ' is-activo' : ''}`, type: 'button', 'aria-pressed': String(filtro === id),
          onclick: () => { filtro = id; pintar(); },
        }, texto, ` · ${todas.filter((s) => (id === 'por-atender' ? !cerrada(s) : id === 'atendidas' ? cerrada(s) : true)).length}`))),
        h('div', { class: 'direccion__barra-acciones' },
          h('button', { class: 'enlace', type: 'button', onclick: cargarEjemplos }, icono('documento', 'icono icono--s'), 'Cargar ejemplos ficticios'),
          todas.length ? h('button', { class: 'enlace enlace--gris', type: 'button', onclick: () => { RegistroSolicitudes.borrarTodo(); pintar(); } }, 'Vaciar bandeja') : null)),
      lista.length
        ? h('ul', { class: 'bandeja' }, lista.map(itemBandeja))
        : h('div', { class: 'tarjeta bandeja__vacia' },
          h('p', {}, h('strong', {}, todas.length ? 'No hay solicitudes en este filtro.' : 'Aún no hay solicitudes.')),
          h('p', {}, 'Para probarlo: entra como estudiante, pide «Quiero una cita con mi director» o «Mesa de ayuda», y vuelve aquí. También puedes cargar ejemplos ficticios.')),
      h('p', { class: 'nota-al-pie' }, 'Al confirmar una cita, en producción se crea el evento en Google Calendar con su enlace de Google Meet y llega al correo institucional del estudiante. Aquí el enlace es simulado.'),
    ];
  }

  function itemBandeja(s) {
    const t = TIPOS_SOLICITUD[s.tipo];
    const esCita = s.tipo.startsWith('cita');
    const zona = h('div', { class: 'bandeja__zona' });
    const cerrada = s.estado === ESTADOS_SOLICITUD.ATENDIDA || s.estado === ESTADOS_SOLICITUD.CONFIRMADA;
    const acciones = h('div', { class: 'bandeja__acciones' },
      esCita && !cerrada ? h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => confirmarCita(s) }, icono('video', 'icono icono--s'), 'Confirmar y crear Meet') : null,
      esCita && !cerrada ? h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => proponerHorario(s, zona) }, 'Proponer otro horario') : null,
      !esCita && !cerrada ? h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => responder(s, zona) }, 'Responder y marcar atendida') : null,
      esCita && cerrada && s.estado !== ESTADOS_SOLICITUD.ATENDIDA ? h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => actualizar(s.id, { estado: ESTADOS_SOLICITUD.ATENDIDA }, 'Cita marcada como atendida') }, 'Marcar como atendida') : null);
    return h('li', { class: `bandeja__item${cerrada ? ' is-cerrada' : ''}` },
      h('span', { class: 'tramite__icono' }, icono(esCita ? 'video' : s.tipo === 'mesa' ? 'soporte' : 'documento')),
      h('div', { class: 'bandeja__cuerpo' },
        h('div', { class: 'solicitud__fila' },
          h('strong', {}, `${s.id} · ${t?.titulo ?? s.tipo}`),
          h('span', { class: `etiqueta etiqueta--${cerrada ? 'va-bien' : 'requiere-atencion'}` }, s.estado)),
        h('dl', { class: 'bandeja__datos' },
          dato('Estudiante', `${s.estudiante.nombre} · ${s.estudiante.codigo}`),
          carrera ? null : dato('Carrera', s.estudiante.programa),
          s.curso ? dato('Curso', s.curso.nombre) : null,
          dato('Motivo', s.motivo),
          s.fechaTexto ? dato(esCita ? 'Horario pedido' : 'Fecha', `${s.fechaTexto}, ${s.hora}`) : null,
          s.detalle ? dato('Lo que escribió', s.detalle) : null,
          s.respuesta ? dato('Respuesta', s.respuesta) : null,
          s.enlace ? dato('Google Meet', s.enlace) : null),
        acciones, zona));
  }

  const dato = (k, v) => h('div', { class: 'bandeja__dato' }, h('dt', {}, k), h('dd', {}, v));

  function actualizar(id, cambios, mensaje) {
    RegistroSolicitudes.actualizar(id, cambios);
    sonar('exito');
    avisar(mensaje);
    pintar();
  }

  function confirmarCita(s) {
    // Enlace FICTICIO con forma de Google Meet (en producción lo genera Google Calendar).
    const n = semilla(s.id + s.estudiante.codigo).toString(36).padStart(3, 'x');
    const enlace = `meet.google.com/uc${n.slice(0, 1)}-${n}a-dis (simulado)`;
    actualizar(s.id, {
      estado: ESTADOS_SOLICITUD.CONFIRMADA,
      enlace,
      respuesta: `Te espero el ${s.fechaTexto}, ${s.hora} por Google Meet; el enlace llegará a tu correo institucional.`,
    }, `Cita ${s.id} confirmada`);
  }

  function proponerHorario(s, zona) {
    const opciones = horariosDisponibles(new Date().toISOString().slice(0, 10), s.tipo === 'cita-director' ? 'director' : 'docente', 3)
      .flatMap((d) => d.horas.map((hora) => ({ valor: `${d.fechaTexto}|${hora}`, texto: `${d.fechaTexto}, ${hora}` })));
    const elegir = h('select', { class: 'formulario__select', 'aria-label': 'Nuevo horario' }, opciones.map((o) => h('option', { value: o.valor }, o.texto)));
    limpiar(zona).append(h('div', { class: 'bandeja__formulario' },
      h('label', {}, 'Nuevo horario', elegir),
      h('div', { class: 'bandeja__acciones' },
        h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => {
          const [fechaTexto, hora] = elegir.value.split('|');
          actualizar(s.id, { estado: ESTADOS_SOLICITUD.OTRO_HORARIO, fechaTexto, hora, respuesta: `No puedo en el horario que pediste. ¿Te parece el ${fechaTexto}, ${hora}?` }, 'Nuevo horario enviado al estudiante');
        } }, 'Enviar propuesta'),
        h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => limpiar(zona) }, 'Cancelar'))));
    elegir.focus();
  }

  function responder(s, zona) {
    const texto = h('textarea', { class: 'formulario__texto', rows: '3', maxlength: '600', 'aria-label': 'Respuesta al estudiante', placeholder: 'Escribe la respuesta para el estudiante' });
    const error = h('p', { class: 'error', hidden: true }, 'Escribe una respuesta de al menos 10 caracteres.');
    limpiar(zona).append(h('div', { class: 'bandeja__formulario' },
      texto, error,
      h('div', { class: 'bandeja__acciones' },
        h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => {
          if (texto.value.trim().length < 10) { error.hidden = false; texto.focus(); return; }
          actualizar(s.id, { estado: ESTADOS_SOLICITUD.ATENDIDA, respuesta: texto.value.trim().slice(0, 600) }, `Solicitud ${s.id} atendida`);
        } }, 'Enviar respuesta'),
        h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => limpiar(zona) }, 'Cancelar'))));
    texto.focus();
  }

  async function cargarEjemplos() {
    // Solo estudiantes FICTICIOS del prototipo.
    const cuentas = await new FuenteMock().cuentas();
    const de = (i) => cuentas[i % cuentas.length];
    const dias = horariosDisponibles(new Date().toISOString().slice(0, 10), 'director', 3);
    const ejemplos = [
      { tipo: 'cita-director', estudiante: de(0), motivo: 'Quiero revisar mis opciones en un curso', detalle: 'Tengo dudas sobre la evaluación sustitutoria.', fecha: dias[0].fecha, fechaTexto: dias[0].fechaTexto, hora: dias[0].horas[0] },
      { tipo: 'cita-docente', estudiante: de(1), curso: { codigo: 'ASUC01009', nombre: 'Matemática Superior' }, motivo: 'No entiendo un tema', detalle: 'Las formas indeterminadas de la unidad 2.', fecha: dias[1].fecha, fechaTexto: dias[1].fechaTexto, hora: dias[1].horas[1] ?? dias[1].horas[0] },
      { tipo: 'programa', estudiante: de(2), motivo: 'Evaluaciones y notas', detalle: 'No veo registrada mi nota del producto académico 2.' },
      { tipo: 'mesa', estudiante: de(3), motivo: 'No puedo entrar al aula virtual', detalle: 'Me sale un error al abrir el foro de la unidad 4.' },
    ];
    for (const e of ejemplos) RegistroSolicitudes.crear(e);
    filtro = 'por-atender';
    avisar('Se cargaron 4 solicitudes de ejemplo (ficticias)');
    pintar();
  }

  // ---------- Chat en vivo (próximamente) ----------
  function vistaChat() {
    return [
      h('section', { class: 'tarjeta' },
        h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Chat en vivo con la dirección de programa'), h('span', { class: 'etiqueta etiqueta--neutra' }, 'Próximamente')),
        h('div', { class: 'indicadores__texto' },
          h('p', {}, 'Cuando un estudiante elija «Hablar con una persona» en horario de atención, la conversación podrá pasar a la dirección de su carrera. El director verá el tema y el resumen que armó el asistente, y responderá desde este panel.'),
          h('ul', { class: 'lista-simple' }, [
            'Horario de atención y turnos por carrera (lo define cada dirección).',
            'Fuera de horario: el estudiante deja su consulta y se convierte en una solicitud de esta bandeja.',
            'Avisos al director por evento (sin consultas repetidas al servidor).',
            'La conversación queda en el registro de atención, no en las cifras anónimas.',
          ].map((t) => h('li', {}, h('span', {}, t)))))),
      h('section', { class: 'tarjeta chat-vivo', 'aria-label': 'Vista previa del chat en vivo (desactivado)' },
        h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Vista previa'), h('span', { class: 'etiqueta etiqueta--demo' }, 'Desactivado')),
        h('div', { class: 'chat-vivo__cuerpo' },
          h('p', { class: 'chat-vivo__mensaje' }, h('strong', {}, 'Estudiante (ficticio): '), 'Hola, quisiera conversar sobre mi evaluación sustitutoria.'),
          h('p', { class: 'chat-vivo__mensaje chat-vivo__mensaje--resumen' }, h('strong', {}, 'Resumen del asistente: '), 'Consulta sobre evaluación sustitutoria · 1 curso por reforzar · ya vio la ficha de ContiGuía.'),
          h('div', { class: 'chat-vivo__compositor' },
            h('input', { class: 'formulario__texto', type: 'text', disabled: true, placeholder: 'Responder al estudiante (próximamente)', 'aria-label': 'Responder (desactivado)' }),
            h('button', { class: 'boton boton--primario boton--s', type: 'button', disabled: true }, 'Enviar')))),
    ];
  }

  function avisar(texto) {
    document.querySelector('.aviso-flotante')?.remove();
    const el = h('div', { class: 'aviso-flotante', role: 'status' }, icono('check', 'icono icono--s'), texto);
    document.body.append(el);
    setTimeout(() => el.remove(), 2600);
  }
}

function tarjeta(titulo, cuerpo) {
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, titulo)),
    cuerpo);
}
