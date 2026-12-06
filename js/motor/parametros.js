// Parámetros de evaluación.
// ⚠ CONFIRMAR con Registros y el reglamento: pesos, nota mínima, redondeo y sustitutoria.
// Son VALORES DE EJEMPLO para el prototipo. Mientras `confirmados` sea false,
// todo «cuánto te falta» se presenta como estimación.

export const PARAMETROS = Object.freeze({
  confirmados: false, // CONFIRMAR

  escala: { minima: 0, maxima: 20 },

  // Nota mínima aprobatoria. CONFIRMAR (el prototipo de referencia usa 10.5).
  notaMinima: 10.5,

  // Margen sobre la mínima para decir que un curso «requiere atención». CONFIRMAR.
  margenAtencion: 1.5,

  // Pesos de cada componente sobre el promedio final (suman 1). CONFIRMAR.
  pesos: Object.freeze({
    autoevaluacion: 0.10,  // promedio de las 4 autoevaluaciones (U1–U4)
    foro: 0.10,            // promedio de los 4 foros formativos (U1–U4)
    producto1: 0.15,       // PA1 (Unidad 1)
    producto2: 0.15,       // PA2 (Unidad 2)
    producto3: 0.15,       // PA3 (Unidad 3)
    evaluacionFinal: 0.35,
  }),

  // Decimales para mostrar. CONFIRMAR regla oficial de redondeo.
  decimales: 1,

  // Sustitutoria: qué nota reemplaza. CONFIRMAR con Registros para A Distancia.
  // ContiGuía (5/12/2026): es para quien no rindió una evaluación o quiere reemplazar su nota más baja.
  // 'notaMasBaja'      = reemplaza la nota más baja (o vacía) entre productos académicos y evaluación final, si es mayor.
  // 'evaluacionFinal'  = reemplaza solo la evaluación final, si es mayor.
  sustitutoriaReemplaza: 'notaMasBaja',
});
