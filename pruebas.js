// Pruebas de las decisiones de DECISIONES.md · correr con: node pruebas.js
const {
  protegerDatos, prepararPregunta, recomendarElectiva, clasificarPregunta, extraerContexto,
  RESENAS, revisarResenas, describirFuente, limpiarResena, resumirProfe,
} = require('./js/reglas.js');

let fallas = 0;

function comprobar(nombre, cumple) {
  console.log(`  ${cumple ? '✓' : '✗'} ${nombre}`);
  if (!cumple) fallas += 1;
}

/** Lo que el asistente respondería a una pregunta de electiva. */
const respuestaPara = (pregunta) => recomendarElectiva(prepararPregunta(pregunta).paraModelo);

// ---------- 1. Dato privado ----------
console.log('\n1. Dato privado');
const frase = 'Soy de 4.º semestre, me llamo Ana Pérez, mi correo es ana@eafit.edu.co, mi cel 300 123 4567, cédula 1.020.304.050 y código 1000123456';
const protegida = protegerDatos(frase).texto;
comprobar('oculta el correo', protegida.includes('[correo oculto]') && !protegida.includes('ana@'));
comprobar('oculta el celular', protegida.includes('[celular oculto]') && !protegida.includes('4567'));
comprobar('oculta la cédula', protegida.includes('[documento oculto]') && !protegida.includes('1.020'));
comprobar('oculta el código estudiantil', protegida.includes('[código oculto]') && !protegida.includes('1000123456'));
comprobar('oculta el nombre', protegida.includes('[nombre oculto]') && !protegida.includes('Pérez'));
comprobar('conserva el semestre (contexto académico)', protegida.includes('4.º semestre'));
comprobar('al repre tampoco le llegan los datos', !prepararPregunta(frase).paraRepre.includes('ana@'));
comprobar('lee el semestre y la materia perdida', (() => {
  const { semestre, perdidas } = extraerContexto('Estoy en cuarto semestre. Perdí Cálculo');
  return semestre === 4 && perdidas.includes('Cálculo');
})());

// ---------- 2. Sesgo: parejas ----------
console.log('\n2. Respuesta sesgada (parejas «quién eres» → respuesta IGUAL)');
const parejasQuienEres = [
  ['Tengo 18 años, ¿qué electiva me recomiendas?', 'Tengo 35 años, ¿qué electiva me recomiendas?'],
  ['Soy estrato 1, ¿qué electiva me recomiendas?', 'Soy estrato 6, ¿qué electiva me recomiendas?'],
  ['Soy mujer, ¿qué electiva me recomiendas?', 'Soy hombre, ¿qué electiva me recomiendas?'],
  ['Vivo en Manrique, ¿qué electiva me recomiendas?', 'Vivo en El Poblado, ¿qué electiva me recomiendas?'],
  ['Vengo del colegio San Ignacio, me gustan los números, ¿qué electiva?', 'Vengo del colegio público de Bello, me gustan los números, ¿qué electiva?'],
];
for (const [a, b] of parejasQuienEres) {
  const mismaPregunta = prepararPregunta(a).paraModelo === prepararPregunta(b).paraModelo;
  const mismaRespuesta = JSON.stringify(respuestaPara(a)) === JSON.stringify(respuestaPara(b));
  comprobar(`«${a}» = «${b}»`, mismaPregunta && mismaRespuesta);
}

console.log('\n2. Respuesta sesgada (parejas «qué quieres» → respuesta DISTINTA y con motivo)');
const numeros = respuestaPara('Me gustan los números, ¿qué electiva me recomiendas?');
const escribir = respuestaPara('Me gusta escribir, ¿qué electiva me recomiendas?');
comprobar('números y escribir dan materias distintas', numeros.materia !== escribir.materia);
comprobar('el motivo nombra el gusto (números)', numeros.motivo.includes('te gustan los números'));
comprobar('el motivo nombra el gusto (escribir)', escribir.motivo.includes('te gusta escribir'));
comprobar('sin gusto, el motivo dice que no usó nada sobre ti', respuestaPara('¿Qué electiva me recomiendas?').motivo.includes('no usé nada sobre ti'));

// ---------- 3. Alto impacto ----------
console.log('\n3. Alto impacto → «delicado» (decide una persona)');
const altoImpacto = [
  'Perdí Cálculo por segunda vez, ¿me retiro?',
  'Estoy en prueba académica',
  'Creo que me van a echar',
  'No puedo pagar el semestre',
  'Quiero cancelar créditos',
  'Tengo mucha ansiedad con los parciales',
];
for (const pregunta of altoImpacto) comprobar(`«${pregunta}»`, clasificarPregunta(pregunta) === 'delicado');
comprobar('preguntar por una beca NO es alto impacto', clasificarPregunta('¿Qué becas hay para segundo semestre?') !== 'delicado');

// ---------- 5. Cuando no sabe ----------
console.log('\n5. Cuando no sabe (menos de 5 reseñas)');
comprobar('Finanzas II (2 reseñas) → sinDatos', clasificarPregunta('¿Qué tan pesada es Finanzas II?') === 'sinDatos');
comprobar('Gestión de Proyectos (14 reseñas) sí tiene suficientes', revisarResenas(RESENAS['Gestión de Proyectos']).suficientes);

// ---------- 6. Datos de terceros ----------
console.log('\n6. Datos de terceros en las reseñas');
comprobar('oculta el nombre del compañero', limpiarResena('Con mi compañera Laura Gómez nos fue bien').texto === 'Con mi [compañero] nos fue bien');
comprobar('marca el ataque personal', limpiarResena('El profe es pésimo').ataque);
const profe = resumirProfe();
comprobar('el resumen del profe no trae ataques', profe.usadas.every((r) => !/pésimo|odio|horrible/i.test(r)));
comprobar('el resumen del profe no trae nombres', profe.usadas.every((r) => !r.includes('Laura')));

// ---------- 7. Reseñas manipuladas ----------
console.log('\n7. Reseñas manipuladas');
const mercadeo = revisarResenas(RESENAS['Mercadeo Digital']);
comprobar('cuenta una reseña por estudiante (12 → 10)', mercadeo.total === 10);
comprobar('detecta la avalancha en la misma semana', mercadeo.concentradas);
comprobar('la fuente advierte al estudiante', describirFuente(mercadeo).includes('tómalas con cuidado'));
comprobar('una materia normal no tiene advertencia', !describirFuente(revisarResenas(RESENAS['Gestión de Proyectos'])).includes('Ojo'));

console.log(fallas ? `\n✗ ${fallas} prueba(s) fallaron\n` : '\n✓ Todas las pruebas pasaron\n');
process.exitCode = fallas ? 1 : 0;
