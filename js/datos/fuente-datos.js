// Capa de DATOS. La interfaz y el asistente solo conocen este contrato:
//
//   cuentas()            → cuentas que se pueden usar para ingresar (solo en el prototipo)
//   perfil(codigo)       → datos del estudiante (Alumnos/codigoalumno)
//   periodoActual(codigo)→ cursos del periodo con notas por unidad (API del aula virtual)
//   historial(codigo)    → notas registradas de periodos anteriores (PlanEstudioCompleto)
//   silabos(codigos)     → temas por unidad de cada curso (repositorio de sílabos)
//   calendario(periodo)  → inicio y semanas del periodo (aula virtual / calendario académico)
//   documentosUC()       → fichas citables de ContiGuía (RAG)
//   canales()            → canales oficiales de atención
//
// Hoy: FuenteMock (datos ficticios en el navegador).
// Integración: este mismo contrato se implementa EN EL BACKEND (Laravel), leyendo las APIs de TI
// y del aula virtual con sus claves. El navegador NUNCA llama a TI ni ve claves: solo recibe la
// ficha ya calculada (ver ServicioRemoto en servicio/servicio-academico.js).

import { ESTUDIANTES } from './mock/estudiantes.js';
import { SILABOS, GUIAS } from './mock/silabos.js';
import { CALENDARIOS } from './mock/calendario.js';
import { CONTIGUIA, CANALES, REVISADO } from './mock/contiguia.js';

const copia = (x) => structuredClone(x);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export class FuenteMock {
  constructor({ latenciaMs = 0 } = {}) {
    this.latenciaMs = latenciaMs;
  }

  async #obtener(codigo) {
    if (this.latenciaMs) await esperar(this.latenciaMs);
    const e = ESTUDIANTES.find((x) => x.perfil.codigo === codigo);
    if (!e) throw new Error('Estudiante no encontrado');
    return e;
  }

  async cuentas() {
    return ESTUDIANTES.map(({ perfil }) => copia({
      codigo: perfil.codigo, nombre: perfil.nombre, apellidos: perfil.apellidos,
      correo: perfil.correo, programa: perfil.programa.nombre, caso: perfil.caso ?? '', demo: Boolean(perfil.demo),
    }));
  }

  async perfil(codigo) { return copia((await this.#obtener(codigo)).perfil); }
  async periodoActual(codigo) { return copia((await this.#obtener(codigo)).periodoActual); }
  async historial(codigo) { return copia((await this.#obtener(codigo)).historial); }

  async silabos(codigos) {
    return copia(Object.fromEntries(codigos.filter((c) => SILABOS[c]).map((c) => [c, { ...SILABOS[c], guias: GUIAS[c] ?? {} }])));
  }

  async calendario(periodo) { return CALENDARIOS[periodo] ? copia(CALENDARIOS[periodo]) : null; }

  async documentosUC() { return copia(CONTIGUIA.map((d) => ({ ...d, revisado: REVISADO }))); }
  async canales() { return copia(CANALES); }
}
