const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

beforeAll(async () => {
  await db.migrate.latest();
});

beforeEach(async () => {
  await db('prestamos').del();
  await db('libros').del();
  await db('usuarios').del();
});

afterAll(async () => {
  await db.destroy();
});

const createLibro = (overrides = {}) =>
  request(app)
    .post('/api/v1/libros')
    .send({
      titulo: 'Clean Code',
      autor: 'Robert C. Martin',
      ...overrides,
    });

const createUsuario = (overrides = {}) =>
  request(app)
    .post('/api/v1/usuarios')
    .send({
      nombre: 'Ana López',
      email: `ana.${Date.now()}.${Math.random().toString(36).slice(2, 7)}@example.com`,
      ...overrides,
    });

describe('API REST Biblioteca', () => {
  describe('Libros (/api/v1/libros)', () => {
    test('CRUD completo, tipos booleanos y borrado', async () => {
      const emptyRes = await request(app).get('/api/v1/libros');
      expect(emptyRes.status).toBe(200);
      expect(emptyRes.body).toEqual([]);

      const createRes = await createLibro({ titulo: 'Clean Code', autor: 'Robert C. Martin' });
      expect(createRes.status).toBe(201);
      expect(createRes.body.titulo).toBe('Clean Code');
      expect(createRes.body.autor).toBe('Robert C. Martin');
      expect(typeof createRes.body.available).toBe('boolean');
      expect(createRes.body.available).toBe(true);

      const libroId = createRes.body.id;

      const getRes = await request(app).get(`/api/v1/libros/${libroId}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.id).toBe(libroId);

      const listRes = await request(app).get('/api/v1/libros');
      expect(listRes.status).toBe(200);
      expect(listRes.body).toHaveLength(1);

      const putRes = await request(app)
        .put(`/api/v1/libros/${libroId}`)
        .send({ titulo: 'Clean Code 2nd Ed', autor: 'Robert C. Martin', available: false });
      expect(putRes.status).toBe(200);
      expect(putRes.body.titulo).toBe('Clean Code 2nd Ed');
      expect(typeof putRes.body.available).toBe('boolean');
      expect(putRes.body.available).toBe(false);

      const delRes = await request(app).delete(`/api/v1/libros/${libroId}`);
      expect(delRes.status).toBe(204);

      const notFoundRes = await request(app).get(`/api/v1/libros/${libroId}`);
      expect(notFoundRes.status).toBe(404);
      expect(notFoundRes.body).toEqual({ error: expect.any(String) });
    });

    test('Errores 400 y 404 en libros (vacíos, espacios, IDs inválidos y PUT/DELETE inexistentes)', async () => {
      const payloadsInvalidos = [
        {},
        { titulo: '', autor: '' },
        { titulo: '   ', autor: '   ' },
        { titulo: 'Solo título' },
        { autor: 'Solo autor' },
      ];

      for (const payload of payloadsInvalidos) {
        const res = await request(app).post('/api/v1/libros').send(payload);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const creado = await createLibro();
      const putSpaces = await request(app)
        .put(`/api/v1/libros/${creado.body.id}`)
        .send({ titulo: '   ', autor: '   ' });
      expect(putSpaces.status).toBe(400);
      expect(putSpaces.body).toEqual({ error: expect.any(String) });

      for (const badId of ['abc', '0', '-1', '1.5']) {
        const getBad = await request(app).get(`/api/v1/libros/${badId}`);
        expect(getBad.status).toBe(400);
        expect(getBad.body).toEqual({ error: expect.any(String) });

        const putBad = await request(app)
          .put(`/api/v1/libros/${badId}`)
          .send({ titulo: 'Cambio' });
        expect(putBad.status).toBe(400);
        expect(putBad.body).toEqual({ error: expect.any(String) });

        const delBad = await request(app).delete(`/api/v1/libros/${badId}`);
        expect(delBad.status).toBe(400);
        expect(delBad.body).toEqual({ error: expect.any(String) });
      }

      const getMissing = await request(app).get('/api/v1/libros/9999');
      expect(getMissing.status).toBe(404);
      expect(getMissing.body).toEqual({ error: expect.any(String) });

      const putMissing = await request(app)
        .put('/api/v1/libros/9999')
        .send({ titulo: 'No existe' });
      expect(putMissing.status).toBe(404);
      expect(putMissing.body).toEqual({ error: expect.any(String) });

      const delMissing = await request(app).delete('/api/v1/libros/9999');
      expect(delMissing.status).toBe(404);
      expect(delMissing.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('Socios (/api/v1/usuarios)', () => {
    test('CRUD completo, listado y error 409 por email duplicado', async () => {
      const email = 'ana@example.com';
      const createRes = await createUsuario({ nombre: 'Ana López', email });
      expect(createRes.status).toBe(201);
      expect(createRes.body.email).toBe(email);

      const usuarioId = createRes.body.id;

      const getRes = await request(app).get(`/api/v1/usuarios/${usuarioId}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.id).toBe(usuarioId);

      const listRes = await request(app).get('/api/v1/usuarios');
      expect(listRes.status).toBe(200);
      expect(listRes.body).toHaveLength(1);

      const dupRes = await request(app)
        .post('/api/v1/usuarios')
        .send({ nombre: 'Otra Ana', email });
      expect(dupRes.status).toBe(409);
      expect(dupRes.body).toEqual({ error: expect.any(String) });

      const putRes = await request(app)
        .put(`/api/v1/usuarios/${usuarioId}`)
        .send({ nombre: 'Ana M. López' });
      expect(putRes.status).toBe(200);
      expect(putRes.body.nombre).toBe('Ana M. López');

      const delRes = await request(app).delete(`/api/v1/usuarios/${usuarioId}`);
      expect(delRes.status).toBe(204);

      const afterDelete = await request(app).get(`/api/v1/usuarios/${usuarioId}`);
      expect(afterDelete.status).toBe(404);
    });

    test('Errores 400, 404 y duplicado en actualización de socios', async () => {
      const payloadsInvalidos = [
        {},
        { nombre: 'Sin Email' },
        { email: 'sin-nombre@example.com' },
        { nombre: '   ', email: '   ' },
        { nombre: 'Ana', email: 'correo-no-valido' },
      ];

      for (const payload of payloadsInvalidos) {
        const res = await request(app).post('/api/v1/usuarios').send(payload);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      for (const badId of ['abc', '0', '-1', '2.5']) {
        const getBad = await request(app).get(`/api/v1/usuarios/${badId}`);
        expect(getBad.status).toBe(400);
        expect(getBad.body).toEqual({ error: expect.any(String) });

        const putBad = await request(app)
          .put(`/api/v1/usuarios/${badId}`)
          .send({ nombre: 'X' });
        expect(putBad.status).toBe(400);

        const delBad = await request(app).delete(`/api/v1/usuarios/${badId}`);
        expect(delBad.status).toBe(400);
      }

      const u1 = await createUsuario({ nombre: 'User 1', email: 'u1@example.com' });
      const u2 = await createUsuario({ nombre: 'User 2', email: 'u2@example.com' });

      const dupPut = await request(app)
        .put(`/api/v1/usuarios/${u2.body.id}`)
        .send({ email: u1.body.email });
      expect([400, 409]).toContain(dupPut.status);
      expect(dupPut.body).toEqual({ error: expect.any(String) });

      const notFound = await request(app).get('/api/v1/usuarios/9999');
      expect(notFound.status).toBe(404);
      expect(notFound.body).toEqual({ error: expect.any(String) });

      const putMissing = await request(app)
        .put('/api/v1/usuarios/9999')
        .send({ nombre: 'Fantasma' });
      expect(putMissing.status).toBe(404);

      const delMissing = await request(app).delete('/api/v1/usuarios/9999');
      expect(delMissing.status).toBe(404);
    });
  });

  describe('Préstamos (/api/v1/prestamos) e Integridad Referencial', () => {
    test('Flujo completo, transiciones de disponibilidad, conflictos 409 y consistencia', async () => {
      const libroRes = await createLibro({ titulo: 'El Quijote', autor: 'Cervantes' });
      const usuarioRes = await createUsuario({ nombre: 'Carlos Ruiz', email: 'carlos@example.com' });

      const libroId = libroRes.body.id;
      const usuarioId = usuarioRes.body.id;

      const prestamoRes = await request(app)
        .post('/api/v1/prestamos')
        .send({ libro_id: libroId, usuario_id: usuarioId });
      expect(prestamoRes.status).toBe(201);
      expect(typeof prestamoRes.body.returned).toBe('boolean');
      expect(prestamoRes.body.returned).toBe(false);

      const prestamoId = prestamoRes.body.id;

      const listPrestamos = await request(app).get('/api/v1/prestamos');
      expect(listPrestamos.status).toBe(200);
      expect(listPrestamos.body).toHaveLength(1);

      const libroAfterLoan = await request(app).get(`/api/v1/libros/${libroId}`);
      expect(libroAfterLoan.body.available).toBe(false);

      // Intento de prestar un libro ya prestado -> 409 y sin alterar disponibilidad
      const conflictRes = await request(app)
        .post('/api/v1/prestamos')
        .send({ libro_id: libroId, usuario_id: usuarioId });
      expect(conflictRes.status).toBe(409);
      expect(conflictRes.body).toEqual({ error: expect.any(String) });

      const libroAfterConflict = await request(app).get(`/api/v1/libros/${libroId}`);
      expect(libroAfterConflict.body.available).toBe(false);

      // Devolver libro -> 200 y available: true
      const returnRes = await request(app)
        .put(`/api/v1/prestamos/${prestamoId}`)
        .send({ returned: true });
      expect(returnRes.status).toBe(200);
      expect(typeof returnRes.body.returned).toBe('boolean');
      expect(returnRes.body.returned).toBe(true);

      const libroAfterReturn = await request(app).get(`/api/v1/libros/${libroId}`);
      expect(libroAfterReturn.body.available).toBe(true);

      // Re-devolución -> 409
      const doubleReturnRes = await request(app)
        .put(`/api/v1/prestamos/${prestamoId}`)
        .send({ returned: true });
      expect(doubleReturnRes.status).toBe(409);
      expect(doubleReturnRes.body).toEqual({ error: expect.any(String) });

      // Borrado en cascada al eliminar el libro
      const delLibroRes = await request(app).delete(`/api/v1/libros/${libroId}`);
      expect(delLibroRes.status).toBe(204);

      const getPrestamoAfterCascade = await request(app).get(`/api/v1/prestamos/${prestamoId}`);
      expect(getPrestamoAfterCascade.status).toBe(404);
    });

    test('Eliminación de préstamo activo libera el libro y borrado de usuario en cascada', async () => {
      const libroRes = await createLibro({ titulo: 'DDD', autor: 'Eric Evans' });
      const usuarioRes = await createUsuario({ nombre: 'Lucía', email: 'lucia@example.com' });

      const prestamoRes = await request(app)
        .post('/api/v1/prestamos')
        .send({ libro_id: libroRes.body.id, usuario_id: usuarioRes.body.id });
      expect(prestamoRes.status).toBe(201);

      const delPrestamo = await request(app).delete(`/api/v1/prestamos/${prestamoRes.body.id}`);
      expect([200, 204]).toContain(delPrestamo.status);

      const libroCheck = await request(app).get(`/api/v1/libros/${libroRes.body.id}`);
      expect(libroCheck.body.available).toBe(true);

      // Segundo préstamo y cascada al borrar socio
      const prestamo2 = await request(app)
        .post('/api/v1/prestamos')
        .send({ libro_id: libroRes.body.id, usuario_id: usuarioRes.body.id });
      expect(prestamo2.status).toBe(201);

      const delUsuario = await request(app).delete(`/api/v1/usuarios/${usuarioRes.body.id}`);
      expect(delUsuario.status).toBe(204);

      const getPrestamo2 = await request(app).get(`/api/v1/prestamos/${prestamo2.body.id}`);
      expect(getPrestamo2.status).toBe(404);
    });

    test('Errores 400 y 404 en préstamos', async () => {
      for (const badId of ['abc', '0', '-1']) {
        const res = await request(app).get(`/api/v1/prestamos/${badId}`);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const badPayloads = [
        {},
        { libro_id: 'abc', usuario_id: 1 },
        { libro_id: 1, usuario_id: 'xyz' },
        { libro_id: 0, usuario_id: 1 },
      ];

      for (const payload of badPayloads) {
        const res = await request(app).post('/api/v1/prestamos').send(payload);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const missingLibro = await request(app)
        .post('/api/v1/prestamos')
        .send({ libro_id: 9999, usuario_id: 9999 });
      expect(missingLibro.status).toBe(404);
      expect(missingLibro.body).toEqual({ error: expect.any(String) });

      const putMissing = await request(app)
        .put('/api/v1/prestamos/9999')
        .send({ returned: true });
      expect(putMissing.status).toBe(404);

      const delMissing = await request(app).delete('/api/v1/prestamos/9999');
      expect(delMissing.status).toBe(404);
    });
  });
});