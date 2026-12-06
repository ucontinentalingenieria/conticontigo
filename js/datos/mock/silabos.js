// SÍLABOS FICTICIOS para el prototipo: resultados y temas por unidad.
// En la integración real vendrán del repositorio de sílabos (fuente por definir).

const s = (resultado, unidades) => ({
  resultadoCurso: resultado,
  unidades: unidades.map(([titulo, temas], i) => ({ n: i + 1, titulo, temas })),
});

export const SILABOS = {
  ASUC00101: s('Resuelve problemas de integración y sus aplicaciones.', [
    ['Integral indefinida', ['Antiderivadas', 'Integración por sustitución', 'Integración por partes']],
    ['Integral definida', ['Sumas de Riemann', 'Teorema fundamental del cálculo', 'Propiedades de la integral definida']],
    ['Aplicaciones de la integral', ['Áreas entre curvas', 'Volúmenes de sólidos de revolución', 'Longitud de arco']],
    ['Series y sucesiones', ['Sucesiones convergentes', 'Criterios de convergencia', 'Series de potencias']],
  ]),
  ASUC00102: s('Explica fenómenos mecánicos usando las leyes de Newton y la conservación de la energía.', [
    ['Cinemática', ['Movimiento rectilíneo', 'Movimiento en dos dimensiones', 'Movimiento circular']],
    ['Dinámica', ['Leyes de Newton', 'Diagramas de cuerpo libre', 'Fuerza de rozamiento']],
    ['Trabajo y energía', ['Trabajo de una fuerza', 'Energía cinética y potencial', 'Conservación de la energía']],
    ['Cantidad de movimiento', ['Impulso', 'Choques', 'Centro de masa']],
  ]),
  ASUC00103: s('Desarrolla programas aplicando el paradigma orientado a objetos.', [
    ['Clases y objetos', ['Atributos y métodos', 'Constructores', 'Encapsulamiento']],
    ['Herencia y polimorfismo', ['Herencia simple', 'Sobrescritura de métodos', 'Polimorfismo']],
    ['Interfaces y colecciones', ['Clases abstractas', 'Interfaces', 'Listas y mapas']],
    ['Excepciones y archivos', ['Manejo de excepciones', 'Lectura de archivos', 'Escritura de archivos']],
  ]),
  ASUC00104: s('Comunica ideas con claridad de forma oral y escrita en contextos académicos.', [
    ['La comunicación', ['Elementos de la comunicación', 'Barreras comunicativas', 'Escucha activa']],
    ['El texto académico', ['Coherencia y cohesión', 'Párrafo argumentativo', 'Uso de conectores']],
    ['Fuentes y citas', ['Búsqueda de información confiable', 'Citas y referencias', 'Parafraseo']],
    ['Exposición oral', ['Estructura de una exposición', 'Recursos de apoyo', 'Manejo del tiempo']],
  ]),
  ASUC00105: s('Relaciona la estructura de la materia con sus propiedades y reacciones.', [
    ['Materia y átomo', ['Propiedades de la materia', 'Modelos atómicos', 'Configuración electrónica']],
    ['Tabla periódica y enlaces', ['Propiedades periódicas', 'Enlace iónico y covalente', 'Geometría molecular']],
    ['Reacciones químicas', ['Tipos de reacciones', 'Balanceo de ecuaciones', 'Estequiometría']],
    ['Soluciones', ['Concentración de soluciones', 'Diluciones', 'Ácidos y bases']],
  ]),
  ASUC00201: s('Explica las funciones del proceso administrativo en una organización.', [
    ['La administración', ['Evolución del pensamiento administrativo', 'Tipos de organizaciones', 'Rol del administrador']],
    ['Planeamiento', ['Misión y visión', 'Objetivos estratégicos', 'Análisis FODA']],
    ['Organización y dirección', ['Estructura organizacional', 'Liderazgo', 'Motivación']],
    ['Control', ['Indicadores de gestión', 'Retroalimentación', 'Mejora continua']],
  ]),
  ASUC00202: s('Registra operaciones contables y elabora estados financieros básicos.', [
    ['Fundamentos contables', ['La ecuación contable', 'Cuentas y partida doble', 'Plan contable']],
    ['Registro de operaciones', ['Libro diario', 'Libro mayor', 'Asientos de ajuste']],
    ['Estados financieros', ['Balance de comprobación', 'Estado de situación financiera', 'Estado de resultados']],
    ['Análisis básico', ['Ratios de liquidez', 'Ratios de rentabilidad', 'Interpretación de resultados']],
  ]),
  ASUC00203: s('Aplica herramientas matemáticas a decisiones de negocio.', [
    ['Funciones', ['Función lineal', 'Función de costo e ingreso', 'Punto de equilibrio']],
    ['Matemática financiera', ['Interés simple', 'Interés compuesto', 'Tasas equivalentes']],
    ['Sistemas de ecuaciones', ['Métodos de solución', 'Matrices', 'Aplicaciones a la producción']],
    ['Optimización', ['Derivada y razón de cambio', 'Máximos y mínimos', 'Aplicaciones de optimización']],
  ]),
  ASUC00301: s('Describe los procesos psicológicos básicos y su relación con la conducta.', [
    ['La psicología como ciencia', ['Objeto de estudio', 'Enfoques psicológicos', 'Métodos de investigación']],
    ['Procesos básicos', ['Sensación y percepción', 'Atención', 'Memoria']],
    ['Procesos superiores', ['Pensamiento', 'Lenguaje', 'Inteligencia']],
    ['Afectividad', ['Emociones', 'Motivación', 'Personalidad']],
  ]),
  ASUC00302: s('Organiza y describe datos usando medidas estadísticas.', [
    ['Organización de datos', ['Tipos de variables', 'Tablas de frecuencia', 'Gráficos estadísticos']],
    ['Medidas de tendencia central', ['Media', 'Mediana', 'Moda']],
    ['Medidas de dispersión', ['Rango y varianza', 'Desviación estándar', 'Coeficiente de variación']],
    ['Medidas de posición y forma', ['Cuartiles y percentiles', 'Asimetría', 'Diagrama de caja']],
  ]),
  ASUC00303: s('Explica la organización y el funcionamiento del cuerpo humano.', [
    ['La célula', ['Estructura celular', 'Funciones celulares', 'División celular']],
    ['Tejidos y sistemas', ['Tipos de tejidos', 'Sistema nervioso', 'Sistema endocrino']],
    ['Sistemas de mantenimiento', ['Sistema digestivo', 'Sistema respiratorio', 'Sistema circulatorio']],
    ['Genética básica', ['ADN y genes', 'Herencia', 'Mutaciones']],
  ]),
  ASUC00304: s('Argumenta decisiones éticas en situaciones de la vida ciudadana y profesional.', [
    ['Fundamentos de ética', ['Moral y ética', 'Valores', 'Dilemas éticos']],
    ['Persona y sociedad', ['Dignidad humana', 'Derechos humanos', 'Responsabilidad social']],
    ['Ciudadanía', ['Participación ciudadana', 'Estado y democracia', 'Interculturalidad']],
    ['Ética profesional', ['Códigos de ética', 'Integridad académica', 'Casos de la profesión']],
  ]),
  // ---- Ingeniería Empresarial (plan 202410). Unidades y temas INVENTADOS para la simulación. ----
  ASUC01007: s('Resuelve problemas con matrices, vectores y geometría analítica.', [
    ['Matrices y determinantes', ['Operaciones con matrices', 'Determinantes', 'Matriz inversa']],
    ['Sistemas de ecuaciones lineales', ['Método de Gauss', 'Regla de Cramer', 'Sistemas homogéneos']],
    ['Vectores en el plano y el espacio', ['Producto escalar', 'Producto vectorial', 'Rectas y planos']],
    ['Cónicas', ['Circunferencia y parábola', 'Elipse', 'Hipérbola']],
  ]),
  ASUC01008: s('Produce textos académicos argumentativos con fuentes citadas.', [
    ['El texto argumentativo', ['Tesis y argumentos', 'Tipos de argumentos', 'Falacias frecuentes']],
    ['Búsqueda de información', ['Fuentes confiables', 'Fichas de resumen', 'Paráfrasis']],
    ['Redacción académica', ['Normas APA', 'Citas y referencias', 'Revisión del borrador']],
    ['Exposición oral', ['Estructura de la exposición', 'Recursos visuales', 'Manejo de preguntas']],
  ]),
  ASUC01009: s('Aplica funciones, límites y continuidad a problemas de ingeniería.', [
    ['Funciones reales', ['Dominio y rango', 'Gráfica de funciones', 'Funciones compuestas e inversas']],
    ['Funciones especiales', ['Exponenciales', 'Logarítmicas', 'Trigonométricas']],
    ['Límites', ['Límites laterales', 'Límites al infinito', 'Formas indeterminadas']],
    ['Continuidad', ['Continuidad en un punto', 'Tipos de discontinuidad', 'Teorema del valor intermedio']],
  ]),
  ASUC01010: s('Diseña algoritmos para resolver problemas y los expresa en pseudocódigo.', [
    ['Fundamentos del algoritmo', ['Entrada, proceso y salida', 'Diagramas de flujo', 'Pseudocódigo']],
    ['Estructuras de control', ['Condicionales', 'Bucles', 'Contadores y acumuladores']],
    ['Arreglos', ['Vectores', 'Matrices', 'Búsqueda y ordenamiento']],
    ['Funciones', ['Parámetros', 'Retorno de valores', 'Recursividad básica']],
  ]),
  ASUC01011: s('Representa el modelo de negocio de una organización y sus procesos.', [
    ['El modelo de negocio', ['Lienzo de modelo de negocio', 'Propuesta de valor', 'Segmentos de clientes']],
    ['Procesos de negocio', ['Mapa de procesos', 'Notación BPMN', 'Actores y roles']],
    ['Análisis del entorno', ['Análisis PESTEL', 'Cinco fuerzas', 'FODA']],
    ['Mejora del modelo', ['Indicadores', 'Rediseño de procesos', 'Presentación del modelo']],
  ]),
  ASUC01013: s('Analiza datos con estadística descriptiva y modelos de probabilidad.', [
    ['Estadística descriptiva', ['Tablas de frecuencia', 'Medidas de tendencia central', 'Medidas de dispersión']],
    ['Probabilidades', ['Espacio muestral', 'Probabilidad condicional', 'Teorema de Bayes']],
    ['Variables aleatorias', ['Distribución binomial', 'Distribución de Poisson', 'Distribución normal']],
    ['Introducción a la inferencia', ['Muestreo', 'Intervalos de confianza', 'Prueba de hipótesis']],
  ]),
  ASUC01018: s('Resuelve problemas de integración y sus aplicaciones en ingeniería.', [
    ['Integral indefinida', ['Antiderivadas', 'Sustitución', 'Integración por partes']],
    ['Técnicas de integración', ['Fracciones parciales', 'Sustitución trigonométrica', 'Integrales impropias']],
    ['Integral definida', ['Teorema fundamental del cálculo', 'Áreas entre curvas', 'Volúmenes de revolución']],
    ['Aplicaciones', ['Trabajo', 'Centro de masa', 'Excedente del consumidor']],
  ]),
  ASUC01019: s('Explica fenómenos eléctricos y magnéticos y resuelve circuitos simples.', [
    ['Electrostática', ['Ley de Coulomb', 'Campo eléctrico', 'Ley de Gauss']],
    ['Potencial y capacitancia', ['Potencial eléctrico', 'Condensadores', 'Energía almacenada']],
    ['Corriente y circuitos', ['Ley de Ohm', 'Leyes de Kirchhoff', 'Circuitos RC']],
    ['Magnetismo', ['Campo magnético', 'Ley de Ampère', 'Inducción de Faraday']],
  ]),
  ASUC01020: s('Diseña bases de datos relacionales y las consulta con SQL.', [
    ['Modelo entidad-relación', ['Entidades y atributos', 'Relaciones', 'Cardinalidad']],
    ['Modelo relacional', ['Llaves primarias y foráneas', 'Normalización', 'Integridad']],
    ['SQL básico', ['SELECT y filtros', 'JOIN', 'Funciones de agregación']],
    ['Consultas SQL complejas', ['Subconsultas', 'Vistas', 'Procedimientos almacenados']],
  ]),
  ASUC01021: s('Communicates in everyday situations using basic English structures.', [
    ['Meeting people', ['Verb to be', 'Personal information', 'Greetings']],
    ['Daily routines', ['Present simple', 'Adverbs of frequency', 'Telling the time']],
    ['Places and directions', ['There is / there are', 'Prepositions of place', 'Giving directions']],
    ['Past experiences', ['Past simple', 'Regular and irregular verbs', 'Time expressions']],
  ]),
  ASUC01022: s('Aplica marcos ágiles para gestionar proyectos en equipo.', [
    ['Mentalidad ágil', ['Manifiesto ágil', 'Principios ágiles', 'Ágil frente a tradicional']],
    ['Scrum', ['Roles', 'Eventos', 'Artefactos']],
    ['Kanban', ['Tablero Kanban', 'Límites de trabajo en curso', 'Métricas de flujo']],
    ['Mejora continua', ['Retrospectivas', 'Historias de usuario', 'Estimación']],
  ]),
};

// GUÍAS DE ESTUDIO por tema (ejemplo para la demo: Matemática Superior).
// Simulan lo que hará el agente de IA con los materiales del curso: una idea clave y una pregunta de práctica.
// Contenido propio y general; en la integración saldrá de los materiales oficiales del curso.
export const GUIAS = {
  ASUC01009: {
    'Dominio y rango': { idea: 'El dominio son los valores de x en los que la función existe; el rango, los valores que puede tomar y.', practica: '¿Cuál es el dominio de f(x) = √(x − 3)?', respuesta: 'x ≥ 3, porque dentro de una raíz cuadrada no puede haber un número negativo.' },
    'Gráfica de funciones': { idea: 'Graficar es ubicar pares (x, f(x)) y reconocer la forma: recta, parábola, curva exponencial…', practica: '¿Qué forma tiene la gráfica de f(x) = x² − 4 y dónde corta al eje x?', respuesta: 'Es una parábola que abre hacia arriba y corta al eje x en x = −2 y x = 2.' },
    'Funciones compuestas e inversas': { idea: 'La compuesta (f∘g)(x) aplica primero g y luego f. La inversa «deshace» lo que hace la función.', practica: 'Si f(x) = 2x + 1, ¿cuál es su inversa?', respuesta: 'f⁻¹(x) = (x − 1) / 2: se despeja x y se intercambian las variables.' },
    Exponenciales: { idea: 'f(x) = aˣ crece si a > 1 y decrece si está entre 0 y 1; cambia siempre al mismo ritmo porcentual.', practica: 'Resuelve 2ˣ = 8.', respuesta: 'x = 3, porque 2³ = 8.' },
    Logarítmicas: { idea: 'El logaritmo es la inversa de la exponencial: log_a(b) = c significa que aᶜ = b.', practica: '¿Cuánto vale log₁₀(1000)?', respuesta: '3, porque 10³ = 1000.' },
    Trigonométricas: { idea: 'Seno, coseno y tangente relacionan ángulos con los lados de un triángulo y se repiten cada 2π.', practica: '¿Cuánto vale sen(π/2)?', respuesta: '1: en π/2 (90°) el seno alcanza su valor máximo.' },
    'Límites laterales': { idea: 'Un límite existe solo si el límite por la izquierda y el límite por la derecha dan el mismo valor.', practica: 'Si por la izquierda la función se acerca a 2 y por la derecha a 5, ¿existe el límite?', respuesta: 'No, porque los límites laterales son distintos.' },
    'Límites al infinito': { idea: 'Describen qué pasa con f(x) cuando x crece sin parar; en un cociente de polinomios manda el término de mayor grado.', practica: '¿A qué valor se acerca (3x² + 1) / (x² − 5) cuando x tiende a infinito?', respuesta: 'A 3: el cociente de los coeficientes de x².' },
    'Formas indeterminadas': { idea: 'Expresiones como 0/0 o ∞/∞ no dan un valor directo: hay que factorizar, racionalizar o simplificar antes.', practica: 'Calcula el límite de (x² − 4) / (x − 2) cuando x tiende a 2.', respuesta: '4: se factoriza como (x − 2)(x + 2) / (x − 2) = x + 2 y luego se reemplaza x = 2.' },
    'Continuidad en un punto': { idea: 'f es continua en a si f(a) existe, el límite en a existe y ambos son iguales.', practica: 'Si f(1) = 3 pero el límite cuando x tiende a 1 es 2, ¿f es continua en 1?', respuesta: 'No: el valor de la función y el límite no coinciden.' },
    'Tipos de discontinuidad': { idea: 'Puede ser evitable (un «hueco»), de salto (los límites laterales difieren) o infinita (asíntota vertical).', practica: '¿Qué tipo de discontinuidad tiene f(x) = 1/x en x = 0?', respuesta: 'Infinita: hay una asíntota vertical en x = 0.' },
    'Teorema del valor intermedio': { idea: 'Si f es continua en [a, b], toma todos los valores que hay entre f(a) y f(b).', practica: 'Si f es continua, f(0) = −1 y f(1) = 2, ¿tiene f una raíz entre 0 y 1?', respuesta: 'Sí: pasa de un valor negativo a uno positivo, así que en algún punto vale 0.' },
  },
};
