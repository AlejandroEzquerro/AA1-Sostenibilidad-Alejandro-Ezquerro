---
name: interfaces_crud
description: Reglas sencillas para crear y editar la interfaz web (HTML5, CSS3 y Vanilla JS sin frameworks) del sistema de biblioteca. Define cómo hacer formularios de crear/editar, tablas, confirmación antes de borrar, mensajes de éxito/error, validaciones y reutilización de código en src/public/.
---

# Skill: Generación de interfaces CRUD

## Cuándo usar esta skill
- Úsala cuando tengas que crear o modificar los archivos de `src/public/` (`index.html`, `css/styles.css` y `js/main.js`).
- **No la uses** para la base de datos, migraciones, rutas de Express ni tests del backend.

## Paso previo
Antes de escribir código del frontend, lee el archivo `.agent/skills/interfaces_crud/resources/plantilla_interfaces_crud.txt` y sigue sus reglas junto con el `PLAN.md`.

## Cómo debe hacerse la interfaz
1. **Sin frameworks:** Usa solo HTML5 semántico, CSS3 moderno y Vanilla JS (ES6+). Nada de Bootstrap, React, Vue ni librerías externas.
2. **Formularios de creación y edición:**
   - Reutiliza el mismo formulario para añadir un registro nuevo (`POST`) y para editar uno existente (`PUT`).
   - Al pulsar "Editar" en una fila, carga sus datos en el formulario y permite cancelar la edición.
   - Desactiva el botón de guardar mientras se envía la petición para no hacer doble clic.
3. **Tablas para mostrar registros:**
   - Muestra libros, socios y préstamos en tablas claras con botones de acción en cada fila ("Editar", "Eliminar" y "Devolver" en préstamos).
   - Indica visualmente si un libro está disponible o prestado, y si un préstamo está devuelto o pendiente.
4. **Confirmación antes de eliminar:**
   - Antes de lanzar un `DELETE`, pide confirmación al usuario indicando qué elemento se va a borrar. Si cancela, no hagas ninguna petición.
5. **Mensajes de éxito y error:**
   - Muestra avisos claros en pantalla tanto si la operación funciona como si falla (campos vacíos `400`, no encontrado `404`, email duplicado o libro ya prestado `409`, o fallo de conexión).
6. **Validación de formularios:**
   - Valida los datos básicos en JavaScript antes de enviar (que no haya campos vacíos tras `.trim()`, formato de email en socios y selección válida en préstamos) sin borrar lo que el usuario ya escribió.
7. **Reutilización y seguridad:**
   - Crea funciones reutilizables para hacer peticiones con `fetch()`, pintar las filas de las tablas y mostrar alertas.
   - Usa `textContent` al insertar texto en el DOM para evitar inyecciones XSS.

## Revisión final
- [ ] ¿Funciona todo solo con HTML, CSS y Vanilla JS?
- [ ] ¿Se puede crear, editar (y devolver), listar en tabla y borrar con confirmación?
- [ ] ¿Se ven claros los mensajes de éxito, error y las validaciones?