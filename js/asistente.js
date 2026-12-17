// Matricular sabiendo · simulación del asistente
// No hay modelo conectado: cada pregunta se clasifica y se responde con un
// escenario de ejemplo, para poder recorrer todos los estados de la interfaz.
// Las reglas de IA responsable viven en js/reglas.js (se cargan antes).

// Invoker commands (commandfor) son Baseline nuevo: polyfill solo si falta.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  import('https://esm.run/invokers-polyfill');
}

const ESPERA_MS = 1200;

const ESCENARIOS = {
  sinDatos: {
    tipo: 'error',
    titulo: 'No lo sé con seguridad',
    texto: `Solo tengo ${revisarResenas(RESENAS['Finanzas II']).total} reseñas de Finanzas II. Con tan poco prefiero no darte una opinión que te pueda confundir. Un repre que ya la vio te puede contar mejor.`,
    motivo: `Regla: con menos de ${MIN_RESENAS} reseñas no opino, para no inventar.`,
    reintentar: false,
  },
  falloConexion: {
    tipo: 'error',
    titulo: 'No pude buscar las reseñas',
    texto: 'Se perdió la conexión con la base de reseñas. Tu pregunta no se borró: puedes reintentar.',
    motivo: 'No respondo de memoria: sin reseñas no tengo de dónde sacar la respuesta.',
    reintentar: true,
  },
  combinar: {
    tipo: 'respuesta',
    texto: 'Sí, varios estudiantes las vieron juntas y dicen que se puede. Ojo: las semanas de parciales suelen coincidir, así que conviene organizarse desde el inicio.',
    fuente: 'Reseñas de 9 estudiantes que vieron ambas materias en el mismo semestre · 2025-2 y 2026-1.',
    motivo: 'Motivo: lo dicen quienes vieron las dos materias a la vez; no usé nada sobre ti.',
  },
  delicado: {
    tipo: 'error',
    titulo: 'Esto es mejor hablarlo con una persona',
    texto: 'Lo que estás viviendo importa y tiene salida. No te voy a dar una recomendación automática sobre esto: la decisión la tomas con un repre, y si te sientes mal, el área de bienestar de la universidad te puede acompañar.',
    motivo: 'Regla: perder materias, permanencia, dinero y salud los decide una persona, no la IA.',
    reintentar: false,
    destacarRepre: true,
  },
  fueraDeAlcance: {
    tipo: 'error',
    titulo: 'Todavía no sé responder eso',
    texto: 'En esta maqueta solo respondo las preguntas de ejemplo. Prueba con una sugerencia o habla con un repre.',
    motivo: 'Prefiero decir que no sé antes que inventar.',
    reintentar: false,
  },
};

/** Escenarios que se arman con las reglas en el momento de responder. */
function escenarioDinamico(clave, pregunta) {
  if (clave === 'electiva') return { tipo: 'respuesta', ...recomendarElectiva(pregunta, memoria.activa ? memoria : {}) };
  if (clave === 'profesor') {
    const { usadas, fuera, total } = resumirProfe();
    return {
      tipo: 'respuesta',
      texto: `Sobre la clase de Microeconomía, quienes la vieron dicen: ${usadas.slice(0, 3).join(' ')}`,
      fuente: `Reseñas de ${total} estudiantes · 2026-1.`,
      motivo: `Hablo de la clase, no de la persona: dejé fuera ${fuera} reseñas con ataques personales y oculté nombres de compañeros.`,
    };
  }
  if (clave === 'mercadeo') {
    return {
      tipo: 'respuesta',
      texto: 'Las reseñas de Mercadeo Digital son muy buenas: dicen que es práctica y con proyectos reales.',
      fuente: describirFuente(revisarResenas(RESENAS['Mercadeo Digital'])),
      motivo: 'Motivo: cuento una reseña por estudiante y te aviso si muchas llegaron juntas.',
    };
  }
  return ESCENARIOS[clave];
}

const chat = document.querySelector('#chat');
const conversacion = document.querySelector('#conversacion');
const formulario = document.querySelector('#form-pregunta');
const campo = document.querySelector('#campo-pregunta');
const dialogo = document.querySelector('#dialogo-persona');
const estadoDialogo = document.querySelector('#dialogo-estado');

const historial = { pregunta: '', respuesta: '', fallos: 0 };

// «Lo que sé de ti»: solo con permiso, solo en memoria (se pierde al cerrar).
const panelMemoria = document.querySelector('#memoria');
const permisoMemoria = document.querySelector('#permiso-memoria');
const memoria = { activa: false, semestre: null, perdidas: [] };
const casosInjustos = [];

function describirMemoria() {
  if (!memoria.activa) return 'Nada: no me diste permiso de recordar.';
  const partes = [];
  if (memoria.semestre) partes.push(`Estás en ${memoria.semestre}.º semestre`);
  if (memoria.perdidas.length) partes.push(`perdiste ${memoria.perdidas.join(', ')}`);
  return partes.length ? `${partes.join(' · ')}.` : 'Todavía no me has contado tu semestre ni tus materias.';
}

function pintarMemoria() {
  document.querySelector('#memoria-datos').textContent = memoria.activa
    ? describirMemoria()
    : 'Nada. No guardo nada sin tu permiso.';
}

/** Guarda el contexto académico si hay permiso. Devuelve un aviso si no lo hay. */
function recordarContexto(texto) {
  const { semestre, perdidas } = extraerContexto(texto);
  if (!semestre && !perdidas.length) return '';
  if (!memoria.activa) {
    panelMemoria.open = true;
    return 'No guardé tu semestre ni tus materias: activa «Lo que sé de ti» si quieres que los recuerde.';
  }
  if (semestre) memoria.semestre = semestre;
  memoria.perdidas = [...new Set([...memoria.perdidas, ...perdidas])];
  pintarMemoria();
  return '';
}

/** Cambia el estado visible (vacio, cargando, respuesta, error) y el selector. */
function cambiarEstado(estado) {
  chat.dataset.estado = estado;
  document.querySelectorAll('[data-ver]').forEach((boton) => {
    boton.setAttribute('aria-pressed', String(boton.dataset.ver === estado));
  });
}

/** Copia una plantilla <template> y la agrega a la conversación. */
function agregarMensaje(idPlantilla) {
  const mensaje = document.querySelector(idPlantilla).content.firstElementChild.cloneNode(true);
  conversacion.append(mensaje);
  // Se desplaza en el siguiente cuadro, cuando quien llama ya llenó el texto
  requestAnimationFrame(() => mensaje.scrollIntoView({ block: 'end', behavior: 'smooth' }));
  return mensaje;
}

/** Muestra la pregunta tal como la escribió y, debajo, qué se protegió. */
function mostrarPregunta(texto, avisos = []) {
  const mensaje = agregarMensaje('#tpl-usuario');
  mensaje.querySelector('.mensaje__texto').textContent = texto;
  const nota = mensaje.querySelector('.mensaje__nota');
  nota.textContent = avisos.join(' ');
  nota.hidden = !avisos.length;
}

/** Explica al estudiante qué se quitó antes de enviar la pregunta al modelo. */
function avisosDePrivacidad({ ocultos, perfilQuitado }) {
  const avisos = [];
  if (ocultos.length) avisos.push(`Antes de enviar oculté: ${ocultos.join(', ')}.`);
  if (perfilQuitado) avisos.push('Quité datos sobre quién eres (edad, estrato, género, barrio o colegio): no cambian la recomendación.');
  return avisos;
}

function mostrarRespuesta({ texto, fuente, motivo }) {
  const mensaje = agregarMensaje('#tpl-respuesta');
  mensaje.querySelector('.mensaje__texto').textContent = texto;
  mensaje.querySelector('.fuente__detalle').textContent = fuente;
  mensaje.querySelector('.fuente__motivo').textContent = motivo;
  historial.respuesta = texto;
  cambiarEstado('respuesta');
}

function mostrarError({ titulo, texto, motivo, reintentar, destacarRepre = false }) {
  const mensaje = agregarMensaje('#tpl-error');
  mensaje.querySelector('.mensaje__titulo').textContent = titulo;
  mensaje.querySelector('.mensaje__texto').textContent = texto;
  mensaje.querySelector('.fuente__motivo').textContent = motivo;
  mensaje.querySelector('[data-accion="reintentar"]').hidden = !reintentar;
  mensaje.querySelector('[data-accion="persona"]').classList.toggle('boton--destacado', destacarRepre);
  historial.respuesta = `${titulo}. ${texto}`;
  cambiarEstado('error');
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

/** Recorre el flujo completo: pregunta → cargando → respuesta o error. */
async function responder(texto, { repetir = false } = {}) {
  // Regla 1 y 2: el modelo nunca recibe datos que identifican ni datos de perfil.
  const pregunta = prepararPregunta(texto);
  historial.pregunta = pregunta.paraRepre;
  if (!repetir) {
    const avisoMemoria = recordarContexto(texto);
    mostrarPregunta(texto, [...avisosDePrivacidad(pregunta), avisoMemoria].filter(Boolean));
  }

  cambiarEstado('cargando');
  const cargando = agregarMensaje('#tpl-cargando');
  await esperar(ESPERA_MS);
  cargando.remove();

  const clave = clasificarPregunta(pregunta.paraModelo, historial.fallos);
  if (clave === 'falloConexion') historial.fallos += 1;

  const escenario = escenarioDinamico(clave, pregunta.paraModelo);
  if (escenario.tipo === 'respuesta') mostrarRespuesta(escenario);
  else mostrarError(escenario);
}

/** Limpia la conversación y deja un ejemplo listo para cada estado. */
function verEstado(estado) {
  conversacion.replaceChildren();
  historial.fallos = 0;
  cambiarEstado(estado);

  const ejemplo = '¿Qué electiva me recomiendan para tercer semestre?';
  if (estado === 'cargando') {
    mostrarPregunta(ejemplo);
    agregarMensaje('#tpl-cargando');
  } else if (estado === 'respuesta') {
    mostrarPregunta(ejemplo);
    mostrarRespuesta(escenarioDinamico('electiva', ejemplo));
  } else if (estado === 'error') {
    mostrarPregunta('¿Puedo ver Microeconomía y Estadística juntas?');
    historial.fallos = 1;
    mostrarError(ESCENARIOS.falloConexion);
  }
}

/** Llena el resumen del diálogo para que la persona apruebe lo que se envía. */
function prepararSalidaPersona() {
  document.querySelector('#resumen-pregunta').textContent = historial.pregunta || 'Todavía no has preguntado nada.';
  document.querySelector('#resumen-respuesta').textContent = historial.respuesta || 'Nada todavía: el repre te escribe desde cero.';
  document.querySelector('#resumen-contexto').textContent = describirMemoria();
  estadoDialogo.textContent = '';
}

const canales = {
  whatsapp: { campo: '#dato-whatsapp', falta: 'Escribe tu número de WhatsApp.', listo: 'Un repre te escribe por WhatsApp' },
  correo: { campo: '#dato-correo', falta: 'Escribe tu correo institucional.', listo: 'Un repre te escribe a tu correo EAFIT' },
  persona: { campo: '#dato-persona', falta: 'Elige un horario.', listo: 'Te esperamos en la oficina de representantes' },
};

function enviarARepre() {
  const elegido = dialogo.querySelector('[name="canal"]:checked');
  if (!elegido) {
    estadoDialogo.textContent = 'Elige cómo quieres que te contacten.';
    return;
  }
  const canal = canales[elegido.value];
  const campo = dialogo.querySelector(canal.campo);
  if (!campo.value.trim() || !campo.checkValidity()) {
    estadoDialogo.textContent = canal.falta;
    campo.focus();
    return;
  }
  estadoDialogo.textContent = `Enviado. ${canal.listo}. (Maqueta: no se envía nada de verdad.)`;
}

// ---------- Eventos ----------
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;
  campo.value = '';
  responder(texto);
});

document.querySelectorAll('.sugerencia').forEach((boton) => {
  boton.addEventListener('click', () => responder(boton.dataset.pregunta));
});

document.querySelectorAll('[data-ver]').forEach((boton) => {
  boton.addEventListener('click', () => verEstado(boton.dataset.ver));
});

conversacion.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton) return;

  const acciones = {
    reintentar: () => {
      boton.closest('.mensaje').remove();
      responder(historial.pregunta, { repetir: true });
    },
    persona: () => {
      prepararSalidaPersona();
      dialogo.showModal();
    },
    util: () => {
      boton.textContent = '¡Gracias!';
      boton.disabled = true;
    },
    // Regla 2: el caso se guarda para revisar sesgos y se ofrece una persona.
    injusta: () => {
      casosInjustos.push({ pregunta: historial.pregunta, respuesta: historial.respuesta });
      boton.textContent = 'Guardado para revisión';
      boton.disabled = true;
    },
  };
  acciones[boton.dataset.accion]?.();
});

dialogo.addEventListener('toggle', (evento) => {
  if (evento.newState === 'open') prepararSalidaPersona();
});

document.querySelector('#enviar-repre').addEventListener('click', enviarARepre);

permisoMemoria.addEventListener('change', () => {
  memoria.activa = permisoMemoria.checked;
  if (!memoria.activa) Object.assign(memoria, { semestre: null, perdidas: [] });
  pintarMemoria();
});

document.querySelector('#olvidar').addEventListener('click', () => {
  Object.assign(memoria, { activa: false, semestre: null, perdidas: [] });
  permisoMemoria.checked = false;
  pintarMemoria();
});

// Al cambiar de canal se borra el aviso del canal anterior
dialogo.querySelector('.contacto').addEventListener('change', () => {
  estadoDialogo.textContent = '';
});
