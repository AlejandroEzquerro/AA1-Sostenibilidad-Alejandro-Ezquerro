# PLAN.md — Sistema de Gestión de Biblioteca

## 1. Descripción del Proyecto
Aplicación web completa (Full-Stack) para la gestión básica de una biblioteca (catálogo de libros, socios y préstamos), que implementa operaciones CRUD completas mediante una API REST. El objetivo es mantener un código limpio, modular, escalable y sencillo, aplicando principios de Sostenibilidad del Software.

## 2. Stack Tecnológico
- **Backend:** Node.js con Express.
- **Base de Datos:** SQLite 3 (persistencia local en archivo `db/database.sqlite`).
- **Query Builder:** Knex.js (para migraciones, configuración de entornos y consultas SQL parametrizadas seguras).
- **Frontend:** Vanilla JavaScript (ES6+), HTML5 semántico y CSS3 moderno. **Estrictamente prohibido usar frameworks frontend (No React, No Vue, No Angular, No Bootstrap).**
- **Testing:** Jest y Supertest para pruebas funcionales automáticas de la API REST.

## 3. Arquitectura y Estructura del Proyecto
El backend seguirá una arquitectura en capas (Layered Architecture) para separar responsabilidades, junto con la carpeta de skills del agente en la raíz:

```text
AA1-Sostenibilidad-Biblioteca/
├── .agent/
│   └── skills/
│       └── interfaces_crud
│           └── SKILL.md           # Reglas y convenciones reutilizables del agente
├── src/
│   ├── config/
│   │   └── db.js                  # Instancia y conexión de Knex
│   ├── routes/
│   │   ├── libro.routes.js         # Definición de endpoints de libros
│   │   ├── usuario.routes.js       # Definición de endpoints de socios
│   │   └── prestamo.routes.js         # Definición de endpoints de préstamos
│   ├── controllers/
│   │   ├── libro.controller.js     # Manejo de Request/Response y códigos HTTP
│   │   ├── usuario.controller.js
│   │   └── prestamo.controller.js
│   ├── services/
│   │   ├── libro.service.js        # Lógica de negocio, Knex y mapeo booleano <-> 0/1
│   │   ├── usuario.service.js
│   │   └── prestamo.service.js
│   ├── middlewares/
│   │   └── error.handler.js       # Manejo centralizado de errores
│   ├── public/                    # FRONTEND (Servido estáticamente por Express)
│   │   ├── index.html
│   │   ├── css/
│   │   │   └── styles.css
│   │   └── js/
│   │       └── main.js            # Lógica Fetch API y manipulación del DOM
│   ├── app.js                     # Configuración de Express (exportable para tests)
│   └── server.js                  # Punto de entrada (app.listen)
├── db/
│   ├── migrations/                # Archivos de migración de Knex
│   └── database.sqlite            # BD local de desarrollo (en .gitignore)
├── tests/
│   └── library.test.js            # Pruebas funcionales automáticas de los endpoints
├── knexfile.js                    # Configuración de entornos de BD (development, test)
├── package.json
├── README.md                      # Guía de instalación, migraciones, tests y ejecución
└── PLAN.md
```

## 4. Diseño de Base de Datos (Knex.js y SQLite3)

Se utilizarán migraciones de Knex para crear las tablas relacionadas `libros`, `usuarios` y `prestamos`:

### Tabla `libros`
- `id`: Integer, Primary Key, Auto-incremental (`table.increments('id')`).
- `titulo`: String, No nulo, obligatorio (`table.string('titulo').notNullable()`).
- `autor`: String, No nulo, obligatorio (`table.string('autor').notNullable()`).
- `available`: Integer (`0` o `1`). **Nota técnica:** SQLite3 no tiene booleano nativo; por defecto `1` (`table.integer('available').defaultTo(1)`).
- `created_at`: Timestamp, Automático (`table.timestamp('created_at').defaultTo(knex.fn.now())`).

### Tabla `usuarios`
- `id`: Integer, Primary Key, Auto-incremental (`table.increments('id')`).
- `nombre`: String, No nulo, obligatorio (`table.string('nombre').notNullable()`).
- `email`: String, No nulo, único (`table.string('email').notNullable().unique()`).
- `created_at`: Timestamp, Automático (`table.timestamp('created_at').defaultTo(knex.fn.now())`).

### Tabla `prestamos`
- `id`: Integer, Primary Key, Auto-incremental (`table.increments('id')`).
- `libro_id`: Integer, Foreign Key hacia `libros.id` (`table.integer('libro_id').unsigned().notNullable().references('id').inTable('libros').onDelete('CASCADE')`).
- `usuario_id`: Integer, Foreign Key hacia `usuarios.id` (`table.integer('usuario_id').unsigned().notNullable().references('id').inTable('usuarios').onDelete('CASCADE')`).
- `returned`: Integer (`0` o `1`), por defecto `0` (`table.integer('returned').defaultTo(0)`).
- `prestamo_date`: Timestamp, Automático (`table.timestamp('prestamo_date').defaultTo(knex.fn.now())`).

### Reglas de integridad y datos

- **Integridad referencial:** Activar `PRAGMA foreign_keys = ON` en `pool.afterCreate` en `knexfile.js` (tanto en `development` como en `test`) para que las claves foráneas y `onDelete('CASCADE')` se apliquen en todas las conexiones.
- **Transformación de datos (Capa de Servicio):**
  - Al leer de SQLite, transformar `available` y `returned` de `0/1` a booleano (`false/true`) antes de responder al controlador.
  - Al escribir o actualizar en SQLite, transformar el booleano recibido a `0` o `1`.

## 5. Especificación de la API REST (CRUD)

Formato de error uniforme en `error.handler.js`: `{ "error": "Mensaje claro y conciso" }`.

### Libros — Prefijo base: `/api/v1/libros`
1. **GET `/`** — Listar libros (`200`), con `available` como booleano (`[]` si vacío).
2. **GET `/:id`** — Obtener libro por ID (`200` / `400` ID inválido / `404` no existe).
3. **POST `/`** — Crear libro; validar `titulo` y `autor` no vacíos (`201` / `400` validación).
4. **PUT `/:id`** — Actualizar datos o disponibilidad (`available`) (`200` / `400` ID o payload inválido / `404` no existe).
5. **DELETE `/:id`** — Eliminar libro (`204` sin cuerpo / `400` ID inválido / `404` no existe).

### Socios — Prefijo base: `/api/v1/usuarios`
1. **GET `/`** — Listar socios (`200`).
2. **GET `/:id`** — Obtener socio por ID (`200` / `400` ID inválido / `404` no existe).
3. **POST `/`** — Registrar socio; validar `nombre` y `email` obligatorio y único (`201` / `400` validación / `409` email ya registrado).
4. **PUT `/:id`** — Actualizar socio (`nombre`, `email`) (`200` / `400` ID o payload inválido / `404` no existe / `409` email en uso por otro socio).
5. **DELETE `/:id`** — Eliminar socio (`204` sin cuerpo / `400` ID inválido / `404` no existe).

### Préstamos — Prefijo base: `/api/v1/prestamos`
1. **GET `/`** — Listar préstamos (`200`), con `returned` como booleano.
2. **GET `/:id`** — Obtener préstamo por ID (`200` / `400` ID inválido / `404` no existe).
3. **POST `/`** — Crear préstamo dentro de una transacción Knex; validar `libro_id` y `usuario_id` (`400` faltantes/no numéricos / `404` libro o socio inexistente / `409` libro ya prestado con `available === false`), marcar `available: false` (`201`).
4. **PUT `/:id`** — Marcar devolución (`returned: true`) y devolver `available: true` al libro dentro de una transacción Knex (`200` / `400` ID o payload inválido / `404` no existe / `409` préstamo ya devuelto si se bloquea re-devolución).
5. **DELETE `/:id`** — Eliminar registro de préstamo (`204` sin cuerpo / `400` ID inválido / `404` no existe).

## 6. Requerimientos del Frontend (Vanilla JS)
- Uso de `fetch()` con `async/await` para consumir la API REST.
- Manipulación limpia y segura del DOM (usando `textContent` para evitar XSS) para:
  - **Visualización:** listar libros (con indicador visual de disponibilidad), socios y préstamos.
  - **Creación:** formularios para dar de alta libros, socios y préstamos.
  - **Edición:** formularios o modo de edición para actualizar libros existentes (`PUT /api/v1/libros/:id`), socios existentes (`PUT /api/v1/usuarios/:id`) y marcar préstamos como devueltos (`PUT /api/v1/prestamos/:id`).
  - **Eliminación:** botones para eliminar libros, socios y préstamos (`DELETE`).
- Enlaces relativos en `src/public/index.html` (`./css/styles.css`, `./js/main.js`) y manejo visual de errores (campos vacíos `400`, no encontrado `404`, email duplicado o libro no disponible `409`).

## 7. Criterios de Comprobación y Estrategia de Pruebas
- **Entorno de pruebas y `PRAGMA`:** Configurar el entorno `test` en `knexfile.js` con SQLite en memoria (`:memory:`) y activar `PRAGMA foreign_keys = ON` en `pool.afterCreate` (tanto en `development` como en `test`).
- **Ciclo de vida en `tests/library.test.js`:**
  - `beforeAll`: ejecutar migraciones de Knex (`knex.migrate.latest()`).
  - `beforeEach`: limpiar tablas en orden seguro respecto a las FK (`prestamos` -> `libros` y `usuarios`) para evitar acoplamiento entre pruebas.
  - `afterAll`: cerrar la conexión de Knex (`knex.destroy()`) para evitar *open handles*.
- **Cobertura funcional (Happy Path y errores):**
  - **Libros (`/api/v1/libros`):** `201` con `available` booleano por defecto, `200` en listados/lectura/actualización, `204` en borrado; `400` en ID inválido o campos vacíos, `404` en ID inexistente.
  - **Socios (`/api/v1/usuarios`):** CRUD (`201`, `200`, `204`), `400` en datos inválidos, `404` si no existe y `409` en email duplicado.
  - **Préstamos (`/api/v1/prestamos`):** crear préstamo (`201`, `returned: false` booleano y libro en `available: false`), devolver (`200`, `returned: true` y libro en `available: true`), borrar (`204`); `400` en IDs/payload inválidos, `404` si falta libro/socio/préstamo y `409` si el libro ya está prestado.
- **Integridad referencial y contrato:** Comprobar borrado en cascada, tipos booleanos (`typeof ... === 'boolean'`), consistencia en fallos de creación de préstamo y formato uniforme de error (`{ "error": "..." }`).
- **Ciclo de corrección y comprobación manual:** Ejecutar `npm test`, analizar fallos, corregir con Antigravity y revalidar; luego comprobar en navegador que no hay errores de consola.

## 8. Plan de Ejecución Paso a Paso (Checklist)
- [x] **Paso 1:** Inicializar proyecto Node (`npm init`) e instalar `express`, `knex`, `sqlite3`, `cors` y devDependencies `jest`, `supertest`, `nodemon`.
- [x] **Paso 2:** Configurar `knexfile.js` (`development` y `test` con `PRAGMA foreign_keys = ON`), crear las migraciones de `libros`, `usuarios` y `prestamos`.
- [x] **Paso 3:** Implementar `services` con Knex para el CRUD, transacciones en préstamos y transformación booleano <-> `0/1`.
- [ ] **Paso 4:** Implementar `controllers`, `routes`, `middlewares/error.handler.js`, `app.js` y `server.js` aplicando `.agent/skills/interfaces_crud/SKILL.md`.
- [ ] **Paso 5:** Escribir y ejecutar `tests/library.test.js` *(no avanzar al Paso 6 hasta que los tests pasen en verde)*.
- [ ] **Paso 6:** Desarrollar la interfaz en `src/public/index.html` y `src/public/css/styles.css` (listados, formularios de creación/edición y eliminación).
- [ ] **Paso 7:** Conectar frontend y backend mediante `src/public/js/main.js` (sirviendo `src/public/` desde Express).