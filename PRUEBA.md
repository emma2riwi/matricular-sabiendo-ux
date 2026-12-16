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
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| 3 |  |  |  |  |
| 4 |  |  |  |  |
| 5 |  |  |  |  |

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

- Fecha:
- Equipo que probó:
- Quién observó:

## Lo que corregimos después de la prueba

| Hallazgo | Corrección | Commit |
|---|---|---|
|  |  |  |

*Esta tabla se llena con lo que de verdad pase en la prueba. No se inventan hallazgos.*
