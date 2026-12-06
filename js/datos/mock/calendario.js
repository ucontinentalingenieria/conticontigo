// CALENDARIO FICTICIO del periodo para el prototipo (Modalidad A Distancia).
// Integración: las fechas de entrega vendrán del aula virtual (o del calendario académico oficial).
//
// Regla (sílabo ASUC01141, Modalidad A Distancia, y lo indicado por el área académica):
// - El curso dura 8 semanas: 4 unidades de 2 semanas cada una.
// - Unidades 1, 2 y 3: autoevaluación y foro formativo (1.a semana de la unidad) y producto académico (2.a semana).
//   Los productos académicos coinciden con C1 (semana 2), EP (semana 4) y C2 (semana 6) del sílabo.
// - Unidad 4: autoevaluación y foro formativo (semana 7) y evaluación final (semana 8). No hay producto académico.
// - Evaluación sustitutoria: después de la evaluación final (semana 9), solo si aplica.
// - Todo vence el domingo de su semana.

export const CALENDARIOS = {
  '2026-20': {
    inicio: '2026-10-26', // lunes
    semanas: 8,
    semanasPorUnidad: 2,
    // Si la fecha real cae fuera del periodo (por ejemplo, al revisar el prototipo meses después),
    // se usa esta fecha para que la simulación siga teniendo sentido.
    fechaSimulada: '2026-12-07',
  },
};
