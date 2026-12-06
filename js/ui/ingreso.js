// Pantalla de ingreso. En el prototipo, «Google» es SIMULADO: no hay conexión con Google.
// En producción, el botón lleva a Google y el servidor valida el token (dominio continental.edu.pe).

import { h, icono, limpiar, logoGoogle, mosaico } from './dom.js';
import { PROGRAMAS } from '../datos/mock/programas.js';
import { esCorreoInstitucional, codigoDesdeCorreo } from '../servicio/identidad.js';
import { PARAMETROS } from '../motor/parametros.js';
import { nota } from '../motor/formato.js';

const CARGO = 'Director(a) de programa';

const CONTENIDO = {
  estudiante: {
    titulo: ['Tu asistente', 'académico'],
    texto: 'Consulta tus notas, descubre qué cursos conviene reforzar, estudia con ayuda del sílabo y pide una cita cuando lo necesites.',
    lista: [['notas', 'Tus notas y promedio, por unidad'], ['recomendaciones', 'Estudia con el asistente, tema por tema'], ['calendario', 'Lo que vence esta semana'], ['video', 'Citas por Google Meet con tu docente o tu dirección'], ['info', 'Dudas académicas con la fuente citada']],
    escena: [['usuario', '¿Qué tengo esta semana?'], ['asistente', 'Foro formativo de la Unidad 4 · vence el domingo'], ['usuario', 'Ayúdame a estudiar Matemática']],
  },
  direccion: {
    titulo: ['Panel de', 'dirección'],
    texto: 'Para directores de programa: mira qué consultan tus estudiantes, atiende sus citas y solicitudes y envíales avisos.',
    lista: [['bandeja', 'Citas y solicitudes de tu carrera'], ['calendario', 'Agenda de citas por Google Meet'], ['panel', 'Qué consultan, sin datos personales'], ['campana', 'Avisos para tus estudiantes'], ['mensaje', 'Chat en vivo (próximamente)']],
    escena: [['asistente', 'CIT-0003 · Cita pendiente de confirmación'], ['usuario', 'Confirmar y crear Meet'], ['asistente', 'Aviso enviado a tu carrera']],
  },
};

/**
 * @param {HTMLElement} raiz
 * @param {{ cuentas: Array, onIngresar: (codigo: string) => void, onIngresarDireccion: (sesion: {cargo: string, carrera: string}) => void, rol?: 'estudiante'|'direccion' }} o
 */
export function dibujarIngreso(raiz, { cuentas, onIngresar, onIngresarDireccion, rol = 'estudiante' }) {
  const marca = h('section', { class: 'ingreso__marca' });
  const acceso = h('div', { class: 'ingreso__caja' });
  const pestanas = h('div', { class: 'roles', role: 'tablist', 'aria-label': '¿Cómo quieres ingresar?' });

  limpiar(raiz).append(h('main', { class: 'ingreso' },
    marca,
    h('section', { class: 'ingreso__acceso' }, h('div', { class: 'ingreso__columna' }, pestanas, acceso))));
  pintar();

  function pintar() {
    const c = CONTENIDO[rol];
    limpiar(marca).append(
      mosaico({ columnas: 7, filas: 5, semilla: rol === 'estudiante' ? 11 : 29, clase: 'mosaico ingreso__mosaico' }),
      h('img', { class: 'ingreso__logo', src: 'img/logo-uc-blanco.svg', alt: 'Universidad Continental', width: 232, height: 30 }),
      h('div', { class: 'ingreso__mensaje' },
        h('p', { class: 'antetitulo' }, 'Modalidad A Distancia'),
        h('h1', { class: 'titular titular--xl' }, h('span', { class: 'bloque' }, c.titulo[0]), h('br'), h('span', { class: 'bloque' }, c.titulo[1])),
        h('p', { class: 'ingreso__texto' }, c.texto),
        h('ul', { class: 'ingreso__lista' }, c.lista.map(([i, t]) => h('li', {}, h('span', { class: 'ingreso__icono' }, icono(i)), t)))),
      h('div', { class: 'ingreso__escena', 'aria-hidden': 'true' }, c.escena.map(([quien, texto]) => h('span', { class: `escena__burbuja escena__burbuja--${quien}` }, texto))),
      h('p', { class: 'ingreso__pie' }, '© Universidad Continental · Prototipo con datos ficticios'));

    pestanas.replaceChildren(...[['estudiante', 'persona', 'Soy estudiante'], ['direccion', 'panel', 'Soy director(a) de programa']].map(([id, ic, texto]) => h('button', {
      class: `rol${rol === id ? ' is-activo' : ''}`, type: 'button', role: 'tab', 'aria-selected': String(rol === id),
      onclick: () => { if (rol !== id) { rol = id; pintar(); } },
    }, icono(ic, 'icono icono--s'), texto)));

    limpiar(acceso).append(...(rol === 'estudiante' ? accesoEstudiante() : accesoDireccion()));
  }

  function accesoEstudiante() {
    return [
      h('span', { class: 'etiqueta etiqueta--neutra' }, 'Acceso estudiantes'),
      h('h2', { class: 'titular titular--l' }, 'Inicia sesión'),
      h('p', {}, 'Usa tu cuenta institucional para consultar tus notas y recomendaciones.'),
      h('button', { class: 'boton boton--google', type: 'button', onclick: () => abrirGoogleSimulado(cuentas, onIngresar) }, logoGoogle(), 'Iniciar sesión con Google'),
      h('p', { class: 'nota-al-pie centrado' }, 'Solo cuentas @continental.edu.pe'),
      h('p', { class: 'aviso' }, 'Demostración: al pulsar el botón eliges uno de los estudiantes de prueba. Todos los estudiantes, códigos y notas son ficticios.'),
      h('p', { class: 'privacidad' },
        'Al ingresar, tus datos académicos se usan solo para darte esta orientación, según la Ley 29733. ',
        h('button', { class: 'enlace', type: 'button', onclick: abrirPrivacidad }, 'Ver aviso de privacidad')),
    ];
  }

  function accesoDireccion() {
    const carrera = h('select', { class: 'formulario__select', id: 'carrera-prueba' },
      PROGRAMAS.map((p) => h('option', { value: p, selected: p === 'Ingeniería Empresarial' }, p)),
      h('option', { value: '' }, 'Jefatura: todas las carreras'));
    const entrar = h('button', { class: 'boton boton--primario', type: 'button', onclick: () => onIngresarDireccion({ cargo: carrera.value ? CARGO : 'Jefatura académica', carrera: carrera.value }) }, 'Entrar al panel', icono('chevron', 'icono icono--s'));
    return [
      h('span', { class: 'etiqueta etiqueta--demo' }, 'Acceso dirección de programa'),
      h('h2', { class: 'titular titular--l' }, 'Panel de dirección'),
      h('p', {}, 'Cada director de programa ve solo su carrera. La jefatura ve todas.'),
      h('button', { class: 'boton boton--google', type: 'button', onclick: () => abrirGoogleDireccion(() => entrar.click()) }, logoGoogle(), 'Iniciar sesión con Google'),
      h('p', { class: 'nota-al-pie centrado' }, 'Cuenta @continental.edu.pe con rol de director de programa'),
      h('div', { class: 'separador' }, h('span', {}, 'o entra con un perfil de prueba')),
      h('label', { class: 'campo-etiqueta', for: 'carrera-prueba' }, 'Carrera'), carrera,
      entrar,
      h('p', { class: 'nota-al-pie centrado' }, 'Perfil de prueba: no hay nombres reales de directores.'),
    ];
  }
}

/** Google simulado para la dirección: explica cómo será el acceso real y entra con el perfil elegido. */
function abrirGoogleDireccion(continuar) {
  const d = dialogo('Acceso de dirección (simulado)',
    h('p', { class: 'aviso' }, 'Simulación: no se conecta con Google. En la versión real, Google confirma la identidad y el servidor revisa que la cuenta tenga el rol de director de programa de esa carrera.'),
    h('p', {}, 'Para la demostración se usa la carrera elegida en la pantalla de ingreso.'),
    h('button', { class: 'boton boton--primario', type: 'button', onclick: () => { d.close(); continuar(); } }, 'Continuar'));
}

function dialogo(titulo, ...contenido) {
  const d = h('dialog', { class: 'dialogo', 'aria-label': titulo },
    h('header', { class: 'dialogo__cabecera' },
      h('h2', { class: 'subtitular' }, titulo),
      h('button', { class: 'boton-icono', type: 'button', 'aria-label': 'Cerrar', onclick: () => d.close() }, icono('cerrar'))),
    h('div', { class: 'dialogo__cuerpo' }, ...contenido));
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  d.showModal();
  return d;
}

function abrirGoogleSimulado(cuentas, onIngresar) {
  const error = h('p', { class: 'error', role: 'alert', hidden: true });
  const elegir = (correo) => {
    if (!esCorreoInstitucional(correo)) {
      error.textContent = 'Solo se permiten cuentas @continental.edu.pe. Ingresa con tu correo institucional.';
      error.hidden = false;
      return;
    }
    d.close();
    onIngresar(codigoDesdeCorreo(correo));
  };
  const cuenta = (nombre, correo, detalle = '') => h('li', {}, h('button', { class: 'cuenta', type: 'button', onclick: () => elegir(correo) },
    h('span', { class: 'cuenta__inicial', 'aria-hidden': 'true' }, nombre[0]),
    h('span', { class: 'cuenta__texto' }, h('strong', {}, nombre), h('small', {}, detalle ? `${correo} · ${detalle}` : correo))));
  const d = dialogo('Elige una cuenta',
    h('p', { class: 'aviso' }, 'Simulación: en el prototipo no se conecta con Google. En la versión real, Google confirma tu identidad y el servidor valida el dominio.'),
    h('ul', { class: 'cuentas' },
      cuentas.map((c) => cuenta(`${c.nombre} ${c.apellidos}${c.demo ? ' · sugerido' : ''}`, c.correo, c.caso || c.programa)),
      cuenta('Cuenta personal (ejemplo)', 'invitado.prueba@gmail.com')),
    error);
}

function abrirPrivacidad() {
  dialogo('Aviso de privacidad (borrador)',
    h('p', { class: 'aviso' }, 'Texto de ejemplo para el prototipo: debe revisarlo y aprobarlo Legal y Privacidad.'),
    h('ul', { class: 'lista-puntos' },
      h('li', {}, 'Finalidad: orientarte sobre tu rendimiento académico y responder dudas académicas.'),
      h('li', {}, 'Datos usados: tus notas registradas, tus cursos del periodo y el sílabo de cada curso. No se usan tu DNI ni tus datos de contacto.'),
      h('li', {}, 'Si se usa inteligencia artificial, recibe solo lo mínimo: tu nombre de pila y las cifras ya calculadas.'),
      h('li', {}, 'Tus notas no se guardan en este sistema: se leen de los sistemas de la universidad cuando las consultas.'),
      h('li', {}, 'Ley 29733, Ley de Protección de Datos Personales.')));
}

export function abrirComoFunciona() {
  const capa = (num, titulo, hoy, manana) => h('li', { class: 'capa' },
    h('span', { class: 'capa__num' }, num),
    h('div', {}, h('strong', {}, titulo), h('p', {}, h('span', { class: 'etiqueta etiqueta--va-bien' }, 'Hoy'), ' ', hoy), h('p', {}, h('span', { class: 'etiqueta etiqueta--aprobado' }, 'Integración'), ' ', manana)));
  const P = PARAMETROS;
  dialogo('¿Cómo funciona este prototipo?',
    h('p', {}, 'Está separado en capas. Para integrarlo con los sistemas reales se cambia una capa sin rehacer la interfaz.'),
    h('ol', { class: 'capas' },
      capa('1', 'Datos', 'Estudiantes, notas por unidad, sílabos y documentos ficticios.', 'APIs de TI (plan de estudios, matrícula), API del aula virtual, sílabos y PDFs oficiales, leídos por el backend.'),
      capa('2', 'Motor de cálculo', 'Calcula promedios, estados, qué reforzar y recomendaciones, con pruebas automáticas.', 'El mismo motor, en el backend, con los pesos oficiales confirmados por Registros.'),
      capa('3', 'Asistente', 'Detecta la intención por reglas y responde con plantillas.', 'Agentes en n8n (enrutador, Notas, Refuerzo, Recomendaciones, Información UC y Reporte). Redactan, pero las cifras siguen saliendo del motor.'),
      capa('4', 'Interfaz', 'Chat y «Mi panel académico» con la línea gráfica UC.', 'La misma interfaz, con inicio de sesión real con Google.')),
    h('h3', { class: 'subtitular' }, 'Guardia numérica'),
    h('p', {}, 'Toda cifra de una respuesta se compara con las del motor. Si el redactor (hoy plantillas, mañana un modelo de IA) escribe un número que no viene del motor, la respuesta se descarta.'),
    h('h3', { class: 'subtitular' }, 'Parámetros por confirmar'),
    h('table', { class: 'tabla-simple' },
      h('tbody', {},
        h('tr', {}, h('th', {}, 'Nota mínima'), h('td', {}, nota(P.notaMinima))),
        h('tr', {}, h('th', {}, 'Autoevaluaciones (U1–U4)'), h('td', {}, `${Math.round(P.pesos.autoevaluacion * 100)}%`)),
        h('tr', {}, h('th', {}, 'Foros formativos (U1–U4)'), h('td', {}, `${Math.round(P.pesos.foro * 100)}%`)),
        h('tr', {}, h('th', {}, 'Productos académicos 1, 2 y 3'), h('td', {}, `${Math.round(P.pesos.producto1 * 100)}% cada uno`)),
        h('tr', {}, h('th', {}, 'Evaluación final'), h('td', {}, `${Math.round(P.pesos.evaluacionFinal * 100)}%`)),
        h('tr', {}, h('th', {}, 'Sustitutoria'), h('td', {}, P.sustitutoriaReemplaza === 'evaluacionFinal' ? 'Reemplaza la evaluación final si es mayor' : 'Reemplaza la nota más baja si es mayor')))),
    h('p', { class: 'aviso' }, 'Valores de ejemplo. Se confirman con Registros y el reglamento antes de usarlos con estudiantes.'));
}
