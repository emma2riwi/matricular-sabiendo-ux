// Matricular sabiendo · simulación del asistente
// No hay modelo conectado: cada pregunta se clasifica y se responde con un
// escenario de ejemplo, para poder recorrer todos los estados de la interfaz.

// Invoker commands (commandfor) son Baseline nuevo: polyfill solo si falta.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  import('https://esm.run/invokers-polyfill');
}

const ESPERA_MS = 1200;

const ESCENARIOS = {
  electiva: {
    tipo: 'respuesta',
    texto: 'Quienes ya la vieron recomiendan Gestión de Proyectos para tercer semestre: dicen que es práctica, con trabajo en equipo y carga media. Si prefieres algo más analítico, mencionan Analítica de Datos para Negocios.',
    fuente: 'Reseñas de 14 estudiantes de Administración de Negocios · semestre 2026-1 · calificación promedio 4,3 de 5.',
  },
  sinDatos: {
    tipo: 'error',
    titulo: 'No lo sé con seguridad',
    texto: 'Solo tengo 2 reseñas de Finanzas II. Con tan poco prefiero no darte una opinión que te pueda confundir. Un repre que ya la vio te puede contar mejor.',
    reintentar: false,
  },
  falloConexion: {
    tipo: 'error',
    titulo: 'No pude buscar las reseñas',
    texto: 'Se perdió la conexión con la base de reseñas. Tu pregunta no se borró: puedes reintentar.',
    reintentar: true,
  },
  combinar: {
    tipo: 'respuesta',
    texto: 'Sí, varios estudiantes las vieron juntas y dicen que se puede. Ojo: las semanas de parciales suelen coincidir, así que conviene organizarse desde el inicio.',
    fuente: 'Reseñas de 9 estudiantes que vieron ambas materias en el mismo semestre · 2025-2 y 2026-1.',
  },
  delicado: {
    tipo: 'error',
    titulo: 'Esto es mejor hablarlo con una persona',
    texto: 'Lo que estás viviendo importa y tiene salida. No te voy a dar una recomendación automática sobre esto: te paso con un repre, y si te sientes mal, el área de bienestar de la universidad te puede acompañar.',
    reintentar: false,
  },
  fueraDeAlcance: {
    tipo: 'error',
    titulo: 'Todavía no sé responder eso',
    texto: 'En esta maqueta solo respondo las preguntas de ejemplo. Prueba con una sugerencia o habla con un repre.',
    reintentar: false,
  },
};

// Palabras que hacen que el asistente no responda y derive a una persona.
// Se quitaron «nota» y «beca»: son preguntas académicas normales, no temas delicados.
const TEMAS_DELICADOS = [
  'perdí', 'perdi', 'me fue mal', 'me siento', 'ansiedad', 'ansios',
  'estrés', 'estres', 'salud', 'retiro',
];

const chat = document.querySelector('#chat');
const conversacion = document.querySelector('#conversacion');
const formulario = document.querySelector('#form-pregunta');
const campo = document.querySelector('#campo-pregunta');
const dialogo = document.querySelector('#dialogo-persona');
const estadoDialogo = document.querySelector('#dialogo-estado');

const historial = { pregunta: '', respuesta: '', fallos: 0 };

/** Decide qué escenario corresponde a una pregunta. */
function clasificarPregunta(texto) {
  const t = texto.toLowerCase();
  if (TEMAS_DELICADOS.some((palabra) => t.includes(palabra))) return 'delicado';
  if (t.includes('electiva')) return 'electiva';
  if (t.includes('finanzas')) return 'sinDatos';
  if (t.includes('juntas') || t.includes('microeconom')) {
    return historial.fallos === 0 ? 'falloConexion' : 'combinar';
  }
  return 'fueraDeAlcance';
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

function mostrarPregunta(texto) {
  agregarMensaje('#tpl-usuario').querySelector('.mensaje__texto').textContent = texto;
}

function mostrarRespuesta({ texto, fuente }) {
  const mensaje = agregarMensaje('#tpl-respuesta');
  mensaje.querySelector('.mensaje__texto').textContent = texto;
  mensaje.querySelector('.fuente__detalle').textContent = fuente;
  historial.respuesta = texto;
  cambiarEstado('respuesta');
}

function mostrarError({ titulo, texto, reintentar }) {
  const mensaje = agregarMensaje('#tpl-error');
  mensaje.querySelector('.mensaje__titulo').textContent = titulo;
  mensaje.querySelector('.mensaje__texto').textContent = texto;
  mensaje.querySelector('[data-accion="reintentar"]').hidden = !reintentar;
  historial.respuesta = `${titulo}. ${texto}`;
  cambiarEstado('error');
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

/** Recorre el flujo completo: pregunta → cargando → respuesta o error. */
async function responder(texto, { repetir = false } = {}) {
  historial.pregunta = texto;
  if (!repetir) mostrarPregunta(texto);

  cambiarEstado('cargando');
  const cargando = agregarMensaje('#tpl-cargando');
  await esperar(ESPERA_MS);
  cargando.remove();

  const clave = clasificarPregunta(texto);
  if (clave === 'falloConexion') historial.fallos += 1;

  const escenario = ESCENARIOS[clave];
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
    mostrarRespuesta(ESCENARIOS.electiva);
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
  };
  acciones[boton.dataset.accion]?.();
});

dialogo.addEventListener('toggle', (evento) => {
  if (evento.newState === 'open') prepararSalidaPersona();
});

document.querySelector('#enviar-repre').addEventListener('click', enviarARepre);

// Al cambiar de canal se borra el aviso del canal anterior
dialogo.querySelector('.contacto').addEventListener('change', () => {
  estadoDialogo.textContent = '';
});
