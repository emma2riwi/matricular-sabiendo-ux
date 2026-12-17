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

## Semana 2 · IA responsable

Las decisiones de uso responsable (dato privado, respuesta sesgada, recomendación de alto impacto y cuatro riesgos más) están en **`DECISIONES.md`**. Cada una dice qué hace el asistente, en qué momento, cómo se comprueba y dónde vive en el código.

Para comprobarlas todas: `node pruebas.js` (✓/✗ por regla). Las reglas viven en `js/reglas.js`.

## Cómo abrirla

Abrir `index.html` en el navegador. No necesita instalar nada ni conexión a un modelo: primero se valida la experiencia y después se integra la IA.

## Estructura

```
index.html      la maqueta (HTML semántico)
flujo.html      el flujo de interacción paso a paso
css/estilos.css estilos, mobile-first
js/asistente.js simula las respuestas para recorrer los estados
js/reglas.js    reglas de IA responsable (las usa la página y pruebas.js)
pruebas.js      pruebas de las decisiones: node pruebas.js
DECISIONES.md   decisiones de uso responsable (Semana 2)
img/            logo de EAFIT (Wikimedia Commons, manual de identidad)
PRUEBA.md       guía y resultados de la prueba con otro equipo
```
