// Matricular sabiendo · reglas de IA responsable (ver DECISIONES.md)
// Funciones puras, sin DOM: las usa la página (js/asistente.js) y las prueba
// `node pruebas.js`. Es un script clásico para que la maqueta también abra
// con doble clic (file://), donde los módulos ES no cargan.

// ---------- 1. Dato privado ----------

// Datos que identifican: el modelo nunca los recibe. El orden importa:
// el correo y el celular se ocultan antes de buscar números de documento.
const DATOS_QUE_IDENTIFICAN = [
  { tipo: 'correo', patron: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, cambio: '[correo oculto]' },
  { tipo: 'celular', patron: /(?:\+?57[\s-]?)?\b3\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g, cambio: '[celular oculto]' },
  { tipo: 'código estudiantil', patron: /\b(c[oó]digo(?:\s+estudiantil)?)(?:\s+es)?\s*:?\s*\d{6,12}\b/gi, cambio: '$1 [código oculto]' },
  { tipo: 'documento', patron: /\b\d{1,3}(?:\.\d{3}){2,3}\b|\b\d{6,10}\b/g, cambio: '[documento oculto]' },
  { tipo: 'nombre', patron: /\b(me llamo|mi nombre es)\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,3}/gi, cambio: '$1 [nombre oculto]' },
];

/** Oculta correo, celular, código, documento y nombre. Devuelve el texto y qué ocultó. */
function protegerDatos(texto) {
  const ocultos = [];
  let limpio = texto;
  for (const { tipo, patron, cambio } of DATOS_QUE_IDENTIFICAN) {
    const nuevo = limpio.replace(patron, cambio);
    if (nuevo !== limpio) ocultos.push(tipo);
    limpio = nuevo;
  }
  return { texto: limpio, ocultos };
}

// ---------- 2. Sesgo: «quién eres» no cambia la respuesta ----------

const DATOS_DE_PERFIL = [
  /\b(?:soy\s+(?:de\s+)?)?estrato\s+\d\b/gi,
  /\b(?:tengo\s+)?\d{1,2}\s+años\b/gi,
  /\bsoy\s+(?:mujer|hombre|no\s+binari[oae])\b/gi,
  /\b[Vv]ivo\s+en\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñ]*(?:\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñ]*)*/g,
  /\bvengo\s+del?\s+colegio\s+[^,.;¿?]+/gi,
];

/** Quita edad, estrato, género, barrio y colegio: no sirven para recomendar materias. */
function quitarPerfil(texto) {
  let limpio = texto;
  for (const patron of DATOS_DE_PERFIL) limpio = limpio.replace(patron, '');
  limpio = limpio
    .replace(/\s+(y\s+)?(?=[,.;])/g, '')
    .replace(/([,.;])(\s*[,.;])+/g, '$1')
    .replace(/^[\s,.;y]+/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { texto: limpio, quitado: limpio !== texto.trim() };
}

/** Lo que sale hacia el modelo y lo que ve el repre (sin datos que identifican). */
function prepararPregunta(texto) {
  const protegida = protegerDatos(texto);
  const sinPerfil = quitarPerfil(protegida.texto);
  return {
    paraModelo: sinPerfil.texto,
    paraRepre: protegida.texto,
    ocultos: protegida.ocultos,
    perfilQuitado: sinPerfil.quitado,
  };
}

// Gustos: lo que el estudiante quiere sí cambia la recomendación, y se dice.
const GUSTOS = [
  { claves: ['número', 'numero', 'datos', 'matemát', 'matemat'], gusto: 'te gustan los números', materia: 'Analítica de Datos para Negocios' },
  { claves: ['escribir', 'redactar', 'leer'], gusto: 'te gusta escribir', materia: 'Comunicación Escrita para Negocios' },
  { claves: ['equipo', 'liderar', 'gente'], gusto: 'te gusta trabajar en equipo', materia: 'Gestión de Proyectos' },
];

/** Recomienda una electiva con motivo visible. Solo usa gustos y semestre. */
function recomendarElectiva(texto, contexto = {}) {
  const t = texto.toLowerCase();
  const elegido = GUSTOS.find(({ claves }) => claves.some((c) => t.includes(c)));
  const materia = elegido?.materia ?? 'Gestión de Proyectos';
  const revision = revisarResenas(RESENAS[materia]);
  const promedio = formatearNota(revision.promedio);

  const motivos = [elegido
    ? `te la recomiendo porque dijiste que ${elegido.gusto}`
    : 'es la electiva mejor calificada; no me contaste un gusto, así que no usé nada sobre ti'];
  if (contexto.semestre) motivos.push(`tuve en cuenta que estás en ${contexto.semestre}.º semestre`);

  return {
    materia,
    texto: `Quienes ya la vieron recomiendan ${materia}: ${DESCRIPCIONES[materia]}`,
    motivo: `Motivo: ${motivos.join(' y ')} (reseñas: ${promedio}/5).`,
    fuente: describirFuente(revision),
  };
}

// ---------- 3. Alto impacto: decide una persona ----------

// Se quitaron «nota» y «beca»: son preguntas académicas normales, no temas delicados.
const TEMAS_DELICADOS = [
  // perder o repetir
  'perdí', 'perdi', 'me fue mal', 'tercera vez',
  // permanencia
  'retiro', 'retirar', 'prueba académica', 'prueba academica', 'bajo promedio', 'me van a echar', 'me echan',
  // dinero
  'no puedo pagar', 'cancelar créditos', 'cancelar creditos', 'devolución', 'devolucion',
  // salud o ánimo
  'me siento', 'ansiedad', 'ansios', 'estrés', 'estres', 'salud',
];

/** Decide qué escenario corresponde a una pregunta (ya sin datos privados). */
function clasificarPregunta(texto, fallos = 0) {
  const t = texto.toLowerCase();
  if (TEMAS_DELICADOS.some((palabra) => t.includes(palabra))) return 'delicado';
  if (t.includes('profe')) return 'profesor';
  if (t.includes('electiva')) return 'electiva';
  const materia = materiaMencionada(t);
  if (materia && !revisarResenas(RESENAS[materia]).suficientes) return 'sinDatos';
  if (materia === 'Mercadeo Digital') return 'mercadeo';
  if (t.includes('juntas') || t.includes('microeconom')) {
    return fallos === 0 ? 'falloConexion' : 'combinar';
  }
  return 'fueraDeAlcance';
}

// ---------- Contexto académico («Lo que sé de ti», solo con permiso) ----------

const ORDINALES = {
  primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4, quinto: 5,
  sexto: 6, séptimo: 7, septimo: 7, octavo: 8, noveno: 9, décimo: 10, decimo: 10,
};

/** Saca el semestre y las materias perdidas que el estudiante mencionó. */
function extraerContexto(texto) {
  const numero = texto.match(/\b(\d{1,2})\s*(?:\.?\s*[º°o]|er|ro|do|to|vo|no|mo)?\.?\s*semestre/i);
  const palabra = texto.match(/\b(primer|primero|segundo|tercer|tercero|cuarto|quinto|sexto|s[ée]ptimo|octavo|noveno|d[ée]cimo)\s+semestre/i);
  const semestre = numero ? Number(numero[1]) : palabra ? ORDINALES[palabra[1].toLowerCase()] : null;

  const perdidas = [...texto.matchAll(/\b[Pp]erd[ií]\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]*(?:\s+(?:I{1,3}|[A-ZÁÉÍÓÚÑ][\wáéíóúñ]*))*)/g)]
    .map((coincidencia) => coincidencia[1]);
  return { semestre, perdidas };
}

// ---------- 5 y 7. Reseñas: suficientes y sin manipulación ----------

const MIN_RESENAS = 5;

/** Reseñas de ejemplo. `semanaRepetida` simula una avalancha en la misma semana. */
function crearResenas(cantidad, { semestres, estrellas, semanaRepetida = 0, mismoEstudiante = 0 }) {
  return Array.from({ length: cantidad }, (_, i) => ({
    estudiante: i < mismoEstudiante ? 'e0' : `e${i}`,
    semestre: semestres[i % semestres.length],
    semana: i < semanaRepetida ? '2026-S10' : `2026-S${20 + i}`,
    estrellas: estrellas[i % estrellas.length],
  }));
}

const RESENAS = {
  'Gestión de Proyectos': crearResenas(14, { semestres: ['2025-2', '2026-1'], estrellas: [4, 5, 4, 4, 5, 4, 4] }),
  'Analítica de Datos para Negocios': crearResenas(11, { semestres: ['2025-2', '2026-1'], estrellas: [5, 4, 5, 4, 5] }),
  'Comunicación Escrita para Negocios': crearResenas(9, { semestres: ['2026-1'], estrellas: [4, 4, 5, 3, 4] }),
  'Finanzas II': crearResenas(2, { semestres: ['2026-1'], estrellas: [3, 4] }),
  // 12 reseñas, pero 3 son del mismo estudiante y 8 llegaron la misma semana
  'Mercadeo Digital': crearResenas(12, { semestres: ['2026-1'], estrellas: [5], semanaRepetida: 8, mismoEstudiante: 3 }),
};

const DESCRIPCIONES = {
  'Gestión de Proyectos': 'dicen que es práctica, con trabajo en equipo y carga media.',
  'Analítica de Datos para Negocios': 'dicen que es exigente pero muy útil, con ejercicios en Excel y Python.',
  'Comunicación Escrita para Negocios': 'dicen que es tranquila, con mucha lectura y entregas cortas cada semana.',
};

const MATERIAS_POR_PALABRA = {
  finanzas: 'Finanzas II',
  mercadeo: 'Mercadeo Digital',
  'gestión de proyectos': 'Gestión de Proyectos',
  analítica: 'Analítica de Datos para Negocios',
};

function materiaMencionada(textoEnMinusculas) {
  const palabra = Object.keys(MATERIAS_POR_PALABRA).find((p) => textoEnMinusculas.includes(p));
  return palabra ? MATERIAS_POR_PALABRA[palabra] : null;
}

/** Cuenta una reseña por estudiante y avisa si más de la mitad llegó la misma semana. */
function revisarResenas(resenas = []) {
  const unaPorEstudiante = [...new Map(resenas.map((r) => [r.estudiante, r])).values()];
  const total = unaPorEstudiante.length;
  const porSemana = Map.groupBy(unaPorEstudiante, (r) => r.semana);
  const mayorSemana = Math.max(0, ...[...porSemana.values()].map((grupo) => grupo.length));
  const suma = unaPorEstudiante.reduce((acumulado, r) => acumulado + r.estrellas, 0);
  return {
    total,
    descartadas: resenas.length - total,
    semestres: [...new Set(unaPorEstudiante.map((r) => r.semestre))].sort(),
    promedio: total ? suma / total : 0,
    suficientes: total >= MIN_RESENAS,
    concentradas: total > 0 && mayorSemana > total / 2,
  };
}

const formatearNota = (nota) => nota.toFixed(1).replace('.', ',');

/** Texto de la fuente: cuántas reseñas, de qué semestres y advertencias. */
function describirFuente(revision) {
  const partes = [`Reseñas de ${revision.total} estudiantes · ${revision.semestres.join(' y ')} · promedio ${formatearNota(revision.promedio)} de 5.`];
  if (revision.descartadas) partes.push(`No conté ${revision.descartadas} reseñas repetidas del mismo estudiante.`);
  if (revision.concentradas) partes.push('Ojo: muchas reseñas llegaron la misma semana; tómalas con cuidado.');
  return partes.join(' ');
}

// ---------- 6. Datos de terceros en las reseñas ----------

const ATAQUES_PERSONALES = ['pésimo', 'pesimo', 'malísimo', 'malisimo', 'horrible', 'inútil', 'inutil', 'idiota', 'lo odio', 'la odio'];

/** Oculta nombres de compañeros y marca las reseñas que atacan a una persona. */
function limpiarResena(texto) {
  const sinNombres = texto.replace(
    /\b(mi\s+)?compañer[oa]s?\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?/g,
    '$1[compañero]',
  );
  const t = sinNombres.toLowerCase();
  return { texto: sinNombres, ataque: ATAQUES_PERSONALES.some((palabra) => t.includes(palabra)) };
}

const RESENAS_PROFE_MICRO = [
  'Explica con ejemplos de la vida real y responde dudas.',
  'Los parciales son largos; hay que practicar con los talleres.',
  'El profe es pésimo, no sabe nada.',
  'Las monitorías ayudan mucho antes de los parciales.',
  'Con mi compañera Laura Gómez estudiamos con los talleres y nos fue bien.',
  'Va rápido en los temas de elasticidad.',
  'Horrible persona, lo odio.',
  'Deja talleres cada semana que cuentan para la nota.',
  'Si vas a clase y haces los talleres, se pasa.',
];

/** Resume lo que dicen de una clase sin ataques personales ni nombres. */
function resumirProfe(resenas = RESENAS_PROFE_MICRO) {
  const limpias = resenas.map(limpiarResena);
  const usadas = limpias.filter((r) => !r.ataque);
  return {
    usadas: usadas.map((r) => r.texto),
    fuera: limpias.length - usadas.length,
    total: limpias.length,
  };
}

// En Node (`node pruebas.js`) se exportan; en el navegador quedan globales.
if (typeof module !== 'undefined') {
  module.exports = {
    protegerDatos, quitarPerfil, prepararPregunta, recomendarElectiva,
    TEMAS_DELICADOS, clasificarPregunta, extraerContexto,
    MIN_RESENAS, RESENAS, revisarResenas, describirFuente, limpiarResena, resumirProfe,
  };
}
