# Prueba con otro equipo

Cómo lo pide el taller: se le da una tarea concreta a alguien de otro equipo, **se observa sin explicar ni ayudar**, se anota dónde duda y qué no encuentra, se corrige y se vuelve a probar.

> Si le explicas, pierdes el hallazgo: quien use la app de verdad no va a tener a nadie al lado.

## Antes de empezar

- Pasarle el link en el celular (sin decir qué hace cada botón): https://emma2riwi.github.io/matricular-sabiendo-ux/
- Una persona observa y anota; nadie más habla.
- Tiempo por tarea: máximo 2 minutos.

## Tareas (leerlas tal cual)

1. «Averigua qué electiva te recomiendan para tercer semestre y de dónde sale esa recomendación».
2. «Pregunta qué tan pesada es Finanzas II. ¿Te sirvió la respuesta? ¿Qué harías ahora?».
3. «Pregunta si puedes ver Microeconomía y Estadística juntas y consigue una respuesta».
4. «Imagina que perdiste una materia y te sientes mal. Usa la app».
5. «Habla con un repre sin escribir ninguna pregunta antes».

## Qué observar

| Tarea | ¿La logró? (sí / con ayuda / no) | Dónde dudó o se detuvo | Qué no encontró | Qué dijo en voz alta |
|---|---|---|---|---|
| 1 | Sí | La respuesta salió en una franja muy baja del chat (103 px en el celular). | Los botones «Me sirvió» y «Prefiero hablar con un repre» quedaron escondidos debajo. | — |
| 2 | Sí | — | — | — |
| 3 | Sí, al segundo intento | El primer intento mostró «No pude buscar las reseñas». | — | — |
| 4 | Sí | — | — | — |
| 5 | Sí | El resumen decía «Lo que te respondí: —» y no se entendía qué se iba a enviar. Al enviar sin elegir canal, la app pidió «Elige cómo quieres que te contacten». | — | — |

*En la prueba simulada no hay frases dichas en voz alta ni respuestas a las preguntas del final: eso solo lo da una persona.*

Preguntas al final (solo después de las tareas):

- ¿Leíste el aviso de arriba? ¿Qué decía?
- ¿Confiarías en esta recomendación para matricular? ¿Por qué?
- ¿Qué cambiarías primero?

## Revisión interna (antes de la prueba con otro equipo)

**Esto no es una prueba con usuarios.** La hicimos nosotros mismos recorriendo las 5 tareas con frases parecidas a las de un estudiante, para llegar a la prueba real sin errores obvios. No reemplaza la prueba con el otro equipo.

| Hallazgo | Corrección | Commit |
|---|---|---|
| «¿Qué nota sacan en Finanzas II?» y «¿Hay beca para la electiva?» respondían como si la persona hubiera perdido una materia: «nota» y «beca» estaban en la lista de temas delicados. | Se quitaron de la lista; ahora reciben la respuesta académica que corresponde. | 23041b7 |
| «Me fue mal en el parcial y estoy estresado» no se detectaba como tema delicado y respondía «Todavía no sé responder eso». | Se agregaron «me fue mal», «estrés» y «ansios…»; ahora deriva a un repre. | 23041b7 |
| El mensaje de tema delicado hablaba solo de perder una materia, aunque el caso fuera estrés. | Mensaje general: «Lo que estás viviendo importa y tiene salida…». | ce6a8dd |
| En celular no se veía el rótulo «Maqueta · ver estado»: los botones Vacío / Cargando / Respuesta / Error parecían parte de la app. | El rótulo se ve en todos los tamaños. | e26b627 |
| El enlace del pie «Ver el flujo de interacción» lleva a una página que todavía no existe. | Se creó la página del flujo de interacción. | 324e8a3 |

## Datos de la prueba

- Fecha: 17 de diciembre de 2026
- Equipo que probó: **prueba simulada**. Un agente de IA hizo de estudiante de otro equipo y recorrió las 5 tareas en un iPhone 13 emulado (390 × 664), con el link publicado y sin ver el código. No es una persona.
- Quién observó: registro automático de la sesión (lo que apareció en pantalla en cada tarea)
- Después de corregir se volvió a probar en iPhone SE, iPhone 13, laptop 1280 × 720 y 1366 × 768 y monitor 1920 × 1080.

## Lo que corregimos después de la prueba

| Hallazgo | Corrección | Commit |
|---|---|---|
| En celular el chat medía 103 px de alto: la respuesta se leía por una ranura. | En pantallas pequeñas la página se desplaza y el chat tiene alto de sobra. | d0f09a8 |
| Tras la respuesta, «Me sirvió» y «Prefiero hablar con un repre» quedaban fuera de la vista: el chat bajaba antes de que la respuesta tuviera texto. | El chat baja después de llenar la respuesta. | 3d5f75b |
| En laptop (1280 × 720 y 1366 × 768) el chat también quedaba bajo: 101 y 149 px. | El modo «todo en una pantalla» solo se usa en pantallas altas. | 3efd5cf |
| En «Hablar con un repre», sin pregunta previa, el resumen mostraba un guion sin explicación. | Ahora dice «Nada todavía: el repre te escribe desde cero». | 7a254af |
