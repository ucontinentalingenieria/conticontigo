// SERVICIO ACADÉMICO: une la capa de datos con el motor y arma la «ficha» del estudiante.
// En el prototipo corre en el navegador. En la integración, esto vive en el BACKEND (BFF):
// allí se consulta a TI una vez por estudiante, con caché, y se calcula todo con el mismo motor.
// La ficha es lo único que reciben el panel y el asistente (y, mañana, los agentes de n8n).

import { evaluarPeriodo, cursosAReforzar, recomendaciones, resumenHistorial, tramitesSugeridos } from '../motor/motor.js';
import { PARAMETROS } from '../motor/parametros.js';
import { agendaDelPeriodo } from '../motor/agenda.js';
import { RegistroSolicitudes } from './solicitudes.js';

export class ServicioAcademico {
  /** @param {import('../datos/fuente-datos.js').FuenteMock} fuente */
  constructor(fuente) {
    this.fuente = fuente;
    this.cache = new Map(); // una carga por estudiante; se limpia al salir
  }

  async ficha(codigo) {
    if (this.cache.has(codigo)) return this.cache.get(codigo);
    const [perfil, cursos, historial] = await Promise.all([
      this.fuente.perfil(codigo),
      this.fuente.periodoActual(codigo),
      this.fuente.historial(codigo),
    ]);
    const silabos = await this.fuente.silabos(cursos.map((c) => c.curso.codigo));
    const periodo = evaluarPeriodo(cursos);
    const calendario = await this.fuente.calendario?.(periodo.periodo);
    const ficha = Object.freeze({
      estudiante: {
        codigo: perfil.codigo,
        nombre: perfil.nombre,
        apellidos: perfil.apellidos,
        correo: perfil.correo,
        programa: perfil.programa.nombre,
        demo: Boolean(perfil.demo),
      },
      periodo,
      reforzar: cursosAReforzar(periodo),
      recomendaciones: recomendaciones(periodo, silabos),
      tramites: tramitesSugeridos(periodo),
      historial: resumenHistorial(historial),
      agenda: agendaDelPeriodo(periodo, calendario),
      silabos,
      parametros: { notaMinima: PARAMETROS.notaMinima, confirmados: PARAMETROS.confirmados, maxima: PARAMETROS.escala.maxima },
      generadaEn: new Date().toISOString(),
    });
    this.cache.set(codigo, ficha);
    return ficha;
  }

  async documentosUC() {
    if (!this.docs) this.docs = await this.fuente.documentosUC();
    return this.docs;
  }

  async documento(id) {
    return (await this.documentosUC()).find((d) => d.id === id) ?? null;
  }

  async canales() {
    if (!this.canalesCache) this.canalesCache = await this.fuente.canales();
    return this.canalesCache;
  }

  /** Citas y solicitudes del propio estudiante (prototipo: este navegador; integración: base de datos propia). */
  async solicitudes(codigo) { return RegistroSolicitudes.delEstudiante(codigo); }

  olvidar(codigo) { this.cache.delete(codigo); }
}

/**
 * Lo MÍNIMO que recibiría un modelo de IA (agentes de n8n): nombre de pila y cifras ya calculadas.
 * Sin código de estudiante, apellidos ni correo (Ley 29733: finalidad limitada).
 */
export function fichaMinima(ficha) {
  const { estudiante, periodo, reforzar, recomendaciones, tramites, historial, agenda, parametros } = ficha;
  return {
    estudiante: { nombre: estudiante.nombre, programa: estudiante.programa },
    periodo, reforzar, recomendaciones, tramites, historial, agenda, parametros,
  };
}

/**
 * Versión integrada (NO se usa en el prototipo): el backend arma y calcula la ficha con el mismo motor
 * y el navegador solo la pide. El código del estudiante no viaja: el backend lo toma de la sesión de Google.
 * Para activarla, en app.js se cambia `new ServicioAcademico(fuente)` por `new ServicioRemoto()`.
 */
export class ServicioRemoto {
  constructor(base = '/api') { this.base = base; }
  async ficha() {
    const r = await fetch(`${this.base}/yo/ficha`, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`Backend respondió ${r.status}`);
    return r.json();
  }
  async documentosUC() { return []; } // la búsqueda en documentos ocurre en el servidor
  async documento() { return null; }
  async canales() { return null; }
  olvidar() {}
}
