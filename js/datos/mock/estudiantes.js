// DATOS FICTICIOS para el prototipo. Ninguna persona, código ni nota es real.
// Forma de los datos:
// - `perfil`: lo que hoy entrega Alumnos/codigoalumno (resumido).
// - `periodoActual`: notas por unidad con la forma propuesta para la API del aula virtual.
// - `historial`: notas registradas de periodos anteriores, como PlanEstudioCompleto (nota en texto).
// - `vecesLlevado` (opcional, por curso): veces que se lleva el curso, como en PlanEstudioCompleto.
//
// E0000105 y E0000106 siguen la estructura REAL del plan 202410 de Ingeniería Empresarial (nombres de cursos,
// créditos y orden por periodo, revisados el 5 de diciembre de 2026). Nombres, códigos y notas son inventados.

const u = (n, autoevaluacion, foro, producto) =>
  n === 4 ? { n, autoevaluacion, foro } : { n, autoevaluacion, foro, producto };

const curso = (periodo, codigo, nombre, creditos, nrc, unidades, evaluacionFinal = null, sustitutoria = { aplica: false, nota: null }) => ({
  periodo,
  curso: { codigo, nombre, creditos, nrc },
  unidades,
  evaluacionFinal,
  sustitutoria,
});

export const ESTUDIANTES = [
  {
    perfil: {
      codigo: 'E0000101',
      caso: 'Sistemas · 2 cursos por reforzar; repite Química General', // solo para elegir en el ingreso de prueba
      nombre: 'Lucía',
      apellidos: 'Ramos Quispe',
      correo: 'e0000101@continental.edu.pe',
      programa: { codigo: '103', nombre: 'Ingeniería de Sistemas e Informática' },
      planEstudio: '202410',
      modalidad: 'A Distancia',
    },
    periodoActual: [
      curso('2026-20', 'ASUC00101', 'Cálculo II', 4, '40211', [u(1, 15, 16, 14), u(2, 14, 15, 15), u(3, 15, 14, 14), u(4, 16, null)]),
      curso('2026-20', 'ASUC00102', 'Física I', 4, '40212', [u(1, 13, 14, 12), u(2, 9, 11, 10), u(3, 12, 12, 11), u(4, 12, null)]),
      curso('2026-20', 'ASUC00103', 'Programación Orientada a Objetos', 3, '40213', [u(1, 18, 17, 17), u(2, 17, 18, 16), u(3, 18, 17, 17), u(4, 17, null)]),
      curso('2026-20', 'ASUC00104', 'Comunicación Efectiva', 3, '40214', [u(1, 16, 17, 15), u(2, 16, 16, 16), u(3, 15, 16, 16), u(4, 16, null)]),
      { ...curso('2026-20', 'ASUC00105', 'Química General', 3, '40215', [u(1, 11, 12, 10), u(2, 8, 10, 9), u(3, 10, 11, 9), u(4, 9, null)]), vecesLlevado: 2 },
    ],
    historial: [
      { periodo: '2026-10', codigo: 'ASUC00110', nombre: 'Cálculo I', creditos: 4, nota: '15' },
      { periodo: '2026-10', codigo: 'ASUC00111', nombre: 'Matemática Discreta', creditos: 4, nota: '13' },
      { periodo: '2026-10', codigo: 'ASUC00112', nombre: 'Fundamentos de Programación', creditos: 3, nota: '17' },
      { periodo: '2026-10', codigo: 'ASUC00113', nombre: 'Taller de Lectura y Redacción', creditos: 3, nota: '16' },
      { periodo: '2026-10', codigo: 'ASUC00105', nombre: 'Química General', creditos: 3, nota: '09' },
      { periodo: '2025-20', codigo: 'ASUC00114', nombre: 'Matemática Básica', creditos: 4, nota: '12' },
      { periodo: '2025-20', codigo: 'ASUC00115', nombre: 'Introducción a la Ingeniería', creditos: 3, nota: '16' },
      { periodo: '2025-20', codigo: 'ASUC00116', nombre: 'Desarrollo Personal', creditos: 3, nota: '18' },
    ],
  },
  {
    perfil: {
      codigo: 'E0000102',
      caso: 'Administración · va bien en todos sus cursos', // solo para elegir en el ingreso de prueba
      nombre: 'Carlos',
      apellidos: 'Mendoza Vargas',
      correo: 'e0000102@continental.edu.pe',
      programa: { codigo: '308', nombre: 'Administración' },
      planEstudio: '202410',
      modalidad: 'A Distancia',
    },
    periodoActual: [
      curso('2026-20', 'ASUC00201', 'Fundamentos de Administración', 4, '40311', [u(1, 17, 16, 16), u(2, 16, 17, 17), u(3, 17, 16, 16), u(4, 18, null)]),
      curso('2026-20', 'ASUC00202', 'Contabilidad General', 4, '40312', [u(1, 15, 15, 14), u(2, 14, 15, 14), u(3, 15, 14, 15), u(4, 14, null)]),
      curso('2026-20', 'ASUC00104', 'Comunicación Efectiva', 3, '40314', [u(1, 17, 18, 17), u(2, 18, 17, 18), u(3, 17, 18, 17), u(4, 18, null)]),
      curso('2026-20', 'ASUC00203', 'Matemática para los Negocios', 4, '40313', [u(1, 14, 15, 13), u(2, 13, 14, 14), u(3, 14, 13, 13), u(4, 14, null)]),
    ],
    historial: [
      { periodo: '2026-10', codigo: 'ASUC00210', nombre: 'Introducción a los Negocios', creditos: 4, nota: '16' },
      { periodo: '2026-10', codigo: 'ASUC00114', nombre: 'Matemática Básica', creditos: 4, nota: '14' },
      { periodo: '2026-10', codigo: 'ASUC00113', nombre: 'Taller de Lectura y Redacción', creditos: 3, nota: '17' },
    ],
  },
  {
    perfil: {
      codigo: 'E0000103',
      caso: 'Psicología · periodo cerrado, con sustitutoria', // solo para elegir en el ingreso de prueba
      nombre: 'Ana',
      apellidos: 'Torres Huamán',
      correo: 'e0000103@continental.edu.pe',
      programa: { codigo: '501', nombre: 'Psicología' },
      planEstudio: '202510',
      modalidad: 'A Distancia',
    },
    // Periodo con todas las notas registradas (incluye evaluación final y sustitutoria).
    periodoActual: [
      curso('2026-20', 'ASUC00301', 'Psicología General', 4, '40411', [u(1, 16, 17, 15), u(2, 15, 16, 16), u(3, 16, 15, 16), u(4, 17, 16)], 15),
      curso('2026-20', 'ASUC00302', 'Estadística Descriptiva', 3, '40412', [u(1, 10, 11, 9), u(2, 9, 10, 8), u(3, 11, 10, 9), u(4, 10, 11)], 8, { aplica: true, nota: null }),
      curso('2026-20', 'ASUC00303', 'Biología Humana', 3, '40413', [u(1, 12, 13, 11), u(2, 11, 12, 10), u(3, 12, 11, 11), u(4, 12, 12)], 7, { aplica: true, nota: 12 }),
      curso('2026-20', 'ASUC00104', 'Comunicación Efectiva', 3, '40414', [u(1, 15, 16, 14), u(2, 16, 15, 15), u(3, 15, 16, 15), u(4, 16, 15)], 14),
    ],
    historial: [
      { periodo: '2026-10', codigo: 'ASUC00310', nombre: 'Introducción a la Psicología', creditos: 4, nota: '15' },
      { periodo: '2026-10', codigo: 'ASUC00114', nombre: 'Matemática Básica', creditos: 4, nota: '11' },
      { periodo: '2026-10', codigo: 'ASUC00116', nombre: 'Desarrollo Personal', creditos: 3, nota: '17' },
    ],
  },
  {
    perfil: {
      codigo: 'E0000104',
      caso: 'Contabilidad · primer periodo, solo Unidades 1 y 2', // solo para elegir en el ingreso de prueba
      nombre: 'Jorge',
      apellidos: 'Huamán Ccori',
      correo: 'e0000104@continental.edu.pe',
      programa: { codigo: '310', nombre: 'Contabilidad y Finanzas' },
      planEstudio: '202510',
      modalidad: 'A Distancia',
    },
    // Primer periodo académico, a mitad de camino: solo Unidades 1 y 2 registradas.
    periodoActual: [
      curso('2026-20', 'ASUC00202', 'Contabilidad General', 4, '40511', [u(1, 11, 12, 10), u(2, 10, 11, 10), u(3, null, null, null), u(4, null, null)]),
      curso('2026-20', 'ASUC00203', 'Matemática para los Negocios', 4, '40512', [u(1, 9, 10, 8), u(2, 8, 9, 7), u(3, null, null, null), u(4, null, null)]),
      curso('2026-20', 'ASUC00104', 'Comunicación Efectiva', 3, '40513', [u(1, 15, 16, 14), u(2, 14, 15, 15), u(3, null, null, null), u(4, null, null)]),
      curso('2026-20', 'ASUC00304', 'Ética y Ciudadanía', 3, '40514', [u(1, 13, 14, 12), u(2, 12, null, 13), u(3, null, null, null), u(4, null, null)]),
    ],
    historial: [],
  },
  {
    perfil: {
      codigo: 'E0000105',
      caso: 'Ing. Empresarial · 2.° periodo, 2 cursos por reforzar', // solo para elegir en el ingreso de prueba
      nombre: 'Sofía',
      apellidos: 'Quispe Rojas',
      correo: 'e0000105@continental.edu.pe',
      programa: { codigo: '107', nombre: 'Ingeniería Empresarial' },
      planEstudio: '202410',
      modalidad: 'A Distancia',
      demo: true,
    },
    // 2.° periodo del plan (2026-20), 18 créditos, a mitad de la Unidad 4.
    periodoActual: [
      curso('2026-20', 'ASUC01007', 'Álgebra Lineal y Geometría Analítica', 4, '41101', [u(1, 12, 13, 11), u(2, 10, 11, 10), u(3, 11, 12, 11), u(4, 12, null)]),
      curso('2026-20', 'ASUC01008', 'Comprensión y Producción de Textos 2', 4, '41102', [u(1, 16, 17, 16), u(2, 15, 16, 16), u(3, 16, 15, 17), u(4, 16, null)]),
      curso('2026-20', 'ASUC01009', 'Matemática Superior', 4, '41103', [u(1, 10, 11, 9), u(2, 8, 10, 9), u(3, 9, 10, 8), u(4, 9, null)]),
      curso('2026-20', 'ASUC01010', 'Algoritmia', 3, '41104', [u(1, 15, 16, 14), u(2, 14, 15, 15), u(3, 16, 15, 16), u(4, 15, null)]),
      curso('2026-20', 'ASUC01011', 'Modelado de Negocios', 3, '41105', [u(1, 17, 16, 17), u(2, 16, 17, 16), u(3, 17, 17, 18), u(4, 16, null)]),
    ],
    historial: [
      { periodo: '2026-10', codigo: 'ASUC01001', nombre: 'Estrategias y Herramientas Digitales para el Aprendizaje', creditos: 4, nota: '15' },
      { periodo: '2026-10', codigo: 'ASUC01002', nombre: 'Matemática Básica', creditos: 4, nota: '13' },
      { periodo: '2026-10', codigo: 'ASUC01003', nombre: 'Química 1', creditos: 4, nota: '12' },
      { periodo: '2026-10', codigo: 'ASUC01004', nombre: 'Comprensión y Producción de Textos 1', creditos: 3, nota: '16' },
      { periodo: '2026-10', codigo: 'ASUC01005', nombre: 'Introducción a la Ingeniería Empresarial', creditos: 3, nota: '17' },
      { periodo: '2026-10', codigo: 'ASUC01006', nombre: 'Laboratorio de Liderazgo e Innovación', creditos: 3, nota: '18' },
    ],
  },
  {
    perfil: {
      codigo: 'E0000106',
      caso: 'Ing. Empresarial · 4.° periodo, repite Estadística', // solo para elegir en el ingreso de prueba
      nombre: 'Diego',
      apellidos: 'Mamani Torres',
      correo: 'e0000106@continental.edu.pe',
      programa: { codigo: '107', nombre: 'Ingeniería Empresarial' },
      planEstudio: '202410',
      modalidad: 'A Distancia',
    },
    // 4.° periodo del plan (2026-20), 21 créditos: vuelve a llevar Estadística y Probabilidades.
    periodoActual: [
      curso('2026-20', 'ASUC01018', 'Cálculo Integral', 4, '41201', [u(1, 12, 12, 11), u(2, 11, 12, 10), u(3, 12, 11, 11), u(4, null, null)]),
      curso('2026-20', 'ASUC01019', 'Física Electromagnética', 4, '41202', [u(1, 11, 12, 10), u(2, 10, 11, 9), u(3, 11, 10, 10), u(4, null, null)]),
      curso('2026-20', 'ASUC01020', 'Base de Datos 1', 3, '41203', [u(1, 16, 15, 16), u(2, 15, 16, 15), u(3, 16, 16, 17), u(4, null, null)]),
      curso('2026-20', 'ASUC01021', 'English Course 1', 3, '41204', [u(1, 14, 15, 14), u(2, 15, 14, 15), u(3, 14, 15, 15), u(4, null, null)]),
      curso('2026-20', 'ASUC01022', 'Formación Agile', 3, '41205', [u(1, 17, 18, 17), u(2, 16, 17, 17), u(3, 17, 16, 18), u(4, null, null)]),
      { ...curso('2026-20', 'ASUC01013', 'Estadística y Probabilidades', 4, '41206', [u(1, 11, 12, 10), u(2, 9, 11, 9), u(3, 10, 11, 10), u(4, null, null)]), vecesLlevado: 2 },
    ],
    historial: [
      { periodo: '2026-10', codigo: 'ASUC01012', nombre: 'Cálculo Diferencial', creditos: 4, nota: '11' },
      { periodo: '2026-10', codigo: 'ASUC01013', nombre: 'Estadística y Probabilidades', creditos: 4, nota: '08' },
      { periodo: '2026-10', codigo: 'ASUC01014', nombre: 'Física 1', creditos: 4, nota: '12' },
      { periodo: '2026-10', codigo: 'ASUC01015', nombre: 'Contabilidad Empresarial', creditos: 3, nota: '14' },
      { periodo: '2026-10', codigo: 'ASUC01016', nombre: 'Programación Aplicada', creditos: 3, nota: '15' },
      { periodo: '2026-10', codigo: 'ASUC01017', nombre: 'Laboratorio de Liderazgo e Innovación Intermedio', creditos: 2, nota: '16' },
      { periodo: '2025-20', codigo: 'ASUC01007', nombre: 'Álgebra Lineal y Geometría Analítica', creditos: 4, nota: '11' },
      { periodo: '2025-20', codigo: 'ASUC01008', nombre: 'Comprensión y Producción de Textos 2', creditos: 4, nota: '14' },
      { periodo: '2025-20', codigo: 'ASUC01009', nombre: 'Matemática Superior', creditos: 4, nota: '12' },
      { periodo: '2025-20', codigo: 'ASUC01010', nombre: 'Algoritmia', creditos: 3, nota: '15' },
      { periodo: '2025-20', codigo: 'ASUC01011', nombre: 'Modelado de Negocios', creditos: 3, nota: '16' },
      { periodo: '2025-10', codigo: 'ASUC01001', nombre: 'Estrategias y Herramientas Digitales para el Aprendizaje', creditos: 4, nota: '14' },
      { periodo: '2025-10', codigo: 'ASUC01002', nombre: 'Matemática Básica', creditos: 4, nota: '12' },
      { periodo: '2025-10', codigo: 'ASUC01003', nombre: 'Química 1', creditos: 4, nota: '13' },
      { periodo: '2025-10', codigo: 'ASUC01004', nombre: 'Comprensión y Producción de Textos 1', creditos: 3, nota: '15' },
      { periodo: '2025-10', codigo: 'ASUC01005', nombre: 'Introducción a la Ingeniería Empresarial', creditos: 3, nota: '16' },
      { periodo: '2025-10', codigo: 'ASUC01006', nombre: 'Laboratorio de Liderazgo e Innovación', creditos: 3, nota: '17' },
    ],
  },
];
