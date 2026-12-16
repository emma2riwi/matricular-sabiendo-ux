# Matricular sabiendo · maqueta del asistente

Evidencia de la **Semana 1 de IA · Trayecto 2** (Riwi): taller de experiencia de usuario para una aplicación con IA.

**El asistente:** «Matricular sabiendo» recomienda materias y electivas de Administración de Negocios (EAFIT) a partir de lo que cuentan los estudiantes que ya las vieron. Nace de la propuesta 2 de la campaña de representantes: *de estudiantes para estudiantes*.

> Propuesta estudiantil. **No es un sitio oficial de la Universidad EAFIT.** Las reseñas y cifras de la maqueta son **datos de ejemplo**.

## Qué muestra la maqueta

| Pide la entrega | Dónde está |
|---|---|
| Conversación de ejemplo: pregunta, respuesta con fuente y error honesto | `index.html` (preguntas sugeridas) |
| Estados vacío, cargando, respuesta y error | `index.html` → selector «Ver estado» |
| Aviso de límites donde se lea | Franja fija arriba del chat |
| Salida para hablar con una persona | Botón «Hablar con un repre» |
| Flujo de interacción | `flujo.html` |
| Lo que se corrigió tras probar con otro equipo | `PRUEBA.md` |

## Cómo abrirla

Abrir `index.html` en el navegador. No necesita instalar nada ni conexión a un modelo: primero se valida la experiencia y después se integra la IA.

## Estructura

```
index.html      la maqueta (HTML semántico)
flujo.html      el flujo de interacción paso a paso
css/estilos.css estilos, mobile-first
js/asistente.js simula las respuestas para recorrer los estados
img/            logo de EAFIT (Wikimedia Commons, manual de identidad)
PRUEBA.md       guía y resultados de la prueba con otro equipo
```
