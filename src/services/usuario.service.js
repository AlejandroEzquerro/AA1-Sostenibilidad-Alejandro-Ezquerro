const db = require('../config/db');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function getAll() {
  return db('usuarios').select('*');
}

async function getById(id) {
  const row = await db('usuarios').where({ id }).first();
  return row || null;
}

async function create({ nombre, email }) {
  const cleanNombre = typeof nombre === 'string' ? nombre.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  if (!cleanNombre || !cleanEmail) {
    throw createHttpError(400, 'Los campos nombre y email son obligatorios');
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw createHttpError(400, 'El formato del email no es válido');
  }

  const existing = await db('usuarios').where({ email: cleanEmail }).first();
  if (existing) {
    throw createHttpError(409, 'El email ya está registrado');
  }

  const [id] = await db('usuarios').insert({
    nombre: cleanNombre,
    email: cleanEmail
  });
  return getById(id);
}

async function update(id, { nombre, email }) {
  const existing = await db('usuarios').where({ id }).first();
  if (!existing) return null;

  const updates = {};
  if (nombre !== undefined) {
    const cleanNombre = typeof nombre === 'string' ? nombre.trim() : '';
    if (!cleanNombre) {
      throw createHttpError(400, 'El campo nombre no puede estar vacío');
    }
    updates.nombre = cleanNombre;
  }
  if (email !== undefined) {
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    if (!cleanEmail) {
      throw createHttpError(400, 'El campo email no puede estar vacío');
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      throw createHttpError(400, 'El formato del email no es válido');
    }
    const emailOwner = await db('usuarios')
      .where({ email: cleanEmail })
      .whereNot({ id })
      .first();
    if (emailOwner) {
      throw createHttpError(409, 'El email ya está en uso por otro socio');
    }
    updates.email = cleanEmail;
  }

  if (Object.keys(updates).length > 0) {
    await db('usuarios').where({ id }).update(updates);
  }

  return getById(id);
}

async function remove(id) {
  return db('usuarios').where({ id }).del();
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
