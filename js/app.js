// Arranque del prototipo. Aquí se eligen las piezas de cada capa:
//   datos      → FuenteMock          (integración: pasa al backend, que lee TI y el aula virtual)
//   servicio   → ServicioAcademico   (integración: ServicioRemoto → GET /api/yo/ficha)
//   asistente  → AsistenteLocal      (integración: AsistenteRemoto → backend → n8n)
// La interfaz (chat, panel, ingreso) es la misma en ambos casos.

import { FuenteMock } from './datos/fuente-datos.js';
import { ServicioAcademico } from './servicio/servicio-academico.js';
import { AsistenteLocal } from './asistente/asistente.js';
import { h, icono, limpiar } from './ui/dom.js';
import { Chat } from './ui/chat.js';
import { textoPensando } from './ui/agente.js';
import { dibujarPanel } from './ui/panel.js';
import { dibujarIngreso, abrirComoFunciona } from './ui/ingreso.js';
import { iniciarRecorrido, recorridoVisto } from './ui/recorrido.js';
import { dibujarDireccion } from './ui/direccion.js';
import { sonar } from './ui/sonidos.js';
import { alertasDe } from './motor/alertas.js';
import { RegistroSolicitudes } from './servicio/solicitudes.js';
import { Comunicados } from './servicio/comunicados.js';
import { saludoDelDia, fechaLarga } from './motor/formato.js';

const fuente = new FuenteMock();
const servicio = new ServicioAcademico(fuente);
const asistente = new AsistenteLocal(servicio);

const CLAVE_SESION = 'aa.sesion'; // en producción: cookie de sesión del servidor, nunca datos en el navegador
const CLAVE_DIRECCION = 'aa.direccion.sesion'; // perfil de prueba de dirección (en producción: rol validado en el servidor)
const sesionDireccion = () => { try { return JSON.parse(sessionStorage.getItem(CLAVE_DIRECCION) ?? 'null'); } catch { return null; } };
const raiz = document.getElementById('app');
const PAUSA_ESCRIBIENDO_MS = 450;

async function iniciar() {
  window.scrollTo(0, 0);
  const cuentas = await fuente.cuentas();
  const ingresar = (rol) => dibujarIngreso(raiz, { cuentas, onIngresar: entrar, onIngresarDireccion: entrarDireccion, rol });
  // Panel de dirección de programa: necesita su propio inicio de sesión (perfil de prueba).
  if (location.hash === '#direccion' || location.hash === '#indicadores') {
    const sesion = sesionDireccion();
    if (!sesion) return ingresar('direccion');
    return dibujarDireccion(raiz, { sesion, salir: salirDireccion });
  }
  const codigo = sessionStorage.getItem(CLAVE_SESION);
  if (codigo) return entrar(codigo);
  if (sesionDireccion()) { location.hash = '#direccion'; return; }
  ingresar('estudiante');
}

function entrarDireccion(sesion) {
  sessionStorage.setItem(CLAVE_DIRECCION, JSON.stringify(sesion));
  if (location.hash === '#direccion') iniciar();
  else location.hash = '#direccion';
}

function salirDireccion() {
  sessionStorage.removeItem(CLAVE_DIRECCION);
  history.replaceState(null, '', location.pathname);
  iniciar();
}

async function entrar(codigo) {
  let ficha;
  try {
    ficha = await servicio.ficha(codigo);
  } catch {
    sessionStorage.removeItem(CLAVE_SESION);
    return iniciar();
  }
  sessionStorage.setItem(CLAVE_SESION, codigo);
  const e = ficha.estudiante;
  // Títulos de las fichas de ContiGuía para mostrar los trámites sugeridos (integración: vienen con la ficha).
  const docs = new Map((await servicio.documentosUC()).map((d) => [d.id, d]));
  const docPorId = (id) => docs.get(id) ?? null;

  const zonaChat = h('section', { class: 'chat', 'aria-label': 'Chat con el asistente' });
  const zonaPanel = h('aside', { class: 'panel', id: 'mi-panel', 'aria-label': 'Mi panel académico' });
  const velo = h('div', { class: 'velo', onclick: () => alternarPanel(false) });
  // Campana de avisos: notas registradas, entregas de la semana, cursos por reforzar y respuestas a sus solicitudes.
  const contador = h('span', { class: 'campana__contador', 'aria-hidden': 'true' });
  const botonCampana = h('button', { class: 'boton-icono boton-icono--claro campana', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: () => alternarAvisos() }, icono('campana'), contador);
  const listaAvisos = h('div', { class: 'avisos', role: 'region', 'aria-label': 'Tus avisos', hidden: true });
  const botonPanel = h('button', { class: 'boton boton--claro boton--s', type: 'button', 'aria-controls': 'mi-panel', onclick: () => alternarPanel() }, icono('panel'), 'Mi panel');

  const app = h('div', { class: 'app' },
    h('header', { class: 'barra-superior' },
      h('div', { class: 'barra-superior__marca' },
        h('img', { src: 'img/logo-uc-blanco.svg', alt: 'Universidad Continental', width: 186, height: 24 }),
        h('span', { class: 'barra-superior__divisor', 'aria-hidden': 'true' }),
        h('span', { class: 'barra-superior__nombre' }, 'Asistente académico')),
      h('div', { class: 'barra-superior__acciones' },
        h('div', { class: 'campana__zona' }, botonCampana, listaAvisos),
        botonPanel,
        h('span', { class: 'usuario' }, h('span', { class: 'usuario__inicial', 'aria-hidden': 'true' }, e.nombre[0]), h('span', { class: 'usuario__nombre' }, `${e.nombre} ${e.apellidos.split(' ')[0]}`)),
        h('button', { class: 'boton-icono boton-icono--claro', type: 'button', 'aria-label': 'Salir y cambiar de estudiante', title: 'Salir y cambiar de estudiante', onclick: salir }, icono('salir')))),
    h('div', { class: 'franja-demo' },
      h('span', { class: 'etiqueta etiqueta--demo' }, 'Prototipo'),
      h('span', { class: 'franja-demo__texto' }, 'Datos ficticios · sin conexión con TI ni con inteligencia artificial'),
      h('span', { class: 'franja-demo__enlaces' },
        h('button', { class: 'enlace', type: 'button', onclick: () => iniciarRecorrido(pasosRecorrido()) }, icono('recomendaciones', 'icono icono--s'), 'Ver recorrido'),
        h('a', { class: 'enlace solo-ancho', href: '#direccion' }, icono('panel', 'icono icono--s'), 'Panel de dirección'),
        h('button', { class: 'enlace', type: 'button', onclick: abrirComoFunciona }, icono('capas', 'icono icono--s'), '¿Cómo funciona?'))),
    h('div', { class: 'principal' }, zonaChat, zonaPanel, velo));
  limpiar(raiz).append(app);

  function alternarPanel(forzar) {
    const abierto = forzar ?? !app.classList.contains('app--panel-abierto');
    app.classList.toggle('app--panel-abierto', abierto);
    app.classList.toggle('app--panel-oculto', !abierto);
    botonPanel.setAttribute('aria-expanded', String(abierto));
  }
  // En pantallas anchas el panel empieza visible; en angostas, como ventana lateral cerrada.
  const ancho = window.matchMedia('(min-width: 1180px)');
  alternarPanel(ancho.matches);

  let ocupado = false;
  let cursoActivo = null; // último curso consultado: permite «¿y el sílabo?» sin repetir el nombre
  let panel = null;
  const chat = new Chat(zonaChat, {
    abrirPanel: () => alternarPanel(true),
    docPorId,
    guardado: `aa.${codigo}.${ficha.periodo.periodo}`,
    // Citas y solicitudes: en el prototipo quedan en este navegador; en producción, en el backend.
    registrarSolicitud: (datos) => {
      const s = RegistroSolicitudes.crear({ ...datos, estudiante: { ...e } });
      pintarAvisos();
      return s;
    },
    enviar: async (pedido) => {
      if (ocupado) return;
      ocupado = true;
      if (!ancho.matches) alternarPanel(false);
      if (!pedido.silencioso) { chat.agregarUsuario(pedido.etiqueta ?? pedido.mensaje); sonar('enviar'); }
      const quitar = chat.escribiendo(textoPensando(pedido));
      try {
        const [respuesta] = await Promise.all([
          asistente.responder({ codigo, mensaje: pedido.mensaje, accion: pedido.accion, curso: pedido.curso, documento: pedido.documento, para: pedido.para, cursoContexto: cursoActivo }),
          new Promise((r) => setTimeout(r, PAUSA_ESCRIBIENDO_MS)),
        ]);
        quitar();
        chat.agregarAsistente(respuesta, { valorar: !pedido.silencioso, desplazar: !pedido.silencioso });
        if (!pedido.silencioso) sonar('respuesta');
        if (respuesta.contexto && 'curso' in respuesta.contexto) {
          cursoActivo = respuesta.contexto.curso;
          if (cursoActivo) panel?.resaltar(cursoActivo); // el panel acompaña lo que pasa en el chat
        }
        if (respuesta.intencion === 'enviar-reporte') chat.avisar('Reporte enviado a tu correo institucional');
      } catch (err) {
        quitar();
        console.error(err);
        chat.agregarAsistente({ bloques: [{ tipo: 'texto', texto: 'No pude responder en este momento. Intenta de nuevo en unos segundos.' }], sugerencias: [], origen: 'Error' });
      } finally {
        ocupado = false;
        chat.enfocar();
      }
    },
  });
  chat.bienvenida({
    saludo: saludoDelDia(),
    nombre: e.nombre,
    subtitulo: `Hoy es ${fechaLarga()} · ${e.programa} · Periodo ${ficha.periodo.periodo}`,
  });
  panel = dibujarPanel(zonaPanel, ficha, { enviar: (p) => chat.acciones.enviar(p), cerrar: () => alternarPanel(false), docPorId, visible: () => app.classList.contains('app--panel-abierto') });
  // El asistente da el primer paso: resume cómo va el estudiante y le sugiere por dónde empezar.
  await chat.acciones.enviar({ accion: 'resumen', silencioso: true });

  // ---- Avisos (campana) ----
  const alertas = alertasDe(ficha);
  const vistos = new Set(JSON.parse(sessionStorage.getItem(`aa.${codigo}.avisos`) ?? '[]'));
  const TIPO_AVISO = { atencion: 'Para reforzar', entrega: 'Esta semana', nota: 'Nueva nota', solicitud: 'Respuesta', comunicado: 'Aviso de tu dirección' };

  function avisosActuales() {
    const respuestas = RegistroSolicitudes.delEstudiante(codigo).filter((s) => !s.vistaPorEstudiante).map((s) => ({
      id: `sol-${s.id}-${s.actualizada ?? ''}`, tipo: 'solicitud',
      titulo: `${s.id}: ${s.estado}`,
      texto: s.respuesta ? s.respuesta : (s.fechaTexto ? `${s.fechaTexto}, ${s.hora}` : s.motivo),
      accion: { accion: 'mis-solicitudes', etiqueta: '¿Cómo van mis solicitudes?' },
    }));
    const comunicados = Comunicados.paraCarrera(e.programa).map((a) => ({
      id: `com-${a.id}`, tipo: 'comunicado', titulo: a.titulo, texto: a.texto, autor: a.autor,
    }));
    return [...comunicados, ...respuestas, ...alertas];
  }
  function pintarAvisos() {
    const lista = avisosActuales();
    const nuevos = lista.filter((a) => !vistos.has(a.id)).length;
    contador.textContent = nuevos ? String(nuevos) : '';
    contador.hidden = !nuevos;
    botonCampana.setAttribute('aria-label', nuevos ? `Avisos: ${nuevos} sin ver` : 'Avisos');
    botonCampana.title = botonCampana.getAttribute('aria-label');
    limpiar(listaAvisos).append(
      h('p', { class: 'avisos__titulo' }, 'Tus avisos'),
      lista.length
        ? h('ul', { class: 'avisos__lista' }, lista.map((a) => h('li', {},
          h(a.accion ? 'button' : 'div', { class: `aviso-item aviso-item--${a.tipo}${a.baja ? ' aviso-item--baja' : ''}${vistos.has(a.id) ? '' : ' is-nuevo'}`, type: a.accion ? 'button' : null, onclick: a.accion ? () => { alternarAvisos(false); chat.acciones.enviar(a.accion); } : null },
            h('span', { class: 'aviso-item__tipo' }, a.autor ? `${TIPO_AVISO[a.tipo]} · ${a.autor}` : TIPO_AVISO[a.tipo]),
            h('strong', { class: 'aviso-item__titulo' }, a.titulo),
            h('span', { class: 'aviso-item__texto' }, a.texto)))))
        : h('p', { class: 'avisos__vacio' }, 'No tienes avisos por ahora.'));
    return nuevos;
  }
  function alternarAvisos(forzar) {
    const abrir = forzar ?? listaAvisos.hidden;
    listaAvisos.hidden = !abrir;
    botonCampana.setAttribute('aria-expanded', String(abrir));
    if (!abrir) {
      // Al cerrar, lo que vio deja de contarse como nuevo.
      for (const a of avisosActuales()) vistos.add(a.id);
      sessionStorage.setItem(`aa.${codigo}.avisos`, JSON.stringify([...vistos]));
      RegistroSolicitudes.marcarVistas(codigo);
      pintarAvisos();
    }
  }
  document.addEventListener('click', (ev) => { if (!listaAvisos.hidden && !ev.target.closest('.campana__zona')) alternarAvisos(false); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !listaAvisos.hidden) { alternarAvisos(false); botonCampana.focus(); } });
  // Si en otra pestaña la dirección responde una solicitud, el aviso llega sin consultar a nadie (evento del navegador).
  window.addEventListener('storage', (ev) => { if ((ev.key === 'aa.solicitudes' || ev.key === 'aa.comunicados') && document.body.contains(app)) { if (pintarAvisos()) { sonar('aviso'); chat.animarAvatar('alerta'); } } });
  if (pintarAvisos() && avisosActuales().some((a) => !vistos.has(a.id) && (a.tipo === 'atencion' || a.baja || a.tipo === 'comunicado'))) {
    // Un aviso suave al entrar: la campana se mueve y el avatar llama la atención (sonido solo si está activado).
    setTimeout(() => { botonCampana.classList.add('is-sonando'); chat.animarAvatar('alerta'); sonar('aviso'); }, 700);
    setTimeout(() => botonCampana.classList.remove('is-sonando'), 2200);
  }

  // Recorrido de bienvenida: la primera vez en este navegador (luego, desde «Ver recorrido»).
  function pasosRecorrido() {
    const panelVisible = app.classList.contains('app--panel-abierto');
    return [
      { objetivo: '.resumen', titulo: 'Todos tus cursos, de un vistazo', texto: 'Aquí ves cómo vas en cada curso y qué vence pronto. Toca un curso y te digo qué hacer con él.' },
      { objetivo: '.agente__acciones', titulo: '¿No sabes qué preguntar?', texto: 'Aquí están todos los temas con los que te ayudo. Y si prefieres, te conecto con una persona.' },
      { objetivo: '.compositor', titulo: 'Escríbeme con tus palabras', texto: 'Por ejemplo: «¿qué tengo esta semana?», «no pude dar mi examen» o «¿y el sílabo?» después de ver un curso.' },
      panelVisible
        ? { objetivo: '#mi-panel', titulo: 'Tu panel académico', texto: 'Tus notas por unidad, lo que vence pronto, tus recomendaciones y los trámites que te pueden servir.' }
        : { objetivo: '[aria-controls="mi-panel"]', titulo: 'Tu panel académico', texto: 'Ábrelo para ver tus notas por unidad, lo que vence pronto y tus recomendaciones.' },
    ];
  }
  if (!recorridoVisto()) setTimeout(() => iniciarRecorrido(pasosRecorrido()), 900);

  function salir() {
    sessionStorage.removeItem(CLAVE_SESION);
    servicio.olvidar(codigo);
    iniciar();
  }
}

window.addEventListener('hashchange', () => iniciar());
iniciar();
