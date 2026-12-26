const db = require('../config/db');

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function mapPrestamo(row) {
  if (!row) return null;
  return {
    ...row,
    returned: Boolean(row.returned)
  };
}

async function getAll() {
  const rows = await db('prestamos').select('*');
  return rows.map(mapPrestamo);
}

async function getById(id) {
  const row = await db('prestamos').where({ id }).first();
  return mapPrestamo(row);
}

async function create({ libro_id, usuario_id }) {
  return db.transaction(async (trx) => {
    const libro = await trx('libros').where({ id: libro_id }).first();
    if (!libro) {
      throw createHttpError(404, 'Libro no encontrado');
    }

    const usuario = await trx('usuarios').where({ id: usuario_id }).first();
    if (!usuario) {
      throw createHttpError(404, 'Socio no encontrado');
    }

    if (!libro.available) {
      throw createHttpError(409, 'El libro no está disponible para préstamo');
    }

    await trx('libros').where({ id: libro_id }).update({ available: 0 });

    const [id] = await trx('prestamos').insert({
      libro_id,
      usuario_id,
      returned: 0
    });

    const created = await trx('prestamos').where({ id }).first();
    return mapPrestamo(created);
  });
}

async function markReturned(id) {
  return db.transaction(async (trx) => {
    const prestamo = await trx('prestamos').where({ id }).first();
    if (!prestamo) {
      return null;
    }

    if (prestamo.returned) {
      throw createHttpError(409, 'El préstamo ya ha sido devuelto');
    }

    await trx('prestamos').where({ id }).update({ returned: 1 });
    await trx('libros').where({ id: prestamo.libro_id }).update({ available: 1 });

    const updated = await trx('prestamos').where({ id }).first();
    return mapPrestamo(updated);
  });
}

async function remove(id) {
  return db.transaction(async (trx) => {
    const prestamo = await trx('prestamos').where({ id }).first();
    if (!prestamo) {
      return 0;
    }

    if (!prestamo.returned) {
      await trx('libros').where({ id: prestamo.libro_id }).update({ available: 1 });
    }

    return trx('prestamos').where({ id }).del();
  });
}

module.exports = {
  getAll,
  getById,
  create,
  markReturned,
  remove
};
