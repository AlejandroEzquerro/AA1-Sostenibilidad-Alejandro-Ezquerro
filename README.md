# AA1-Sostenibilidad — Biblioteca (API REST + aplicación web)

Aplicación web con API REST en **Node.js + Express**, persistencia en **SQLite** gestionada con **Knex.js**, pruebas con **Jest + Supertest** y frontend estático servido por el propio servidor.

## Requisitos

* **Node.js**

## Dependencias (se instalan automáticamente)

No hace falta instalar los paquetes: al ejecutar `npm install` se descargan desde `package.json`:

* **Producción:** `express`, `knex`, `sqlite3`, `cors`
* **Desarrollo / pruebas:** `jest`, `supertest`, `nodemon`

## Puerto y acceso

* **Puerto por defecto:** **`3000`**
* **URL de acceso:** `http://localhost:3000`

## Instalación y ejecución

1. Instalar dependencias:
  -npm install
   
2. Crear las tablas de la base de datos (migraciones de Knex):
  -npx knex migrate:latest  

3. Arrancar el servidor (puerto 3000)
  -node src/server.js

4. Hacer test manualmente
  -npm test
