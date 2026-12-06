// AVISOS para el estudiante (campana de notificaciones). Salen de la ficha; no inventan nada.
// Tono de apoyo: nunca «riesgo» ni «crítico».
//   · nota: la última nota registrada en cada curso (en la integración: lo nuevo desde su última visita).
//   · atencion: cursos con promedio bajo o no aprobados.
//   · entrega: lo que vence esta semana.

import { nota } from './formato.js';
import { semanaDeEntrega } from './agenda.js';

export function alertasDe(ficha) {
  const lista = [];
  const a = ficha.agenda;

  for (const c of ficha.reforzar) {
    lista.push({
      id: `atencion-${c.codigo}`, tipo: 'atencion', curso: c.codigo,
      titulo: `${c.nombre} necesita atención`,
      texto: c.cerrado ? `Tu nota final fue ${nota(c.nota)}. Mira tus opciones.` : `Llevas ${nota(c.nota)}. Te ayudo a armar un plan.`,
      accion: { accion: 'curso', curso: c.codigo, etiqueta: `¿Cómo voy en ${c.nombre}?` },
    });
  }

  for (const e of (a?.proximas ?? []).filter((x) => x.estaSemana)) {
    lista.push({
      id: `entrega-${e.cursoCodigo}-${e.clave}`, tipo: 'entrega', curso: e.cursoCodigo,
      titulo: `Vence esta semana: ${e.etiqueta}`,
      texto: `${e.cursoNombre} · ${e.fechaTexto}`,
      accion: { accion: 'curso-evaluaciones', curso: e.cursoCodigo, etiqueta: `¿Qué me falta rendir en ${e.cursoNombre}?` },
    });
  }

  // Última nota registrada de cada curso abierto (la de la semana más reciente).
  if (a) {
    const recientes = ficha.periodo.cursos.filter((c) => !c.cerrado).map((c) => {
      const conNota = c.componentes.filter((k) => k.nota !== null);
      const ultima = conNota.reduce((x, k) => (!x || semanaDeEntrega(k, a.semanas) >= semanaDeEntrega(x, a.semanas) ? k : x), null);
      return ultima ? { c, k: ultima, semana: semanaDeEntrega(ultima, a.semanas) } : null;
    }).filter(Boolean).sort((x, y) => y.semana - x.semana).slice(0, 2);
    for (const { c, k } of recientes) {
      lista.push({
        id: `nota-${c.codigo}-${k.clave}`, tipo: 'nota', curso: c.codigo,
        titulo: `Nota registrada: ${k.etiqueta}`,
        texto: `${c.nombre} · ${nota(k.nota)}`,
        baja: k.nota < ficha.parametros.notaMinima,
        accion: { accion: 'curso', curso: c.codigo, etiqueta: `¿Cómo voy en ${c.nombre}?` },
      });
    }
  }
  return lista;
}
