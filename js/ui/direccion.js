// PANEL DE DIRECCIÓN DE PROGRAMA (directores de programa; la jefatura ve todas las carreras).
//
// Pestañas:
//   · Resumen: lo que hay que atender primero, próximas citas y tendencias de la semana.
//   · Bandeja: citas y solicitudes de la carrera (buscar, filtrar, asignar, responder, confirmar, exportar).
//   · Agenda: las citas por Google Meet de los próximos días hábiles.
//   · Avisos: mensajes generales para los estudiantes de la carrera (llegan a su campana).
//   · Qué consultan: cifras SIMULADAS y anónimas (en producción, registros sin nombres, códigos, correos ni notas).
//   · Chat en vivo: próximamente.
//
// La bandeja SÍ muestra nombre y código: el estudiante pidió ser atendido y se le avisó antes de enviar.
// Acceso real: Google + rol de dirección validado en el servidor; cada director ve SOLO su carrera.

import { h, icono, limpiar, contarCifras, mosaico } from './dom.js';
import { PROGRAMAS } from '../datos/mock/programas.js';
import { FuenteMock } from '../datos/fuente-datos.js';
import { RegistroSolicitudes, TIPOS_SOLICITUD, ESTADOS_SOLICITUD } from '../servicio/solicitudes.js';
import { Comunicados, LIMITES_COMUNICADO } from '../servicio/comunicados.js';
import { horariosDisponibles } from '../motor/citas.js';
import { sonar } from './sonidos.js';

const E = ESTADOS_SOLICITUD;
const SEMANA = 'Semana del 30 de noviembre al 6 de diciembre de 2026';
const hoyISO = () => new Date().toISOString().slice(0, 10);
const cerrada = (s) => s.estado === E.ATENDIDA || s.estado === E.CONFIRMADA;
const urgente = (s) => /urgente/i.test(s.motivo ?? '');
const esCita = (s) => s.tipo.startsWith('cita');

// ---------------- Cifras SIMULADAS (deterministas por carrera) ----------------
const BASE = {
  temas: [['Notas y cómo voy', 31], ['Trámites (ContiGuía)', 24], ['Estudiar con el asistente', 18], ['Próximas evaluaciones', 12], ['Citas y atención', 8], ['Bienestar y contacto', 7]],
  tramites: [['Evaluación sustitutoria', 96], ['Reprogramación de evaluaciones', 71], ['Entrar al aula virtual', 58], ['Constancia de estudios', 40], ['Retiro de un curso', 22]],
  dias: [['Lun', 210], ['Mar', 245], ['Mié', 198], ['Jue', 230], ['Vie', 160], ['Sáb', 82], ['Dom', 115]],
  preguntas: ['¿Puedo cambiar de NRC a mitad del periodo?', '¿Cómo pido una carta de presentación para prácticas?', '¿Cuándo publican los horarios del próximo periodo?'],
  cursos: ['Matemática Superior', 'Comunicación Efectiva', 'Estadística General', 'Ética y Ciudadanía', 'Metodología de la Investigación', 'Fundamentos de Contabilidad', 'Introducción a la Programación'],
  crecen: [['Evaluación final y sustitutoria', 'Se acerca la semana 8'], ['Foro formativo de la Unidad 4', 'Vence el domingo'], ['Citas con la dirección', 'Más pedidos que la semana pasada']],
};
const semilla = (texto) => [...texto].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

function simulado(carrera) {
  const s = semilla(carrera || 'todas');
  const f = carrera ? 0.04 + (s % 9) / 100 : 1;
  const ajustar = (lista, k) => lista.map(([t, n], i) => [t, Math.max(1, Math.round(n * f * (carrera ? 0.8 + ((s >> (i + k)) % 5) / 10 : 1)))]);
  const pesos = BASE.temas.map(([t, p], i) => [t, carrera ? p * (0.75 + ((s >> i) % 6) / 10) : p]);
  const total = pesos.reduce((a, [, p]) => a + p, 0);
  const temas = pesos.map(([t, p]) => [t, Math.round((p / total) * 100)]);
  temas[0][1] += 100 - temas.reduce((a, [, p]) => a + p, 0);
  const cursos = [...BASE.cursos].sort((a, b) => semilla(a + carrera) - semilla(b + carrera)).slice(0, 4)
    .map((c, i) => [c, Math.round((40 - i * 7) * f * (carrera ? 1 : 0.2)) + 3]);
  return {
    conversaciones: Math.round(1240 * f),
    estudiantes: Math.round(860 * f),
    sirvio: carrera ? 82 + (s % 11) : 87,
    derivadas: carrera ? 6 + (s % 7) : 9,
    sinRespuesta: carrera ? 2 + (s % 5) : 4,
    citas: carrera ? 3 + (s % 9) : 64,
    respuestaHoras: carrera ? 3 + (s % 6) : 5,
    temas: temas.sort((a, b) => b[1] - a[1]),
    tramites: ajustar(BASE.tramites, 1).sort((a, b) => b[1] - a[1]),
    dias: ajustar(BASE.dias, 2),
    preguntas: carrera ? [BASE.preguntas[s % BASE.preguntas.length]] : BASE.preguntas,
    cursos,
    crecen: BASE.crecen.map(([t, d], i) => [t, d, 12 + ((s >> i) % 30)]),
  };
}

/** «hace 5 min», «hace 3 h», «hace 2 días». */
function hace(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const horas = Math.round(min / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.round(horas / 24);
  return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

const RESPUESTAS_RAPIDAS = {
  programa: [
    'Revisamos tu caso y lo derivamos a Registros Académicos. Te escribirán a tu correo institucional.',
    'Necesitamos un dato más: responde con el NRC del curso y el nombre de la evaluación.',
    'Tu solicitud quedó atendida. Si necesitas algo más, escríbenos por este medio.',
  ],
  mesa: [
    'Restablecimos tu acceso. Vuelve a ingresar al aula virtual en unos minutos.',
    'Registramos tu caso en el Centro de Ayuda con prioridad; te escribirán a tu correo institucional.',
    'Prueba desde otro navegador y borra el historial. Si sigue igual, responde a este mensaje.',
  ],
};
const ASIGNABLES = ['Dirección de programa', 'Docente del curso', 'Registros Académicos', 'Mesa de ayuda'];

/**
 * @param {HTMLElement} raiz
 * @param {{ sesion: { cargo: string, carrera: string }, salir: () => void }} o
 */
export function dibujarDireccion(raiz, { sesion, salir }) {
  const jefatura = !sesion.carrera;
  let carrera = sesion.carrera;
  let pestana = 'resumen';
  const bandeja = { filtro: 'por-atender', tipo: 'todos', buscar: '', resaltar: null };

  const titulo = h('h1', { class: 'titular titular--l' });
  const subtitulo = h('p', { class: 'indicadores__periodo' });
  const pestanas = h('div', { class: 'pestanas', role: 'tablist', 'aria-label': 'Secciones del panel' });
  const contenido = h('div', { class: 'direccion__contenido', role: 'tabpanel' });
  const selector = jefatura
    ? h('select', { class: 'formulario__select direccion__selector', id: 'direccion-carrera', 'aria-label': 'Carrera', onchange: (ev) => { carrera = ev.target.value; pintar(); } },
      h('option', { value: '' }, 'Todas las carreras'), PROGRAMAS.map((p) => h('option', { value: p }, p)))
    : null;

  limpiar(raiz).append(h('main', { class: 'indicadores direccion' },
    h('header', { class: 'indicadores__cabecera direccion__cabecera' },
      mosaico({ columnas: 8, filas: 3, semilla: semilla(sesion.carrera || 'jefatura'), clase: 'mosaico direccion__mosaico' }),
      h('div', { class: 'direccion__identidad' },
        h('p', { class: 'antetitulo' }, `Panel de dirección · ${sesion.cargo}`),
        titulo, subtitulo),
      h('div', { class: 'direccion__controles' },
        selector,
        h('span', { class: 'usuario' }, h('span', { class: 'usuario__inicial', 'aria-hidden': 'true' }, 'D'), h('span', { class: 'usuario__nombre' }, jefatura ? 'Jefatura (prueba)' : 'Dirección (prueba)')),
        h('button', { class: 'boton boton--claro boton--s', type: 'button', onclick: salir }, icono('salir', 'icono icono--s'), 'Cerrar sesión'))),
    h('p', { class: 'aviso indicadores__aviso' },
      'Prototipo: datos ficticios y guardados solo en este navegador. En producción, cada director ingresa con Google y ve solo su carrera; las cifras de uso salen de registros anónimos.'),
    pestanas, contenido));

  // Si un estudiante envía algo en otra pestaña, el panel se actualiza solo (evento del navegador, sin consultas).
  const alCambiar = (ev) => {
    if (ev.key !== 'aa.solicitudes') return;
    if (!document.body.contains(contenido)) return window.removeEventListener('storage', alCambiar);
    sonar('aviso');
    avisar('Llegó una solicitud nueva');
    pintar();
  };
  window.addEventListener('storage', alCambiar);
  pintar();

  // ---------------------------------------------------------------------------
  function pintar() {
    titulo.replaceChildren(h('span', { class: 'bloque' }, carrera || 'Todas las carreras'));
    subtitulo.textContent = `Modalidad A Distancia · ${carrera ? '' : '16 carreras · '}${SEMANA}`;
    const porAtender = RegistroSolicitudes.delPrograma(carrera).filter((s) => !cerrada(s)).length;
    const tabs = [
      ['resumen', 'Resumen', 'panel'],
      ['bandeja', 'Bandeja', 'bandeja', porAtender],
      ['agenda', 'Agenda de citas', 'calendario'],
      ['avisos', 'Avisos a estudiantes', 'campana'],
      ['consultas', 'Qué consultan', 'buscar'],
      ['chat', 'Chat en vivo', 'mensaje'],
    ];
    pestanas.replaceChildren(...tabs.map(([id, texto, ic, n]) => h('button', {
      class: `pestana${pestana === id ? ' is-activa' : ''}`, type: 'button', role: 'tab', 'aria-selected': String(pestana === id),
      onclick: () => { pestana = id; pintar(); },
    }, icono(ic, 'icono icono--s'), texto, n ? h('span', { class: 'pestana__numero' }, String(n)) : null)));
    const vistas = { resumen: vistaResumen, bandeja: vistaBandeja, agenda: vistaAgenda, avisos: vistaAvisos, consultas: vistaConsultas, chat: vistaChat };
    limpiar(contenido).append(...vistas[pestana]());
    contarCifras(contenido, 700);
    pestanas.querySelector('.is-activa')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (bandeja.resaltar) {
      const el = contenido.querySelector(`[data-id="${bandeja.resaltar}"]`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el?.classList.add('is-resaltado');
      bandeja.resaltar = null;
    }
  }

  const irA = (id) => { pestana = 'bandeja'; bandeja.filtro = 'todas'; bandeja.tipo = 'todos'; bandeja.buscar = ''; bandeja.resaltar = id; pintar(); };

  // ---------------------------- Resumen ----------------------------
  function vistaResumen() {
    const todas = RegistroSolicitudes.delPrograma(carrera);
    const pendientes = todas.filter((s) => !cerrada(s));
    const confirmadas = todas.filter((s) => s.estado === E.CONFIRMADA && esCita(s)).sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''));
    const primero = [...pendientes].sort((a, b) => Number(urgente(b)) - Number(urgente(a)) || a.creada.localeCompare(b.creada)).slice(0, 4);
    const sim = simulado(carrera);
    const kpi = (valor, texto, detalle, tono) => h('div', { class: `kpi kpi--${tono}` },
      h('dt', {}, texto), h('dd', {}, h('span', { 'data-contar': '' }, String(valor))), detalle ? h('span', { class: 'kpi__detalle' }, detalle) : null);
    return [
      h('dl', { class: 'indicadores__cifras resumen__cifras' },
        kpi(pendientes.length, 'Por atender', 'Citas y solicitudes abiertas', 'rosado'),
        kpi(pendientes.filter(urgente).length, 'Marcadas como urgentes', 'El estudiante eligió «situación urgente»', 'morado'),
        kpi(confirmadas.length, 'Citas confirmadas', 'Por Google Meet', 'celeste'),
        h('div', { class: 'kpi kpi--lila' }, h('dt', {}, 'Tiempo de respuesta'), h('dd', {}, h('span', { 'data-contar': '' }, String(sim.respuestaHoras)), ' h'), h('span', { class: 'kpi__detalle' }, 'Mediana de la semana (simulada)'))),
      h('div', { class: 'indicadores__grilla' },
        tarjeta('Atiende primero', primero.length
          ? h('ul', { class: 'pendientes' }, primero.map((s) => h('li', { class: `pendiente${urgente(s) ? ' pendiente--urgente' : ''}` },
            h('span', { class: 'tramite__icono' }, icono(esCita(s) ? 'video' : s.tipo === 'mesa' ? 'soporte' : 'documento')),
            h('div', { class: 'pendiente__texto' },
              h('strong', {}, `${s.id} · ${TIPOS_SOLICITUD[s.tipo]?.titulo ?? s.tipo}`),
              h('span', {}, `${s.estudiante.nombre} · ${s.motivo} · ${hace(s.creada)}`)),
            urgente(s) ? h('span', { class: 'etiqueta etiqueta--requiere-atencion' }, 'Urgente') : null,
            h('button', { class: 'boton boton--secundario boton--s', type: 'button', onclick: () => irA(s.id) }, 'Atender'))))
          : vacio('No hay nada pendiente. ', h('button', { class: 'enlace', type: 'button', onclick: cargarEjemplos }, 'Cargar ejemplos ficticios'))),
        tarjeta('Próximas citas', confirmadas.length
          ? h('ul', { class: 'lista-simple' }, confirmadas.slice(0, 5).map((s) => h('li', {},
            h('span', {}, h('strong', {}, `${s.fechaTexto}, ${s.hora}`), h('br'), h('small', {}, `${s.estudiante.nombre} · ${s.curso?.nombre ?? s.motivo}`)),
            h('span', { class: 'etiqueta etiqueta--va-bien' }, icono('video', 'icono icono--s'), ' Meet'))))
          : vacio('Aún no hay citas confirmadas. Confírmalas desde la bandeja.')),
        tarjeta('Lo que más crece esta semana', h('ul', { class: 'crecen' }, sim.crecen.map(([t, d, pct]) => h('li', {},
          h('span', { class: 'crecen__flecha', 'aria-hidden': 'true' }, '▲'),
          h('span', { class: 'crecen__texto' }, h('strong', {}, t), h('small', {}, d)),
          h('strong', { class: 'crecen__valor' }, `+${pct}%`)))), 'Simulado'),
        tarjeta('Cursos con más consultas', h('ul', { class: 'barras' }, sim.cursos.map(([c, n]) => h('li', { class: 'barras__fila' },
          h('span', { class: 'barras__nombre' }, c),
          h('span', { class: 'barras__pista' }, h('span', { class: 'barras__relleno barras__relleno--celeste', style: { width: `${(n / sim.cursos[0][1]) * 100}%` } })),
          h('strong', {}, String(n))))), 'Simulado')),
    ];
  }

  // ---------------------------- Bandeja ----------------------------
  function vistaBandeja() {
    const todas = RegistroSolicitudes.delPrograma(carrera);
    const q = bandeja.buscar.trim().toLowerCase();
    const pasaEstado = (s, f) => (f === 'por-atender' ? !cerrada(s) : f === 'atendidas' ? cerrada(s) : true);
    const pasaTipo = (s) => bandeja.tipo === 'todos' || (bandeja.tipo === 'citas' ? esCita(s) : s.tipo === bandeja.tipo);
    const pasaBusqueda = (s) => !q || [s.id, s.estudiante.nombre, s.estudiante.codigo, s.motivo, s.curso?.nombre].filter(Boolean).some((x) => x.toLowerCase().includes(q));
    const lista = todas.filter((s) => pasaEstado(s, bandeja.filtro) && pasaTipo(s) && pasaBusqueda(s))
      .sort((a, b) => Number(urgente(b) && !cerrada(b)) - Number(urgente(a) && !cerrada(a)) || b.creada.localeCompare(a.creada));

    const buscar = h('input', { class: 'formulario__texto bandeja__buscar', type: 'search', placeholder: 'Buscar por nombre, código o número', 'aria-label': 'Buscar en la bandeja', value: bandeja.buscar });
    buscar.addEventListener('input', () => { bandeja.buscar = buscar.value; const pos = buscar.selectionStart; pintar(); const nuevo = contenido.querySelector('.bandeja__buscar'); nuevo?.focus(); nuevo?.setSelectionRange(pos, pos); });
    const tipo = h('select', { class: 'formulario__select bandeja__tipo', 'aria-label': 'Tipo de solicitud', onchange: (ev) => { bandeja.tipo = ev.target.value; pintar(); } },
      [['todos', 'Todos los tipos'], ['citas', 'Citas'], ['programa', 'Programa académico'], ['mesa', 'Mesa de ayuda']].map(([v, t]) => h('option', { value: v, selected: bandeja.tipo === v }, t)));
    const filtros = [['por-atender', 'Por atender'], ['atendidas', 'Confirmadas y atendidas'], ['todas', 'Todas']];

    return [
      h('div', { class: 'direccion__barra' },
        h('div', { class: 'bandeja__busqueda' }, icono('buscar', 'icono icono--s'), buscar),
        tipo,
        h('div', { class: 'direccion__barra-acciones' },
          h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => exportar(lista) }, icono('documento', 'icono icono--s'), 'Descargar (CSV)'),
          h('button', { class: 'enlace', type: 'button', onclick: cargarEjemplos }, 'Cargar ejemplos ficticios'),
          todas.length ? h('button', { class: 'enlace enlace--gris', type: 'button', onclick: () => { RegistroSolicitudes.borrarTodo(); pintar(); } }, 'Vaciar') : null)),
      h('div', { class: 'filtros', role: 'group', 'aria-label': 'Filtrar por estado' }, filtros.map(([id, texto]) => h('button', {
        class: `filtro${bandeja.filtro === id ? ' is-activo' : ''}`, type: 'button', 'aria-pressed': String(bandeja.filtro === id),
        onclick: () => { bandeja.filtro = id; pintar(); },
      }, texto, h('span', { class: 'filtro__numero' }, String(todas.filter((s) => pasaEstado(s, id)).length))))),
      lista.length
        ? h('ul', { class: 'bandeja' }, lista.map(itemBandeja))
        : h('div', { class: 'tarjeta bandeja__vacia' },
          h('p', {}, h('strong', {}, todas.length ? 'No hay solicitudes con estos filtros.' : 'Aún no hay solicitudes.')),
          h('p', {}, 'Para probarlo: entra como estudiante en otra pestaña, pide «Quiero una cita con mi director» o «Mesa de ayuda», y vuelve aquí. O carga ejemplos ficticios.')),
      h('p', { class: 'nota-al-pie' }, 'Al confirmar una cita, en producción se crea el evento en Google Calendar con su enlace de Google Meet y llega al correo institucional del estudiante. Aquí el enlace es simulado. La descarga en producción quedará registrada y solo incluirá tu carrera.'),
    ];
  }

  function itemBandeja(s) {
    const t = TIPOS_SOLICITUD[s.tipo];
    const zona = h('div', { class: 'bandeja__zona' });
    const fin = cerrada(s);
    const asignar = h('select', { class: 'formulario__select bandeja__asignar', 'aria-label': `Asignar ${s.id}`, onchange: (ev) => { RegistroSolicitudes.actualizar(s.id, { asignado: ev.target.value }, { avisarEstudiante: false }); avisar(`${s.id} asignada a ${ev.target.value}`); } },
      ASIGNABLES.map((a) => h('option', { value: a, selected: (s.asignado ?? t?.destino) === a }, a)));
    const acciones = h('div', { class: 'bandeja__acciones' },
      esCita(s) && !fin ? h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => confirmarCita(s) }, icono('video', 'icono icono--s'), 'Confirmar y crear Meet') : null,
      esCita(s) && !fin ? h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => proponerHorario(s, zona) }, 'Proponer otro horario') : null,
      !esCita(s) && !fin ? h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => responder(s, zona) }, 'Responder') : null,
      esCita(s) && s.estado === E.CONFIRMADA ? h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => actualizar(s.id, { estado: E.ATENDIDA }, 'Cita marcada como atendida') }, 'Marcar como atendida') : null,
      h('label', { class: 'bandeja__asignado' }, 'Asignada a', asignar));
    return h('li', { class: `bandeja__item${fin ? ' is-cerrada' : ''}${urgente(s) && !fin ? ' is-urgente' : ''}`, 'data-id': s.id },
      h('span', { class: 'tramite__icono' }, icono(esCita(s) ? 'video' : s.tipo === 'mesa' ? 'soporte' : 'documento')),
      h('div', { class: 'bandeja__cuerpo' },
        h('div', { class: 'solicitud__fila' },
          h('strong', {}, `${s.id} · ${t?.titulo ?? s.tipo}`),
          h('span', { class: 'bandeja__etiquetas' },
            urgente(s) && !fin ? h('span', { class: 'etiqueta etiqueta--demo' }, 'Urgente') : null,
            h('span', { class: `etiqueta etiqueta--${fin ? 'va-bien' : 'requiere-atencion'}` }, s.estado))),
        h('span', { class: 'bandeja__tiempo' }, icono('reloj', 'icono icono--s'), ` Recibida ${hace(s.creada)}`),
        h('dl', { class: 'bandeja__datos' },
          dato('Estudiante', `${s.estudiante.nombre} · ${s.estudiante.codigo}`),
          carrera ? null : dato('Carrera', s.estudiante.programa),
          s.curso ? dato('Curso', s.curso.nombre) : null,
          dato('Motivo', s.motivo),
          s.fechaTexto ? dato(esCita(s) ? 'Horario' : 'Fecha', `${s.fechaTexto}, ${s.hora}`) : null,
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
    const n = semilla(s.id + s.estudiante.codigo).toString(36).padStart(4, 'x');
    actualizar(s.id, {
      estado: E.CONFIRMADA,
      enlace: `meet.google.com/uc${n.slice(0, 1)}-${n}-dis (simulado)`,
      respuesta: `Te espero el ${s.fechaTexto}, ${s.hora} por Google Meet; el enlace llegará a tu correo institucional.`,
    }, `Cita ${s.id} confirmada`);
  }

  function proponerHorario(s, zona) {
    const opciones = horariosDisponibles(hoyISO(), s.tipo === 'cita-director' ? 'director' : 'docente', 3)
      .flatMap((d) => d.horas.map((hora) => ({ valor: `${d.fecha}|${d.fechaTexto}|${hora}`, texto: `${d.fechaTexto}, ${hora}` })));
    const elegir = h('select', { class: 'formulario__select', 'aria-label': 'Nuevo horario' }, opciones.map((o) => h('option', { value: o.valor }, o.texto)));
    limpiar(zona).append(h('div', { class: 'bandeja__formulario' },
      h('label', {}, 'Nuevo horario', elegir),
      h('div', { class: 'bandeja__acciones' },
        h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => {
          const [fecha, fechaTexto, hora] = elegir.value.split('|');
          actualizar(s.id, { estado: E.OTRO_HORARIO, fecha, fechaTexto, hora, respuesta: `No puedo en el horario que pediste. Te propongo el ${fechaTexto}, ${hora}.` }, 'Nuevo horario enviado al estudiante');
        } }, 'Enviar propuesta'),
        h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => limpiar(zona) }, 'Cancelar'))));
    elegir.focus();
  }

  function responder(s, zona) {
    const texto = h('textarea', { class: 'formulario__texto', rows: '3', maxlength: '600', 'aria-label': 'Respuesta al estudiante', placeholder: 'Escribe la respuesta para el estudiante' });
    const error = h('p', { class: 'error', hidden: true }, 'Escribe una respuesta de al menos 10 caracteres.');
    const rapidas = RESPUESTAS_RAPIDAS[s.tipo] ?? [];
    limpiar(zona).append(h('div', { class: 'bandeja__formulario' },
      rapidas.length ? h('div', { class: 'rapidas' }, h('span', { class: 'acciones-curso__rotulo' }, 'Respuestas rápidas'),
        h('div', { class: 'rapidas__lista' }, rapidas.map((r) => h('button', { class: 'rapida', type: 'button', onclick: () => { texto.value = r; texto.focus(); } }, r)))) : null,
      texto, error,
      h('div', { class: 'bandeja__acciones' },
        h('button', { class: 'boton boton--primario boton--s', type: 'button', onclick: () => {
          if (texto.value.trim().length < 10) { error.hidden = false; texto.focus(); return; }
          actualizar(s.id, { estado: E.ATENDIDA, respuesta: texto.value.trim().slice(0, 600) }, `Solicitud ${s.id} atendida`);
        } }, 'Enviar y marcar atendida'),
        h('button', { class: 'boton boton--fantasma boton--s', type: 'button', onclick: () => limpiar(zona) }, 'Cancelar'))));
    texto.focus();
  }

  function exportar(lista) {
    if (!lista.length) return avisar('No hay filas para descargar');
    const col = ['id', 'tipo', 'estado', 'creada', 'codigo', 'estudiante', 'carrera', 'curso', 'motivo', 'horario', 'asignado'];
    const fila = (s) => [s.id, TIPOS_SOLICITUD[s.tipo]?.titulo, s.estado, s.creada, s.estudiante.codigo, s.estudiante.nombre, s.estudiante.programa, s.curso?.nombre ?? '', s.motivo, s.fechaTexto ? `${s.fechaTexto} ${s.hora}` : '', s.asignado ?? TIPOS_SOLICITUD[s.tipo]?.destino];
    const csv = [col, ...lista.map(fila)].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const a = h('a', { href: url, download: `solicitudes-${(carrera || 'todas').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    avisar(`Descarga lista: ${lista.length} ${lista.length === 1 ? 'fila' : 'filas'}`);
  }

  async function cargarEjemplos() {
    // Solo estudiantes FICTICIOS del prototipo; si hay carrera elegida, los ejemplos son de esa carrera.
    const cuentas = await new FuenteMock().cuentas();
    const de = (i) => ({ ...cuentas[i % cuentas.length], ...(carrera ? { programa: carrera } : {}) });
    const dias = horariosDisponibles(hoyISO(), 'director', 3);
    const d = (i, k = 0) => ({ fecha: dias[i].fecha, fechaTexto: dias[i].fechaTexto, hora: dias[i].horas[k] ?? dias[i].horas[0] });
    const ejemplos = [
      { tipo: 'cita-director', estudiante: de(0), motivo: 'Una situación urgente', detalle: 'Tengo un problema familiar y no sé si podré rendir la evaluación final.', ...d(0) },
      { tipo: 'cita-director', estudiante: de(4), motivo: 'Orientación académica', detalle: 'Quiero revisar mis opciones en un curso.', ...d(1, 1) },
      { tipo: 'cita-docente', estudiante: de(1), curso: { codigo: 'ASUC01009', nombre: 'Matemática Superior' }, motivo: 'No entiendo un tema', detalle: 'Las formas indeterminadas de la unidad 2.', ...d(1) },
      { tipo: 'programa', estudiante: de(2), motivo: 'Evaluaciones y notas', detalle: 'No veo registrada mi nota del producto académico 2.' },
      { tipo: 'mesa', estudiante: de(3), motivo: 'No puedo entrar al aula virtual', detalle: 'Me sale un error al abrir el foro de la unidad 4.' },
    ];
    const creadas = ejemplos.map((e) => RegistroSolicitudes.crear(e));
    // Una ya confirmada, para que la agenda tenga algo que mostrar.
    const s = creadas[1];
    RegistroSolicitudes.actualizar(s.id, { estado: E.CONFIRMADA, enlace: 'meet.google.com/uc0-demo-dis (simulado)', respuesta: `Te espero el ${s.fechaTexto}, ${s.hora} por Google Meet.` }, { avisarEstudiante: false });
    bandeja.filtro = 'por-atender';
    avisar('Se cargaron 5 solicitudes de ejemplo (ficticias)');
    pintar();
  }

  // ---------------------------- Agenda ----------------------------
  function vistaAgenda() {
    const dias = horariosDisponibles(hoyISO(), 'director', 5);
    const citas = RegistroSolicitudes.delPrograma(carrera).filter((s) => esCita(s) && s.fecha && s.estado !== E.ATENDIDA);
    const enDia = (f) => citas.filter((s) => s.fecha === f).sort((a, b) => horaNum(a.hora) - horaNum(b.hora));
    const despues = citas.filter((s) => !dias.some((d) => d.fecha === s.fecha));
    return [
      h('p', { class: 'agenda-dir__leyenda' },
        h('span', { class: 'leyenda leyenda--confirmada' }, 'Confirmada'),
        h('span', { class: 'leyenda leyenda--pendiente' }, 'Por confirmar'),
        h('span', {}, 'Próximos 5 días hábiles. Toca una cita para atenderla.')),
      h('div', { class: 'agenda-dir' }, dias.map((d) => h('section', { class: `agenda-dir__dia${d.fecha === dias[0].fecha ? ' is-primero' : ''}` },
        h('header', { class: 'agenda-dir__cabecera' }, h('span', {}, d.diaCorto), h('strong', {}, String(d.dia))),
        h('div', { class: 'agenda-dir__citas' }, enDia(d.fecha).length
          ? enDia(d.fecha).map((s) => h('button', { class: `cita-dir${s.estado === E.CONFIRMADA ? ' cita-dir--confirmada' : ' cita-dir--pendiente'}`, type: 'button', onclick: () => irA(s.id) },
            h('strong', {}, s.hora), h('span', {}, s.estudiante.nombre), h('small', {}, s.curso?.nombre ?? s.motivo)))
          : h('span', { class: 'agenda-dir__libre' }, 'Sin citas'))))),
      despues.length ? tarjeta('En las próximas semanas', h('ul', { class: 'lista-simple' }, despues.map((s) => h('li', {}, h('span', {}, `${s.fechaTexto}, ${s.hora} · ${s.estudiante.nombre}`), h('span', { class: 'etiqueta etiqueta--neutra' }, s.estado))))) : null,
      h('p', { class: 'nota-al-pie' }, 'En producción, esta agenda se sincroniza con el Google Calendar de la dirección y del docente.'),
    ].filter(Boolean);
  }
  const horaNum = (t = '') => { const m = /(\d+):(\d+)\s*([ap])/.exec(t); if (!m) return 0; let n = Number(m[1]) % 12 + Number(m[2]) / 60; if (m[3] === 'p') n += 12; return n; };

  // ---------------------------- Avisos a estudiantes ----------------------------
  function vistaAvisos() {
    const para = h('select', { class: 'formulario__select', id: 'aviso-para', disabled: !jefatura },
      jefatura ? [h('option', { value: '' }, 'Todas las carreras'), PROGRAMAS.map((p) => h('option', { value: p, selected: p === carrera }, p))] : h('option', { value: carrera }, carrera));
    const tituloAviso = h('input', { class: 'formulario__texto', id: 'aviso-titulo', type: 'text', maxlength: String(LIMITES_COMUNICADO.titulo), placeholder: 'Ej.: Tutoría de repaso antes de la evaluación final' });
    const texto = h('textarea', { class: 'formulario__texto', id: 'aviso-texto', rows: '4', maxlength: String(LIMITES_COMUNICADO.texto), placeholder: 'Escribe el mensaje para tus estudiantes. Sin datos personales.' });
    const contador = h('span', { class: 'nota-al-pie' }, `0 de ${LIMITES_COMUNICADO.texto}`);
    const vTitulo = h('strong', { class: 'aviso-item__titulo' }, 'Título del aviso');
    const vTexto = h('span', { class: 'aviso-item__texto' }, 'Así verá el mensaje el estudiante en su campana.');
    const vista = h('div', { class: 'aviso-item aviso-item--comunicado aviso-previo' }, h('span', { class: 'aviso-item__tipo' }, 'Aviso de tu dirección'), vTitulo, vTexto);
    const actualizarVista = () => {
      vTitulo.textContent = tituloAviso.value.trim() || 'Título del aviso';
      vTexto.textContent = texto.value.trim() || 'Así verá el mensaje el estudiante en su campana.';
      contador.textContent = `${texto.value.length} de ${LIMITES_COMUNICADO.texto}`;
    };
    tituloAviso.addEventListener('input', actualizarVista);
    texto.addEventListener('input', actualizarVista);
    const error = h('p', { class: 'error', hidden: true }, 'Escribe un título (4 caracteres o más) y un mensaje (10 caracteres o más).');
    const enviados = Comunicados.deDireccion(carrera);
    return [
      h('div', { class: 'indicadores__grilla avisos-dir' },
        h('section', { class: 'tarjeta' },
          h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Nuevo aviso')),
          h('div', { class: 'formulario' },
            h('label', { class: 'campo-etiqueta', for: 'aviso-para' }, 'Para'), para,
            h('label', { class: 'campo-etiqueta', for: 'aviso-titulo' }, 'Título'), tituloAviso,
            h('label', { class: 'campo-etiqueta', for: 'aviso-texto' }, 'Mensaje'), texto, contador, error,
            h('button', { class: 'boton boton--primario', type: 'button', onclick: () => {
              const a = Comunicados.crear({ carrera: para.value, titulo: tituloAviso.value, texto: texto.value, autor: carrera ? `Dirección de ${carrera}` : 'Jefatura académica' });
              if (!a) { error.hidden = false; return; }
              sonar('exito');
              avisar(`Aviso ${a.id} enviado`);
              pintar();
            } }, icono('enviar', 'icono icono--s'), 'Enviar aviso'))),
        h('section', { class: 'tarjeta' },
          h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Vista previa')),
          h('div', { class: 'formulario' }, vista,
            h('p', { class: 'nota-al-pie' }, 'Llega a la campana de cada estudiante de la carrera la próxima vez que abra el asistente (o al instante, si lo tiene abierto en este navegador).')))),
      tarjeta(`Avisos enviados (${enviados.length})`, enviados.length
        ? h('ul', { class: 'lista-simple' }, enviados.map((a) => h('li', {},
          h('span', {}, h('strong', {}, a.titulo), h('br'), h('small', {}, `${a.id} · ${a.carrera || 'Todas las carreras'} · ${hace(a.creado)}`)),
          h('span', { class: 'etiqueta etiqueta--va-bien' }, 'Enviado'))))
        : vacio('Aún no enviaste avisos.')),
    ];
  }

  // ---------------------------- Qué consultan ----------------------------
  function vistaConsultas() {
    const s = simulado(carrera);
    const maxDia = Math.max(...s.dias.map(([, n]) => n));
    const maxTramite = Math.max(...s.tramites.map(([, n]) => n));
    const cifras = [
      { valor: s.conversaciones, texto: 'Conversaciones', tono: 'morado' },
      { valor: s.estudiantes, texto: 'Estudiantes que lo usaron', tono: 'lila' },
      { valor: s.sirvio, unidad: '%', texto: 'Dijeron que les sirvió', detalle: 'De quienes votaron «¿Te sirvió?»', tono: 'celeste' },
      { valor: s.derivadas, unidad: '%', texto: 'Pasaron a una persona', detalle: 'CAS, docente o dirección', tono: 'rosado' },
      { valor: s.citas, texto: 'Citas pedidas', detalle: 'Por Google Meet', tono: 'morado' },
      { valor: s.sinRespuesta, unidad: '%', texto: 'Sin respuesta en las fuentes', detalle: 'El asistente no adivinó y derivó', tono: 'lila' },
    ];
    return [
      h('p', { class: 'aviso' }, `Cifras SIMULADAS de la ${SEMANA.toLowerCase()}. En producción saldrán de registros anónimos.`),
      h('dl', { class: 'indicadores__cifras' }, cifras.map((c) => h('div', { class: `kpi kpi--${c.tono}` },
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

  // ---------------------------- Chat en vivo ----------------------------
  function vistaChat() {
    return [
      h('section', { class: 'tarjeta' },
        h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Chat en vivo con la dirección de programa'), h('span', { class: 'etiqueta etiqueta--neutra' }, 'Próximamente')),
        h('div', { class: 'indicadores__texto' },
          h('p', {}, 'Cuando un estudiante elija «Hablar con una persona» en horario de atención, la conversación podrá pasar a la dirección de su carrera. Verás el tema y el resumen que armó el asistente, y responderás desde este panel.'),
          h('ul', { class: 'lista-simple' }, [
            'Horario de atención y turnos por carrera (lo define cada dirección).',
            'Fuera de horario: el estudiante deja su consulta y llega a la bandeja.',
            'Avisos a la dirección por evento (sin consultas repetidas al servidor).',
            'La conversación queda en el registro de atención, no en las cifras anónimas.',
          ].map((t) => h('li', {}, h('span', {}, t)))))),
      h('section', { class: 'tarjeta chat-vivo', 'aria-label': 'Vista previa del chat en vivo (desactivado)' },
        h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, 'Vista previa'), h('span', { class: 'etiqueta etiqueta--demo' }, 'Desactivado')),
        h('div', { class: 'chat-vivo__cuerpo' },
          h('p', { class: 'chat-vivo__mensaje' }, h('strong', {}, 'Estudiante (ficticio): '), 'Hola, quisiera conversar sobre mi evaluación sustitutoria.'),
          h('p', { class: 'chat-vivo__mensaje chat-vivo__mensaje--resumen' }, h('strong', {}, 'Resumen del asistente: '), 'Consulta sobre evaluación sustitutoria · ya vio la ficha de ContiGuía.'),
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

function tarjeta(titulo, cuerpo, marca = null) {
  return h('section', { class: 'tarjeta' },
    h('header', { class: 'tarjeta__cabecera' }, h('span', { class: 'tarjeta__titulo' }, titulo), marca ? h('span', { class: 'etiqueta etiqueta--neutra' }, marca) : null),
    cuerpo);
}

const vacio = (...contenido) => h('p', { class: 'vacio' }, ...contenido);
